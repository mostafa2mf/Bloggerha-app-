import { useState, useEffect } from "react";
import { FileText, Download, Calendar, TrendingUp, Users, Building2, Megaphone, DollarSign, Loader2, Filter } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

interface ReportData {
  totalBloggers: number;
  activeBloggers: number;
  totalBusinesses: number;
  activeBusinesses: number;
  totalCampaigns: number;
  activeCampaigns: number;
  pendingCampaigns: number;
  totalBudget: number;
  totalReviews: number;
  pendingReviews: number;
  totalInvitations: number;
  acceptedInvitations: number;
}

const AdminReportsPage = () => {
  const { t, i18n } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [reportType, setReportType] = useState("overview");
  const [dateRange, setDateRange] = useState("monthly");

  useEffect(() => {
    fetchReportData();
  }, [dateRange]);

  const fetchReportData = async () => {
    try {
      setLoading(true);

      const [bloggersRes, businessesRes, campaignsRes, reviewsRes, invitationsRes] = await Promise.all([
        supabase.from("blogger_profiles").select("is_active"),
        supabase.from("business_profiles").select("is_active"),
        supabase.from("campaigns").select("status, budget"),
        supabase.from("reviews").select("status"),
        supabase.from("invitations").select("status"),
      ]);

      const bloggers = bloggersRes.data || [];
      const businesses = businessesRes.data || [];
      const campaigns = campaignsRes.data || [];
      const reviews = reviewsRes.data || [];
      const invitations = invitationsRes.data || [];

      setReportData({
        totalBloggers: bloggers.length,
        activeBloggers: bloggers.filter(b => b.is_active).length,
        totalBusinesses: businesses.length,
        activeBusinesses: businesses.filter(b => b.is_active).length,
        totalCampaigns: campaigns.length,
        activeCampaigns: campaigns.filter(c => c.status === "active").length,
        pendingCampaigns: campaigns.filter(c => c.status === "pending").length,
        totalBudget: campaigns.reduce((sum, c) => sum + (Number(c.budget) || 0), 0),
        totalReviews: reviews.length,
        pendingReviews: reviews.filter(r => r.status === "pending").length,
        totalInvitations: invitations.length,
        acceptedInvitations: invitations.filter(i => i.status === "accepted").length,
      });
    } catch (error) {
      console.error("Error fetching report data:", error);
      toast.error(t("error_loading_reviews"));
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (!reportData) return;

    const reportContent = `
${t("system_reports")}
========================
${t("date_label")}: ${new Date().toLocaleDateString(i18n.language === "fa" ? "fa-IR" : "en-US")}

${t("bloggers")}:
- ${t("all")}: ${reportData.totalBloggers}
- ${t("active")}: ${reportData.activeBloggers}

${t("businesses")}:
- ${t("all")}: ${reportData.totalBusinesses}
- ${t("active")}: ${reportData.activeBusinesses}

${t("campaigns")}:
- ${t("all")}: ${reportData.totalCampaigns}
- ${t("active")}: ${reportData.activeCampaigns}
- ${t("pending")}: ${reportData.pendingCampaigns}
- ${t("total_budget")}: ${reportData.totalBudget.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")} ${t("toman")}

${t("reviews")}:
- ${t("all")}: ${reportData.totalReviews}
- ${t("pending")}: ${reportData.pendingReviews}

${t("invitations")}:
- ${t("all")}: ${reportData.totalInvitations}
- ${t("accepted")}: ${reportData.acceptedInvitations}
    `;

    const blob = new Blob([reportContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `report-${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t("report_downloaded"));
  };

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
        <title>{t("reports_title")}</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title={t("reports")} showBack />

        <main className="container mx-auto px-4 py-8">
          {/* Header Controls */}
          <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center mb-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">{t("system_reports")}</h2>
                <p className="text-sm text-muted-foreground">{t("system_reports_desc")}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-40">
                  <Calendar className="w-4 h-4 ml-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">{t("daily")}</SelectItem>
                  <SelectItem value="weekly">{t("weekly")}</SelectItem>
                  <SelectItem value="monthly">{t("monthly")}</SelectItem>
                  <SelectItem value="yearly">{t("yearly")}</SelectItem>
                </SelectContent>
              </Select>

              <Button onClick={handleExport} className="gap-2">
                <Download className="w-4 h-4" />
                {t("download_report")}
              </Button>
            </div>
          </div>

          {reportData && (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                        <Users className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-primary">{reportData.totalBloggers.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</p>
                        <p className="text-xs text-muted-foreground">{t("bloggers")}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-chart-1/10 to-chart-1/5 border-chart-1/20">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-chart-1/20 flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-chart-1" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-chart-1">{reportData.totalBusinesses.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</p>
                        <p className="text-xs text-muted-foreground">{t("businesses")}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-chart-2/10 to-chart-2/5 border-chart-2/20">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-chart-2/20 flex items-center justify-center">
                        <Megaphone className="w-5 h-5 text-chart-2" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-chart-2">{reportData.totalCampaigns.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</p>
                        <p className="text-xs text-muted-foreground">{t("campaigns")}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-chart-3/10 to-chart-3/5 border-chart-3/20">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-chart-3/20 flex items-center justify-center">
                        <DollarSign className="w-5 h-5 text-chart-3" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-chart-3">{(reportData.totalBudget / 1000000).toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US", { maximumFractionDigits: 1 })}M</p>
                        <p className="text-xs text-muted-foreground">{t("total_budget")}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Detailed Reports */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card className="bg-background/40 border-primary/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Users className="w-5 h-5 text-primary" />
                      {t("blogger_label")} {t("reports")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between p-3 rounded-lg bg-primary/5">
                      <span className="text-muted-foreground">{t("all")} {t("bloggers")}</span>
                      <span className="font-bold text-foreground">{reportData.totalBloggers.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</span>
                    </div>
                    <div className="flex justify-between p-3 rounded-lg bg-green-500/10">
                      <span className="text-muted-foreground">{t("active")}</span>
                      <span className="font-bold text-green-500">{reportData.activeBloggers.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</span>
                    </div>
                    <div className="flex justify-between p-3 rounded-lg bg-muted/50">
                      <span className="text-muted-foreground">{t("inactive")}</span>
                      <span className="font-bold">{(reportData.totalBloggers - reportData.activeBloggers).toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</span>
                    </div>
                    <div className="flex justify-between p-3 rounded-lg bg-primary/10">
                      <span className="text-muted-foreground">{t("active_rate")}</span>
                      <span className="font-bold text-primary">
                        {(reportData.totalBloggers > 0
                          ? Math.round((reportData.activeBloggers / reportData.totalBloggers) * 100)
                          : 0).toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}%
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-background/40 border-primary/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Megaphone className="w-5 h-5 text-primary" />
                      {t("campaigns")} {t("reports")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between p-3 rounded-lg bg-primary/5">
                      <span className="text-muted-foreground">{t("all")} {t("campaigns")}</span>
                      <span className="font-bold text-foreground">{reportData.totalCampaigns.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</span>
                    </div>
                    <div className="flex justify-between p-3 rounded-lg bg-green-500/10">
                      <span className="text-muted-foreground">{t("active")}</span>
                      <span className="font-bold text-green-500">{reportData.activeCampaigns.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</span>
                    </div>
                    <div className="flex justify-between p-3 rounded-lg bg-yellow-500/10">
                      <span className="text-muted-foreground">{t("pending")}</span>
                      <span className="font-bold text-yellow-600">{reportData.pendingCampaigns.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</span>
                    </div>
                    <div className="flex justify-between p-3 rounded-lg bg-chart-3/10">
                      <span className="text-muted-foreground">{t("average_budget") || t("total_budget")}</span>
                      <span className="font-bold text-chart-3">
                        {(reportData.totalCampaigns > 0
                          ? Math.round(reportData.totalBudget / reportData.totalCampaigns)
                          : 0).toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-background/40 border-primary/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <TrendingUp className="w-5 h-5 text-primary" />
                      {t("performance_report")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between p-3 rounded-lg bg-primary/5">
                      <span className="text-muted-foreground">{t("total_reviews")}</span>
                      <span className="font-bold text-foreground">{reportData.totalReviews.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</span>
                    </div>
                    <div className="flex justify-between p-3 rounded-lg bg-yellow-500/10">
                      <span className="text-muted-foreground">{t("pending")} {t("reviews")}</span>
                      <span className="font-bold text-yellow-600">{reportData.pendingReviews.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</span>
                    </div>
                    <div className="flex justify-between p-3 rounded-lg bg-primary/5">
                      <span className="text-muted-foreground">{t("total_invitations") || t("invitations")}</span>
                      <span className="font-bold">{reportData.totalInvitations.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</span>
                    </div>
                    <div className="flex justify-between p-3 rounded-lg bg-green-500/10">
                      <span className="text-muted-foreground">{t("acceptance_rate")}</span>
                      <span className="font-bold text-green-500">
                        {(reportData.totalInvitations > 0
                          ? Math.round((reportData.acceptedInvitations / reportData.totalInvitations) * 100)
                          : 0).toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}%
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </main>
      </div>
    </>
  );
};

export default AdminReportsPage;