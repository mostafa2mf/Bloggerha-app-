import { useState, useEffect } from "react";
import { Megaphone, Search, Check, X, Eye, DollarSign, Building2, Loader2 } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { sendApprovalNotification, sendRejectionNotification } from "@/lib/notifications";

interface Campaign {
  id: string;
  business_id: string;
  title: string;
  description: string | null;
  budget: number | null;
  status: string;
  created_at: string;
}

const AdminPendingCampaignsPage = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

  const fetchCampaigns = async () => {
    try {
      const { data, error } = await supabase
        .from("campaigns")
        .select("*")
        .eq("status", "pending")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setCampaigns(data || []);
    } catch (error) {
      console.error("Error fetching campaigns:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();

    const channel = supabase
      .channel("campaigns-pending")
      .on("postgres_changes", { event: "*", schema: "public", table: "campaigns" }, fetchCampaigns)
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const filteredCampaigns = campaigns.filter(c => c.title.includes(searchQuery));

  const handleApprove = async (id: string, businessId: string) => {
    try {
      const { error } = await supabase.from("campaigns").update({ status: "active" }).eq("id", id);
      if (error) throw error;
      
      // Send notification to business
      await sendApprovalNotification(businessId, "campaign");
      
      setSelectedCampaign(null);
      toast({ title: "تایید شد", description: "کمپین با موفقیت فعال شد" });
      fetchCampaigns();
    } catch (error) {
      console.error(error);
      toast({ title: "خطا", variant: "destructive" });
    }
  };

  const handleReject = async (id: string, businessId: string) => {
    try {
      const { error } = await supabase.from("campaigns").update({ status: "inactive" }).eq("id", id);
      if (error) throw error;
      
      // Send notification to business
      await sendRejectionNotification(businessId, "campaign");
      
      setSelectedCampaign(null);
      toast({ title: "رد شد", description: "کمپین رد شد", variant: "destructive" });
      fetchCampaigns();
    } catch (error) {
      console.error(error);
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
        <title>کمپین‌های در انتظار تایید | داشبورد ادمین</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title="کمپین‌های در انتظار تایید" showBack />

        <main className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/5 border-purple-500/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 text-white">
                  <Megaphone className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{campaigns.length}</div>
                  <div className="text-sm text-muted-foreground">در انتظار تایید</div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="relative mb-6">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input placeholder="جستجو..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pr-10" />
          </div>

          <div className="grid gap-4">
            {filteredCampaigns.map((campaign) => (
              <Card key={campaign.id} className="hover:shadow-lg transition-all">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white">
                        <Megaphone className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{campaign.title}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <DollarSign className="w-4 h-4" />
                          {campaign.budget?.toLocaleString() || 0} تومان
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" onClick={() => setSelectedCampaign(campaign)}>
                        <Eye className="w-5 h-5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-emerald-500 hover:bg-emerald-500/10" onClick={() => handleApprove(campaign.id, campaign.business_id)}>
                        <Check className="w-5 h-5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => handleReject(campaign.id, campaign.business_id)}>
                        <X className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredCampaigns.length === 0 && (
              <Card className="p-8 text-center">
                <div className="text-muted-foreground">کمپینی در انتظار تایید نیست</div>
              </Card>
            )}
          </div>
        </main>

        <Dialog open={!!selectedCampaign} onOpenChange={() => setSelectedCampaign(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>جزئیات کمپین</DialogTitle>
            </DialogHeader>
            {selectedCampaign && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white">
                    <Megaphone className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{selectedCampaign.title}</h3>
                  </div>
                </div>

                <div className="p-3 bg-muted/50 rounded-lg">
                  <div className="text-sm text-muted-foreground">بودجه</div>
                  <div className="font-medium text-primary">{selectedCampaign.budget?.toLocaleString() || 0} تومان</div>
                </div>

                <div className="p-3 bg-muted/50 rounded-lg">
                  <div className="text-sm text-muted-foreground mb-1">توضیحات</div>
                  <div>{selectedCampaign.description || "-"}</div>
                </div>

                <div className="flex gap-2">
                  <Button className="flex-1 bg-emerald-500 hover:bg-emerald-600" onClick={() => handleApprove(selectedCampaign.id, selectedCampaign.business_id)}>
                    <Check className="w-4 h-4 ml-2" />
                    تایید و فعال‌سازی
                  </Button>
                  <Button variant="destructive" className="flex-1" onClick={() => handleReject(selectedCampaign.id, selectedCampaign.business_id)}>
                    <X className="w-4 h-4 ml-2" />
                    رد کمپین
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

export default AdminPendingCampaignsPage;
