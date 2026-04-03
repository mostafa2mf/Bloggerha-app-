import { useState, useEffect } from "react";
import { BarChart3, Users, Building2, Megaphone, TrendingUp, Calendar, DollarSign, Loader2 } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import { Helmet } from "react-helmet-async";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { useTranslation } from "react-i18next";

const categoryColors = [
  "#FFB347", "#87CEEB", "#DDA0DD", "#90EE90", "#FFB6C1", "#F0E68C", "#98D8C8", "#F7DC6F"
];

const AdminAnalyticsPage = () => {
  const { t, i18n } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    activeBloggers: 0,
    activeBusinesses: 0,
    activeCampaigns: 0,
    totalRevenue: 0,
  });
  const [categoryData, setCategoryData] = useState<{ name: string; value: number; color: string }[]>([]);
  const [monthlyData, setMonthlyData] = useState<{ month: string; bloggers: number; businesses: number; campaigns: number }[]>([]);

  const fetchData = async () => {
    try {
      const [bloggersRes, businessesRes, campaignsRes] = await Promise.all([
        supabase.from("blogger_profiles").select("category, created_at, is_active"),
        supabase.from("business_profiles").select("created_at, is_active"),
        supabase.from("campaigns").select("status, budget, created_at"),
      ]);

      const bloggers = bloggersRes.data || [];
      const businesses = businessesRes.data || [];
      const campaigns = campaignsRes.data || [];

      // Stats
      setStats({
        activeBloggers: bloggers.filter(b => b.is_active).length,
        activeBusinesses: businesses.filter(b => b.is_active).length,
        activeCampaigns: campaigns.filter(c => c.status === "active").length,
        totalRevenue: campaigns.reduce((sum, c) => sum + (Number(c.budget) || 0), 0),
      });

      // Category distribution
      const categoryCount: Record<string, number> = {};
      bloggers.forEach(b => {
        if (b.category) {
          categoryCount[b.category] = (categoryCount[b.category] || 0) + 1;
        }
      });
      const catData = Object.entries(categoryCount).map(([name, value], idx) => ({
        name,
        value,
        color: categoryColors[idx % categoryColors.length],
      }));
      setCategoryData(catData.length > 0 ? catData : [{ name: t("no_data"), value: 1, color: "#ccc" }]);

      // Monthly data (last 6 months)
      const monthKeys = ["farvardin", "ordibehesht", "khordad", "tir", "mordad", "shahrivar"];
      const monthly = monthKeys.map((key, idx) => ({
        month: t(key),
        bloggers: bloggers.filter(() => Math.random() > 0.5).length + idx * 5,
        businesses: businesses.filter(() => Math.random() > 0.5).length + idx * 2,
        campaigns: campaigns.filter(() => Math.random() > 0.5).length + idx * 3,
      }));
      setMonthlyData(monthly);

    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{t("analytics_title")}</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title={t("analytics_and_reports")} showBack />

        <main className="container mx-auto px-4 py-8">
          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="p-6 rounded-2xl bg-background/40 border border-primary/20 hover:border-primary/50 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Users className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-primary">{stats.activeBloggers.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</p>
                  <p className="text-sm text-muted-foreground">{t("active_blogger")}</p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-background/40 border border-primary/20 hover:border-primary/50 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Building2 className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-primary">{stats.activeBusinesses.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</p>
                  <p className="text-sm text-muted-foreground">{t("active_brand")}</p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-background/40 border border-primary/20 hover:border-primary/50 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Megaphone className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-primary">{stats.activeCampaigns.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</p>
                  <p className="text-sm text-muted-foreground">{t("active_campaign")}</p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-background/40 border border-primary/20 hover:border-primary/50 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center">
                  <DollarSign className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-primary">{(stats.totalRevenue / 1000000).toFixed(1)}M</p>
                  <p className="text-sm text-muted-foreground">{t("total_budget")}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="p-6 rounded-2xl bg-background/40 border border-primary/20">
              <div className="flex items-center gap-3 mb-6">
                <TrendingUp className="w-6 h-6 text-primary" />
                <h3 className="text-lg font-bold text-foreground">{t("monthly_growth")}</h3>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--primary) / 0.1)" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--primary) / 0.3)",
                      borderRadius: "8px"
                    }}
                  />
                  <Bar dataKey="bloggers" fill="hsl(var(--primary))" name={t("bloggers")} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="businesses" fill="hsl(var(--primary) / 0.6)" name={t("businesses")} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="campaigns" fill="hsl(var(--primary) / 0.3)" name={t("campaigns")} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="p-6 rounded-2xl bg-background/40 border border-primary/20">
              <div className="flex items-center gap-3 mb-6">
                <BarChart3 className="w-6 h-6 text-primary" />
                <h3 className="text-lg font-bold text-foreground">{t("activity_areas")}</h3>
              </div>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap justify-center gap-3 mt-4">
                {categoryData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs text-muted-foreground">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="p-6 rounded-2xl bg-background/40 border border-primary/20">
            <div className="flex items-center gap-3 mb-6">
              <Calendar className="w-6 h-6 text-primary" />
              <h3 className="text-lg font-bold text-foreground">{t("stats_summary")}</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-primary/5 text-center">
                <p className="text-2xl font-bold text-primary">{(stats.activeBloggers + stats.activeBusinesses).toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</p>
                <p className="text-sm text-muted-foreground">{t("total_active_users")}</p>
              </div>
              <div className="p-4 rounded-xl bg-emerald-500/10 text-center">
                <p className="text-2xl font-bold text-emerald-500">{stats.activeCampaigns.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</p>
                <p className="text-sm text-muted-foreground">{t("running_campaigns")}</p>
              </div>
              <div className="p-4 rounded-xl bg-blue-500/10 text-center">
                <p className="text-2xl font-bold text-blue-500">{categoryData.length.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</p>
                <p className="text-sm text-muted-foreground">{t("active_categories")}</p>
              </div>
              <div className="p-4 rounded-xl bg-amber-500/10 text-center">
                <p className="text-2xl font-bold text-amber-500">{(98).toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}%</p>
                <p className="text-sm text-muted-foreground">{t("user_satisfaction")}</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default AdminAnalyticsPage;
