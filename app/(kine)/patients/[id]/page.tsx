import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Download, Archive } from "lucide-react";
import { KspeLayout } from "@/components/kspe/KspeLayout";
import { SectionBanner } from "@/components/kspe/SectionBanner";
import { KspeAvatar } from "@/components/kspe/KspeAvatar";
import { EvaBar } from "@/components/kspe/EvaBar";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}

const TABS = [
  { key: "bilan", label: "Bilan" },
  { key: "seances", label: "Séances" },
  { key: "exercices", label: "Exercices" },
  { key: "docs", label: "Documents" },
];

export default async function PatientDossierPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { tab = "bilan" } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: patient }, { data: profile }, { data: sessions }, { data: assessments }] = await Promise.all([
    supabase.from("patient_profiles").select("*").eq("user_id", id).eq("kine_id", user.id).single(),
    supabase.from("profiles").select("*").eq("id", id).single(),
    supabase.from("sessions").select("*").eq("patient_id", id).order("date", { ascending: false }).limit(10),
    supabase.from("assessments").select("*").eq("patient_id", id).order("created_at", { ascending: false }),
  ]);

  if (!patient || !profile) notFound();

  const lastEva = sessions?.[0]?.eva ?? assessments?.[0]?.eva_initial;

  return (
    <KspeLayout role="kine">
      <div className="kspe-content">
        <div className="flex items-center gap-2 mt-2 mb-4">
          <Link href="/patients" className="text-kspe-muted hover:text-kspe-ink">
            <ArrowLeft size={20} />
          </Link>
          <div className="flex items-center gap-2 flex-1">
            <KspeAvatar firstName={profile.first_name} lastName={profile.last_name} avatarUrl={profile.avatar_url} />
            <div>
              <h1 className="font-playfair font-bold text-kspe-brown text-base leading-tight">
                {profile.first_name} {profile.last_name}
              </h1>
              {patient.pathology && (
                <p className="text-xs text-kspe-muted">{patient.pathology}</p>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Link
              href={`/patients/${id}/export`}
              className="p-1.5 rounded-[6px] text-kspe-muted hover:text-kspe-ink"
              title="Exporter les données RGPD"
            >
              <Download size={18} />
            </Link>
          </div>
        </div>

        {/* Quick stats */}
        <div className="kspe-card mb-4 grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-kspe-muted font-lora">Douleur EVA</p>
            <EvaBar value={lastEva ?? null} className="mt-1" />
          </div>
          <div>
            <p className="text-xs text-kspe-muted font-lora">Séances</p>
            <p className="font-playfair font-bold text-kspe-brown text-lg">{sessions?.length ?? 0}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex overflow-x-auto gap-1 mb-4 pb-1">
          {TABS.map((t) => (
            <Link
              key={t.key}
              href={`/patients/${id}?tab=${t.key}`}
              className={`kspe-chip shrink-0 ${tab === t.key ? "selected" : ""}`}
            >
              {t.label}
            </Link>
          ))}
        </div>

        {/* Tab content */}
        {tab === "bilan" && (
          <div className="flex flex-col gap-3">
            <Link
              href={`/patients/${id}/bilan`}
              className="kspe-btn-primary w-full text-center"
            >
              {assessments && assessments.length > 0 ? "Modifier le bilan" : "Réaliser le bilan initial"}
            </Link>
            {assessments?.map((a) => (
              <div key={a.id} className="kspe-card">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-kspe-muted font-lora">
                    {format(new Date(a.created_at), "d MMMM yyyy", { locale: fr })}
                  </span>
                  <span className="text-xs bg-kspe-band text-kspe-brown px-2 py-0.5 rounded-full">
                    {a.kind === "initial" ? "Bilan initial" : "Réévaluation"}
                  </span>
                </div>
                {a.anamnesis && <p className="text-sm font-lora text-kspe-ink line-clamp-3">{a.anamnesis}</p>}
                {a.eva_initial !== null && (
                  <div className="mt-2">
                    <p className="text-xs text-kspe-muted">EVA initial</p>
                    <EvaBar value={a.eva_initial} />
                  </div>
                )}
                {a.goals && a.goals.length > 0 && (
                  <div className="mt-2">
                    <p className="text-xs text-kspe-muted mb-1">Objectifs</p>
                    <ul className="list-disc list-inside text-sm font-lora text-kspe-ink">
                      {(a.goals as string[]).map((g: string, i: number) => <li key={i}>{g}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === "seances" && (
          <div className="flex flex-col gap-3">
            <Link href={`/patients/${id}/seance`} className="kspe-btn-primary w-full text-center">
              Ajouter une séance
            </Link>
            {sessions?.map((s) => (
              <div key={s.id} className="kspe-card">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-playfair font-bold text-kspe-brown text-sm">
                    {format(new Date(s.date), "EEEE d MMMM", { locale: fr })}
                  </span>
                  <span className="text-xs text-kspe-muted">{s.duration_min} min</span>
                </div>
                {s.eva !== null && <EvaBar value={s.eva} />}
                {s.notes && <p className="text-sm font-lora text-kspe-ink mt-1 line-clamp-2">{s.notes}</p>}
                {s.techniques && s.techniques.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {(s.techniques as string[]).map((t: string, i: number) => (
                      <span key={i} className="text-[10px] bg-kspe-band text-kspe-brown px-2 py-0.5 rounded-full">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === "exercices" && (
          <div className="flex flex-col gap-3">
            <Link href={`/patients/${id}/programme`} className="kspe-btn-primary w-full text-center">
              Prescrire un programme
            </Link>
          </div>
        )}

        {tab === "docs" && (
          <div className="text-center text-kspe-muted font-lora italic text-sm mt-8">
            Aucun document joint.
          </div>
        )}
      </div>
    </KspeLayout>
  );
}
