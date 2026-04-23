"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { KspeBanner } from "@/components/kspe/KspeBanner";
import { ArrowLeft } from "lucide-react";

const schema = z.object({
  preferred_date: z.string().min(1, "Date requise"),
  preferred_period: z.enum(["morning", "afternoon", "evening", "any"]),
  reason: z.string().optional(),
  duration_min: z.coerce.number().min(15).max(90),
});

type Form = z.infer<typeof schema>;

const PERIODS = [
  { value: "morning", label: "Matin" },
  { value: "afternoon", label: "Après-midi" },
  { value: "evening", label: "Soir" },
  { value: "any", label: "Indifférent" },
] as const;

export default function DemanderRdvPage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { preferred_period: "any", duration_min: 30 },
  });

  const period = watch("preferred_period");

  async function onSubmit(data: Form) {
    setLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");

      const { data: patient } = await supabase
        .from("patient_profiles")
        .select("kine_id")
        .eq("user_id", user.id)
        .single();

      if (!patient?.kine_id) throw new Error("Aucun kinésithérapeute lié à votre compte.");

      const { error: insertError } = await supabase.from("appointment_requests").insert({
        patient_id: user.id,
        kine_id: patient.kine_id,
        preferred_date: data.preferred_date,
        preferred_period: data.preferred_period,
        reason: data.reason || null,
        duration_min: data.duration_min,
        status: "pending",
      });

      if (insertError) throw insertError;
      router.push("/espace/rdv");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur lors de la demande.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="kspe-page">
      <KspeBanner subtitle="Demande de rendez-vous" />
      <div className="kspe-content pb-8">
        <div className="flex items-center gap-2 mt-2 mb-4">
          <Link href="/espace/rdv" className="text-kspe-muted hover:text-kspe-ink">
            <ArrowLeft size={20} />
          </Link>
          <div className="kspe-section-banner flex-1">Nouvelle demande</div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-[10px] px-4 py-3 mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-lora font-medium mb-1">Date souhaitée</label>
            <input type="date" className="kspe-input" min={new Date().toISOString().slice(0, 10)} {...register("preferred_date")} />
            {errors.preferred_date && <p className="text-xs text-red-600 mt-1">{errors.preferred_date.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-lora font-medium mb-2">Période préférée</label>
            <div className="flex gap-2 flex-wrap">
              {PERIODS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setValue("preferred_period", p.value)}
                  className={`kspe-chip ${period === p.value ? "selected" : ""}`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-lora font-medium mb-1">Durée souhaitée (min)</label>
            <input type="number" min={15} max={90} step={15} className="kspe-input" {...register("duration_min")} />
          </div>

          <div>
            <label className="block text-sm font-lora font-medium mb-1">
              Motif <span className="text-kspe-muted text-xs">(optionnel)</span>
            </label>
            <textarea rows={3} className="kspe-input resize-none" placeholder="Décrivez brièvement le motif de votre consultation…" {...register("reason")} />
          </div>

          <button type="submit" className="kspe-btn-primary w-full mt-2" disabled={loading}>
            {loading ? "Envoi…" : "Envoyer la demande"}
          </button>
        </form>
      </div>
    </div>
  );
}
