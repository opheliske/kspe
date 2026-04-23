import Image from "next/image";
import { getAvatarColor, getInitials } from "@/lib/utils/avatar";
import { cn } from "@/lib/utils/cn";

interface KspeAvatarProps {
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "w-7 h-7 text-[11px]",
  md: "w-8 h-8 text-[13px]",
  lg: "w-12 h-12 text-lg",
};

export function KspeAvatar({ firstName, lastName, avatarUrl, size = "md", className }: KspeAvatarProps) {
  const initials = getInitials(firstName, lastName);
  const color = getAvatarColor(`${firstName}${lastName}`);

  if (avatarUrl) {
    return (
      <div className={cn("kspe-avatar overflow-hidden", sizeClasses[size], className)}>
        <Image src={avatarUrl} alt={initials} fill className="object-cover" />
      </div>
    );
  }

  return (
    <div
      className={cn("kspe-avatar", sizeClasses[size], className)}
      style={{ backgroundColor: color }}
      aria-label={`${firstName} ${lastName}`}
    >
      {initials}
    </div>
  );
}
