import Link from "next/link";
import { KspeBanner } from "@/components/kspe/KspeBanner";
import { Mail } from "lucide-react";

export default function VerificationEmailPage() {
  return (
    <div className="kspe-page">
      <KspeBanner />
      <div className="kspe-content flex flex-col items-center justify-center min-h-[80vh] text-center">
        <div className="w-16 h-16 rounded-full bg-kspe-band flex items-center justify-center mb-6">
          <Mail size={28} className="text-kspe-caramel" />
        </div>
        <h1 className="font-playfair text-2xl font-bold text-kspe-brown mb-3">
          Vérifiez votre e-mail
        </h1>
        <p className="text-sm font-lora text-kspe-muted max-w-xs">
          Un lien de confirmation a été envoyé à votre adresse e-mail. Cliquez sur ce lien pour activer votre compte.
        </p>
        <p className="text-xs font-lora text-kspe-muted mt-4 italic">
          Vérifiez également vos courriers indésirables.
        </p>
        <Link href="/login" className="mt-8 text-sm font-lora text-kspe-caramel hover:underline">
          Retour à la connexion
        </Link>
      </div>
    </div>
  );
}
