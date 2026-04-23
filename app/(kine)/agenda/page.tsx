import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus } from "lucide-react";
import { KspeLayout } from "@/components/kspe/KspeLayout";
import { SectionBanner } from "@/components/kspe/SectionBanner";
import { AgendaWeekView } from "@/features/appointments/AgendaWeekView";
import { format, startOfWeek, endOfWeek, addWeeks, subWeeks } from "date-fns";
import { fr } from "date-fns/locale";

interface Props {
  searchParams: Promise<{ week?: string }>;
}

export default async function AgendaPage({ searchParams }: Props) {
  const { week } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const weekOffset = week ? parseInt(week, 10) : 0;
  const referenceDate = new Date();
  const weekStart = startOfWeek(
    weekOffset === 0 ? referenceDate : addWeeks(referenceDate, weekOffset),
    { weekStartsOn: 1 }
  );
  const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });

  const { data: appointments } = await supabase
    .from("appointments")
    .select("*, patient:profiles!appointments_patient_id_fkey(first_name, last_name, avatar_url)")
    .eq("kine_id", user.id)
    .gte("start_at", weekStart.toISOString())
    .lte("start_at", weekEnd.toISOString())
    .neq("status", "cancelled")
    .order("start_at");

  const { data: pendingRequests } = await supabase
    .from("appointment_requests")
    .select("*", { count: "exact", head: true })
    .eq("kine_id", user.id)
    .eq("status", "pending");

  return (
    <KspeLayout role="kine">
      <div className="kspe-content">
        <div className="flex items-center justify-between mt-2 mb-3">
          <SectionBanner title="Agenda" className="flex-1 mb-0" />
          <div className="flex items-center gap-2">
            {(pendingRequests as unknown as { count: number } | null)?.count ? (
              <Link
                href="/demandes"
                className="relative text-xs bg-kspe-caramel text-white px-2 py-1 rounded-full font-lora"
              >
                Demandes ({(pendingRequests as unknown as { count: number }).count})
              </Link>
            ) : null}
            <Link
              href="/agenda/nouveau"
              className="flex items-center gap-1 bg-kspe-primary text-kspe-cream text-xs px-3 py-1.5 rounded-[6px] font-lora"
            >
              <Plus size={14} />
              RDV
            </Link>
          </div>
        </div>

        {/* Week navigation */}
        <div className="flex items-center justify-between mb-3">
          <Link
            href={`/agenda?week=${weekOffset - 1}`}
            className="text-sm text-kspe-muted font-lora px-2 py-1 rounded hover:bg-kspe-band"
          >
            ← Préc.
          </Link>
          <span className="text-sm font-playfair font-bold text-kspe-brown capitalize">
            {format(weekStart, "d MMMM", { locale: fr })} — {format(weekEnd, "d MMMM yyyy", { locale: fr })}
          </span>
          <Link
            href={`/agenda?week=${weekOffset + 1}`}
            className="text-sm text-kspe-muted font-lora px-2 py-1 rounded hover:bg-kspe-band"
          >
            Suiv. →
          </Link>
        </div>

        <AgendaWeekView
          appointments={(appointments ?? []) as Parameters<typeof AgendaWeekView>[0]["appointments"]}
          weekStart={weekStart.toISOString()}
        />
      </div>
    </KspeLayout>
  );
}
