"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Send, Image as ImageIcon } from "lucide-react";
import type { Message } from "@/types/database";

interface Props {
  conversationId: string;
  currentUserId: string;
  otherName: string;
}

export function ChatView({ conversationId, currentUserId, otherName }: Props) {
  const supabase = createClient();
  const queryClient = useQueryClient();
  const bottomRef = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");

  const { data: messages, isLoading } = useQuery({
    queryKey: ["messages", conversationId],
    queryFn: async () => {
      const { data } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });
      return (data ?? []) as Message[];
    },
  });

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["messages", conversationId] });
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [conversationId, supabase, queryClient]);

  // Mark messages as read
  useEffect(() => {
    if (!messages) return;
    const unread = messages.filter((m) => m.sender_id !== currentUserId && !m.read_at);
    if (unread.length === 0) return;
    supabase
      .from("messages")
      .update({ read_at: new Date().toISOString() })
      .in("id", unread.map((m) => m.id))
      .then(() => {});
  }, [messages, currentUserId, supabase]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      const { error } = await supabase.from("messages").insert({
        conversation_id: conversationId,
        sender_id: currentUserId,
        content,
      });
      if (error) throw error;

      // Update last_message_at
      await supabase
        .from("conversations")
        .update({ last_message_at: new Date().toISOString() })
        .eq("id", conversationId);
    },
    onSuccess: () => {
      setText("");
      queryClient.invalidateQueries({ queryKey: ["messages", conversationId] });
    },
  });

  function handleSend() {
    const trimmed = text.trim();
    if (!trimmed) return;
    sendMutation.mutate(trimmed);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  if (isLoading) {
    return <div className="flex-1 flex items-center justify-center"><p className="text-kspe-muted font-lora text-sm">Chargement…</p></div>;
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2">
        {messages?.map((msg) => {
          const isMe = msg.sender_id === currentUserId;
          return (
            <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[75%] px-3 py-2 rounded-[10px] text-sm font-lora ${
                  isMe
                    ? "bg-kspe-primary text-kspe-cream rounded-br-[2px]"
                    : "bg-white border border-kspe-border text-kspe-ink rounded-bl-[2px]"
                }`}
              >
                {msg.content && <p>{msg.content}</p>}
                {msg.media_url && (
                  <img src={msg.media_url} alt="media" className="rounded mt-1 max-w-[200px]" />
                )}
                <p className={`text-[10px] mt-0.5 ${isMe ? "text-kspe-cream/60" : "text-kspe-muted"}`}>
                  {format(new Date(msg.created_at), "HH:mm")}
                  {isMe && msg.read_at && " ✓"}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-kspe-border px-4 py-3 bg-kspe-cream-2 flex items-end gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Écrire à ${otherName}…`}
          rows={1}
          className="kspe-input flex-1 resize-none min-h-[38px] max-h-24"
          style={{ overflowY: "auto" }}
          aria-label="Écrire un message"
        />
        <button
          onClick={handleSend}
          disabled={!text.trim() || sendMutation.isPending}
          className="bg-kspe-primary text-kspe-cream rounded-[10px] p-2.5 disabled:opacity-40 transition-opacity shrink-0"
          aria-label="Envoyer"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
