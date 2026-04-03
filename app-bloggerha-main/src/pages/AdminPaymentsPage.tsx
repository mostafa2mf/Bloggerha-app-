import { useState, useEffect } from "react";
import { CreditCard, DollarSign, TrendingUp, TrendingDown, Calendar, Building2, Megaphone, Loader2, Download } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns-jalali";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

interface PaymentRecord {
  id: string;
  campaignTitle: string;
  businessName: string;
  amount: number;
  date: string;
  status: "paid" | "pending" | "refunded";
}

const AdminPaymentsPage = () => {
  const { t, i18n } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    pendingPayments: 0,
    refundedAmount: 0,
    campaignCount: 0,
  });

  useEffect(() => {
    fetchPaymentData();
  }, []);

  const fetchPaymentData = async () => {
    try {
      const { data: campaigns, error } = await supabase
        .from("campaigns")
        .select("id, title, budget, status, created_at, business_id")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const paymentRecords: PaymentRecord[] = [];
      let totalRevenue = 0;
      let pendingPayments = 0;

      for (const campaign of campaigns || []) {
        const { data: business } = await supabase
          .from("business_profiles")
          .select("business_name")
          .eq("user_id", campaign.business_id)
          .single();

        const amount = Number(campaign.budget) || 0;
        const paymentStatus = campaign.status === "active" ? "paid" : campaign.status === "pending" ? "pending" : "refunded";

        if (paymentStatus === "paid") totalRevenue += amount;
        if (paymentStatus === "pending") pendingPayments += amount;

        paymentRecords.push({
          id: campaign.id,
          campaignTitle: campaign.title,
          businessName: business?.business_name || t("unknown_user"),
          amount,
          date: campaign.created_at,
          status: paymentStatus,
        });
      }

      setPayments(paymentRecords);
      setStats({
        totalRevenue,
        pendingPayments,
        refundedAmount: 0,
        campaignCount: campaigns?.length || 0,
      });
    } catch (error) {
      console.error("Error fetching payments:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat(i18n.language === "fa" ? "fa-IR" : "en-US").format(amount) + " " + t("toman");
  };

  const formatDate = (dateString: string) => {
    try {
      if (i18n.language === "fa") {
        return format(new Date(dateString), "yyyy/MM/dd");
      }
      return new Date(dateString).toLocaleDateString("en-US");
    } catch {
      return dateString;
    }
  };

  const handleExport = () => {
    const csvContent = payments.map(p =>
      `${p.campaignTitle},${p.businessName},${p.amount},${p.status},${p.date}`
    ).join("\n");

    const headers = `${t("campaign")},${t("brand_label")},${t("amount")},${t("status")},${t("date_label")}`;
    const blob = new Blob([`${headers}\n${csvContent}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payments-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t("report_downloaded"));
  };

  const getStatusBadge = (status: PaymentRecord["status"]) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-500/20 text-green-500 hover:bg-green-500/30">{t("paid")}</Badge>;
      case "pending":
        return <Badge className="bg-yellow-500/20 text-yellow-600 hover:bg-yellow-500/30">{t("pending")}</Badge>;
      case "refunded":
        return <Badge className="bg-red-500/20 text-red-500 hover:bg-red-500/30">{t("refunded")}</Badge>;
    }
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
        <title>{t("payments_title")}</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title={t("payments_title").split(" | ")[0]} showBack />

        <main className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-chart-3/20 flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-chart-3" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">{t("financial_management")}</h2>
                <p className="text-sm text-muted-foreground">{t("financial_management_desc")}</p>
              </div>
            </div>
            <Button onClick={handleExport} variant="outline" className="gap-2">
              <Download className="w-4 h-4" />
              {t("export_excel")}
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/5 border-green-500/20">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-green-500">{(stats.totalRevenue / 1000000).toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US", { maximumFractionDigits: 1 })}M</p>
                    <p className="text-xs text-muted-foreground">{t("total_revenue")}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-500/10 to-orange-500/5 border-yellow-500/20">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-yellow-600">{(stats.pendingPayments / 1000000).toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US", { maximumFractionDigits: 1 })}M</p>
                    <p className="text-xs text-muted-foreground">{t("pending")}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-red-500/10 to-pink-500/5 border-red-500/20">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                    <TrendingDown className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-red-500">{(stats.refundedAmount / 1000000).toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US", { maximumFractionDigits: 1 })}M</p>
                    <p className="text-xs text-muted-foreground">{t("refunded")}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                    <Megaphone className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-primary">{stats.campaignCount.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</p>
                    <p className="text-xs text-muted-foreground">{t("all")} {t("campaigns")}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payments Table */}
          <Card className="bg-background/40 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" />
                {t("transactions_list")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {payments.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <CreditCard className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>{t("no_transactions")}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {payments.map(payment => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between p-4 rounded-xl bg-primary/5 hover:bg-primary/10 transition-all"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-chart-2/20 flex items-center justify-center">
                          <Megaphone className="w-5 h-5 text-chart-2" />
                        </div>
                        <div>
                          <h4 className="font-medium text-foreground">{payment.campaignTitle}</h4>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Building2 className="w-3 h-3" />
                            {payment.businessName}
                          </p>
                        </div>
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-foreground">{formatAmount(payment.amount)}</p>
                        <div className="flex items-center gap-2 mt-1">
                          {getStatusBadge(payment.status)}
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatDate(payment.date)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </>
  );
};

export default AdminPaymentsPage;