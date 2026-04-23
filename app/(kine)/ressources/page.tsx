import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { KspeLayout } from "@/components/kspe/KspeLayout";
import { SectionBanner } from "@/components/kspe/SectionBanner";
import { ResourcesClient } from "@/features/resources/ResourcesClient";

export default async function RessourcesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const today = new Date().toISOString().slice(0, 10);
  const startOfDay = `${today}T00:00:00Z`;
  const endOfDay = `${today}T23:59:59Z`;

  const [{ data: resources }, { data: bookings }] = await Promise.all([
    supabase.from("resources").select("*").order("type").order("name"),
    supabase
      .from("resource_bookings")
      .select("*, kine:profiles!resource_bookings_kine_id_fkey(first_name, last_name)")
      .gte("start_at", startOfDay)
      .lte("end_at", endOfDay),
  ]);

  return (
    <KspeLayout role="kine">
      <div className="kspe-content">
        <SectionBanner title="Ressources du cabinet" className="mt-2" />
        <ResourcesClient
          resources={(resources ?? []) as Parameters<typeof ResourcesClient>[0]["resources"]}
          bookings={(bookings ?? []) as Parameters<typeof ResourcesClient>[0]["bookings"]}
          currentUserId={user.id}
        />
      </div>
    </KspeLayout>
  );
}
