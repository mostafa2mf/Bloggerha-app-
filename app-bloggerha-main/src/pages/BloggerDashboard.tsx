import { Search, Mail, Star, User, Sparkles, MessageCircle } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import DashboardBox from "@/components/DashboardBox";
import DashboardBackground from "@/components/DashboardBackground";
import FloatingChat from "@/components/FloatingChat";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";

const BloggerDashboard = () => {
  const { t } = useTranslation();

  const bloggerBoxes = [
    {
      title: t("box_explore_title"),
      description: t("box_explore_desc"),
      icon: Search,
      href: "/dashboard/blogger/explore",
      gradient: "from-primary to-primary/60",
    },
    {
      title: t("box_invitations_title"),
      description: t("box_invitations_desc"),
      icon: Mail,
      href: "/dashboard/blogger/invitations",
      gradient: "from-primary/80 to-primary/40",
    },
    {
      title: t("box_messages_title"),
      description: t("box_messages_desc"),
      icon: MessageCircle,
      href: "/dashboard/blogger/messages",
      gradient: "from-primary/75 to-primary/35",
    },
    {
      title: t("box_reviews_title"),
      description: t("box_reviews_desc"),
      icon: Star,
      href: "/dashboard/blogger/reviews",
      gradient: "from-primary/70 to-primary/30",
    },
    {
      title: t("box_profile_title"),
      description: t("box_blogger_profile_desc"),
      icon: User,
      href: "/dashboard/blogger/profile",
      gradient: "from-primary/60 to-primary/20",
    },
  ];

  return (
    <>
      <Helmet>
        <title>{t("blogger_panel")} | {t("app_name")}</title>
        <meta name="description" content={t("blogger_panel_welcome_desc")} />
      </Helmet>
      <div className="min-h-screen bg-background relative">
        <DashboardBackground />
        <DashboardHeader title={t("blogger_panel")} />

        <main className="container mx-auto px-4 py-12 relative z-10">
          {/* Welcome Section */}
          <div className="text-center mb-12 animate-fade-in">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 mb-6">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-xs text-primary font-medium">{t("blogger_panel_desc")}</span>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="bg-gradient-to-l from-primary to-primary/70 bg-clip-text text-transparent">
                {t("welcome")}
              </span>
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              {t("blogger_panel_welcome_desc")}
            </p>
          </div>

          {/* Dashboard Boxes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 max-w-4xl mx-auto">
            {bloggerBoxes.map((box, index) => (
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

        <FloatingChat />
      </div>
    </>
  );
};

export default BloggerDashboard;
