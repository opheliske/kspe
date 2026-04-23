import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, UserPlus } from "lucide-react";
import { KspeLayout } from "@/components/kspe/KspeLayout";
import { SectionBanner } from "@/components/kspe/SectionBanner";
import { KspeAvatar } from "@/components/kspe/KspeAvatar";

export default async function EquipePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "kine_admin") redirect("/parametres");

  const { data: kines } = await supabase
    .from("profiles")
    .select("*, kine_profiles(*)")
    .in("role", ["kine", "kine_admin"])
    .order("created_at");

  return (
    <KspeLayout role="kine">
      <div className="kspe-content">
        <div className="flex items-center gap-2 mt-2 mb-4">
          <Link href="/parametres" className="text-kspe-muted hover:text-kspe-ink">
            <ArrowLeft size={20} />
          </Link>
          <SectionBanner title="Équipe" className="flex-1 mb-0">
            <Link href="/parametres/equipe/inviter" className="flex items-center gap-1 bg-kspe-primary text-kspe-cream text-xs px-3 py-1.5 rounded-[6px] font-lora">
              <UserPlus size={14} />
              Inviter
            </Link>
          </SectionBanner>
        </div>

        <div className="flex flex-col gap-2">
          {kines?.map((k) => (
            <div key={k.id} className="kspe-card flex items-center gap-3">
              <KspeAvatar firstName={k.first_name} lastName={k.last_name} avatarUrl={k.avatar_url} />
              <div className="flex-1">
                <p className="font-playfair font-bold text-kspe-brown text-sm">
                  {k.first_name} {k.last_name}
                </p>
                <p className="text-xs text-kspe-muted">{(k as { kine_profiles?: { speciality?: string | null }[] }).kine_profiles?.[0]?.speciality ?? "Kinésithérapeute"}</p>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full border ${k.role === "kine_admin" ? "bg-kspe-caramel/10 text-kspe-caramel border-kspe-caramel/30" : "bg-kspe-band text-kspe-brown border-kspe-border"}`}>
                {k.role === "kine_admin" ? "Admin" : "Kiné"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </KspeLayout>
  );
}
