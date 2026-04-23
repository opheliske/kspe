"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { KspeLayout } from "@/components/kspe/KspeLayout";
import { SectionBanner } from "@/components/kspe/SectionBanner";
import { EvaBar } from "@/components/kspe/EvaBar";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default function JournalPage() {
  const supabase = createClient();
  const queryClient = useQueryClient();
  const today = new Date().toISOString().slice(0, 10);

  const [eva, setEva] = useState(5);
  const [note, setNote] = useState("");

  const { data: todayLog } = useQuery({
    queryKey: ["daily-log", today],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      const { data } = await supabase
        .from("daily_logs")
        .select("*")
        .eq("patient_id", user.id)
        .eq("date", today)
        .single();
      return data;
    },
  });

  const { data: recentLogs } = useQuery({
    queryKey: ["daily-logs"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data } = await supabase
        .from("daily_logs")
        .select("*")
        .eq("patient_id", user.id)
        .order("date", { ascending: false })
        .limit(7);
      return data ?? [];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");

      const { error } = await supabase.from("daily_logs").upsert({
        patient_id: user.id,
        date: today,
        eva,
        free_note: note || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["daily-log", today] });
      queryClient.invalidateQueries({ queryKey: ["daily-logs"] });
    },
  });

  return (
    <KspeLayout role="patient">
      <div className="kspe-content">
        <SectionBanner title="Journal de bord" className="mt-2" />

        <div className="kspe-card mb-4">
          <p className="text-sm font-playfair font-bold text-kspe-brown mb-1 capitalize">
            {format(new Date(today), "EEEE d MMMM", { locale: fr })}
          </p>
          {todayLog ? (
            <div>
              <p className="text-xs text-kspe-muted font-lora mb-1">Votre entrée d&apos;aujourd&apos;hui</p>
              <EvaBar value={todayLog.eva} />
              {todayLog.free_note && (
                <p className="text-sm font-lora text-kspe-ink mt-2 italic">{todayLog.free_note}</p>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-3 mt-2">
              <div>
                <label className="block text-xs font-lora text-kspe-muted mb-1">
                  Douleur du jour : {eva}/10
                </label>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={eva}
                  onChange={(e) => setEva(Number(e.target.value))}
                  className="w-full accent-kspe-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-lora text-kspe-muted mb-1">Note libre</label>
                <textarea
                  rows={2}
                  className="kspe-input resize-none text-sm"
                  placeholder="Comment vous sentez-vous aujourd'hui ?"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
              <button
                onClick={() => saveMutation.mutate()}
                className="kspe-btn-primary w-full"
                disabled={saveMutation.isPending}
              >
                {saveMutation.isPending ? "Enregistrement…" : "Enregistrer"}
              </button>
            </div>
          )}
        </div>

        <SectionBanner title="7 derniers jours" />
        <div className="flex flex-col gap-2">
          {(recentLogs ?? []).filter((l) => l.date !== today).map((log) => (
            <div key={log.id} className="kspe-card">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-lora text-kspe-muted capitalize">
                  {format(new Date(log.date), "EEEE d", { locale: fr })}
                </span>
              </div>
              <EvaBar value={log.eva} />
              {log.free_note && (
                <p className="text-xs font-lora text-kspe-muted mt-1 italic line-clamp-1">{log.free_note}</p>
              )}
            </div>
          ))}
          {(!recentLogs || recentLogs.length <= 1) && (
            <p className="text-center text-kspe-muted font-lora italic text-xs mt-4">
              Aucune entrée récente.
            </p>
          )}
        </div>
      </div>
    </KspeLayout>
  );
}
