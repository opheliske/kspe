import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { KspeLayout } from "@/components/kspe/KspeLayout";
import { SectionBanner } from "@/components/kspe/SectionBanner";
import { Calendar, Plus, Clock } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const STATUS_LABELS: Record<string, string> = {
  confirmed: "Confirmé",
  requested: "En attente",
  cancelled: "Annulé",
  completed: "Terminé",
};

const STATUS_COLORS: Record<string, string> = {
  confirmed: "text-kspe-free",
  requested: "text-kspe-caramel",
  cancelled: "text-red-400",
  completed: "text-kspe-muted",
};

export default async function RdvPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: appointments } = await supabase
    .from("appointments")
    .select("*, kine:profiles!appointments_kine_id_fkey(*)")
    .eq("patient_id", user.id)
    .order("start_at", { ascending: true });

  const upcoming = appointments?.filter((a) => new Date(a.start_at) >= new Date() && a.status !== "cancelled") ?? [];
  const past = appointments?.filter((a) => new Date(a.start_at) < new Date() || a.status === "cancelled") ?? [];

  const nextRdv = upcoming[0];

  return (
    <KspeLayout role="patient">
      <div className="kspe-content">
        <SectionBanner title="Mes rendez-vous">
          <Link href="/espace/rdv/demander" className="flex items-center gap-1 bg-kspe-primary text-kspe-cream text-xs px-3 py-1.5 rounded-[6px] font-lora">
            <Plus size={14} />
            Demander
          </Link>
        </SectionBanner>

        {/* Next RDV highlight */}
        {nextRdv && (
          <div className="kspe-card mb-4 border-l-4 border-l-kspe-caramel">
            <p className="text-xs text-kspe-muted font-lora mb-1">Prochain rendez-vous</p>
            <div className="flex items-center gap-2">
              <Calendar size={18} className="text-kspe-caramel" />
              <div>
                <p className="font-playfair font-bold text-kspe-brown">
                  {format(new Date(nextRdv.start_at), "EEEE d MMMM", { locale: fr })}
                </p>
                <div className="flex items-center gap-3 text-xs text-kspe-muted">
                  <span className="flex items-center gap-1">
                    <Clock size={11} />
                    {format(new Date(nextRdv.start_at), "HH:mm")} ({nextRdv.duration_min} min)
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {upcoming.length === 0 && (
          <p className="text-center text-kspe-muted font-lora italic text-sm mt-4 mb-6">
            Aucun rendez-vous à venir.
          </p>
        )}

        {upcoming.length > 1 && (
          <div className="flex flex-col gap-2 mb-4">
            {upcoming.slice(1).map((a) => (
              <div key={a.id} className="kspe-card">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-lora font-medium text-kspe-ink">
                      {format(new Date(a.start_at), "d MMM à HH:mm", { locale: fr })}
                    </p>
                    {a.reason && <p className="text-xs text-kspe-muted">{a.reason}</p>}
                  </div>
                  <span className={`text-xs ${STATUS_COLORS[a.status] ?? "text-kspe-muted"}`}>
                    {STATUS_LABELS[a.status] ?? a.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {past.length > 0 && (
          <>
            <SectionBanner title="Historique" className="mt-4" />
            <div className="flex flex-col gap-2">
              {past.slice(0, 5).map((a) => (
                <div key={a.id} className="kspe-card opacity-60">
                  <div className="flex justify-between items-center">
                    <p className="text-sm font-lora text-kspe-ink">
                      {format(new Date(a.start_at), "d MMM yyyy", { locale: fr })}
                    </p>
                    <span className={`text-xs ${STATUS_COLORS[a.status] ?? "text-kspe-muted"}`}>
                      {STATUS_LABELS[a.status] ?? a.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </KspeLayout>
  );
}
