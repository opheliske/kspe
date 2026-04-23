import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { KspeBanner } from "@/components/kspe/KspeBanner";
import { KspeAvatar } from "@/components/kspe/KspeAvatar";
import { KspeNavbar } from "@/components/kspe/KspeNavbar";
import { ChatView } from "@/features/messaging/ChatView";

export default async function PatientMessagesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: patient } = await supabase
    .from("patient_profiles")
    .select("kine_id")
    .eq("user_id", user.id)
    .single();

  if (!patient?.kine_id) {
    return (
      <div className="kspe-page">
        <KspeBanner subtitle="Messages" />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-kspe-muted font-lora italic text-sm text-center px-8">
            Votre compte n&apos;est pas encore lié à un kinésithérapeute.
          </p>
        </div>
        <KspeNavbar role="patient" />
      </div>
    );
  }

  const { data: kine } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", patient.kine_id)
    .single();

  // Upsert conversation
  const { data: conv } = await supabase
    .from("conversations")
    .upsert({ patient_id: user.id, kine_id: patient.kine_id }, { onConflict: "patient_id,kine_id" })
    .select("id")
    .single();

  if (!conv) redirect("/espace");

  return (
    <div className="kspe-page" style={{ height: "100dvh", overflow: "hidden" }}>
      <div className="kspe-banner flex-row items-center gap-3 py-2.5 px-4">
        <KspeAvatar
          firstName={kine?.first_name ?? ""}
          lastName={kine?.last_name ?? ""}
          avatarUrl={kine?.avatar_url}
          size="sm"
        />
        <div className="flex-1">
          <p className="kspe-wordmark text-sm leading-none">
            {kine?.first_name} {kine?.last_name}
          </p>
          <p className="kspe-subtitle">Votre kinésithérapeute</p>
        </div>
      </div>

      <div className="flex-1 overflow-hidden pb-16" style={{ height: "calc(100dvh - 60px - 64px)" }}>
        <ChatView
          conversationId={conv.id}
          currentUserId={user.id}
          otherName={kine?.first_name ?? ""}
        />
      </div>

      <KspeNavbar role="patient" />
    </div>
  );
}
