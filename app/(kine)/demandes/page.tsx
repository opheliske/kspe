import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { KspeLayout } from "@/components/kspe/KspeLayout";
import { SectionBanner } from "@/components/kspe/SectionBanner";
import { DemandesClient } from "@/features/appointments/DemandesClient";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default async function DemandesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: requests } = await supabase
    .from("appointment_requests")
    .select("*, patient:profiles!appointment_requests_patient_id_fkey(first_name, last_name)")
    .eq("kine_id", user.id)
    .eq("status", "pending")
    .order("created_at");

  return (
    <KspeLayout role="kine">
      <div className="kspe-content">
        <SectionBanner title="Demandes de rendez-vous" className="mt-2" />

        {!requests?.length ? (
          <p className="text-center text-kspe-muted font-lora italic text-sm mt-10">
            Aucune demande en attente.
          </p>
        ) : (
          <DemandesClient requests={requests as Parameters<typeof DemandesClient>[0]["requests"]} />
        )}
      </div>
    </KspeLayout>
  );
}
