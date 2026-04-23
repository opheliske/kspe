import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus } from "lucide-react";
import { KspeLayout } from "@/components/kspe/KspeLayout";
import { SectionBanner } from "@/components/kspe/SectionBanner";
import type { ExerciseLevel } from "@/types/database";

const ZONES = ["Tous", "Épaule", "Genou", "Rachis", "Cheville", "Coude"];
const LEVELS: { value: ExerciseLevel | ""; label: string }[] = [
  { value: "", label: "Tous niveaux" },
  { value: "débutant", label: "Débutant" },
  { value: "intermédiaire", label: "Intermédiaire" },
  { value: "avancé", label: "Avancé" },
];

interface Props {
  searchParams: Promise<{ q?: string; zone?: string; level?: string }>;
}

export default async function BibliotequePage({ searchParams }: Props) {
  const { q, zone, level } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  let query = supabase
    .from("exercises")
    .select("*")
    .order("name");

  if (zone && zone !== "Tous") {
    query = query.eq("body_zone", zone);
  }
  if (level) {
    query = query.eq("level", level as ExerciseLevel);
  }

  const { data: exercises } = await query;

  const filtered = (exercises ?? []).filter((e) => {
    if (!q) return true;
    return e.name.toLowerCase().includes(q.toLowerCase()) || e.body_zone.toLowerCase().includes(q.toLowerCase());
  });

  return (
    <KspeLayout role="kine">
      <div className="kspe-content">
        <SectionBanner title="Bibliothèque d'exercices" className="mt-2">
          <Link
            href="/bibliotheque/nouveau"
            className="flex items-center gap-1 bg-kspe-primary text-kspe-cream text-xs px-3 py-1.5 rounded-[6px] font-lora"
          >
            <Plus size={14} />
            Créer
          </Link>
        </SectionBanner>

        {/* Search */}
        <form method="GET" className="mb-3">
          <input
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Rechercher un exercice…"
            className="kspe-input"
          />
        </form>

        {/* Zone filters */}
        <div className="flex gap-2 overflow-x-auto pb-1 mb-2">
          {ZONES.map((z) => (
            <Link
              key={z}
              href={`/bibliotheque?zone=${z}${q ? `&q=${q}` : ""}${level ? `&level=${level}` : ""}`}
              className={`kspe-chip shrink-0 ${(!zone || zone === "Tous") && z === "Tous" ? "selected" : zone === z ? "selected" : ""}`}
            >
              {z}
            </Link>
          ))}
        </div>

        {/* Level filter */}
        <div className="flex gap-2 mb-4">
          {LEVELS.map((l) => (
            <Link
              key={l.value}
              href={`/bibliotheque?${zone ? `zone=${zone}&` : ""}${q ? `q=${q}&` : ""}level=${l.value}`}
              className={`kspe-chip text-xs shrink-0 ${level === l.value || (!level && l.value === "") ? "selected" : ""}`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <p className="text-xs text-kspe-muted font-lora mb-3">{filtered.length} exercice(s)</p>

        <div className="flex flex-col gap-2">
          {filtered.map((ex) => (
            <div key={ex.id} className="kspe-card">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="font-lora font-medium text-kspe-ink text-sm">{ex.name}</p>
                  <p className="text-xs text-kspe-muted mt-0.5">{ex.body_zone}</p>
                  {ex.description && (
                    <p className="text-xs text-kspe-ink mt-1 line-clamp-2">{ex.description}</p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  {ex.level && (
                    <span className="text-[10px] bg-kspe-band text-kspe-brown px-2 py-0.5 rounded-full">
                      {ex.level}
                    </span>
                  )}
                  {ex.vimeo_url && (
                    <a
                      href={ex.vimeo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-kspe-caramel hover:underline"
                    >
                      Vidéo
                    </a>
                  )}
                  {!ex.created_by && (
                    <span className="text-[10px] text-kspe-muted">Catalogue</span>
                  )}
                </div>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <p className="text-center text-kspe-muted font-lora italic text-sm mt-8">
              Aucun exercice trouvé.
            </p>
          )}
        </div>
      </div>
    </KspeLayout>
  );
}
