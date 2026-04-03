import { useState, useEffect } from "react";
import { Building2, Search, Check, X, Eye, Globe, MapPin, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { sendApprovalNotification, sendRejectionNotification } from "@/lib/notifications";
import { AdminDashboardLayout } from "@/components/admin/AdminDashboardLayout";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

interface PendingBusiness {
  id: string;
  user_id: string;
  business_name: string;
  business_type: string | null;
  city: string | null;
  website: string | null;
  description: string | null;
  created_at: string;
}

const AdminPendingBusinessesPage = () => {
  const { t } = useTranslation();
  const [businesses, setBusinesses] = useState<PendingBusiness[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBusiness, setSelectedBusiness] = useState<PendingBusiness | null>(null);

  const fetchBusinesses = async () => {
    try {
      const { data, error } = await supabase
        .from("business_profiles")
        .select("*")
        .eq("is_active", false)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setBusinesses(data || []);
    } catch (error) {
      console.error("Error fetching businesses:", error);
      toast({ title: t("error"), description: t("loading_error"), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusinesses();

    const channel = supabase
      .channel("business-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "business_profiles" }, () => {
        fetchBusinesses();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredBusinesses = businesses.filter(
    (b) =>
      b.business_name.includes(searchQuery) ||
      (b.city?.includes(searchQuery) || false) ||
      (b.business_type?.includes(searchQuery) || false)
  );

  const handleApprove = async (id: string, userId: string) => {
    try {
      const { error } = await supabase
        .from("business_profiles")
        .update({ is_active: true })
        .eq("id", id);

      if (error) throw error;

      await sendApprovalNotification(userId, "business");

      setSelectedBusiness(null);
      toast({ title: t("accepted"), description: t("approve_success") });
      fetchBusinesses();
    } catch (error) {
      console.error("Error approving business:", error);
      toast({ title: t("error"), description: t("error"), variant: "destructive" });
    }
  };

  const handleReject = async (id: string, userId: string) => {
    try {
      await sendRejectionNotification(userId, "business");

      const { error } = await supabase
        .from("business_profiles")
        .delete()
        .eq("id", id);

      if (error) throw error;
      setSelectedBusiness(null);
      toast({ title: t("rejected"), description: t("reject_success"), variant: "destructive" });
      fetchBusinesses();
    } catch (error) {
      console.error("Error rejecting business:", error);
      toast({ title: t("error"), description: t("error"), variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <AdminDashboardLayout title={t("pending_businesses_title")}>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AdminDashboardLayout>
    );
  }

  return (
    <>
      <Helmet>
        <title>{t("pending_businesses_title")} | {t("admin_dashboard")}</title>
      </Helmet>

      <AdminDashboardLayout title={t("pending_businesses_title")}>
        <div className="space-y-6">
          {/* Stats Card */}
          <Card className={cn(
            "bg-card/60 backdrop-blur-md border-border/30",
            "dark:bg-card/80"
          )}>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-chart-2 to-chart-2/60">
                <Building2 className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <div className="text-2xl font-bold">{businesses.length}</div>
                <div className="text-sm text-muted-foreground">{t("pending")}</div>
              </div>
            </CardContent>
          </Card>

          {/* Search */}
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              placeholder={t("search")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 bg-background/50"
            />
          </div>

          {/* List */}
          <div className="grid gap-4">
            {filteredBusinesses.map((business) => (
              <Card key={business.id} className={cn(
                "bg-card/60 backdrop-blur-md border-border/30",
                "hover:border-primary/30 transition-all",
                "dark:bg-card/80"
              )}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-chart-2 to-chart-2/60 flex items-center justify-center text-primary-foreground font-bold">
                        {business.business_name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-semibold">{business.business_name}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          {business.city || "-"}
                          <span className="mx-1">•</span>
                          <Globe className="w-4 h-4" />
                          {business.website || "-"}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{business.business_type || "-"}</Badge>
                      <Button variant="ghost" size="icon" onClick={() => setSelectedBusiness(business)}>
                        <Eye className="w-5 h-5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-emerald-500 hover:bg-emerald-500/10"
                        onClick={() => handleApprove(business.id, business.user_id)}
                      >
                        <Check className="w-5 h-5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => handleReject(business.id, business.user_id)}
                      >
                        <X className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredBusinesses.length === 0 && (
              <Card className="p-8 text-center bg-card/60 backdrop-blur-md border-border/30">
                <div className="text-muted-foreground">{t("no_pending_requests")}</div>
              </Card>
            )}
          </div>
        </div>

        <Dialog open={!!selectedBusiness} onOpenChange={() => setSelectedBusiness(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{t("details")}</DialogTitle>
            </DialogHeader>
            {selectedBusiness && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm text-muted-foreground">{t("select_business_type")}</div>
                    <div className="font-medium">{selectedBusiness.business_type || "-"}</div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm text-muted-foreground">{t("location")}</div>
                    <div className="font-medium">{selectedBusiness.city || "-"}</div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg col-span-2">
                    <div className="text-sm text-muted-foreground">{t("website")}</div>
                    <div className="font-medium">{selectedBusiness.website || "-"}</div>
                  </div>
                </div>

                <div className="p-3 bg-muted/50 rounded-lg">
                  <div className="text-sm text-muted-foreground mb-1">{t("description")}</div>
                  <div>{selectedBusiness.description || "-"}</div>
                </div>

                <div className="flex gap-2">
                  <Button className="flex-1 bg-emerald-500 hover:bg-emerald-600" onClick={() => handleApprove(selectedBusiness.id, selectedBusiness.user_id)}>
                    <Check className="w-4 h-4 ml-2" />
                    {t("approve")}
                  </Button>
                  <Button variant="destructive" className="flex-1" onClick={() => handleReject(selectedBusiness.id, selectedBusiness.user_id)}>
                    <X className="w-4 h-4 ml-2" />
                    {t("reject")}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </AdminDashboardLayout>
    </>
  );
};

export default AdminPendingBusinessesPage;