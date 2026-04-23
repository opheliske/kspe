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
import { SectionBanner } from "@/components/kspe/SectionBanner";
import { ArrowLeft } from "lucide-react";

const schema = z.object({
  name: z.string().min(1, "Nom requis"),
  body_zone: z.string().min(1, "Zone corporelle requise"),
  description: z.string().optional(),
  consignes: z.string().optional(),
  vimeo_url: z.string().url("URL invalide").optional().or(z.literal("")),
  level: z.enum(["débutant", "intermédiaire", "avancé"]),
});

type Form = z.infer<typeof schema>;

const BODY_ZONES = ["Épaule", "Genou", "Rachis", "Cheville", "Coude", "Hanche", "Cheville & Pied", "Dos", "Abdominaux", "Cervical"];

export default function NouvelExercicePage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { level: "débutant" },
  });

  async function onSubmit(data: Form) {
    setLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");

      const { error: insertError } = await supabase.from("exercises").insert({
        name: data.name,
        body_zone: data.body_zone,
        description: data.description || null,
        consignes: data.consignes || null,
        vimeo_url: data.vimeo_url || null,
        level: data.level,
        created_by: user.id,
      });

      if (insertError) throw insertError;
      router.push("/bibliotheque");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur lors de la création.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="kspe-page">
      <KspeBanner subtitle="Espace kinésithérapeute" />
      <div className="kspe-content pb-8">
        <div className="flex items-center gap-2 mt-2 mb-4">
          <Link href="/bibliotheque" className="text-kspe-muted hover:text-kspe-ink">
            <ArrowLeft size={20} />
          </Link>
          <SectionBanner title="Nouvel exercice" className="flex-1 mb-0" />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-[10px] px-4 py-3 mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-lora font-medium mb-1">Nom de l&apos;exercice</label>
            <input type="text" className="kspe-input" {...register("name")} />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-lora font-medium mb-1">Zone corporelle</label>
            <select className="kspe-input" {...register("body_zone")}>
              <option value="">Sélectionner…</option>
              {BODY_ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
            </select>
            {errors.body_zone && <p className="text-xs text-red-600 mt-1">{errors.body_zone.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-lora font-medium mb-1">Niveau</label>
            <div className="flex gap-2">
              {(["débutant", "intermédiaire", "avancé"] as const).map((l) => (
                <label key={l} className="flex items-center gap-1.5 cursor-pointer">
                  <input type="radio" value={l} className="accent-kspe-primary" {...register("level")} />
                  <span className="text-sm font-lora capitalize">{l}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-lora font-medium mb-1">Description</label>
            <textarea rows={3} className="kspe-input resize-none" {...register("description")} />
          </div>

          <div>
            <label className="block text-sm font-lora font-medium mb-1">Consignes pour le patient</label>
            <textarea rows={4} className="kspe-input resize-none" placeholder="Instructions pas à pas…" {...register("consignes")} />
          </div>

          <div>
            <label className="block text-sm font-lora font-medium mb-1">
              Lien vidéo Vimeo / YouTube (unlisted)
            </label>
            <input type="url" className="kspe-input" placeholder="https://vimeo.com/..." {...register("vimeo_url")} />
            {errors.vimeo_url && <p className="text-xs text-red-600 mt-1">{errors.vimeo_url.message}</p>}
          </div>

          <button type="submit" className="kspe-btn-primary w-full mt-2" disabled={loading}>
            {loading ? "Création…" : "Créer l'exercice"}
          </button>
        </form>
      </div>
    </div>
  );
}
