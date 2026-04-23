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

const registrationSchema = z.object({
  first_name: z.string().min(1, "Prénom requis"),
  last_name: z.string().min(1, "Nom requis"),
  birth_date: z.string().min(1, "Date de naissance requise"),
  email: z.string().email("Adresse e-mail invalide"),
  phone: z.string().optional(),
  password: z.string().min(12, "12 caractères minimum"),
  kine_code: z.string().optional(),
  consent_rgpd: z.literal(true, {
    errorMap: () => ({ message: "Vous devez accepter la politique de confidentialité" }),
  }),
  consent_charter: z.literal(true, {
    errorMap: () => ({ message: "Vous devez accepter la charte du cabinet" }),
  }),
});

type RegistrationForm = z.infer<typeof registrationSchema>;

function PasswordStrength({ password }: { password: string }) {
  const length = password.length;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const score = [length >= 12, hasUpper, hasLower, hasNumber, hasSpecial].filter(Boolean).length;

  const labels = ["", "Trop court", "Faible", "Acceptable", "Bon", "Excellent"];
  const colors = ["", "bg-red-400", "bg-orange-400", "bg-yellow-400", "bg-kspe-free", "bg-kspe-free"];

  if (!password) return null;
  return (
    <div className="mt-1.5 flex items-center gap-2">
      <div className="flex gap-0.5 flex-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${i <= score ? colors[score] : "bg-kspe-band"}`}
          />
        ))}
      </div>
      <span className="text-xs text-kspe-muted">{labels[score]}</span>
    </div>
  );
}

export default function InscriptionPage() {
  const router = useRouter();
  const supabase = createClient();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegistrationForm>({
    resolver: zodResolver(registrationSchema),
  });

  const password = watch("password", "");

  async function onSubmit(data: RegistrationForm) {
    setLoading(true);
    setError(null);
    try {
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          emailRedirectTo: `${window.location.origin}/verification-email`,
          data: {
            first_name: data.first_name,
            last_name: data.last_name,
          },
        },
      });
      if (signUpError) throw signUpError;
      if (!authData.user) throw new Error("Erreur lors de la création du compte.");

      // Create profile
      await supabase.from("profiles").insert({
        id: authData.user.id,
        role: "patient",
        first_name: data.first_name,
        last_name: data.last_name,
        phone: data.phone || null,
      });

      // Create patient profile
      await supabase.from("patient_profiles").insert({
        user_id: authData.user.id,
        birth_date: data.birth_date,
        status: data.kine_code ? "active" : "unlinked",
        consent_rgpd_at: new Date().toISOString(),
        consent_charter_at: new Date().toISOString(),
      });

      // Link to kine if code provided
      if (data.kine_code) {
        await supabase.rpc("link_patient_to_kine", { p_cabinet_code: data.kine_code });
      }

      router.push("/verification-email");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur lors de l'inscription.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="kspe-page">
      <KspeBanner subtitle="Créer mon espace patient" />
      <div className="kspe-content pb-8">
        <h1 className="font-playfair text-xl font-bold text-kspe-brown mt-4 mb-1">
          Inscription
        </h1>
        <p className="text-sm text-kspe-muted font-lora italic mb-6">
          Vos données sont protégées et hébergées en France.
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-[10px] px-4 py-3 mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-lora font-medium text-kspe-ink mb-1" htmlFor="first_name">Prénom</label>
              <input id="first_name" type="text" className="kspe-input" {...register("first_name")} />
              {errors.first_name && <p className="text-xs text-red-600 mt-1">{errors.first_name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-lora font-medium text-kspe-ink mb-1" htmlFor="last_name">Nom</label>
              <input id="last_name" type="text" className="kspe-input" {...register("last_name")} />
              {errors.last_name && <p className="text-xs text-red-600 mt-1">{errors.last_name.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-lora font-medium text-kspe-ink mb-1" htmlFor="birth_date">Date de naissance</label>
            <input id="birth_date" type="date" className="kspe-input" {...register("birth_date")} />
            {errors.birth_date && <p className="text-xs text-red-600 mt-1">{errors.birth_date.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-lora font-medium text-kspe-ink mb-1" htmlFor="email">Adresse e-mail</label>
            <input id="email" type="email" autoComplete="email" className="kspe-input" {...register("email")} />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-lora font-medium text-kspe-ink mb-1" htmlFor="phone">Téléphone <span className="text-kspe-muted text-xs">(optionnel)</span></label>
            <input id="phone" type="tel" autoComplete="tel" className="kspe-input" {...register("phone")} />
          </div>

          <div>
            <label className="block text-sm font-lora font-medium text-kspe-ink mb-1" htmlFor="password">Mot de passe</label>
            <input id="password" type="password" autoComplete="new-password" className="kspe-input" {...register("password")} />
            <PasswordStrength password={password} />
            {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-lora font-medium text-kspe-ink mb-1" htmlFor="kine_code">
              Code kinésithérapeute <span className="text-kspe-muted text-xs">(optionnel — fourni par votre kiné)</span>
            </label>
            <input id="kine_code" type="text" className="kspe-input" {...register("kine_code")} />
          </div>

          <div className="flex flex-col gap-3 mt-2">
            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" className="mt-0.5 accent-kspe-primary" {...register("consent_rgpd")} />
              <span className="text-xs font-lora text-kspe-ink">
                J&apos;accepte la{" "}
                <Link href="/politique-confidentialite" className="text-kspe-caramel hover:underline">
                  politique de confidentialité
                </Link>{" "}
                et le traitement de mes données personnelles de santé conformément au RGPD.
              </span>
            </label>
            {errors.consent_rgpd && <p className="text-xs text-red-600">{errors.consent_rgpd.message}</p>}

            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" className="mt-0.5 accent-kspe-primary" {...register("consent_charter")} />
              <span className="text-xs font-lora text-kspe-ink">
                J&apos;accepte la charte du cabinet KSPÉ.
              </span>
            </label>
            {errors.consent_charter && <p className="text-xs text-red-600">{errors.consent_charter.message}</p>}
          </div>

          <button type="submit" className="kspe-btn-primary w-full mt-2" disabled={loading}>
            {loading ? "Création du compte…" : "Créer mon compte"}
          </button>

          <p className="text-center text-sm font-lora text-kspe-muted">
            Déjà un compte ?{" "}
            <Link href="/login" className="text-kspe-caramel hover:underline">
              Se connecter
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
