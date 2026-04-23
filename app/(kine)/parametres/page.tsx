import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LogOut, Shield, Users, Copy } from "lucide-react";
import { KspeLayout } from "@/components/kspe/KspeLayout";
import { SectionBanner } from "@/components/kspe/SectionBanner";
import { KspeAvatar } from "@/components/kspe/KspeAvatar";

export default async function ParametresPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: kineProfile }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("kine_profiles").select("*").eq("user_id", user.id).single(),
  ]);

  if (!profile) redirect("/login");

  return (
    <KspeLayout role="kine">
      <div className="kspe-content">
        <SectionBanner title="Paramètres" className="mt-2" />

        {/* Profile */}
        <div className="kspe-card mb-4 flex items-center gap-3">
          <KspeAvatar firstName={profile.first_name} lastName={profile.last_name} avatarUrl={profile.avatar_url} size="lg" />
          <div>
            <p className="font-playfair font-bold text-kspe-brown text-base">
              {profile.first_name} {profile.last_name}
            </p>
            <p className="text-xs text-kspe-muted font-lora">{user.email}</p>
            {kineProfile?.speciality && (
              <p className="text-xs text-kspe-caramel font-lora italic">{kineProfile.speciality}</p>
            )}
          </div>
        </div>

        {/* Cabinet code */}
        {kineProfile?.cabinet_code && (
          <div className="kspe-card mb-4">
            <p className="text-sm font-lora font-medium text-kspe-ink mb-1">Code cabinet à partager aux patients</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-center font-mono text-kspe-brown bg-kspe-band rounded px-3 py-2 text-lg tracking-widest">
                {kineProfile.cabinet_code}
              </code>
              <button
                className="p-2 rounded-[6px] bg-kspe-band text-kspe-brown hover:bg-kspe-border transition-colors"
                title="Copier"
              >
                <Copy size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Settings links */}
        <div className="flex flex-col gap-2">
          <div className="kspe-card flex items-center gap-3">
            <Shield size={18} className="text-kspe-caramel" />
            <div className="flex-1">
              <p className="text-sm font-lora font-medium text-kspe-ink">Authentification à deux facteurs</p>
              <p className="text-xs text-kspe-muted">
                {kineProfile?.mfa_enrolled_at ? "Configurée" : "Non configurée"}
              </p>
            </div>
            <Link href="/onboarding/mfa" className="text-xs text-kspe-caramel hover:underline">
              {kineProfile?.mfa_enrolled_at ? "Reconfigurer" : "Configurer"}
            </Link>
          </div>

          {profile.role === "kine_admin" && (
            <Link href="/parametres/equipe" className="kspe-card flex items-center gap-3">
              <Users size={18} className="text-kspe-caramel" />
              <div className="flex-1">
                <p className="text-sm font-lora font-medium text-kspe-ink">Gestion de l&apos;équipe</p>
                <p className="text-xs text-kspe-muted">Inviter ou désactiver un kinésithérapeute</p>
              </div>
            </Link>
          )}

          <form action="/api/auth/logout" method="POST">
            <button
              type="submit"
              className="kspe-card w-full flex items-center gap-3 text-left"
            >
              <LogOut size={18} className="text-red-500" />
              <span className="text-sm font-lora font-medium text-red-600">Se déconnecter</span>
            </button>
          </form>
        </div>
      </div>
    </KspeLayout>
  );
}
