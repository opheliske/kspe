import { cn } from "@/lib/utils/cn";

interface EvaBarProps {
  value: number | null;
  showLabel?: boolean;
  className?: string;
}

export function EvaBar({ value, showLabel = true, className }: EvaBarProps) {
  const pct = value !== null ? (value / 10) * 100 : 0;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="kspe-eva-track flex-1">
        <div className="kspe-eva-fill" style={{ width: `${pct}%` }} />
      </div>
      {showLabel && (
        <span className="text-xs text-kspe-muted font-lora w-5 text-right">
          {value !== null ? value : "—"}
        </span>
      )}
    </div>
  );
}
