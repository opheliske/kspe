import { describe, it, expect } from "vitest";
import { calculateAdherence, getTodayExercises } from "@/lib/utils/adherence";
import type { ExerciseCompletion, ProgramExercise } from "@/types/database";

const makeExercise = (id: string): ProgramExercise => ({
  id,
  program_id: "prog-1",
  exercise_id: "ex-1",
  sets: 3,
  reps: 10,
  duration_sec: null,
  frequency: "1x/jour",
  notes: null,
});

const makeCompletion = (id: string, programExerciseId: string, date: string): ExerciseCompletion => ({
  id,
  program_exercise_id: programExerciseId,
  patient_id: "patient-1",
  completed_at: `${date}T10:00:00Z`,
  pain_eva: null,
  difficulty: null,
  note: null,
});

describe("calculateAdherence", () => {
  it("returns 0 when no exercises", () => {
    const result = calculateAdherence([], [], "2026-01-01", "2026-01-07");
    expect(result.rate).toBe(0);
  });

  it("returns 100 when all exercises completed", () => {
    const exercises = [makeExercise("e1")];
    const today = new Date().toISOString().slice(0, 10);
    const completions = [makeCompletion("c1", "e1", today)];
    const result = calculateAdherence(exercises, completions, today, today);
    expect(result.rate).toBe(100);
  });

  it("calculates partial adherence correctly", () => {
    const exercises = [makeExercise("e1"), makeExercise("e2")];
    const today = new Date().toISOString().slice(0, 10);
    const completions = [makeCompletion("c1", "e1", today)];
    const result = calculateAdherence(exercises, completions, today, today);
    expect(result.rate).toBe(50);
  });

  it("groups completions by day", () => {
    const exercises = [makeExercise("e1")];
    const completions = [
      makeCompletion("c1", "e1", "2026-04-01"),
      makeCompletion("c2", "e1", "2026-04-02"),
    ];
    const result = calculateAdherence(exercises, completions, "2026-04-01", "2026-04-30");
    expect(result.byDay["2026-04-01"]).toBe(1);
    expect(result.byDay["2026-04-02"]).toBe(1);
  });
});

describe("getTodayExercises", () => {
  it("marks exercises as completed if completed today", () => {
    const today = new Date().toISOString().slice(0, 10);
    const exercises = [makeExercise("e1"), makeExercise("e2")];
    const completions = [makeCompletion("c1", "e1", today)];
    const result = getTodayExercises(exercises, completions);
    expect(result[0].completed).toBe(true);
    expect(result[1].completed).toBe(false);
  });

  it("does not mark exercises completed from yesterday", () => {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const exercises = [makeExercise("e1")];
    const completions = [makeCompletion("c1", "e1", yesterday)];
    const result = getTodayExercises(exercises, completions);
    expect(result[0].completed).toBe(false);
  });
});
