import { useState, useEffect } from "react";
import { Star, Search, Check, X, Eye, Loader2 } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { sendApprovalNotification, sendRejectionNotification } from "@/lib/notifications";
import { useTranslation } from "react-i18next";

interface Review {
  id: string;
  blogger_id: string;
  campaign_id: string | null;
  content: string;
  rating: number | null;
  status: string;
  created_at: string;
}

const AdminReviewsPage = () => {
  const { t, i18n } = useTranslation();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);

  const { toast } = useToast();

  const fetchReviews = async () => {
    try {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setReviews(data || []);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      toast({ title: t("error"), description: t("error_loading_reviews"), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();

    const channel = supabase
      .channel("reviews-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "reviews" }, () => {
        fetchReviews();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredReviews = reviews.filter((r) => r.content.toLowerCase().includes(searchQuery.toLowerCase()));
  const pendingReviews = filteredReviews.filter((r) => r.status === "pending");
  const approvedReviews = filteredReviews.filter((r) => r.status === "approved");

  const handleApprove = async (id: string, bloggerId: string) => {
    try {
      const { error } = await supabase.from("reviews").update({ status: "approved" }).eq("id", id);
      if (error) throw error;

      // Send notification to blogger
      await sendApprovalNotification(bloggerId, "review");

      setSelectedReview(null);
      toast({ title: t("approved"), description: t("review_approved") });
      fetchReviews();
    } catch (error) {
      console.error("Error approving review:", error);
      toast({ title: t("error"), description: t("update_error"), variant: "destructive" });
    }
  };

  const handleReject = async (id: string, bloggerId: string) => {
    try {
      const { error } = await supabase.from("reviews").update({ status: "rejected" }).eq("id", id);
      if (error) throw error;

      // Send notification to blogger
      await sendRejectionNotification(bloggerId, "review");

      setSelectedReview(null);
      toast({ title: t("rejected"), description: t("review_rejected"), variant: "destructive" });
      fetchReviews();
    } catch (error) {
      console.error("Error rejecting review:", error);
      toast({ title: t("error"), description: t("update_error"), variant: "destructive" });
    }
  };

  const renderStars = (rating: number | null) => {
    return (
      <div className="flex gap-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${i < (rating || 0) ? "fill-yellow-500 text-yellow-500" : "text-gray-300"}`}
          />
        ))}
      </div>
    );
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
        <title>{t("manage_reviews_title")}</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title={t("manage_reviews")} showBack />

        <main className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card className="bg-gradient-to-br from-yellow-500/10 to-amber-500/5 border-yellow-500/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-yellow-500 to-amber-600 text-white">
                  <Star className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{pendingReviews.length}</div>
                  <div className="text-sm text-muted-foreground">{t("pending")}</div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border-emerald-500/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                  <Check className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{approvedReviews.length}</div>
                  <div className="text-sm text-muted-foreground">{t("approved")}</div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-primary to-primary/60 text-primary-foreground">
                  <Star className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{reviews.length}</div>
                  <div className="text-sm text-muted-foreground">{t("total_reviews")}</div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="relative mb-6">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              placeholder={t("search")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>

          <div className="mb-8">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500" />
              {t("pending")}
              <Badge variant="destructive">{pendingReviews.length}</Badge>
            </h2>
            <div className="grid gap-4">
              {pendingReviews.map((review) => (
                <Card key={review.id} className="hover:shadow-lg transition-all">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center text-white font-bold">
                          R
                        </div>
                        <div>
                          {renderStars(review.rating)}
                          <p className="mt-2 text-sm">{review.content}</p>
                          <div className="text-xs text-muted-foreground mt-1">
                            {new Date(review.created_at).toLocaleDateString(i18n.language === "fa" ? "fa-IR" : "en-US")}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" onClick={() => setSelectedReview(review)}>
                          <Eye className="w-5 h-5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-emerald-500 hover:bg-emerald-500/10"
                          onClick={() => handleApprove(review.id, review.blogger_id)}
                        >
                          <Check className="w-5 h-5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:bg-destructive/10"
                          onClick={() => handleReject(review.id, review.blogger_id)}
                        >
                          <X className="w-5 h-5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {pendingReviews.length === 0 && (
                <Card className="p-8 text-center">
                  <div className="text-muted-foreground">{t("no_reviews_pending")}</div>
                </Card>
              )}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Check className="w-5 h-5 text-emerald-500" />
              {t("approved")}
            </h2>
            <div className="grid gap-4">
              {approvedReviews.map((review) => (
                <Card key={review.id} className="opacity-60 hover:opacity-100 transition-all">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-sm">
                        ✓
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          {renderStars(review.rating)}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{review.content}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </main>

        <Dialog open={!!selectedReview} onOpenChange={() => setSelectedReview(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{t("review_details")}</DialogTitle>
            </DialogHeader>
            {selectedReview && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center text-white text-xl font-bold">
                    R
                  </div>
                  <div>
                    {renderStars(selectedReview.rating)}
                  </div>
                </div>

                <div className="p-3 bg-muted/50 rounded-lg">
                  <div className="text-sm text-muted-foreground mb-1">{t("review_text")}</div>
                  <p>{selectedReview.content}</p>
                </div>

                <div className="flex gap-2">
                  <Button className="flex-1 bg-emerald-500 hover:bg-emerald-600" onClick={() => handleApprove(selectedReview.id, selectedReview.blogger_id)}>
                    <Check className="w-4 h-4 ml-2" />
                    {t("approve")}
                  </Button>
                  <Button variant="destructive" className="flex-1" onClick={() => handleReject(selectedReview.id, selectedReview.blogger_id)}>
                    <X className="w-4 h-4 ml-2" />
                    {t("reject")}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
};

export default AdminReviewsPage;
