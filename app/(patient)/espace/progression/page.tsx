import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { KspeLayout } from "@/components/kspe/KspeLayout";
import { SectionBanner } from "@/components/kspe/SectionBanner";
import { ProgressionCharts } from "@/features/exercises/ProgressionCharts";

export default async function ProgressionPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [{ data: sessions }, { data: programs }, { data: completions }] = await Promise.all([
    supabase
      .from("sessions")
      .select("date, eva")
      .eq("patient_id", user.id)
      .gte("date", thirtyDaysAgo.toISOString())
      .order("date"),
    supabase
      .from("exercise_programs")
      .select("id, start_date, end_date, status")
      .eq("patient_id", user.id)
      .eq("status", "active")
      .limit(1),
    supabase
      .from("exercise_completions")
      .select("completed_at, program_exercise_id")
      .eq("patient_id", user.id)
      .gte("completed_at", thirtyDaysAgo.toISOString()),
  ]);

  return (
    <KspeLayout role="patient">
      <div className="kspe-content">
        <SectionBanner title="Ma progression" className="mt-2" />
        <ProgressionCharts
          sessions={(sessions ?? []) as { date: string; eva: number | null }[]}
          completions={(completions ?? []) as { completed_at: string }[]}
          programStartDate={programs?.[0]?.start_date}
          programEndDate={programs?.[0]?.end_date}
        />
      </div>
    </KspeLayout>
  );
}
