import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const [
    { data: profile },
    { data: patient },
    { data: sessions },
    { data: appointments },
    { data: dailyLogs },
    { data: completions },
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("patient_profiles").select("*").eq("user_id", user.id).single(),
    supabase.from("sessions").select("date, eva, notes, techniques, duration_min").eq("patient_id", user.id),
    supabase.from("appointments").select("start_at, duration_min, reason, status").eq("patient_id", user.id),
    supabase.from("daily_logs").select("date, eva, free_note").eq("patient_id", user.id).order("date"),
    supabase.from("exercise_completions").select("completed_at, pain_eva, difficulty, note").eq("patient_id", user.id),
  ]);

  const exportData = {
    export_date: new Date().toISOString(),
    export_type: "RGPD — portabilité des données personnelles",
    note: "Ces données vous appartiennent. Vous pouvez demander leur suppression à tout moment en contactant le cabinet KSPÉ.",
    identity: {
      first_name: profile?.first_name,
      last_name: profile?.last_name,
      email: user.email,
      phone: profile?.phone,
      birth_date: patient?.birth_date,
    },
    consents: {
      rgpd: patient?.consent_rgpd_at,
      charter: patient?.consent_charter_at,
    },
    sessions: sessions ?? [],
    appointments: appointments ?? [],
    daily_logs: dailyLogs ?? [],
    exercise_completions: completions ?? [],
  };

  const json = JSON.stringify(exportData, null, 2);

  return new NextResponse(json, {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="mes-donnees-kspe-${new Date().toISOString().slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
