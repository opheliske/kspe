import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { KspeLayout } from "@/components/kspe/KspeLayout";
import { SectionBanner } from "@/components/kspe/SectionBanner";
import { PatientCard } from "@/components/kspe/PatientCard";
import type { PatientStatus } from "@/types/database";

const STATUSES: { value: PatientStatus | "all"; label: string }[] = [
  { value: "all", label: "Tous" },
  { value: "active", label: "Actifs" },
  { value: "paused", label: "En pause" },
  { value: "archived", label: "Archivés" },
];

interface Props {
  searchParams: Promise<{ q?: string; status?: string }>;
}

export default async function PatientsPage({ searchParams }: Props) {
  const { q, status } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  let query = supabase
    .from("patient_profiles")
    .select("*, profile:profiles!patient_profiles_user_id_fkey(*)")
    .eq("kine_id", user.id)
    .order("created_at", { ascending: false });

  if (status && status !== "all") {
    query = query.eq("status", status as PatientStatus);
  }

  const { data: patients } = await query;

  const filtered = (patients ?? []).filter((p) => {
    if (!q) return true;
    const name = `${p.profile?.first_name} ${p.profile?.last_name}`.toLowerCase();
    return name.includes(q.toLowerCase());
  });

  return (
    <KspeLayout role="kine" subtitle="Espace kinésithérapeute">
      <div className="kspe-content">
        <SectionBanner title="Mes patients">
          <Link
            href="/patients/nouveau"
            className="flex items-center gap-1 bg-kspe-primary text-kspe-cream text-xs px-3 py-1.5 rounded-[6px] font-lora"
            aria-label="Ajouter un patient"
          >
            <Plus size={14} />
            Nouveau
          </Link>
        </SectionBanner>

        {/* Search + filters */}
        <div className="mb-4 flex flex-col gap-2">
          <form method="GET" className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-kspe-muted" />
            <input
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Rechercher un patient…"
              className="kspe-input pl-9"
              aria-label="Recherche patient"
            />
          </form>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {STATUSES.map((s) => (
              <Link
                key={s.value}
                href={`/patients?status=${s.value}${q ? `&q=${q}` : ""}`}
                className={`kspe-chip shrink-0 ${(!status || status === "all") && s.value === "all" ? "selected" : status === s.value ? "selected" : ""}`}
              >
                {s.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Patient list */}
        {filtered.length === 0 ? (
          <p className="text-center text-kspe-muted font-lora italic text-sm mt-12">
            Aucun patient trouvé.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {filtered.map((p) => (
              <PatientCard
                key={p.user_id}
                id={p.user_id}
                firstName={p.profile?.first_name ?? ""}
                lastName={p.profile?.last_name ?? ""}
                avatarUrl={p.profile?.avatar_url}
                status={p.status}
                pathology={p.pathology}
              />
            ))}
          </div>
        )}
      </div>
    </KspeLayout>
  );
}
