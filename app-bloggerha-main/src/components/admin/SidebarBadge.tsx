import { cn } from "@/lib/utils";

interface SidebarBadgeProps {
  count: number;
  className?: string;
}

export function SidebarBadge({ count, className }: SidebarBadgeProps) {
  if (count <= 0) return null;

  return (
    <span
      className={cn(
        "min-w-5 h-5 px-1.5 rounded-full text-[10px] font-bold flex items-center justify-center",
        "bg-destructive text-destructive-foreground",
        "animate-pulse",
        className
      )}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
