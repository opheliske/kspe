"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Users, Calendar, Dumbbell, Building2, MessageSquare, Settings } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const KINE_NAV = [
  { href: "/patients", label: "Patients", icon: Users },
  { href: "/agenda", label: "Agenda", icon: Calendar },
  { href: "/bibliotheque", label: "Exercices", icon: Dumbbell },
  { href: "/ressources", label: "Ressources", icon: Building2 },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/parametres", label: "Paramètres", icon: Settings },
];

const PATIENT_NAV = [
  { href: "/espace", label: "Exercices", icon: Dumbbell },
  { href: "/espace/rdv", label: "Rendez-vous", icon: Calendar },
  { href: "/espace/messages", label: "Messages", icon: MessageSquare },
  { href: "/espace/journal", label: "Journal", icon: Users },
  { href: "/espace/parametres", label: "Compte", icon: Settings },
];

interface KspeNavbarProps {
  role: "kine" | "patient";
}

export function KspeNavbar({ role }: KspeNavbarProps) {
  const pathname = usePathname();
  const items = role === "kine" ? KINE_NAV : PATIENT_NAV;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-kspe-cream-2 border-t border-kspe-border flex items-center justify-around px-2 py-2 z-50 safe-area-inset-bottom"
      aria-label="Navigation principale"
    >
      {items.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || (href !== "/espace" && pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-col items-center gap-0.5 px-2 py-1 rounded-[6px] transition-colors min-w-[44px]",
              active ? "text-kspe-primary" : "text-kspe-muted"
            )}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={20} strokeWidth={active ? 2.5 : 1.5} />
            <span className="text-[9px] font-lora leading-none">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
