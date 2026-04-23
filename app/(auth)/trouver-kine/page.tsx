"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";
import { KspeBanner } from "@/components/kspe/KspeBanner";
import { CheckCircle } from "lucide-react";

const linkSchema = z.object({
  kine_code: z.string().min(1, "Code requis"),
});

type LinkForm = z.infer<typeof linkSchema>;

export default function TrouverKinePage() {
  const router = useRouter();
  const supabase = createClient();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LinkForm>({
    resolver: zodResolver(linkSchema),
  });

  async function onSubmit({ kine_code }: LinkForm) {
    setLoading(true);
    setError(null);
    try {
      const { data } = await supabase.rpc("link_patient_to_kine", { p_cabinet_code: kine_code });
      if (!data?.success) {
        throw new Error(data?.error || "Code introuvable.");
      }
      setSuccess(true);
      setTimeout(() => router.push("/espace"), 2000);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Code introuvable.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="kspe-page">
        <KspeBanner />
        <div className="kspe-content flex flex-col items-center justify-center min-h-[70vh] text-center">
          <CheckCircle size={48} className="text-kspe-free mb-4" />
          <h1 className="font-playfair text-xl font-bold text-kspe-brown">Compte lié avec succès</h1>
          <p className="text-sm font-lora text-kspe-muted mt-2">Vous êtes redirigé vers votre espace…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="kspe-page">
      <KspeBanner subtitle="Trouver mon kinésithérapeute" />
      <div className="kspe-content flex flex-col justify-center min-h-[70vh]">
        <h1 className="font-playfair text-xl font-bold text-kspe-brown mb-2">
          Lier mon compte
        </h1>
        <p className="text-sm font-lora text-kspe-muted italic mb-6">
          Saisissez le code fourni par votre kinésithérapeute lors de votre première consultation.
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-[10px] px-4 py-3 mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-lora font-medium text-kspe-ink mb-1" htmlFor="kine_code">
              Code kinésithérapeute
            </label>
            <input
              id="kine_code"
              type="text"
              className="kspe-input text-center uppercase tracking-widest"
              placeholder="XXXX-XXXX"
              {...register("kine_code")}
            />
            {errors.kine_code && <p className="text-xs text-red-600 mt-1">{errors.kine_code.message}</p>}
          </div>
          <button type="submit" className="kspe-btn-primary w-full" disabled={loading}>
            {loading ? "Recherche…" : "Lier mon compte"}
          </button>
        </form>
      </div>
    </div>
  );
}
