"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { KspeBanner } from "@/components/kspe/KspeBanner";
import { SectionBanner } from "@/components/kspe/SectionBanner";
import { ArrowLeft } from "lucide-react";

const bilanSchema = z.object({
  kind: z.enum(["initial", "reassessment"]),
  anamnesis: z.string().optional(),
  medical_history: z.string().optional(),
  eva_initial: z.coerce.number().min(0).max(10).optional(),
  goals: z.string().optional(),
});

type BilanForm = z.infer<typeof bilanSchema>;

export default function BilanPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, watch } = useForm<BilanForm>({
    resolver: zodResolver(bilanSchema),
    defaultValues: { kind: "initial" },
  });

  const evaValue = watch("eva_initial");

  async function onSubmit(data: BilanForm) {
    setLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");

      const goals = data.goals
        ? data.goals.split("\n").map((g) => g.trim()).filter(Boolean)
        : [];

      const { error: insertError } = await supabase.from("assessments").insert({
        patient_id: id,
        kine_id: user.id,
        kind: data.kind,
        anamnesis: data.anamnesis || null,
        medical_history: data.medical_history || null,
        eva_initial: data.eva_initial ?? null,
        goals,
      });

      if (insertError) throw insertError;
      router.push(`/patients/${id}?tab=bilan`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur lors de l'enregistrement.");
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
          <SectionBanner title="Bilan" className="flex-1 mb-0" />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-[10px] px-4 py-3 mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-lora font-medium mb-1">Type de bilan</label>
            <div className="flex gap-2">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="radio" value="initial" className="accent-kspe-primary" {...register("kind")} />
                <span className="text-sm font-lora">Initial</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="radio" value="reassessment" className="accent-kspe-primary" {...register("kind")} />
                <span className="text-sm font-lora">Réévaluation</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-lora font-medium mb-1" htmlFor="anamnesis">Anamnèse</label>
            <textarea id="anamnesis" rows={4} className="kspe-input resize-none" {...register("anamnesis")} />
          </div>

          <div>
            <label className="block text-sm font-lora font-medium mb-1" htmlFor="medical_history">Antécédents médicaux</label>
            <textarea id="medical_history" rows={3} className="kspe-input resize-none" {...register("medical_history")} />
          </div>

          <div>
            <label className="block text-sm font-lora font-medium mb-1" htmlFor="eva_initial">
              Douleur EVA initiale : {evaValue ?? "—"}/10
            </label>
            <input type="range" id="eva_initial" min={0} max={10} className="w-full accent-kspe-primary" {...register("eva_initial")} />
            <div className="flex justify-between text-xs text-kspe-muted mt-0.5">
              <span>0 — aucune</span>
              <span>10 — maximale</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-lora font-medium mb-1" htmlFor="goals">
              Objectifs thérapeutiques <span className="text-kspe-muted text-xs">(un par ligne)</span>
            </label>
            <textarea id="goals" rows={3} className="kspe-input resize-none" placeholder="Récupérer l'amplitude articulaire&#10;Renforcer la coiffe des rotateurs&#10;Retour au sport en 3 mois" {...register("goals")} />
          </div>

          <button type="submit" className="kspe-btn-primary w-full mt-2" disabled={loading}>
            {loading ? "Enregistrement…" : "Enregistrer le bilan"}
          </button>
        </form>
      </div>
    </div>
  );
}
