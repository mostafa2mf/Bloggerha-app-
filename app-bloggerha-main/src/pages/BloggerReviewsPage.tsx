import { useState, useEffect } from "react";
import { Star, X, Check, Camera, Loader2, Building2, Upload } from "lucide-react";
import { format } from "date-fns-jalali";
import { faIR } from "date-fns-jalali/locale";
import { format as formatEn } from "date-fns";
import DashboardHeader from "@/components/DashboardHeader";
import DashboardBackground from "@/components/DashboardBackground";
import FloatingChat from "@/components/FloatingChat";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Helmet } from "react-helmet-async";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { reviewSchema, VALIDATION_LIMITS } from "@/lib/validations";
import { useTranslation } from "react-i18next";

interface Review {
  id: string;
  campaign_id: string | null;
  content: string;
  rating: number | null;
  status: string;
  created_at: string;
  images?: string[] | null;
}

interface Campaign {
  id: string;
  title: string;
  description: string | null;
}

const BloggerReviewsPage = () => {
  const { t, i18n } = useTranslation();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reviewContent, setReviewContent] = useState("");
  const [rating, setRating] = useState(5);
  const [reviewImages, setReviewImages] = useState<string[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [contentError, setContentError] = useState("");
  const { user } = useAuth();

  const isPersian = i18n.language === "fa";

  const fetchData = async () => {
    if (!user) return;
    try {
      const { data: reviewsData, error: reviewsError } = await supabase.from("reviews").select("*").eq("blogger_id", user.id).order("created_at", { ascending: false });
      if (reviewsError) throw reviewsError;
      setReviews(reviewsData || []);
      const { data: campaignsData, error: campaignsError } = await supabase.from("campaigns").select("id, title, description").eq("status", "active");
      if (campaignsError) throw campaignsError;
      setCampaigns(campaignsData || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast({ title: t("error"), description: t("error_fetching_data"), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const channel = supabase.channel("blogger-reviews").on("postgres_changes", { event: "*", schema: "public", table: "reviews", filter: `blogger_id=eq.${user?.id}` }, () => { fetchData(); }).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const handleCardClick = (campaign: Campaign) => {
    const existingReview = reviews.find(r => r.campaign_id === campaign.id);
    if (existingReview) {
      toast({ title: t("already_reviewed"), description: t("already_reviewed_desc") });
      return;
    }
    setSelectedCampaign(campaign);
    setReviewContent("");
    setRating(5);
    setReviewImages([]);
    setIsDialogOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !user) return;
    if (reviewImages.length >= 5) {
      toast({ title: t("images_limit_error"), variant: "destructive" });
      return;
    }
    setUploadingImage(true);
    try {
      const file = files[0];
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from("profile-images").upload(fileName, file);
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage.from("profile-images").getPublicUrl(fileName);
      setReviewImages([...reviewImages, urlData.publicUrl]);
      toast({ title: t("image_uploaded") });
    } catch (error) {
      console.error("Error uploading image:", error);
      toast({ title: t("error"), description: t("upload_error"), variant: "destructive" });
    } finally {
      setUploadingImage(false);
    }
  };

  const removeImage = (index: number) => {
    setReviewImages(reviewImages.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!user || !selectedCampaign) return;
    const validationResult = reviewSchema.safeParse({ content: reviewContent, rating });
    if (!validationResult.success) {
      const contentErr = validationResult.error.errors.find(e => e.path[0] === "content");
      if (contentErr) setContentError(contentErr.message);
      toast({ title: t("error"), description: validationResult.error.errors[0]?.message || t("invalid_message"), variant: "destructive" });
      return;
    }
    setContentError("");
    setSubmitting(true);
    try {
      const { error } = await supabase.from("reviews").insert({ blogger_id: user.id, campaign_id: selectedCampaign.id, content: validationResult.data.content, rating: validationResult.data.rating, status: "pending", images: reviewImages });
      if (error) throw error;
      toast({ title: t("review_submitted"), description: t("review_submitted_desc") });
      setIsDialogOpen(false);
      setReviewContent("");
      setReviewImages([]);
      fetchData();
    } catch (error) {
      console.error("Error submitting review:", error);
      toast({ title: t("error"), description: t("error_submitting_review"), variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved": return <Badge className="bg-green-500/20 text-green-500">{t("approved")}</Badge>;
      case "rejected": return <Badge className="bg-red-500/20 text-red-500">{t("rejected")}</Badge>;
      default: return <Badge className="bg-yellow-500/20 text-yellow-500">{t("pending")}</Badge>;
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
        <title>{t("box_reviews_title")} | {t("blogger_panel")}</title>
        <meta name="description" content={t("box_reviews_desc")} />
      </Helmet>
      <div className="min-h-screen bg-background relative">
        <DashboardBackground />
        <DashboardHeader title={t("box_reviews_title")} showBack />
        <main className="container mx-auto px-4 py-8 relative z-10">
          {reviews.length > 0 && (
            <div className="mb-8">
              <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2"><Star className="w-5 h-5 text-primary" />{t("my_reviews", { count: reviews.length })}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {reviews.map((review) => (
                  <Card key={review.id} className="p-4 border-primary/20">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">{[1, 2, 3, 4, 5].map((star) => (<Star key={star} className={`w-4 h-4 ${star <= (review.rating || 0) ? "text-yellow-500 fill-yellow-500" : "text-muted-foreground"}`} />))}</div>
                      {getStatusBadge(review.status)}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-3">{review.content}</p>
                    <p className="text-xs text-muted-foreground mt-2">{isPersian ? format(new Date(review.created_at), "d MMMM yyyy", { locale: faIR }) : formatEn(new Date(review.created_at), "PPP")}</p>
                  </Card>
                ))}
              </div>
            </div>
          )}
          <div>
            <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2"><Building2 className="w-5 h-5 text-primary" />{t("active_campaigns_review")}</h2>
            {campaigns.length === 0 ? (
              <Card className="p-12 text-center"><Star className="w-12 h-12 text-muted-foreground mx-auto mb-4" /><p className="text-muted-foreground">{t("no_campaigns_review")}</p></Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {campaigns.map((campaign) => {
                  const hasReview = reviews.some(r => r.campaign_id === campaign.id);
                  return (
                    <Card key={campaign.id} onClick={() => handleCardClick(campaign)} className={`group relative bg-card/50 backdrop-blur-xl border-primary/10 hover:border-primary/60 transition-all duration-500 overflow-hidden cursor-pointer aspect-square hover:shadow-[0_0_30px_rgba(212,175,55,0.4)] hover:scale-[1.02] ${hasReview ? "opacity-60" : ""}`}>
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <div className="p-6 h-full flex flex-col relative z-10">
                        <div className="flex items-start justify-between mb-4"><div className="text-4xl group-hover:scale-110 transition-transform duration-300">📢</div>{hasReview && (<Badge className="bg-green-500/20 text-green-500">{t("reviewed")}</Badge>)}</div>
                        <h3 className="text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors">{campaign.title}</h3>
                        <p className="text-muted-foreground text-sm flex-grow line-clamp-3">{campaign.description || t("no_description")}</p>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/0 to-transparent group-hover:via-primary transition-all duration-500" />
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </main>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="bg-card/95 backdrop-blur-xl border-primary/20 max-w-md">
            <DialogHeader><DialogTitle className="text-primary flex items-center gap-2"><Star className="w-5 h-5" />{t("write_review")} - {selectedCampaign?.title}</DialogTitle><DialogDescription>{t("box_reviews_desc")}</DialogDescription></DialogHeader>
            <div className="space-y-4 mt-4">
              <div><label className="block text-sm font-medium text-foreground mb-2">{t("rating")}</label><div className="flex items-center gap-2">{[1, 2, 3, 4, 5].map((star) => (<button key={star} type="button" onClick={() => setRating(star)} className="focus:outline-none"><Star className={`w-8 h-8 transition-colors ${star <= rating ? "text-yellow-500 fill-yellow-500" : "text-muted-foreground hover:text-yellow-500/50"}`} /></button>))}</div></div>
              <div><label className="block text-sm font-medium text-foreground mb-2">{t("review_text")}</label><Textarea value={reviewContent} onChange={(e) => { setReviewContent(e.target.value); if (contentError) setContentError(""); }} placeholder={t("type_message")} maxLength={VALIDATION_LIMITS.reviews.contentMax} className={`bg-background/50 border-primary/30 min-h-32 ${contentError ? "border-destructive" : ""}`} />{contentError && <p className="text-sm text-destructive mt-1">{contentError}</p>}<p className="text-xs text-muted-foreground mt-1">{reviewContent.length}/{VALIDATION_LIMITS.reviews.contentMax}</p></div>
              <div><label className="block text-sm font-medium text-foreground mb-2"><Camera className="w-4 h-4 inline ml-1" />{t("optional_images")}</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {reviewImages.map((img, index) => (<div key={index} className="relative w-16 h-16 rounded-lg overflow-hidden border border-primary/30"><img src={img} alt="" className="w-full h-full object-cover" /><button type="button" onClick={() => removeImage(index)} className="absolute top-0 right-0 bg-red-500 text-white p-0.5 rounded-bl"><X className="w-3 h-3" /></button></div>))}
                  {reviewImages.length < 5 && (<label className="w-16 h-16 rounded-lg border-2 border-dashed border-primary/30 flex items-center justify-center cursor-pointer hover:border-primary/60 transition-colors">{uploadingImage ? (<Loader2 className="w-5 h-5 animate-spin text-primary" />) : (<Upload className="w-5 h-5 text-primary" />)}<input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploadingImage} /></label>)}
                </div><p className="text-xs text-muted-foreground">{t("max_file_size_error")} (5)</p></div>
              <Button onClick={handleSubmit} disabled={submitting || !reviewContent.trim()} className="w-full bg-gradient-to-r from-primary to-primary/80 text-primary-foreground hover:from-primary/90 hover:to-primary/70">{submitting ? (<Loader2 className="w-4 h-4 animate-spin" />) : (<>{t("submit_to_admin")}</>)}</Button>
            </div>
          </DialogContent>
        </Dialog>
        <FloatingChat />
      </div>
    </>
  );
};

export default BloggerReviewsPage;
