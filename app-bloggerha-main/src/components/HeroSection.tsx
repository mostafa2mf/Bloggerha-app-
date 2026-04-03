import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Users, Building, Shield, Zap, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useCountAnimation } from "@/hooks/useCountAnimation";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

const HeroSection = () => {
  const { t, i18n } = useTranslation();
  const { ref, isVisible } = useScrollAnimation();
  const isRTL = i18n.language === "fa";

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-24 pb-12">
      {/* Minimal Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[150px] -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] translate-y-1/2" />
      </div>

      <div ref={ref} className="container mx-auto px-4 relative z-10">
        <div className={cn(
          "max-w-3xl mx-auto text-center transition-all duration-700",
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        )}>
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            <span className="text-xs text-primary font-medium">{t("platform_desc")}</span>
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 leading-tight">
            <span className="bg-gradient-to-l from-primary to-primary/70 bg-clip-text text-transparent">
              {t("hero_title_smart")}
            </span>
            <br />
            <span className="text-foreground">{t("hero_title_between")}</span>
          </h1>

          {/* Subtitle */}
          <p className="text-muted-foreground text-lg md:text-xl max-w-xl mx-auto mb-8">
            {t("hero_subtitle")}
          </p>

          {/* CTA Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-12 max-w-3xl mx-auto">
            <Link to="/register/blogger" className="group">
              <div className="glass rounded-2xl p-6 md:p-7 border-primary/30 card-hover">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Users className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold gold-text">ورود بلاگر</h3>
                      <p className="text-xs text-muted-foreground">ثبت‌نام و شروع همکاری</p>
                    </div>
                  </div>
                  <ArrowIcon className={cn("w-5 h-5 text-primary transition-transform", isRTL ? "group-hover:-translate-x-1" : "group-hover:translate-x-1")} />
                </div>
              </div>
            </Link>
            <Link to="/register/business" className="group">
              <div className="rounded-2xl p-6 md:p-7 gold-gradient text-primary-foreground shadow-xl glow-strong card-hover">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-black/20 flex items-center justify-center">
                      <Building className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold">ورود بیزینس</h3>
                      <p className="text-xs/relaxed opacity-80">ثبت‌نام برند و ثبت کمپین</p>
                    </div>
                  </div>
                  <ArrowIcon className={cn("w-5 h-5 transition-transform", isRTL ? "group-hover:-translate-x-1" : "group-hover:translate-x-1")} />
                </div>
              </div>
            </Link>
          </div>

        </div>

        {/* Feature Pills */}
        <div className={cn(
          "mt-16 flex flex-wrap justify-center gap-3 transition-all duration-700 delay-200",
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        )}>
          {[
            { icon: Shield, label: t("high_security") },
            { icon: Zap, label: t("high_speed") },
            { icon: TrendingUp, label: t("fast_growth") },
          ].map((item, idx) => (
            <div key={idx} className="flex items-center gap-2 px-4 py-2 bg-card/50 border border-border/50 rounded-full backdrop-blur-sm">
              <item.icon className="w-4 h-4 text-primary" />
              <span className="text-sm text-foreground">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
