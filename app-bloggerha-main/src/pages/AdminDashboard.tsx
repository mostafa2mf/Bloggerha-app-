import {
  Users,
  Building2,
  Megaphone,
  Clock,
  Loader2,
  Star
} from "lucide-react";
import { Helmet } from "react-helmet-async";
import { useAdminStats } from "@/hooks/useAdminStats";
import { AdminDashboardLayout } from "@/components/admin/AdminDashboardLayout";
import { AdminStatsCard } from "@/components/admin/AdminStatsCard";
import { AdminPendingCard } from "@/components/admin/AdminPendingCard";
import { AdminActivityCard } from "@/components/admin/AdminActivityCard";
import { AdminReminderBanner } from "@/components/admin/AdminReminderBanner";
import { useTranslation } from "react-i18next";

const AdminDashboard = () => {
  const { t } = useTranslation();
  const { stats, loading } = useAdminStats();

  const totalCampaigns = stats.pendingCampaigns + stats.activeCampaigns + stats.inactiveCampaigns;
  const totalBloggers = stats.activeBloggers + stats.inactiveBloggers;
  const pendingTotal = stats.pendingBloggers + stats.pendingBusinesses;

  // Quick stats cards data
  const quickStats = [
    {
      title: t("box_campaigns_title"),
      value: totalCampaigns,
      icon: Megaphone,
      colorClass: "from-primary to-primary/60",
      href: "/dashboard/admin/campaigns/active"
    },
    {
      title: t("bloggers"),
      value: totalBloggers,
      icon: Users,
      colorClass: "from-chart-1 to-chart-1/60",
      href: "/dashboard/admin/bloggers/active"
    },
    {
      title: t("businesses"),
      value: stats.totalBusinesses,
      icon: Building2,
      colorClass: "from-chart-2 to-chart-2/60",
      href: "/dashboard/admin/businesses"
    },
    {
      title: t("pending"),
      value: pendingTotal,
      icon: Clock,
      colorClass: "from-chart-3 to-chart-3/60",
      href: "/dashboard/admin/pending-bloggers"
    },
  ];

  // Pending items for quick action
  const pendingItems = [
    { title: t("pending_bloggers"), count: stats.pendingBloggers, href: "/dashboard/admin/pending-bloggers", icon: Users },
    { title: t("pending_businesses"), count: stats.pendingBusinesses, href: "/dashboard/admin/pending-businesses", icon: Building2 },
    { title: t("pending_campaigns"), count: stats.pendingCampaigns, href: "/dashboard/admin/campaigns/pending", icon: Megaphone },
    { title: t("pending_reviews"), count: stats.pendingReviews, href: "/dashboard/admin/reviews", icon: Star },
  ];

  // Activity stats
  const activityStats = [
    { label: t("active_bloggers_count"), value: stats.activeBloggers, total: totalBloggers },
    { label: t("active_campaigns_stat"), value: stats.activeCampaigns, total: totalCampaigns },
  ];

  if (loading) {
    return (
      <AdminDashboardLayout title={t("dashboard")} welcomeMessage={t("admin_welcome")}>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AdminDashboardLayout>
    );
  }

  return (
    <>
      <Helmet>
        <title>{t("admin_dashboard")} | {t("app_name")}</title>
        <meta name="description" content={t("admin_panel_desc")} />
      </Helmet>

      <AdminDashboardLayout title={t("dashboard")} welcomeMessage={t("admin_welcome")}>
        <div className="space-y-6">
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {quickStats.map((stat, idx) => (
              <AdminStatsCard
                key={idx}
                title={stat.title}
                value={stat.value}
                icon={stat.icon}
                href={stat.href}
                colorClass={stat.colorClass}
              />
            ))}
          </div>

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Pending Items Card */}
            <div className="lg:col-span-2">
              <AdminPendingCard items={pendingItems} />
            </div>

            {/* Activity Stats Card */}
            <AdminActivityCard
              activityStats={activityStats}
              invitations={stats.totalInvitations}
              pendingReviews={stats.pendingReviews}
            />
          </div>

          {/* Quick Actions Banner */}
          <AdminReminderBanner pendingCount={pendingTotal} />
        </div>
      </AdminDashboardLayout>
    </>
  );
};

export default AdminDashboard;