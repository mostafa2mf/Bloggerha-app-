import { Link } from "react-router-dom";
import { LucideIcon, ArrowLeft, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useTranslation } from "react-i18next";

interface DashboardBoxProps {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
  gradient?: string;
  delay?: number;
}

const DashboardBox = ({ title, description, icon: Icon, href, gradient = "from-primary to-primary/60", delay = 0 }: DashboardBoxProps) => {
  const { t } = useTranslation();
  return (
    <Link to={href} className="block animate-fade-in" style={{ animationDelay: `${delay}ms` }}>
      <Card className="group relative bg-card/30 backdrop-blur-2xl border-primary/10 hover:border-primary/40 transition-all duration-500 overflow-hidden cursor-pointer h-full hover:shadow-2xl hover:shadow-primary/20 hover:-translate-y-2 min-h-[200px] md:min-h-[220px]">
        {/* Shimmer Effect on Hover */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        </div>

        {/* Glow Effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        {/* Corner Accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary/20 to-transparent rounded-bl-full opacity-50 group-hover:opacity-100 transition-opacity" />

        <div className="p-5 md:p-8 relative z-10">
          {/* Icon Container */}
          <div className="relative mb-6">
            <div className={`w-18 h-18 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center group-hover:scale-110 shadow-xl shadow-primary/30 group-hover:shadow-primary/50 transition-all duration-500 w-[72px] h-[72px]`}>
              <Icon className="w-9 h-9 text-primary-foreground" />
            </div>
            {/* Sparkle icon on hover */}
            <Sparkles className="absolute -top-2 -right-2 w-5 h-5 text-primary opacity-0 group-hover:opacity-100 transition-opacity animate-bounce-slow" />
          </div>

          {/* Content */}
          <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors duration-300">
            {title}
          </h3>
          <p className="text-muted-foreground text-sm leading-relaxed mb-5">
            {description}
          </p>

          {/* Arrow with enhanced animation */}
          <div className="flex items-center gap-2 text-primary">
            <span className="text-sm font-medium opacity-60 group-hover:opacity-100 transition-opacity">{t("view")}</span>
            <ArrowLeft className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:-translate-x-2 transition-all duration-300" />
          </div>
        </div>

        {/* Bottom Gradient Line */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/0 to-transparent group-hover:via-primary transition-all duration-500" />

        {/* Side accent */}
        <div className="absolute top-0 right-0 w-1 h-0 bg-gradient-to-b from-primary to-primary/50 group-hover:h-full transition-all duration-500" />
      </Card>
    </Link>
  );
};

export default DashboardBox;
