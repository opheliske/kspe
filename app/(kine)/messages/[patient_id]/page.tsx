import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { KspeBanner } from "@/components/kspe/KspeBanner";
import { KspeAvatar } from "@/components/kspe/KspeAvatar";
import { ChatView } from "@/features/messaging/ChatView";

interface Props {
  params: Promise<{ patient_id: string }>;
}

export default async function ConversationPage({ params }: Props) {
  const { patient_id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: patient }, convResult] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", patient_id).single(),
    supabase
      .from("conversations")
      .select("id")
      .eq("patient_id", patient_id)
      .eq("kine_id", user.id)
      .single(),
  ]);

  if (!patient) notFound();

  let conversationId = convResult.data?.id;

  // Create conversation if doesn't exist
  if (!conversationId) {
    const { data: newConv } = await supabase
      .from("conversations")
      .insert({ patient_id, kine_id: user.id })
      .select("id")
      .single();
    conversationId = newConv?.id;
  }

  if (!conversationId) notFound();

  return (
    <div className="kspe-page" style={{ height: "100dvh", overflow: "hidden" }}>
      {/* Header */}
      <div className="kspe-banner flex-row items-center gap-3 py-2.5 px-4">
        <Link href="/messages" className="text-kspe-cream/70 hover:text-kspe-cream">
          <ArrowLeft size={20} />
        </Link>
        <KspeAvatar
          firstName={patient.first_name}
          lastName={patient.last_name}
          avatarUrl={patient.avatar_url}
          size="sm"
        />
        <div className="flex-1">
          <p className="kspe-wordmark text-sm leading-none">{patient.first_name} {patient.last_name}</p>
        </div>
      </div>

      {/* Chat */}
      <div className="flex-1 overflow-hidden" style={{ height: "calc(100dvh - 60px)" }}>
        <ChatView
          conversationId={conversationId}
          currentUserId={user.id}
          otherName={patient.first_name}
        />
      </div>
    </div>
  );
}
