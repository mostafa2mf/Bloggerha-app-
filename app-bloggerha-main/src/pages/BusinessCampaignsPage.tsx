import { useState, useEffect } from "react";
import { Plus, Megaphone, Clock, CheckCircle, XCircle, Loader2, RefreshCw, Calendar, Users, Rocket, Sparkles } from "lucide-react";
import { format } from "date-fns-jalali";
import { faIR } from "date-fns-jalali/locale";
import DashboardHeader from "@/components/DashboardHeader";
import DashboardBackground from "@/components/DashboardBackground";
import AuthRequired from "@/components/AuthRequired";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { campaignSchema, VALIDATION_LIMITS } from "@/lib/validations";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface Campaign {
  id: string;
  title: string;
  description: string | null;
  budget: number | null;
  start_date: string | null;
  end_date: string | null;
  status: string;
  created_at: string;
  collaboration_type?: string;
  target_followers?: number;
}

const BusinessCampaignsPage = () => {
  const { t } = useTranslation();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newCampaign, setNewCampaign] = useState({
    title: "",
    description: "",
    budget: "",
    collaborationType: "gift",
    startDate: "",
    endDate: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { user } = useAuth();

  const fetchCampaigns = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("campaigns")
        .select("*")
        .eq("business_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setCampaigns(data || []);
    } catch (error) {
      console.error("Error fetching campaigns:", error);
      toast.error(t("error_sending_invitation"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    fetchCampaigns();

    const channel = supabase
      .channel("business-campaigns")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "campaigns",
          filter: `business_id=eq.${user.id}`,
        },
        () => {
          fetchCampaigns();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handleCreateCampaign = async () => {
    if (!user) return;

    const validationResult = campaignSchema.safeParse(newCampaign);

    if (!validationResult.success) {
      const fieldErrors: Record<string, string> = {};
      validationResult.error.errors.forEach((err) => {
        const field = err.path[0] as string;
        fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      toast.error(t("invalid_message"));
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const { error } = await supabase.from("campaigns").insert({
        business_id: user.id,
        title: validationResult.data.title,
        description: validationResult.data.description,
        budget: parseInt(validationResult.data.budget.replace(/,/g, "")),
        start_date: validationResult.data.startDate || null,
        end_date: validationResult.data.endDate || null,
        status: "pending",
        collaboration_type: newCampaign.collaborationType
      });

      if (error) throw error;

      setNewCampaign({ title: "", description: "", budget: "", collaborationType: "gift", startDate: "", endDate: "" });
      setIsDialogOpen(false);
      toast.success(t("campaign_created"));
      fetchCampaigns();
    } catch (error) {
      console.error("Error creating campaign:", error);
      toast.error(t("error_creating_campaign"));
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "pending":
        return <Clock className="w-5 h-5 text-primary" />;
      case "inactive":
      case "rejected":
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return t("active");
      case "pending":
        return t("pending");
      case "inactive":
      case "rejected":
        return t("rejected");
      default:
        return status;
    }
  };

  const filterCampaigns = (status: string) => {
    if (status === "rejected") {
      return campaigns.filter((c) => c.status === "rejected" || c.status === "inactive");
    }
    return campaigns.filter((c) => c.status === status);
  };

  const formatBudget = (budget: number | null) => {
    if (!budget) return t("platform_desc");
    return new Intl.NumberFormat("fa-IR").format(budget) + " " + t("toman");
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return t("no_date_specified");
    try {
      return format(new Date(dateStr), "d MMMM yyyy", { locale: faIR });
    } catch {
      return dateStr;
    }
  };

  const handleRepeatCampaign = async (campaign: Campaign) => {
    if (!user) return;

    try {
      const { error } = await supabase.from("campaigns").insert({
        business_id: user.id,
        title: campaign.title + " (تکرار)",
        description: campaign.description,
        budget: campaign.budget,
        start_date: null,
        end_date: null,
        status: "pending",
        collaboration_type: campaign.collaboration_type
      });

      if (error) throw error;
      toast.success(t("campaign_created"));
      fetchCampaigns();
    } catch (error) {
      console.error("Error repeating campaign:", error);
      toast.error(t("error_creating_campaign"));
    }
  };

  const CampaignCard = ({ campaign }: { campaign: Campaign }) => (
    <div className="p-6 rounded-2xl bg-background/40 backdrop-blur-sm border border-primary/20 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20 transition-all duration-300">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
            <Megaphone className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-foreground">{campaign.title}</h3>
            <p className="text-sm text-muted-foreground">{t("create")}: {formatDate(campaign.created_at)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10">
          {getStatusIcon(campaign.status)}
          <span className="text-sm">{getStatusText(campaign.status)}</span>
        </div>
      </div>

      <p className="text-muted-foreground mb-4 line-clamp-3">
        {campaign.description}
      </p>

      <div className="grid grid-cols-2 gap-4 text-sm mb-4">
        {campaign.collaboration_type && (
          <div className="col-span-2 p-2 rounded-lg bg-primary/5 border border-primary/20 mb-2">
            <span className="text-muted-foreground mr-2">{t("collaboration_type")}:</span>
            <Badge variant="outline" className="text-xs bg-primary/10 border-primary/20 text-primary">
              <Sparkles className="w-3 h-3 ml-1" />
              {campaign.collaboration_type === "gift" ? t("gift") :
                campaign.collaboration_type === "cash" ? t("cash") : t("both")}
            </Badge>
          </div>
        )}
        <div>
          <span className="text-muted-foreground">{t("budget")}:</span>
          <span className="text-primary font-bold mr-2">{formatBudget(campaign.budget)}</span>
        </div>
        <div>
          <span className="text-muted-foreground">{t("start_date")}:</span>
          <span className="text-foreground mr-2">{formatDate(campaign.start_date)}</span>
        </div>
        <div>
          <span className="text-muted-foreground">{t("end_date")}:</span>
          <span className="text-foreground mr-2">{formatDate(campaign.end_date)}</span>
        </div>
      </div>

      {(campaign.status === "rejected" || campaign.status === "inactive") && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleRepeatCampaign(campaign)}
          className="w-full gap-2 border-primary/30 text-primary hover:bg-primary/10"
        >
          <RefreshCw className="w-4 h-4" />
          {t("submitting")}
        </Button>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <AuthRequired title={t("box_campaigns_title")} description={t("box_campaigns_desc")} />;
  }

  return (
    <>
      <Helmet>
        <title>{t("box_campaigns_title")} | {t("business_dashboard_label")}</title>
      </Helmet>
      <div className="min-h-screen bg-background relative">
        <DashboardBackground />
        <DashboardHeader title={t("box_campaigns_title")} showBack />

        <main className="container mx-auto px-4 py-8 relative z-10">
          <div className="flex justify-center mb-8">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 text-lg rounded-xl shadow-lg shadow-primary/30">
                  <Plus className="w-6 h-6" />
                  {t("new_campaign")}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg bg-background/95 backdrop-blur-xl border-primary/30">
                <DialogHeader>
                  <DialogTitle className="text-2xl text-primary flex items-center gap-2">
                    <Megaphone className="w-6 h-6" />
                    {t("new_campaign")}
                  </DialogTitle>
                </DialogHeader>

                <div className="space-y-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">{t("campaign_title")}</label>
                    <Input
                      value={newCampaign.title}
                      onChange={(e) => {
                        setNewCampaign({ ...newCampaign, title: e.target.value });
                        if (errors.title) setErrors({ ...errors, title: "" });
                      }}
                      placeholder={t("title_placeholder")}
                      maxLength={VALIDATION_LIMITS.campaigns.titleMax}
                      className={`bg-background/50 border-primary/30 focus:border-primary ${errors.title ? "border-destructive" : ""}`}
                    />
                    {errors.title && <p className="text-sm text-destructive mt-1">{errors.title}</p>}
                    <p className="text-xs text-muted-foreground mt-1">{newCampaign.title.length}/{VALIDATION_LIMITS.campaigns.titleMax}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">{t("description")}</label>
                    <Textarea
                      value={newCampaign.description}
                      onChange={(e) => {
                        setNewCampaign({ ...newCampaign, description: e.target.value });
                        if (errors.description) setErrors({ ...errors, description: "" });
                      }}
                      placeholder={t("box_campaigns_desc")}
                      maxLength={VALIDATION_LIMITS.campaigns.descriptionMax}
                      className={`bg-background/50 border-primary/30 focus:border-primary min-h-24 ${errors.description ? "border-destructive" : ""}`}
                    />
                    {errors.description && <p className="text-sm text-destructive mt-1">{errors.description}</p>}
                    <p className="text-xs text-muted-foreground mt-1">{newCampaign.description.length}/{VALIDATION_LIMITS.campaigns.descriptionMax}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">{t("budget")}</label>
                      <Input
                        value={newCampaign.budget}
                        onChange={(e) => {
                          setNewCampaign({ ...newCampaign, budget: e.target.value });
                          if (errors.budget) setErrors({ ...errors, budget: "" });
                        }}
                        placeholder="مثال: 5000000"
                        className={`bg-background/50 border-primary/30 focus:border-primary ${errors.budget ? "border-destructive" : ""}`}
                      />
                      {errors.budget && <p className="text-sm text-destructive mt-1">{errors.budget}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">{t("collaboration_type")}</label>
                      <select
                        value={newCampaign.collaborationType}
                        onChange={(e) => setNewCampaign({ ...newCampaign, collaborationType: e.target.value })}
                        className="w-full h-10 px-3 rounded-md bg-background/50 border border-primary/30 focus:border-primary text-sm outline-none"
                      >
                        <option value="gift">{t("gift")}</option>
                        <option value="cash">{t("cash")}</option>
                        <option value="both">{t("both")}</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">{t("start_date")}</label>
                      <Input
                        type="date"
                        value={newCampaign.startDate}
                        onChange={(e) => setNewCampaign({ ...newCampaign, startDate: e.target.value })}
                        className="bg-background/50 border-primary/30 focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">{t("end_date")}</label>
                      <Input
                        type="date"
                        value={newCampaign.endDate}
                        onChange={(e) => setNewCampaign({ ...newCampaign, endDate: e.target.value })}
                        className="bg-background/50 border-primary/30 focus:border-primary"
                      />
                    </div>
                  </div>

                  <Button
                    onClick={handleCreateCampaign}
                    disabled={submitting}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 text-lg mt-4"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      t("create_campaign")
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Tabs defaultValue="active" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-background/40 border border-primary/20 p-1 rounded-xl mb-8">
              <TabsTrigger
                value="active"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg py-3"
              >
                {t("active_campaigns")} ({filterCampaigns("active").length})
              </TabsTrigger>
              <TabsTrigger
                value="pending"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg py-3"
              >
                {t("pending")} ({filterCampaigns("pending").length})
              </TabsTrigger>
              <TabsTrigger
                value="rejected"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg py-3"
              >
                {t("rejected")} ({filterCampaigns("rejected").length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="active">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filterCampaigns("active").map((campaign) => (
                  <CampaignCard key={campaign.id} campaign={campaign} />
                ))}
                {filterCampaigns("active").length === 0 && (
                  <div className="col-span-2 text-center py-12 text-muted-foreground">
                    {t("no_campaigns")}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="pending">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filterCampaigns("pending").map((campaign) => (
                  <CampaignCard key={campaign.id} campaign={campaign} />
                ))}
                {filterCampaigns("pending").length === 0 && (
                  <div className="col-span-2 text-center py-12 text-muted-foreground">
                    {t("no_campaigns")}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="rejected">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filterCampaigns("rejected").map((campaign) => (
                  <CampaignCard key={campaign.id} campaign={campaign} />
                ))}
                {filterCampaigns("rejected").length === 0 && (
                  <div className="col-span-2 text-center py-12 text-muted-foreground">
                    {t("no_campaigns")}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </>
  );
};

export default BusinessCampaignsPage;
