import { useState, useEffect } from "react";
import { Users, Search, Check, X, Eye, Instagram, Loader2 } from "lucide-react";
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

interface PendingBlogger {
  id: string;
  user_id: string;
  bio: string | null;
  category: string | null;
  instagram_url: string | null;
  followers_count: number | null;
  age: number | null;
  created_at: string;
}

const AdminPendingBloggersPage = () => {
  const { t } = useTranslation();
  const [bloggers, setBloggers] = useState<PendingBlogger[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBlogger, setSelectedBlogger] = useState<PendingBlogger | null>(null);

  const fetchBloggers = async () => {
    try {
      const { data, error } = await supabase
        .from("blogger_profiles")
        .select("*")
        .eq("is_active", false)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setBloggers(data || []);
    } catch (error) {
      console.error("Error fetching bloggers:", error);
      toast({ title: t("error"), description: t("loading_error"), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBloggers();

    const channel = supabase
      .channel("blogger-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "blogger_profiles" }, () => {
        fetchBloggers();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredBloggers = bloggers.filter(
    (b) =>
      (b.bio?.includes(searchQuery) || false) ||
      (b.category?.includes(searchQuery) || false) ||
      (b.instagram_url?.includes(searchQuery) || false)
  );

  const handleApprove = async (id: string, userId: string) => {
    try {
      const { error } = await supabase
        .from("blogger_profiles")
        .update({ is_active: true })
        .eq("id", id);

      if (error) throw error;

      await sendApprovalNotification(userId, "blogger");

      setSelectedBlogger(null);
      toast({ title: t("accepted"), description: t("approve_success") });
      fetchBloggers();
    } catch (error) {
      console.error("Error approving blogger:", error);
      toast({ title: t("error"), description: t("error"), variant: "destructive" });
    }
  };

  const handleReject = async (id: string, userId: string) => {
    try {
      await sendRejectionNotification(userId, "blogger");

      const { error } = await supabase
        .from("blogger_profiles")
        .delete()
        .eq("id", id);

      if (error) throw error;
      setSelectedBlogger(null);
      toast({ title: t("rejected"), description: t("reject_success"), variant: "destructive" });
      fetchBloggers();
    } catch (error) {
      console.error("Error rejecting blogger:", error);
      toast({ title: t("error"), description: t("error"), variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <AdminDashboardLayout title={t("pending_bloggers_title")}>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AdminDashboardLayout>
    );
  }

  return (
    <>
      <Helmet>
        <title>{t("pending_bloggers_title")} | {t("admin_dashboard")}</title>
      </Helmet>

      <AdminDashboardLayout title={t("pending_bloggers_title")}>
        <div className="space-y-6">
          {/* Stats Card */}
          <Card className={cn(
            "bg-card/60 backdrop-blur-md border-border/30",
            "dark:bg-card/80"
          )}>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-primary to-primary/60">
                <Users className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <div className="text-2xl font-bold">{bloggers.length}</div>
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
            {filteredBloggers.map((blogger) => (
              <Card key={blogger.id} className={cn(
                "bg-card/60 backdrop-blur-md border-border/30",
                "hover:border-primary/30 transition-all",
                "dark:bg-card/80"
              )}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-primary-foreground font-bold">
                        {blogger.category?.charAt(0) || "B"}
                      </div>
                      <div>
                        <h3 className="font-semibold">{blogger.category || t("no_category")}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Instagram className="w-4 h-4" />
                          {blogger.instagram_url || "-"}
                          <span className="mx-1">•</span>
                          {(blogger.followers_count || 0).toLocaleString()} {t("followers_count")}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{blogger.category || "-"}</Badge>
                      <Button variant="ghost" size="icon" onClick={() => setSelectedBlogger(blogger)}>
                        <Eye className="w-5 h-5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-emerald-500 hover:bg-emerald-500/10"
                        onClick={() => handleApprove(blogger.id, blogger.user_id)}
                      >
                        <Check className="w-5 h-5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => handleReject(blogger.id, blogger.user_id)}
                      >
                        <X className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredBloggers.length === 0 && (
              <Card className="p-8 text-center bg-card/60 backdrop-blur-md border-border/30">
                <div className="text-muted-foreground">{t("no_pending_requests")}</div>
              </Card>
            )}
          </div>
        </div>

        <Dialog open={!!selectedBlogger} onOpenChange={() => setSelectedBlogger(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{t("details")}</DialogTitle>
            </DialogHeader>
            {selectedBlogger && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm text-muted-foreground">{t("instagram_id")}</div>
                    <div className="font-medium">{selectedBlogger.instagram_url || "-"}</div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm text-muted-foreground">{t("followers")}</div>
                    <div className="font-medium">{(selectedBlogger.followers_count || 0).toLocaleString()}</div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm text-muted-foreground">{t("category_label")}</div>
                    <div className="font-medium">{selectedBlogger.category || "-"}</div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm text-muted-foreground">{t("age_label")}</div>
                    <div className="font-medium">{selectedBlogger.age || "-"} {t("years")}</div>
                  </div>
                </div>

                <div className="p-3 bg-muted/50 rounded-lg">
                  <div className="text-sm text-muted-foreground mb-1">{t("bio")}</div>
                  <div>{selectedBlogger.bio || "-"}</div>
                </div>

                <div className="flex gap-2">
                  <Button className="flex-1 bg-emerald-500 hover:bg-emerald-600" onClick={() => handleApprove(selectedBlogger.id, selectedBlogger.user_id)}>
                    <Check className="w-4 h-4 ml-2" />
                    {t("approve")}
                  </Button>
                  <Button variant="destructive" className="flex-1" onClick={() => handleReject(selectedBlogger.id, selectedBlogger.user_id)}>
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

export default AdminPendingBloggersPage;