import { Mail, Megaphone, Building2, MessageSquare, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import DashboardHeader from "@/components/DashboardHeader";
import DashboardBox from "@/components/DashboardBox";
import DashboardBackground from "@/components/DashboardBackground";
import { Helmet } from "react-helmet-async";

const BusinessDashboard = () => {
  const { t } = useTranslation();

  const businessBoxes = [
    {
      title: t("box_invitations_title"),
      description: t("box_invitations_desc"),
      icon: Mail,
      href: "/dashboard/business/invitations",
      gradient: "from-primary to-primary/60",
    },
    {
      title: t("box_campaigns_title"),
      description: t("box_campaigns_desc"),
      icon: Megaphone,
      href: "/dashboard/business/campaigns",
      gradient: "from-primary/80 to-primary/40",
    },
    {
      title: t("box_profile_title"),
      description: t("box_profile_desc"),
      icon: Building2,
      href: "/dashboard/business/profile",
      gradient: "from-primary/70 to-primary/30",
    },
    {
      title: t("box_messages_title"),
      description: t("box_messages_desc"),
      icon: MessageSquare,
      href: "/dashboard/business/messages",
      gradient: "from-primary/60 to-primary/20",
    },
  ];

  return (
    <>
      <Helmet>
        <title>{t("business_dashboard_label")} | {t("app_name")}</title>
      </Helmet>
      <div className="min-h-screen bg-background relative selection:bg-primary/30">
        <DashboardBackground />
        <DashboardHeader title={t("business_dashboard_label")} />

        <main className="container mx-auto px-4 py-12 relative z-10">
          {/* Welcome Section */}
          <div className="text-center mb-16 animate-fade-in">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full border border-primary/20 bg-primary/5 mb-8 hover:bg-primary/10 transition-colors cursor-default">
              <Sparkles className="w-5 h-5 text-primary animate-pulse" />
              <span className="text-sm text-primary font-bold tracking-wider">{t("business_panel_desc")}</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-black mb-6">
              <span className="gold-text">
                {t("welcome")}
              </span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
              {t("business_panel_welcome_desc")}
            </p>
          </div>

          {/* Dashboard Boxes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 max-w-4xl mx-auto">
            {businessBoxes.map((box, index) => (
              <DashboardBox
                key={index}
                title={box.title}
                description={box.description}
                icon={box.icon}
                href={box.href}
                gradient={box.gradient}
                delay={index * 100}
              />
            ))}
          </div>
        </main>
      </div>
    </>
  );
};

export default BusinessDashboard;
