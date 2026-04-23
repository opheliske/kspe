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

const loginSchema = z.object({
  email: z.string().email("Adresse e-mail invalide"),
  password: z.string().min(1, "Mot de passe requis"),
});

const totpSchema = z.object({
  code: z.string().length(6, "Code à 6 chiffres"),
});

type LoginForm = z.infer<typeof loginSchema>;
type TotpForm = z.infer<typeof totpSchema>;

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [step, setStep] = useState<"credentials" | "totp">("credentials");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });
  const totpForm = useForm<TotpForm>({ resolver: zodResolver(totpSchema) });

  async function handleLogin({ email, password }: LoginForm) {
    setLoading(true);
    setError(null);
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) throw signInError;

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profile?.role === "patient") {
        router.push("/espace");
        return;
      }

      // For kine: check if MFA is enrolled
      const { data: factors } = await supabase.auth.mfa.listFactors();
      if (factors?.totp && factors.totp.length > 0) {
        setStep("totp");
      } else {
        router.push("/onboarding/mfa");
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Identifiants incorrects.");
    } finally {
      setLoading(false);
    }
  }

  async function handleTotp({ code }: TotpForm) {
    setLoading(true);
    setError(null);
    try {
      const { data: factors } = await supabase.auth.mfa.listFactors();
      const totpFactor = factors?.totp?.[0];
      if (!totpFactor) throw new Error("Aucun facteur TOTP trouvé.");

      const { data: challenge } = await supabase.auth.mfa.challenge({ factorId: totpFactor.id });
      if (!challenge) throw new Error("Impossible de créer le challenge.");

      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId: totpFactor.id,
        challengeId: challenge.id,
        code,
      });
      if (verifyError) throw verifyError;

      router.push("/patients");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Code incorrect.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="kspe-page">
      <KspeBanner subtitle="Espace professionnel" />
      <div className="kspe-content flex flex-col justify-center min-h-[80vh]">
        <h1 className="font-playfair text-2xl font-bold text-kspe-brown mb-1 text-center">
          {step === "credentials" ? "Connexion" : "Authentification à deux facteurs"}
        </h1>
        <p className="text-sm text-kspe-muted text-center mb-8 font-lora italic">
          {step === "credentials"
            ? "Espace réservé aux kinésithérapeutes"
            : "Saisissez le code de votre application d'authentification"}
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-[10px] px-4 py-3 mb-4 text-sm font-lora">
            {error}
          </div>
        )}

        {step === "credentials" ? (
          <form onSubmit={loginForm.handleSubmit(handleLogin)} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-lora font-medium text-kspe-ink mb-1" htmlFor="email">
                Adresse e-mail
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className="kspe-input"
                {...loginForm.register("email")}
              />
              {loginForm.formState.errors.email && (
                <p className="text-xs text-red-600 mt-1">{loginForm.formState.errors.email.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-lora font-medium text-kspe-ink mb-1" htmlFor="password">
                Mot de passe
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                className="kspe-input"
                {...loginForm.register("password")}
              />
              {loginForm.formState.errors.password && (
                <p className="text-xs text-red-600 mt-1">{loginForm.formState.errors.password.message}</p>
              )}
            </div>
            <button type="submit" className="kspe-btn-primary w-full mt-2" disabled={loading}>
              {loading ? "Connexion…" : "Se connecter"}
            </button>
            <div className="flex justify-between text-sm font-lora">
              <Link href="/mot-de-passe-oublie" className="text-kspe-caramel hover:underline">
                Mot de passe oublié ?
              </Link>
              <Link href="/inscription" className="text-kspe-caramel hover:underline">
                Créer un compte patient
              </Link>
            </div>
          </form>
        ) : (
          <form onSubmit={totpForm.handleSubmit(handleTotp)} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-lora font-medium text-kspe-ink mb-1" htmlFor="totp-code">
                Code à 6 chiffres
              </label>
              <input
                id="totp-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                autoComplete="one-time-code"
                className="kspe-input text-center text-xl tracking-[0.5em]"
                {...totpForm.register("code")}
              />
              {totpForm.formState.errors.code && (
                <p className="text-xs text-red-600 mt-1">{totpForm.formState.errors.code.message}</p>
              )}
            </div>
            <button type="submit" className="kspe-btn-primary w-full" disabled={loading}>
              {loading ? "Vérification…" : "Valider"}
            </button>
            <button
              type="button"
              onClick={() => setStep("credentials")}
              className="text-sm text-kspe-muted hover:underline text-center font-lora"
            >
              Retour
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
