"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { KspeBanner } from "@/components/kspe/KspeBanner";
import { SectionBanner } from "@/components/kspe/SectionBanner";
import { ArrowLeft } from "lucide-react";
import type { Resource } from "@/types/database";

const schema = z.object({
  patient_id: z.string().min(1, "Patient requis"),
  start_at: z.string().min(1, "Date et heure requises"),
  duration_min: z.coerce.number().min(15).max(180),
  reason: z.string().optional(),
  resource_id: z.string().optional(),
});

type Form = z.infer<typeof schema>;

export default function NouveauRdvPage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { duration_min: 45 },
  });

  const startAt = watch("start_at");
  const durationMin = watch("duration_min");

  const { data: patients } = useQuery({
    queryKey: ["patients-list"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data } = await supabase
        .from("patient_profiles")
        .select("user_id, profile:profiles!patient_profiles_user_id_fkey(first_name, last_name)")
        .eq("kine_id", user.id)
        .eq("status", "active");
      return data ?? [];
    },
  });

  const { data: availableResources } = useQuery({
    queryKey: ["available-resources", startAt, durationMin],
    enabled: !!startAt && !!durationMin,
    queryFn: async () => {
      if (!startAt) return [];
      const start = new Date(startAt).toISOString();
      const end = new Date(new Date(startAt).getTime() + durationMin * 60000).toISOString();

      const { data: resources } = await supabase.from("resources").select("*");
      const { data: conflictingBookings } = await supabase
        .from("resource_bookings")
        .select("resource_id")
        .lte("start_at", end)
        .gte("end_at", start);

      const busyIds = new Set(conflictingBookings?.map((b) => b.resource_id) ?? []);
      return (resources ?? []).filter((r) => !busyIds.has(r.id)) as Resource[];
    },
  });

  async function onSubmit(data: Form) {
    setLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");

      const { data: appt, error: apptError } = await supabase
        .from("appointments")
        .insert({
          patient_id: data.patient_id,
          kine_id: user.id,
          start_at: new Date(data.start_at).toISOString(),
          duration_min: data.duration_min,
          reason: data.reason || null,
          status: "confirmed",
        })
        .select()
        .single();

      if (apptError || !appt) throw apptError ?? new Error("Erreur création RDV");

      // Book resource if selected
      if (data.resource_id) {
        const end = new Date(new Date(data.start_at).getTime() + data.duration_min * 60000).toISOString();
        await supabase.from("resource_bookings").insert({
          resource_id: data.resource_id,
          kine_id: user.id,
          appointment_id: appt.id,
          start_at: new Date(data.start_at).toISOString(),
          end_at: end,
        });
      }

      router.push("/agenda");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur lors de la création du RDV.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="kspe-page">
      <KspeBanner subtitle="Espace kinésithérapeute" />
      <div className="kspe-content pb-8">
        <div className="flex items-center gap-2 mt-2 mb-4">
          <Link href="/agenda" className="text-kspe-muted hover:text-kspe-ink">
            <ArrowLeft size={20} />
          </Link>
          <SectionBanner title="Nouveau rendez-vous" className="flex-1 mb-0" />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-[10px] px-4 py-3 mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-lora font-medium mb-1">Patient</label>
            <select className="kspe-input" {...register("patient_id")}>
              <option value="">Sélectionner un patient…</option>
              {patients?.map((p) => (
                <option key={p.user_id} value={p.user_id}>
                  {(p.profile as unknown as { first_name: string; last_name: string } | null)?.first_name} {(p.profile as unknown as { first_name: string; last_name: string } | null)?.last_name}
                </option>
              ))}
            </select>
            {errors.patient_id && <p className="text-xs text-red-600 mt-1">{errors.patient_id.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-lora font-medium mb-1">Date et heure</label>
              <input type="datetime-local" className="kspe-input" {...register("start_at")} />
              {errors.start_at && <p className="text-xs text-red-600 mt-1">{errors.start_at.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-lora font-medium mb-1">Durée (min)</label>
              <input type="number" min={15} max={180} step={15} className="kspe-input" {...register("duration_min")} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-lora font-medium mb-1">Motif</label>
            <input type="text" className="kspe-input" {...register("reason")} />
          </div>

          {/* Resource suggestion */}
          {availableResources && availableResources.length > 0 && (
            <div>
              <label className="block text-sm font-lora font-medium mb-2">
                Ressource disponible <span className="text-kspe-muted text-xs">(optionnel)</span>
              </label>
              <select className="kspe-input" {...register("resource_id")}>
                <option value="">Aucune ressource</option>
                {availableResources.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} — {r.location}
                  </option>
                ))}
              </select>
              <p className="text-xs text-kspe-free mt-1">
                {availableResources.length} ressource(s) libre(s) sur ce créneau
              </p>
            </div>
          )}

          <button type="submit" className="kspe-btn-primary w-full mt-2" disabled={loading}>
            {loading ? "Création…" : "Créer le rendez-vous"}
          </button>
        </form>
      </div>
    </div>
  );
}
