import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  // Verify access
  const { data: patient } = await supabase
    .from("patient_profiles")
    .select("*")
    .eq("user_id", id)
    .eq("kine_id", user.id)
    .single();

  if (!patient) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }

  const [
    { data: profile },
    { data: assessments },
    { data: sessions },
    { data: appointments },
    { data: programs },
    { data: dailyLogs },
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", id).single(),
    supabase.from("assessments").select("*").eq("patient_id", id),
    supabase.from("sessions").select("*").eq("patient_id", id),
    supabase.from("appointments").select("*").eq("patient_id", id),
    supabase.from("exercise_programs").select("*, program_exercises(*, exercise:exercises(*))").eq("patient_id", id),
    supabase.from("daily_logs").select("*").eq("patient_id", id).order("date"),
  ]);

  const exportData = {
    export_date: new Date().toISOString(),
    export_type: "RGPD — portabilité des données",
    patient: {
      ...profile,
      ...patient,
    },
    assessments: assessments ?? [],
    sessions: sessions ?? [],
    appointments: appointments ?? [],
    programs: programs ?? [],
    daily_logs: dailyLogs ?? [],
  };

  const json = JSON.stringify(exportData, null, 2);

  return new NextResponse(json, {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="export-patient-${id}-${new Date().toISOString().slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
