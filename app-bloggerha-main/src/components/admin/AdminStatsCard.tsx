import { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface AdminStatsCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  href: string;
  colorClass?: string;
}

export function AdminStatsCard({ 
  title, 
  value, 
  icon: Icon, 
  href,
  colorClass = "from-gold-500 to-gold-600"
}: AdminStatsCardProps) {
  return (
    <Link to={href}>
      <div className={cn(
        "relative overflow-hidden rounded-xl p-6",
        "bg-gradient-to-br from-zinc-900 to-black",
        "border border-gold-500/20",
        "hover:border-gold-500/40 hover:shadow-lg hover:shadow-gold-500/10",
        "transition-all duration-300 hover:-translate-y-1 group"
      )}>
        {/* Gold glow on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-gold-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <p className="text-sm text-gold-500/70 mb-1">{title}</p>
            <p className="text-3xl font-bold text-white">{value}</p>
          </div>
          <div className={cn(
            "w-14 h-14 rounded-lg flex items-center justify-center shadow-lg",
            "bg-gold-500/10 group-hover:bg-gold-500/20 group-hover:scale-110",
            "transition-all duration-300"
          )}>
            <Icon className="w-7 h-7 text-gold-500" />
          </div>
        </div>
      </div>
    </Link>
  );
}