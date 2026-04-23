// Supabase Edge Function — send appointment reminders 24h before
// Schedule: cron "0 8 * * *" (every day at 8am)

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@4";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

const resend = new Resend(Deno.env.get("RESEND_API_KEY")!);

Deno.serve(async () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStart = new Date(tomorrow);
  tomorrowStart.setHours(0, 0, 0, 0);
  const tomorrowEnd = new Date(tomorrow);
  tomorrowEnd.setHours(23, 59, 59, 999);

  const { data: appointments } = await supabase
    .from("appointments")
    .select(`
      *,
      patient:profiles!appointments_patient_id_fkey(first_name, last_name),
      kine:profiles!appointments_kine_id_fkey(first_name, last_name)
    `)
    .gte("start_at", tomorrowStart.toISOString())
    .lte("start_at", tomorrowEnd.toISOString())
    .eq("status", "confirmed");

  if (!appointments?.length) {
    return new Response(JSON.stringify({ sent: 0 }), { headers: { "Content-Type": "application/json" } });
  }

  let sent = 0;
  for (const appt of appointments) {
    const { data: authUser } = await supabase.auth.admin.getUserById(appt.patient_id);
    if (!authUser.user?.email) continue;

    const date = new Date(appt.start_at);
    const dateStr = date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
    const timeStr = date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

    await resend.emails.send({
      from: Deno.env.get("RESEND_FROM_EMAIL") ?? "noreply@kinesitherapie-kspe.fr",
      to: authUser.user.email,
      subject: `Rappel : votre séance demain à ${timeStr}`,
      html: `
        <p>Bonjour ${appt.patient.first_name},</p>
        <p>Nous vous rappelons votre rendez-vous demain <strong>${dateStr} à ${timeStr}</strong> avec ${appt.kine.first_name} ${appt.kine.last_name}.</p>
        ${appt.reason ? `<p>Motif : ${appt.reason}</p>` : ""}
        <p>En cas d'empêchement, merci de nous prévenir via votre espace patient.</p>
        <p>À demain,<br>L'équipe KSPÉ</p>
      `,
    });
    sent++;
  }

  return new Response(JSON.stringify({ sent }), { headers: { "Content-Type": "application/json" } });
});
