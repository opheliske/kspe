import { KspeBanner } from "./KspeBanner";
import { KspeNavbar } from "./KspeNavbar";

interface KspeLayoutProps {
  children: React.ReactNode;
  role: "kine" | "patient";
  subtitle?: string;
}

export function KspeLayout({ children, role, subtitle }: KspeLayoutProps) {
  return (
    <div className="kspe-page">
      <KspeBanner subtitle={subtitle} />
      <main className="flex-1 pb-20">{children}</main>
      <KspeNavbar role={role} />
    </div>
  );
}
