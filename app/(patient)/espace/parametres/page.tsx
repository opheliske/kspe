import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LogOut, Shield } from "lucide-react";
import { KspeLayout } from "@/components/kspe/KspeLayout";
import { SectionBanner } from "@/components/kspe/SectionBanner";
import { KspeAvatar } from "@/components/kspe/KspeAvatar";

export default async function PatientParametresPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: patient }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("patient_profiles").select("*").eq("user_id", user.id).single(),
  ]);

  if (!profile) redirect("/login");

  return (
    <KspeLayout role="patient">
      <div className="kspe-content">
        <SectionBanner title="Mon compte" className="mt-2" />

        <div className="kspe-card mb-4 flex items-center gap-3">
          <KspeAvatar firstName={profile.first_name} lastName={profile.last_name} avatarUrl={profile.avatar_url} size="lg" />
          <div>
            <p className="font-playfair font-bold text-kspe-brown text-base">
              {profile.first_name} {profile.last_name}
            </p>
            <p className="text-xs text-kspe-muted font-lora">{user.email}</p>
          </div>
        </div>

        {/* RGPD consent info */}
        <div className="kspe-card mb-4">
          <p className="text-sm font-lora font-medium text-kspe-ink mb-1">Consentements</p>
          {patient?.consent_rgpd_at && (
            <p className="text-xs text-kspe-muted">
              RGPD accepté le {new Date(patient.consent_rgpd_at).toLocaleDateString("fr-FR")}
            </p>
          )}
          {patient?.consent_charter_at && (
            <p className="text-xs text-kspe-muted">
              Charte acceptée le {new Date(patient.consent_charter_at).toLocaleDateString("fr-FR")}
            </p>
          )}
          <Link href="/espace/parametres/export-rgpd" className="text-xs text-kspe-caramel mt-2 block hover:underline">
            Télécharger mes données (RGPD)
          </Link>
        </div>

        <div className="flex flex-col gap-2">
          <div className="kspe-card flex items-center gap-3">
            <Shield size={18} className="text-kspe-caramel" />
            <div className="flex-1">
              <p className="text-sm font-lora font-medium text-kspe-ink">Double authentification</p>
              <p className="text-xs text-kspe-muted">Optionnelle pour les patients</p>
            </div>
            <Link href="/onboarding/mfa" className="text-xs text-kspe-caramel hover:underline">
              Configurer
            </Link>
          </div>

          <form action="/api/auth/logout" method="POST">
            <button type="submit" className="kspe-card w-full flex items-center gap-3 text-left">
              <LogOut size={18} className="text-red-500" />
              <span className="text-sm font-lora font-medium text-red-600">Se déconnecter</span>
            </button>
          </form>
        </div>
      </div>
    </KspeLayout>
  );
}
