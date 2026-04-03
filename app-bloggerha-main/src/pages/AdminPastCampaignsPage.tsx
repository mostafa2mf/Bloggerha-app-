import { useState, useEffect } from "react";
import { Megaphone, Calendar, Building2, Eye, History } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import { Helmet } from "react-helmet-async";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns-jalali";

interface Campaign {
  id: string;
  title: string;
  description: string | null;
  budget: number | null;
  start_date: string | null;
  end_date: string | null;
  status: string;
  created_at: string;
  business_id: string;
  business_name?: string;
}

const AdminPastCampaignsPage = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    fetchPastCampaigns();
  }, []);

  const fetchPastCampaigns = async () => {
    try {
      const today = new Date().toISOString().split("T")[0];
      
      const { data, error } = await supabase
        .from("campaigns")
        .select("*")
        .lt("end_date", today)
        .order("end_date", { ascending: false });

      if (error) throw error;

      // Fetch business names
      const enrichedCampaigns = await Promise.all(
        (data || []).map(async (campaign) => {
          const { data: businessData } = await supabase
            .from("business_profiles")
            .select("business_name")
            .eq("user_id", campaign.business_id)
            .single();

          return {
            ...campaign,
            business_name: businessData?.business_name || "نامشخص",
          };
        })
      );

      setCampaigns(enrichedCampaigns);
    } catch (error) {
      console.error("Error fetching past campaigns:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "—";
    try {
      return format(new Date(dateString), "yyyy/MM/dd");
    } catch {
      return dateString;
    }
  };

  const formatBudget = (budget: number | null) => {
    if (!budget) return "—";
    return new Intl.NumberFormat("fa-IR").format(budget) + " تومان";
  };

  const CampaignCard = ({ campaign }: { campaign: Campaign }) => (
    <div
      onClick={() => { setSelectedCampaign(campaign); setIsDialogOpen(true); }}
      className="p-5 rounded-2xl bg-background/40 border border-muted/30 hover:border-muted/50 hover:shadow-lg transition-all duration-300 cursor-pointer opacity-80 hover:opacity-100"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-muted/20 flex items-center justify-center">
            <History className="w-6 h-6 text-muted-foreground" />
          </div>
          <div>
            <h3 className="font-bold text-foreground">{campaign.title}</h3>
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <Building2 className="w-3 h-3" /> {campaign.business_name}
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-muted/20 text-muted-foreground text-xs">
          پایان یافته
        </span>
      </div>
      
      {campaign.description && (
        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{campaign.description}</p>
      )}
      
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground font-medium">{formatBudget(campaign.budget)}</span>
        <span className="text-muted-foreground flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          {formatDate(campaign.end_date)}
        </span>
      </div>
    </div>
  );

  return (
    <>
      <Helmet>
        <title>کمپین‌های گذشته | داشبورد ادمین</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title="کمپین‌های گذشته" showBack />
        
        <main className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-muted/20 flex items-center justify-center">
              <History className="w-10 h-10 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-bold text-foreground">کمپین‌های پایان یافته</h2>
            <p className="text-muted-foreground mt-2">تاریخچه کمپین‌هایی که به اتمام رسیده‌اند</p>
          </div>

          {/* Stats */}
          <div className="max-w-sm mx-auto mb-8">
            <div className="p-4 rounded-xl bg-muted/10 border border-muted/30 text-center">
              <p className="text-3xl font-bold text-muted-foreground">{campaigns.length}</p>
              <p className="text-sm text-muted-foreground">کمپین پایان یافته</p>
            </div>
          </div>

          {/* Campaigns List */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-40 rounded-2xl" />
              ))}
            </div>
          ) : campaigns.length === 0 ? (
            <div className="text-center py-12">
              <History className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">هیچ کمپین پایان‌یافته‌ای وجود ندارد</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
              {campaigns.map(campaign => (
                <CampaignCard key={campaign.id} campaign={campaign} />
              ))}
            </div>
          )}
        </main>

        {/* Campaign Detail Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-lg bg-background/95 backdrop-blur-xl border-muted/30">
            {selectedCampaign && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-muted/20 flex items-center justify-center">
                      <History className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <div>
                      <span className="text-xl text-foreground">{selectedCampaign.title}</span>
                      <p className="text-sm text-muted-foreground mt-1">{selectedCampaign.business_name}</p>
                    </div>
                  </DialogTitle>
                </DialogHeader>

                <div className="space-y-4 mt-4">
                  {selectedCampaign.description && (
                    <p className="text-muted-foreground">{selectedCampaign.description}</p>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 rounded-lg bg-muted/5 border border-muted/10">
                      <p className="text-muted-foreground text-sm mb-1">بودجه</p>
                      <p className="font-bold">{formatBudget(selectedCampaign.budget)}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/5 border border-muted/10">
                      <p className="text-muted-foreground text-sm mb-1">تاریخ شروع</p>
                      <p className="font-medium">{formatDate(selectedCampaign.start_date)}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/5 border border-muted/10">
                      <p className="text-muted-foreground text-sm mb-1">تاریخ پایان</p>
                      <p className="font-medium">{formatDate(selectedCampaign.end_date)}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/5 border border-muted/10">
                      <p className="text-muted-foreground text-sm mb-1">تاریخ ایجاد</p>
                      <p className="font-medium">{formatDate(selectedCampaign.created_at)}</p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
};

export default AdminPastCampaignsPage;