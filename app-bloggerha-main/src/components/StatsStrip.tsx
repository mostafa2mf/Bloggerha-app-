import { useTranslation } from "react-i18next";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useCountAnimation } from "@/hooks/useCountAnimation";
import { Users, Building2, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

const formatAbbrev = (value: number): string => {
  if (value >= 1_000_000) return `${Math.round(value / 1_000_000)}M+`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}K+`;
  return `${value}+`;
};

const StatsStrip = () => {
  const { i18n } = useTranslation();
  const { ref, isVisible } = useScrollAnimation();

  const bloggers = useCountAnimation(150_000, isVisible, { duration: 1800 });
  const brands = useCountAnimation(2_000, isVisible, { duration: 1800, delay: 150 });
  const reach = useCountAnimation(10_000_000, isVisible, { duration: 1800, delay: 300 });

  const toLocale = (n: number) => new Intl.NumberFormat(i18n.language).format(n);

  const items = [
    { icon: Users, value: formatAbbrev(bloggers), raw: bloggers, labelFa: "بلاگر", labelEn: "Bloggers" },
    { icon: Building2, value: formatAbbrev(brands), raw: brands, labelFa: "برند", labelEn: "Brands" },
    { icon: Activity, value: formatAbbrev(reach), raw: reach, labelFa: "دسترسی", labelEn: "Reach" },
  ];

  return (
    <section ref={ref} className="relative">
      <div className="container mx-auto px-4">
        <div
          className={cn(
            "glass rounded-3xl px-4 sm:px-8 py-6 sm:py-8 border-primary/20 glow",
            "grid grid-cols-1 sm:grid-cols-3 gap-6"
          )}
        >
          {items.map((item, idx) => (
            <div
              key={idx}
              className={cn(
                "flex items-center justify-center gap-3 sm:gap-4 p-4 rounded-2xl border border-transparent card-hover",
                "bg-card/30"
              )}
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <item.icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
              </div>
              <div className="text-center sm:text-right">
                <div className="text-xl sm:text-2xl font-extrabold gold-text">
                  {item.value}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground">
                  {i18n.language === "fa" ? item.labelFa : item.labelEn}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsStrip;


