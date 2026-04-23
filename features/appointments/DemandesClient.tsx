"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Check, X, Calendar } from "lucide-react";
import type { AppointmentRequest } from "@/types/database";

interface RequestWithPatient extends AppointmentRequest {
  patient?: {
    first_name: string;
    last_name: string;
  };
}

const PERIOD_LABELS: Record<string, string> = {
  morning: "Matin",
  afternoon: "Après-midi",
  evening: "Soir",
  any: "Indifférent",
};

export function DemandesClient({ requests }: { requests: RequestWithPatient[] }) {
  const supabase = createClient();
  const [localRequests, setLocalRequests] = useState(requests);
  const [counterProposal, setCounterProposal] = useState<Record<string, string>>({});

  async function updateStatus(id: string, status: "accepted" | "refused" | "counter_proposed", counter?: string) {
    await supabase
      .from("appointment_requests")
      .update({
        status,
        counter_proposal: counter ? new Date(counter).toISOString() : null,
      })
      .eq("id", id);

    setLocalRequests((prev) => prev.filter((r) => r.id !== id));

    if (status === "accepted") {
      const req = requests.find((r) => r.id === id);
      if (req) {
        await supabase.from("appointments").insert({
          patient_id: req.patient_id,
          kine_id: req.kine_id,
          start_at: counter ? new Date(counter).toISOString() : `${req.preferred_date}T09:00:00Z`,
          duration_min: req.duration_min,
          reason: req.reason,
          status: "confirmed",
        });
      }
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {localRequests.map((req) => (
        <div key={req.id} className="kspe-card">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="font-playfair font-bold text-kspe-brown text-sm">
                {req.patient?.first_name} {req.patient?.last_name}
              </p>
              <p className="text-xs text-kspe-muted">
                {format(new Date(req.preferred_date), "d MMMM", { locale: fr })} — {PERIOD_LABELS[req.preferred_period]} — {req.duration_min} min
              </p>
            </div>
            <span className="text-xs bg-kspe-caramel/10 text-kspe-caramel border border-kspe-caramel/20 px-2 py-0.5 rounded-full">
              En attente
            </span>
          </div>

          {req.reason && (
            <p className="text-xs font-lora text-kspe-ink mb-3 italic">{req.reason}</p>
          )}

          {/* Counter proposal date */}
          <div className="mb-3">
            <label className="block text-xs font-lora text-kspe-muted mb-1">
              Proposer un autre créneau (optionnel)
            </label>
            <input
              type="datetime-local"
              className="kspe-input text-sm"
              value={counterProposal[req.id] ?? ""}
              onChange={(e) => setCounterProposal((p) => ({ ...p, [req.id]: e.target.value }))}
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => updateStatus(req.id, counterProposal[req.id] ? "counter_proposed" : "accepted", counterProposal[req.id])}
              className="flex-1 flex items-center justify-center gap-1.5 bg-kspe-free text-white rounded-[6px] px-3 py-2 text-sm font-lora"
            >
              <Check size={14} />
              {counterProposal[req.id] ? "Proposer" : "Accepter"}
            </button>
            <button
              onClick={() => updateStatus(req.id, "refused")}
              className="flex-1 flex items-center justify-center gap-1.5 border border-red-200 text-red-500 rounded-[6px] px-3 py-2 text-sm font-lora"
            >
              <X size={14} />
              Refuser
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
