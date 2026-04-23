"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import type { Resource, ResourceBooking } from "@/types/database";

interface BookingWithKine extends ResourceBooking {
  kine?: { first_name: string; last_name: string };
}

interface Props {
  resources: Resource[];
  bookings: BookingWithKine[];
  currentUserId: string;
}

type ResourceStatus = "free" | "mine" | "busy";

function getResourceStatus(
  resourceId: string,
  bookings: BookingWithKine[],
  currentUserId: string,
  slotStart: Date,
  slotEnd: Date
): { status: ResourceStatus; booking?: BookingWithKine } {
  const conflict = bookings.find(
    (b) =>
      b.resource_id === resourceId &&
      new Date(b.start_at) < slotEnd &&
      new Date(b.end_at) > slotStart
  );
  if (!conflict) return { status: "free" };
  if (conflict.kine_id === currentUserId) return { status: "mine", booking: conflict };
  return { status: "busy", booking: conflict };
}

const STATUS_STYLES: Record<ResourceStatus, string> = {
  free: "border-kspe-free/50 bg-kspe-free/5",
  mine: "border-kspe-caramel/50 bg-kspe-caramel/5",
  busy: "border-kspe-busy/30 bg-kspe-muted/5 opacity-70",
};

const STATUS_BADGES: Record<ResourceStatus, { label: string; class: string }> = {
  free: { label: "Libre", class: "bg-kspe-free/20 text-kspe-free border-kspe-free/30" },
  mine: { label: "Réservé par moi", class: "bg-kspe-caramel/20 text-kspe-caramel border-kspe-caramel/30" },
  busy: { label: "Occupé", class: "bg-kspe-muted/10 text-kspe-muted border-kspe-muted/20" },
};

export function ResourcesClient({ resources, bookings, currentUserId }: Props) {
  const supabase = createClient();
  const queryClient = useQueryClient();

  const [bookingForm, setBookingForm] = useState<{ resourceId: string; start: string; end: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const now = new Date();
  const slotStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), 0, 0);
  const slotEnd = new Date(slotStart.getTime() + 60 * 60 * 1000); // +1h default

  const bookMutation = useMutation({
    mutationFn: async ({ resourceId, start, end }: { resourceId: string; start: string; end: string }) => {
      const isAvailable = await supabase.rpc("check_resource_availability", {
        p_resource_id: resourceId,
        p_start_at: new Date(start).toISOString(),
        p_end_at: new Date(end).toISOString(),
      });

      if (!isAvailable.data) throw new Error("Ce créneau est déjà réservé pour cette ressource.");

      const { error } = await supabase.from("resource_bookings").insert({
        resource_id: resourceId,
        kine_id: currentUserId,
        start_at: new Date(start).toISOString(),
        end_at: new Date(end).toISOString(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setBookingForm(null);
      setError(null);
      window.location.reload();
    },
    onError: (e: Error) => setError(e.message),
  });

  const releaseMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      const { error } = await supabase
        .from("resource_bookings")
        .delete()
        .eq("id", bookingId)
        .eq("kine_id", currentUserId);
      if (error) throw error;
    },
    onSuccess: () => window.location.reload(),
  });

  const rooms = resources.filter((r) => r.type === "room");
  const machines = resources.filter((r) => r.type === "machine");

  function renderResource(r: Resource) {
    const { status, booking } = getResourceStatus(r.id, bookings, currentUserId, slotStart, slotEnd);
    const badge = STATUS_BADGES[status];
    const isFormOpen = bookingForm?.resourceId === r.id;

    return (
      <div key={r.id} className={`kspe-card border ${STATUS_STYLES[status]}`}>
        <div className="flex justify-between items-start gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-lora font-medium text-kspe-ink">{r.name}</p>
            {r.location && <p className="text-xs text-kspe-muted">{r.location}</p>}
          </div>
          <span className={`text-[10px] border rounded-full px-2 py-0.5 shrink-0 ${badge.class}`}>
            {badge.label}
          </span>
        </div>

        {booking && status === "busy" && (
          <p className="text-xs text-kspe-muted mt-1 italic">
            Réservé par {booking.kine?.first_name} {booking.kine?.last_name?.[0]}.
          </p>
        )}

        <div className="flex gap-2 mt-2">
          {status === "free" && (
            <button
              onClick={() =>
                setBookingForm({
                  resourceId: r.id,
                  start: slotStart.toISOString().slice(0, 16),
                  end: slotEnd.toISOString().slice(0, 16),
                })
              }
              className="text-xs text-kspe-caramel border border-kspe-caramel/30 rounded-[6px] px-3 py-1 hover:bg-kspe-caramel/10 transition-colors font-lora"
            >
              Réserver
            </button>
          )}
          {status === "mine" && booking && (
            <button
              onClick={() => releaseMutation.mutate(booking.id)}
              disabled={releaseMutation.isPending}
              className="text-xs text-red-500 border border-red-200 rounded-[6px] px-3 py-1 hover:bg-red-50 transition-colors font-lora"
            >
              Libérer
            </button>
          )}
        </div>

        {isFormOpen && (
          <div className="mt-3 flex flex-col gap-2 border-t border-kspe-border pt-3">
            {error && <p className="text-xs text-red-600">{error}</p>}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-lora text-kspe-muted block mb-0.5">Début</label>
                <input
                  type="datetime-local"
                  className="kspe-input text-xs"
                  value={bookingForm.start}
                  onChange={(e) => setBookingForm((f) => f ? { ...f, start: e.target.value } : null)}
                />
              </div>
              <div>
                <label className="text-xs font-lora text-kspe-muted block mb-0.5">Fin</label>
                <input
                  type="datetime-local"
                  className="kspe-input text-xs"
                  value={bookingForm.end}
                  onChange={(e) => setBookingForm((f) => f ? { ...f, end: e.target.value } : null)}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => bookMutation.mutate(bookingForm)}
                disabled={bookMutation.isPending}
                className="flex-1 text-xs bg-kspe-primary text-kspe-cream rounded-[6px] px-3 py-1.5 font-lora"
              >
                {bookMutation.isPending ? "Réservation…" : "Confirmer"}
              </button>
              <button
                onClick={() => { setBookingForm(null); setError(null); }}
                className="text-xs text-kspe-muted border border-kspe-border rounded-[6px] px-3 py-1.5 font-lora"
              >
                Annuler
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="kspe-section-banner mb-3">Salles</div>
      <div className="flex flex-col gap-2 mb-4">{rooms.map(renderResource)}</div>

      <div className="kspe-section-banner mb-3">Machines & équipements</div>
      <div className="flex flex-col gap-2">{machines.map(renderResource)}</div>
    </div>
  );
}
