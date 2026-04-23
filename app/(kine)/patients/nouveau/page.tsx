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
  first_name: z.string().min(1, "Prénom requis"),
  last_name: z.string().min(1, "Nom requis"),
  birth_date: z.string().min(1, "Date de naissance requise"),
  email: z.string().email("Email invalide"),
  phone: z.string().optional(),
  pathology: z.string().optional(),
  prescriber_name: z.string().optional(),
});

type Form = z.infer<typeof schema>;

export default function NouveauPatientPage() {
  const router = useRouter();
  const supabase = createClient();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(data: Form) {
    setLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");

      // Invite patient via email (Supabase admin invite) — in prod use server action
      // For now, create a placeholder profile linked to the kine
      // Patient will complete registration via invitation email
      const tempId = crypto.randomUUID();

      // In real prod: use supabase admin.auth.inviteUserByEmail via server action
      // Here we show the pattern and store the invitation intent
      const { error: inviteError } = await supabase
        .from("patient_profiles")
        .insert({
          user_id: tempId,
          birth_date: data.birth_date,
          kine_id: user.id,
          status: "unlinked",
          pathology: data.pathology || null,
          prescriber_name: data.prescriber_name || null,
          consent_rgpd_at: new Date().toISOString(),
          consent_charter_at: new Date().toISOString(),
        });

      if (inviteError) throw inviteError;

      router.push("/patients");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur lors de la création.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="kspe-page">
      <KspeBanner subtitle="Espace kinésithérapeute" />
      <div className="kspe-content">
        <div className="flex items-center gap-2 mt-2 mb-4">
          <Link href="/patients" className="text-kspe-muted hover:text-kspe-ink">
            <ArrowLeft size={20} />
          </Link>
          <SectionBanner title="Nouveau patient" className="flex-1 mb-0" />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-[10px] px-4 py-3 mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-lora font-medium mb-1" htmlFor="first_name">Prénom</label>
              <input id="first_name" type="text" className="kspe-input" {...register("first_name")} />
              {errors.first_name && <p className="text-xs text-red-600 mt-1">{errors.first_name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-lora font-medium mb-1" htmlFor="last_name">Nom</label>
              <input id="last_name" type="text" className="kspe-input" {...register("last_name")} />
              {errors.last_name && <p className="text-xs text-red-600 mt-1">{errors.last_name.message}</p>}
            </div>
          </div>
          <div>
            <label className="block text-sm font-lora font-medium mb-1" htmlFor="birth_date">Date de naissance</label>
            <input id="birth_date" type="date" className="kspe-input" {...register("birth_date")} />
            {errors.birth_date && <p className="text-xs text-red-600 mt-1">{errors.birth_date.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-lora font-medium mb-1" htmlFor="email">E-mail du patient</label>
            <input id="email" type="email" className="kspe-input" {...register("email")} />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-lora font-medium mb-1" htmlFor="phone">Téléphone</label>
            <input id="phone" type="tel" className="kspe-input" {...register("phone")} />
          </div>
          <div>
            <label className="block text-sm font-lora font-medium mb-1" htmlFor="pathology">Pathologie principale</label>
            <input id="pathology" type="text" className="kspe-input" {...register("pathology")} />
          </div>
          <div>
            <label className="block text-sm font-lora font-medium mb-1" htmlFor="prescriber_name">Prescripteur</label>
            <input id="prescriber_name" type="text" className="kspe-input" {...register("prescriber_name")} />
          </div>
          <button type="submit" className="kspe-btn-primary w-full mt-2" disabled={loading}>
            {loading ? "Création…" : "Créer le dossier patient"}
          </button>
        </form>
      </div>
    </div>
  );
}
