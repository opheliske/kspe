import type { ExerciseCompletion, ProgramExercise } from "@/types/database";

export interface AdherenceData {
  rate: number;
  completedCount: number;
  totalCount: number;
  byDay: Record<string, number>;
}

export function calculateAdherence(
  programExercises: ProgramExercise[],
  completions: ExerciseCompletion[],
  startDate: string,
  endDate: string
): AdherenceData {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const today = new Date();
  const effectiveEnd = end < today ? end : today;

  const totalDays = Math.max(
    1,
    Math.floor((effectiveEnd.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
  );

  const totalExpected = programExercises.length * totalDays;
  const completedIds = new Set(completions.map((c) => c.program_exercise_id));
  const completedCount = completedIds.size;

  const byDay: Record<string, number> = {};
  for (const completion of completions) {
    const day = completion.completed_at.slice(0, 10);
    byDay[day] = (byDay[day] ?? 0) + 1;
  }

  const rate = totalExpected === 0 ? 0 : Math.min(100, Math.round((completedCount / totalExpected) * 100));

  return { rate, completedCount, totalCount: totalExpected, byDay };
}

export function getTodayExercises(
  programExercises: ProgramExercise[],
  completions: ExerciseCompletion[]
): { exercise: ProgramExercise; completed: boolean }[] {
  const today = new Date().toISOString().slice(0, 10);
  const todayCompletions = new Set(
    completions
      .filter((c) => c.completed_at.slice(0, 10) === today)
      .map((c) => c.program_exercise_id)
  );

  return programExercises.map((pe) => ({
    exercise: pe,
    completed: todayCompletions.has(pe.id),
  }));
}
