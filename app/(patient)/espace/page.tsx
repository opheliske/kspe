import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { KspeLayout } from "@/components/kspe/KspeLayout";
import { SectionBanner } from "@/components/kspe/SectionBanner";
import { EvaBar } from "@/components/kspe/EvaBar";
import { CheckCircle, Circle, Calendar } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default async function EspacePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const today = new Date().toISOString().slice(0, 10);

  const [{ data: patient }, { data: programs }, { data: nextAppointment }] = await Promise.all([
    supabase.from("patient_profiles").select("*").eq("user_id", user.id).single(),
    supabase
      .from("exercise_programs")
      .select("*, program_exercises(*, exercise:exercises(*))")
      .eq("patient_id", user.id)
      .eq("status", "active")
      .lte("start_date", today)
      .gte("end_date", today)
      .limit(1),
    supabase
      .from("appointments")
      .select("*")
      .eq("patient_id", user.id)
      .gte("start_at", new Date().toISOString())
      .in("status", ["confirmed", "requested"])
      .order("start_at")
      .limit(1)
      .maybeSingle(),
  ]);

  type AppointmentRow = { id: string; start_at: string; duration_min: number; reason: string | null; status: string; patient_id: string; kine_id: string; created_at: string };

  if (patient?.status === "unlinked") {
    redirect("/trouver-kine");
  }

  const activeProgram = programs?.[0];
  const programExercises = activeProgram?.program_exercises ?? [];

  // Get today's completions
  const { data: completions } = await supabase
    .from("exercise_completions")
    .select("program_exercise_id")
    .eq("patient_id", user.id)
    .gte("completed_at", `${today}T00:00:00Z`)
    .lte("completed_at", `${today}T23:59:59Z`);

  const completedIds = new Set(completions?.map((c) => c.program_exercise_id) ?? []);

  return (
    <KspeLayout role="patient" subtitle="Espace patient">
      <div className="kspe-content">
        {/* Next appointment */}
        {nextAppointment && (() => {
          const appt = nextAppointment as AppointmentRow;
          return (
            <div className="kspe-card mb-4 flex items-center gap-3 border-l-4 border-l-kspe-caramel">
              <Calendar size={20} className="text-kspe-caramel shrink-0" />
              <div>
                <p className="text-xs text-kspe-muted font-lora">Prochain rendez-vous</p>
                <p className="font-playfair font-bold text-kspe-brown text-sm">
                  {format(new Date(appt.start_at), "EEEE d MMMM à HH:mm", { locale: fr })}
                </p>
                {appt.reason && <p className="text-xs text-kspe-muted">{appt.reason}</p>}
              </div>
            </div>
          );
        })()}

        {/* Today's exercises */}
        <SectionBanner title="Mes exercices du jour" />

        {programExercises.length === 0 ? (
          <div className="text-center text-kspe-muted font-lora italic text-sm mt-8">
            <p>Aucun exercice prescrit pour aujourd&apos;hui.</p>
            <Link href="/espace/rdv/demander" className="block mt-4 text-kspe-caramel hover:underline">
              Demander un rendez-vous
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {programExercises.map((pe: {
              id: string;
              sets: number;
              reps: number | null;
              frequency: string;
              exercise: { id: string; name: string; body_zone: string; level: string | null };
            }) => {
              const done = completedIds.has(pe.id);
              return (
                <Link
                  key={pe.id}
                  href={`/espace/exercice/${pe.id}`}
                  className={`kspe-card flex items-center gap-3 transition-colors ${done ? "opacity-60" : ""}`}
                >
                  {done ? (
                    <CheckCircle size={22} className="text-kspe-free shrink-0" />
                  ) : (
                    <Circle size={22} className="text-kspe-border shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-lora font-medium text-kspe-ink text-sm truncate">
                      {pe.exercise?.name}
                    </p>
                    <p className="text-xs text-kspe-muted">
                      {pe.sets} séries × {pe.reps ?? "—"} rép. — {pe.frequency}
                    </p>
                  </div>
                  <span className="text-xs bg-kspe-band text-kspe-brown px-2 py-0.5 rounded-full shrink-0">
                    {pe.exercise?.body_zone}
                  </span>
                </Link>
              );
            })}
          </div>
        )}

        {programExercises.length > 0 && (
          <div className="mt-4 kspe-card">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-lora text-kspe-muted">Progression du jour</span>
              <span className="text-xs font-lora font-medium text-kspe-brown">
                {completedIds.size}/{programExercises.length}
              </span>
            </div>
            <EvaBar value={Math.round((completedIds.size / programExercises.length) * 10)} showLabel={false} />
          </div>
        )}
      </div>
    </KspeLayout>
  );
}
