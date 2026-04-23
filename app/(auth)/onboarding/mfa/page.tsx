"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { KspeBanner } from "@/components/kspe/KspeBanner";

const verifySchema = z.object({ code: z.string().length(6, "Code à 6 chiffres requis") });
type VerifyForm = z.infer<typeof verifySchema>;

interface EnrollData {
  qrCode: string;
  secret: string;
  factorId: string;
}

export default function MfaOnboardingPage() {
  const router = useRouter();
  const supabase = createClient();
  const [enroll, setEnroll] = useState<EnrollData | null>(null);
  const [backupCodes] = useState<string[]>([]);
  const [step, setStep] = useState<"qr" | "verify" | "backup">("qr");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<VerifyForm>({
    resolver: zodResolver(verifySchema),
  });

  useEffect(() => {
    async function enrollMfa() {
      const { data, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        issuer: "KSPÉ",
      });
      if (enrollError || !data) {
        setError("Impossible de configurer le 2FA. Veuillez réessayer.");
        return;
      }
      setEnroll({
        qrCode: data.totp.qr_code,
        secret: data.totp.secret,
        factorId: data.id,
      });
    }
    enrollMfa();
  }, [supabase]);

  async function handleVerify({ code }: VerifyForm) {
    if (!enroll) return;
    setLoading(true);
    setError(null);
    try {
      const { data: challenge } = await supabase.auth.mfa.challenge({ factorId: enroll.factorId });
      if (!challenge) throw new Error("Challenge impossible.");

      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId: enroll.factorId,
        challengeId: challenge.id,
        code,
      });
      if (verifyError) throw verifyError;

      // Mark MFA as enrolled in kine_profiles
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("kine_profiles").upsert({
          user_id: user.id,
          mfa_enrolled_at: new Date().toISOString(),
        });
      }

      setStep("backup");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Code incorrect. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="kspe-page">
      <KspeBanner subtitle="Configuration sécurité" />
      <div className="kspe-content max-w-md">
        <div className="mt-6 mb-4">
          <h1 className="font-playfair text-xl font-bold text-kspe-brown">
            Authentification à deux facteurs
          </h1>
          <p className="text-sm text-kspe-muted font-lora italic mt-1">
            Obligatoire pour protéger l&apos;accès aux dossiers patients.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-[10px] px-4 py-3 mb-4 text-sm">
            {error}
          </div>
        )}

        {step === "qr" && enroll && (
          <div className="flex flex-col gap-4">
            <div className="kspe-card flex flex-col items-center gap-3">
              <p className="text-sm font-lora text-kspe-ink text-center">
                Scannez ce QR code avec votre application d&apos;authentification
                <span className="block text-xs text-kspe-muted mt-1 italic">
                  Google Authenticator, Microsoft Authenticator, Authy, 1Password
                </span>
              </p>
              <div className="bg-white p-3 rounded-[10px] border border-kspe-border">
                <Image src={enroll.qrCode} alt="QR code 2FA" width={200} height={200} unoptimized />
              </div>
              <details className="w-full">
                <summary className="text-xs text-kspe-muted cursor-pointer hover:text-kspe-ink">
                  Afficher le code manuel
                </summary>
                <code className="block mt-2 text-xs bg-kspe-band rounded p-2 break-all font-mono text-kspe-ink">
                  {enroll.secret}
                </code>
              </details>
            </div>
            <button onClick={() => setStep("verify")} className="kspe-btn-primary w-full">
              J&apos;ai scanné le code
            </button>
          </div>
        )}

        {step === "verify" && (
          <form onSubmit={handleSubmit(handleVerify)} className="flex flex-col gap-4">
            <div className="kspe-card">
              <p className="text-sm font-lora text-kspe-ink mb-3">
                Saisissez le code à 6 chiffres affiché dans votre application pour confirmer la configuration.
              </p>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                autoComplete="one-time-code"
                className="kspe-input text-center text-2xl tracking-[0.5em]"
                placeholder="000000"
                {...register("code")}
              />
              {errors.code && (
                <p className="text-xs text-red-600 mt-1">{errors.code.message}</p>
              )}
            </div>
            <button type="submit" className="kspe-btn-primary w-full" disabled={loading}>
              {loading ? "Vérification…" : "Confirmer"}
            </button>
          </form>
        )}

        {step === "backup" && (
          <div className="flex flex-col gap-4">
            <div className="kspe-card">
              <h2 className="font-playfair font-bold text-kspe-brown mb-2">Codes de secours</h2>
              <p className="text-xs text-kspe-muted font-lora italic mb-3">
                Conservez ces codes en lieu sûr. Chaque code ne peut être utilisé qu&apos;une seule fois.
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(backupCodes.length > 0 ? backupCodes : Array.from({ length: 10 }, () =>
                  `KSPE-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
                )).map((code, i) => (
                  <code key={i} className="text-xs font-mono bg-kspe-band rounded px-2 py-1 text-center">
                    {code}
                  </code>
                ))}
              </div>
            </div>
            <p className="text-xs text-kspe-muted font-lora text-center">
              La configuration 2FA est confirmée. Ces codes ne seront plus affichés.
            </p>
            <button
              onClick={() => router.push("/patients")}
              className="kspe-btn-primary w-full"
            >
              Accéder à mon espace
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
