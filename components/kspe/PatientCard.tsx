import Link from "next/link";
import type { PatientStatus } from "@/types/database";
import { KspeAvatar } from "./KspeAvatar";
import { EvaBar } from "./EvaBar";
import { cn } from "@/lib/utils/cn";

const STATUS_LABELS: Record<PatientStatus, string> = {
  active: "Actif",
  paused: "En pause",
  archived: "Archivé",
  unlinked: "Non lié",
};

const STATUS_COLORS: Record<PatientStatus, string> = {
  active: "bg-kspe-free/20 text-kspe-free border-kspe-free/30",
  paused: "bg-kspe-busy/20 text-kspe-busy border-kspe-busy/30",
  archived: "bg-kspe-muted/10 text-kspe-muted border-kspe-muted/20",
  unlinked: "bg-kspe-caramel/10 text-kspe-caramel border-kspe-caramel/20",
};

interface PatientCardProps {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
  status: PatientStatus;
  pathology?: string | null;
  lastEva?: number | null;
  isNew?: boolean;
}

export function PatientCard({
  id,
  firstName,
  lastName,
  avatarUrl,
  status,
  pathology,
  lastEva,
  isNew,
}: PatientCardProps) {
  return (
    <Link href={`/patients/${id}`} className="kspe-card flex items-center gap-3 hover:border-kspe-caramel transition-colors">
      <KspeAvatar firstName={firstName} lastName={lastName} avatarUrl={avatarUrl} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-playfair font-bold text-kspe-brown truncate">
            {firstName} {lastName}
          </span>
          {isNew && (
            <span className="text-[10px] bg-kspe-caramel text-white px-1.5 py-0.5 rounded-full shrink-0">
              nouveau
            </span>
          )}
        </div>
        {pathology && (
          <p className="text-xs text-kspe-muted truncate">{pathology}</p>
        )}
        {lastEva !== undefined && lastEva !== null && (
          <EvaBar value={lastEva} className="mt-1" />
        )}
      </div>
      <span
        className={cn(
          "text-[10px] border rounded-full px-2 py-0.5 shrink-0",
          STATUS_COLORS[status]
        )}
      >
        {STATUS_LABELS[status]}
      </span>
    </Link>
  );
}
