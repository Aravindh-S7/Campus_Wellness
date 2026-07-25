interface BadgeProps {
  tier: "green" | "amber" | "red" | "default";
  children: React.ReactNode;
  className?: string;
}

const tierStyles: Record<string, string> = {
  green: "bg-tier-green/15 text-tier-green border-tier-green/20",
  amber: "bg-tier-amber/15 text-tier-amber border-tier-amber/20",
  red: "bg-tier-red/15 text-tier-red border-tier-red/20",
  default: "bg-teal-50 text-teal-700 border-teal-200",
};

export function Badge({ tier, children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${tierStyles[tier]} ${className}`}
    >
      {children}
    </span>
  );
}
