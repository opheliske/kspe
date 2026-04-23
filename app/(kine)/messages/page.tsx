import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { KspeLayout } from "@/components/kspe/KspeLayout";
import { SectionBanner } from "@/components/kspe/SectionBanner";
import { KspeAvatar } from "@/components/kspe/KspeAvatar";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default async function MessagesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: conversations } = await supabase
    .from("conversations")
    .select(`
      *,
      patient:profiles!conversations_patient_id_fkey(first_name, last_name, avatar_url),
      latest_message:messages(content, created_at, read_at, sender_id)
    `)
    .eq("kine_id", user.id)
    .order("last_message_at", { ascending: false, nullsFirst: false });

  return (
    <KspeLayout role="kine">
      <div className="kspe-content">
        <SectionBanner title="Messages" className="mt-2" />

        {!conversations?.length ? (
          <p className="text-center text-kspe-muted font-lora italic text-sm mt-10">
            Aucune conversation.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {conversations.map((conv) => {
              const messages = (conv as { latest_message?: { content: string | null; created_at: string; read_at: string | null; sender_id: string }[] }).latest_message;
              const last = Array.isArray(messages) ? messages[messages.length - 1] : null;
              const isUnread = last && !last.read_at && last.sender_id !== user.id;
              const patient = conv.patient as { first_name: string; last_name: string; avatar_url: string | null } | null;

              return (
                <Link
                  key={conv.id}
                  href={`/messages/${conv.patient_id}`}
                  className={`kspe-card flex items-center gap-3 ${isUnread ? "border-kspe-caramel" : ""}`}
                >
                  <KspeAvatar
                    firstName={patient?.first_name ?? ""}
                    lastName={patient?.last_name ?? ""}
                    avatarUrl={patient?.avatar_url}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <span className={`text-sm font-lora ${isUnread ? "font-semibold text-kspe-brown" : "text-kspe-ink"}`}>
                        {patient?.first_name} {patient?.last_name}
                      </span>
                      {last && (
                        <span className="text-[10px] text-kspe-muted">
                          {format(new Date(last.created_at), "d MMM", { locale: fr })}
                        </span>
                      )}
                    </div>
                    {last?.content && (
                      <p className={`text-xs truncate mt-0.5 ${isUnread ? "text-kspe-ink" : "text-kspe-muted"}`}>
                        {last.content}
                      </p>
                    )}
                  </div>
                  {isUnread && (
                    <div className="w-2 h-2 rounded-full bg-kspe-caramel shrink-0" />
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </KspeLayout>
  );
}
