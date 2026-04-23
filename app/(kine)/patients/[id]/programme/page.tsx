"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { KspeBanner } from "@/components/kspe/KspeBanner";
import { SectionBanner } from "@/components/kspe/SectionBanner";
import { ArrowLeft, Check } from "lucide-react";
import type { Exercise } from "@/types/database";

export default function PrescriptionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const supabase = createClient();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 21);
    return d.toISOString().slice(0, 10);
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: exercises } = useQuery({
    queryKey: ["exercises"],
    queryFn: async () => {
      const { data } = await supabase.from("exercises").select("*").order("name");
      return data as Exercise[];
    },
  });

  const filtered = (exercises ?? []).filter((e) =>
    e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.body_zone.toLowerCase().includes(searchQuery.toLowerCase())
  );

  function toggleExercise(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function prescribe() {
    if (selected.size === 0) return;
    setLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");

      const { data: program, error: progError } = await supabase
        .from("exercise_programs")
        .insert({ patient_id: id, kine_id: user.id, start_date: startDate, end_date: endDate, status: "active" })
        .select()
        .single();

      if (progError || !program) throw progError ?? new Error("Erreur création programme");

      const programExercises = Array.from(selected).map((exerciseId) => ({
        program_id: program.id,
        exercise_id: exerciseId,
        sets: 3,
        reps: 10,
        frequency: "1x/jour",
        notes: null,
      }));

      await supabase.from("program_exercises").insert(programExercises);
      router.push(`/patients/${id}?tab=exercices`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur lors de la prescription.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="kspe-page">
      <KspeBanner subtitle="Espace kinésithérapeute" />
      <div className="kspe-content pb-8">
        <div className="flex items-center gap-2 mt-2 mb-4">
          <Link href={`/patients/${id}`} className="text-kspe-muted hover:text-kspe-ink">
            <ArrowLeft size={20} />
          </Link>
          <SectionBanner title="Prescription programme" className="flex-1 mb-0" />
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="block text-xs font-lora font-medium mb-1">Début</label>
            <input type="date" className="kspe-input text-sm" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-lora font-medium mb-1">Fin</label>
            <input type="date" className="kspe-input text-sm" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
        </div>

        <input
          type="search"
          placeholder="Rechercher un exercice…"
          className="kspe-input mb-3"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-[10px] px-4 py-3 mb-3 text-sm">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-2 mb-6">
          {filtered.map((ex) => {
            const isSelected = selected.has(ex.id);
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => toggleExercise(ex.id)}
                className={`kspe-card flex items-center gap-3 text-left transition-colors ${isSelected ? "border-kspe-primary bg-kspe-cream" : ""}`}
              >
                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${isSelected ? "bg-kspe-primary border-kspe-primary" : "border-kspe-border"}`}>
                  {isSelected && <Check size={12} className="text-white" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-lora font-medium text-kspe-ink truncate">{ex.name}</p>
                  <p className="text-xs text-kspe-muted">{ex.body_zone} — {ex.level}</p>
                </div>
              </button>
            );
          })}
        </div>

        {selected.size > 0 && (
          <div className="fixed bottom-20 left-0 right-0 px-4">
            <button
              onClick={prescribe}
              className="kspe-btn-primary w-full max-w-2xl mx-auto block"
              disabled={loading}
            >
              {loading ? "Prescription…" : `Prescrire ${selected.size} exercice${selected.size > 1 ? "s" : ""}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
