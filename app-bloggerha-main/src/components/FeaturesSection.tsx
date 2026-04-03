import { User, Link2, BarChart3, Shield } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

const FeaturesSection = () => {
  const { t } = useTranslation();
  const { ref, isVisible } = useScrollAnimation();

  const features = [
    {
      icon: User,
      title: t("pro_profile"),
      description: t("pro_profile_desc"),
    },
    {
      icon: Link2,
      title: t("direct_connection"),
      description: t("direct_connection_desc"),
    },
    {
      icon: BarChart3,
      title: t("analytics_dashboard"),
      description: t("analytics_dashboard_desc"),
    },
    {
      icon: Shield,
      title: t("full_security"),
      description: t("full_security_desc"),
    },
  ];

  return (
    <section ref={ref} id="about" className="py-20 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-muted/5 to-transparent" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className={cn(
          "text-center mb-12 transition-all duration-700",
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        )}>
          <h2 className="text-2xl md:text-3xl font-bold mb-3">
            <span className="bg-gradient-to-l from-primary to-primary/70 bg-clip-text text-transparent">
              {t("key_features")}
            </span>
          </h2>
          <p className="text-muted-foreground text-sm max-w-md mx-auto">
            {t("features_subtitle")}
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {features.map((feature, index) => (
            <div
              key={index}
              className={cn(
                "group bg-card/30 backdrop-blur-sm border border-border/50 rounded-2xl p-5 hover:border-primary/30 hover:bg-primary/5 transition-all duration-500",
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
              )}
              style={{ transitionDelay: `${index * 100}ms` }}
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 group-hover:scale-110 transition-all">
                <feature.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">
                {feature.title}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
