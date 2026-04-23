"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { KspeBanner } from "@/components/kspe/KspeBanner";

const schema = z.object({ email: z.string().email("Email invalide") });
type Form = z.infer<typeof schema>;

export default function MotDePasseOubliePage() {
  const supabase = createClient();
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
  });

  async function onSubmit({ email }: Form) {
    setLoading(true);
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setSent(true);
    setLoading(false);
  }

  if (sent) {
    return (
      <div className="kspe-page">
        <KspeBanner />
        <div className="kspe-content flex flex-col items-center justify-center min-h-[70vh] text-center">
          <h1 className="font-playfair text-xl font-bold text-kspe-brown mb-3">E-mail envoyé</h1>
          <p className="text-sm font-lora text-kspe-muted max-w-xs">
            Si un compte existe pour cette adresse, vous recevrez un lien de réinitialisation.
          </p>
          <Link href="/login" className="mt-6 text-sm text-kspe-caramel hover:underline font-lora">
            Retour à la connexion
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="kspe-page">
      <KspeBanner />
      <div className="kspe-content flex flex-col justify-center min-h-[70vh]">
        <h1 className="font-playfair text-xl font-bold text-kspe-brown mb-2">Mot de passe oublié</h1>
        <p className="text-sm font-lora text-kspe-muted italic mb-6">
          Saisissez votre adresse e-mail pour recevoir un lien de réinitialisation.
        </p>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-lora font-medium mb-1" htmlFor="email">Adresse e-mail</label>
            <input id="email" type="email" className="kspe-input" {...register("email")} />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
          </div>
          <button type="submit" className="kspe-btn-primary w-full" disabled={loading}>
            {loading ? "Envoi…" : "Envoyer le lien"}
          </button>
          <Link href="/login" className="text-center text-sm font-lora text-kspe-muted hover:underline">
            Retour
          </Link>
        </form>
      </div>
    </div>
  );
}
