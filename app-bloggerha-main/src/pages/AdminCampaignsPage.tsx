import { useState, useEffect } from "react";
import { Megaphone, CheckCircle, XCircle, Clock, Eye, Building2, Calendar, DollarSign, Plus, Sparkles } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";
import { useTranslation } from "react-i18next";

const campaignSchema = z.object({
  title: z.string().min(3, "validation_title_min").max(100, "validation_title_max"),
  description: z.string().max(500, "validation_description_max").optional(),
  budget: z.string().optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
});

interface Campaign {
  id: string;
  title: string;
  business_id: string;
  description: string | null;
  budget: number | null;
  start_date: string | null;
  end_date: string | null;
  status: "pending" | "active" | "rejected";
  created_at: string;
  businessName?: string;
}

const AdminCampaignsPage = () => {
  const { t, i18n } = useTranslation();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    budget: "",
    start_date: "",
    end_date: "",
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const { data, error } = await supabase
        .from("campaigns")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Fetch business names
      const campaignsWithNames = await Promise.all(
        (data || []).map(async (campaign) => {
          const { data: business } = await supabase
            .from("business_profiles")
            .select("business_name")
            .eq("user_id", campaign.business_id)
            .maybeSingle();

          return {
            ...campaign,
            businessName: business?.business_name || t("unknown_business"),
          } as Campaign;
        })
      );

      setCampaigns(campaignsWithNames);
    } catch (error) {
      console.error("Error fetching campaigns:", error);
      toast.error(t("error_fetching_campaigns"));
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: Campaign["status"]) => {
    try {
      const { error } = await supabase
        .from("campaigns")
        .update({ status: newStatus })
        .eq("id", id);

      if (error) throw error;

      setCampaigns(campaigns.map(c => c.id === id ? { ...c, status: newStatus } : c));
      toast.success(newStatus === "active" ? t("campaign_approved") : t("campaign_rejected"));
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error updating campaign:", error);
      toast.error(t("status_update_error"));
    }
  };

  const handleAddCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});

    const validation = campaignSchema.safeParse(formData);
    if (!validation.success) {
      const errors: Record<string, string> = {};
      validation.error.errors.forEach(err => {
        if (err.path[0]) errors[err.path[0] as string] = t(err.message);
      });
      setFormErrors(errors);
      return;
    }

    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error(t("not_authenticated_error"));

      const { error } = await supabase.from("campaigns").insert({
        title: formData.title,
        description: formData.description || null,
        budget: formData.budget ? parseFloat(formData.budget.replace(/,/g, "")) : null,
        start_date: formData.start_date || null,
        end_date: formData.end_date || null,
        business_id: user.id,
        status: "active",
      });

      if (error) throw error;

      toast.success(t("campaign_added_success"));
      setIsAddDialogOpen(false);
      setFormData({ title: "", description: "", budget: "", start_date: "", end_date: "" });
      fetchCampaigns();
    } catch (error) {
      console.error("Error adding campaign:", error);
      toast.error(t("error_adding_campaign"));
    } finally {
      setSaving(false);
    }
  };

  const filterByStatus = (status: Campaign["status"]) => campaigns.filter(c => c.status === status);

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString(i18n.language === "fa" ? "fa-IR" : "en-US");
  };

  const formatBudget = (budget: number | null) => {
    if (!budget) return "-";
    return budget.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US") + " " + t("toman");
  };

  const getStatusIcon = (status: Campaign["status"]) => {
    switch (status) {
      case "active": return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "pending": return <Clock className="w-5 h-5 text-primary" />;
      case "rejected": return <XCircle className="w-5 h-5 text-red-500" />;
    }
  };

  const getStatusText = (status: Campaign["status"]) => {
    switch (status) {
      case "active": return t("approved");
      case "pending": return t("pending");
      case "rejected": return t("rejected");
    }
  };

  const CampaignCard = ({ campaign }: { campaign: Campaign }) => (
    <div
      onClick={() => { setSelectedCampaign(campaign); setIsDialogOpen(true); }}
      className="p-5 rounded-2xl bg-background/40 border border-primary/20 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20 transition-all duration-300 cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
            <Megaphone className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h3 className="font-bold text-foreground">{campaign.title}</h3>
            <p className="text-sm text-primary flex items-center gap-1">
              <Building2 className="w-3 h-3" /> {campaign.businessName}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10">
          {getStatusIcon(campaign.status)}
          <span className="text-sm">{getStatusText(campaign.status)}</span>
        </div>
      </div>

      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
        {campaign.description?.includes("[") && campaign.description?.includes("]")
          ? campaign.description.split("]\n")[1] || campaign.description
          : campaign.description || t("no_description")}
      </p>

      {campaign.description?.includes("[") && campaign.description?.includes("]") && (
        <div className="text-xs text-primary font-bold mb-3 flex items-center gap-1">
          <Sparkles className="w-3 h-3" />
          <span>{t("collaboration_type")}: {campaign.description.split("[")[1]?.split("]")[0]?.split(": ")[1] || campaign.description.split("[")[1]?.split("]")[0]}</span>
        </div>
      )}

      <div className="flex items-center justify-between text-sm">
        <span className="text-primary font-bold">{formatBudget(campaign.budget)}</span>
        <span className="text-muted-foreground">{formatDate(campaign.start_date)}</span>
      </div>
    </div>
  );

  return (
    <>
      <Helmet>
        <title>{t("manage_campaigns_title")}</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title={t("manage_campaigns")} showBack />

        <main className="container mx-auto px-4 py-8">
          {/* Add Button */}
          <div className="flex justify-end mb-6 max-w-4xl mx-auto">
            <Button onClick={() => setIsAddDialogOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              {t("add_campaign")}
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto mb-8">
            <div className="p-4 rounded-xl bg-primary/10 border border-primary/30 text-center">
              <p className="text-2xl font-bold text-primary">{filterByStatus("pending").length}</p>
              <p className="text-sm text-muted-foreground">{t("pending_approval")}</p>
            </div>
            <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30 text-center">
              <p className="text-2xl font-bold text-green-500">{filterByStatus("active").length}</p>
              <p className="text-sm text-muted-foreground">{t("approved")}</p>
            </div>
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-center">
              <p className="text-2xl font-bold text-red-500">{filterByStatus("rejected").length}</p>
              <p className="text-sm text-muted-foreground">{t("rejected")}</p>
            </div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="pending" className="max-w-4xl mx-auto">
            <TabsList className="grid w-full grid-cols-3 bg-background/40 border border-primary/20 p-1 rounded-xl mb-6">
              <TabsTrigger value="pending" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg">
                {t("pending")} ({filterByStatus("pending").length})
              </TabsTrigger>
              <TabsTrigger value="active" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg">
                {t("approved")} ({filterByStatus("active").length})
              </TabsTrigger>
              <TabsTrigger value="rejected" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg">
                {t("rejected")} ({filterByStatus("rejected").length})
              </TabsTrigger>
            </TabsList>

            {loading ? (
              <div className="text-center py-12 text-muted-foreground">{t("loading")}</div>
            ) : (
              <>
                <TabsContent value="pending">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filterByStatus("pending").map(c => <CampaignCard key={c.id} campaign={c} />)}
                  </div>
                  {filterByStatus("pending").length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">{t("no_campaigns_pending")}</div>
                  )}
                </TabsContent>
                <TabsContent value="active">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filterByStatus("active").map(c => <CampaignCard key={c.id} campaign={c} />)}
                  </div>
                  {filterByStatus("active").length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">{t("no_active_campaigns")}</div>
                  )}
                </TabsContent>
                <TabsContent value="rejected">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filterByStatus("rejected").map(c => <CampaignCard key={c.id} campaign={c} />)}
                  </div>
                  {filterByStatus("rejected").length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">{t("no_rejected_campaigns")}</div>
                  )}
                </TabsContent>
              </>
            )}
          </Tabs>
        </main>

        {/* Campaign Detail Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-lg bg-background/95 backdrop-blur-xl border-primary/30">
            {selectedCampaign && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                      <Megaphone className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <span className="text-xl text-foreground">{selectedCampaign.title}</span>
                      <p className="text-sm text-primary mt-1">{selectedCampaign.businessName}</p>
                    </div>
                  </DialogTitle>
                </DialogHeader>

                <div className="space-y-4 mt-4">
                  {selectedCampaign.description?.includes("[") && selectedCampaign.description?.includes("]") && (
                    <div className="p-3 rounded-lg bg-primary/10 border border-primary/30">
                      <span className="text-sm text-muted-foreground ml-2">{t("collaboration_type_detected")}</span>
                      <span className="text-primary font-black">{selectedCampaign.description.split("[")[1]?.split("]")[0]?.split(": ")[1] || selectedCampaign.description.split("[")[1]?.split("]")[0]}</span>
                    </div>
                  )}
                  <p className="text-muted-foreground">
                    {selectedCampaign.description?.includes("[") && selectedCampaign.description?.includes("]")
                      ? selectedCampaign.description.split("]\n")[1] || selectedCampaign.description
                      : selectedCampaign.description || t("no_description")}
                  </p>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                        <DollarSign className="w-4 h-4" /> {t("budget_label")}
                      </div>
                      <p className="text-primary font-bold">{formatBudget(selectedCampaign.budget)}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                        <Calendar className="w-4 h-4" /> {t("start_date_label")}
                      </div>
                      <p className="text-foreground font-medium">{formatDate(selectedCampaign.start_date)}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                        <Calendar className="w-4 h-4" /> {t("end_date_label")}
                      </div>
                      <p className="text-foreground font-medium">{formatDate(selectedCampaign.end_date)}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                        <Clock className="w-4 h-4" /> {t("created_at_label")}
                      </div>
                      <p className="text-foreground font-medium">{formatDate(selectedCampaign.created_at)}</p>
                    </div>
                  </div>

                  {selectedCampaign.status === "pending" && (
                    <div className="flex gap-3 pt-4">
                      <Button onClick={() => handleStatusChange(selectedCampaign.id, "active")} className="flex-1 bg-green-600 hover:bg-green-700">
                        <CheckCircle className="w-4 h-4 ml-2" /> {t("approve_campaign")}
                      </Button>
                      <Button onClick={() => handleStatusChange(selectedCampaign.id, "rejected")} variant="destructive" className="flex-1">
                        <XCircle className="w-4 h-4 ml-2" /> {t("reject_campaign")}
                      </Button>
                    </div>
                  )}
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Add Campaign Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="max-w-lg bg-background/95 backdrop-blur-xl border-primary/30">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Plus className="w-5 h-5 text-primary" />
                </div>
                {t("add_new_campaign")}
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleAddCampaign} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="title">{t("campaign_title_required")}</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder={t("campaign_title_placeholder")}
                  className="bg-background/50"
                />
                {formErrors.title && <p className="text-xs text-destructive">{formErrors.title}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">{t("description_label")}</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder={t("description_placeholder")}
                  className="bg-background/50"
                  rows={3}
                />
                {formErrors.description && <p className="text-xs text-destructive">{formErrors.description}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="budget">{t("budget")} ({t("toman")})</Label>
                <Input
                  id="budget"
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                  placeholder={t("campaign_budget_placeholder")}
                  className="bg-background/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start_date">{t("start_date_label")}</Label>
                  <Input
                    id="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    className="bg-background/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end_date">{t("end_date_label")}</Label>
                  <Input
                    id="end_date"
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    className="bg-background/50"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" className="flex-1" disabled={saving}>
                  {saving ? t("saving") : t("add_campaign")}
                </Button>
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  {t("cancel")}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
};

export default AdminCampaignsPage;