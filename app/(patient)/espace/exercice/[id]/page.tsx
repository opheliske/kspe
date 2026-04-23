"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { KspeBanner } from "@/components/kspe/KspeBanner";
import { ArrowLeft, CheckCircle } from "lucide-react";
import type { Difficulty } from "@/types/database";

const DIFFICULTY_OPTIONS: { value: Difficulty; label: string }[] = [
  { value: "easy", label: "Facile" },
  { value: "correct", label: "Correct" },
  { value: "hard", label: "Difficile" },
];

export default function ExerciceDetailPage() {
  const { id: programExerciseId } = useParams<{ id: string }>();
  const router = useRouter();
  const supabase = createClient();
  const queryClient = useQueryClient();

  const [painEva, setPainEva] = useState(0);
  const [difficulty, setDifficulty] = useState<Difficulty>("correct");
  const [note, setNote] = useState("");
  const [validated, setValidated] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["program-exercise", programExerciseId],
    queryFn: async () => {
      const { data } = await supabase
        .from("program_exercises")
        .select("*, exercise:exercises(*)")
        .eq("id", programExerciseId)
        .single();
      return data;
    },
  });

  const validateMutation = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");

      const { error } = await supabase.from("exercise_completions").insert({
        program_exercise_id: programExerciseId,
        patient_id: user.id,
        pain_eva: painEva,
        difficulty,
        note: note || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setValidated(true);
      queryClient.invalidateQueries({ queryKey: ["exercises-today"] });
      setTimeout(() => router.push("/espace"), 1500);
    },
  });

  if (isLoading) {
    return (
      <div className="kspe-page">
        <KspeBanner />
        <div className="kspe-content flex items-center justify-center min-h-[70vh]">
          <p className="text-kspe-muted font-lora">Chargement…</p>
        </div>
      </div>
    );
  }

  const exercise = data?.exercise;

  if (validated) {
    return (
      <div className="kspe-page">
        <KspeBanner />
        <div className="kspe-content flex flex-col items-center justify-center min-h-[70vh] text-center">
          <CheckCircle size={52} className="text-kspe-free mb-4" />
          <h1 className="font-playfair text-xl font-bold text-kspe-brown">Exercice validé !</h1>
          <p className="text-sm font-lora text-kspe-muted mt-2">Retour à votre programme…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="kspe-page">
      <KspeBanner subtitle="Mon exercice" />
      <div className="kspe-content pb-8">
        <div className="flex items-center gap-2 mt-2 mb-4">
          <Link href="/espace" className="text-kspe-muted hover:text-kspe-ink">
            <ArrowLeft size={20} />
          </Link>
        </div>

        {exercise && (
          <>
            <div className="kspe-card mb-4">
              <h1 className="font-playfair font-bold text-kspe-brown text-lg mb-1">{exercise.name}</h1>
              <p className="text-xs text-kspe-caramel mb-2">{exercise.body_zone} — {exercise.level}</p>
              {exercise.description && (
                <p className="text-sm font-lora text-kspe-ink mb-2">{exercise.description}</p>
              )}
              <div className="flex gap-4 text-sm font-lora font-medium text-kspe-brown">
                <span>{data?.sets} séries</span>
                {data?.reps && <span>× {data.reps} répétitions</span>}
                {data?.duration_sec && <span>{data.duration_sec}s</span>}
                <span>{data?.frequency}</span>
              </div>
            </div>

            {exercise.consignes && (
              <div className="kspe-card mb-4">
                <p className="text-xs text-kspe-muted font-lora mb-1">Consignes</p>
                <p className="text-sm font-lora text-kspe-ink">{exercise.consignes}</p>
              </div>
            )}

            {exercise.vimeo_url && (
              <div className="kspe-card mb-4">
                <p className="text-xs text-kspe-muted font-lora mb-2">Vidéo démo</p>
                <div className="aspect-video bg-kspe-band rounded-[6px] flex items-center justify-center">
                  <a
                    href={exercise.vimeo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-kspe-caramel hover:underline font-lora"
                  >
                    Voir la vidéo
                  </a>
                </div>
              </div>
            )}
          </>
        )}

        {/* Validation form */}
        <div className="kspe-section-banner mb-3">Valider l&apos;exercice</div>

        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-lora font-medium mb-1">
              Douleur ressentie : {painEva}/10
            </label>
            <input
              type="range"
              min={0}
              max={10}
              value={painEva}
              onChange={(e) => setPainEva(Number(e.target.value))}
              className="w-full accent-kspe-primary"
            />
            <div className="flex justify-between text-xs text-kspe-muted mt-0.5">
              <span>0 — aucune</span>
              <span>10 — maximale</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-lora font-medium mb-2">Difficulté perçue</label>
            <div className="flex gap-2">
              {DIFFICULTY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDifficulty(opt.value)}
                  className={`kspe-chip flex-1 text-center ${difficulty === opt.value ? "selected" : ""}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-lora font-medium mb-1" htmlFor="note">
              Note <span className="text-kspe-muted text-xs">(optionnelle)</span>
            </label>
            <textarea
              id="note"
              rows={2}
              className="kspe-input resize-none"
              placeholder="Ressentis, remarques…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <button
            onClick={() => validateMutation.mutate()}
            className="kspe-btn-primary w-full"
            disabled={validateMutation.isPending}
          >
            {validateMutation.isPending ? "Validation…" : "Valider l'exercice"}
          </button>
        </div>
      </div>
    </div>
  );
}
