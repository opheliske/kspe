interface KspeBannerProps {
  subtitle?: string;
}

export function KspeBanner({ subtitle }: KspeBannerProps) {
  return (
    <div className="kspe-banner">
      <span className="kspe-wordmark">KSPÉ</span>
      {subtitle && <span className="kspe-subtitle mt-0.5">{subtitle}</span>}
    </div>
  );
}
