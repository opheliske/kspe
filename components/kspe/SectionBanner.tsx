import { cn } from "@/lib/utils/cn";

interface SectionBannerProps {
  title: string;
  className?: string;
  children?: React.ReactNode;
}

export function SectionBanner({ title, className, children }: SectionBannerProps) {
  return (
    <div className={cn("flex items-center justify-between gap-2 mb-3", className)}>
      <div className="kspe-section-banner flex-1">{title}</div>
      {children}
    </div>
  );
}
