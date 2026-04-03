import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { AdminDashboardLayout } from "@/components/admin/AdminDashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { sendApprovalNotification, sendRejectionNotification } from "@/lib/notifications";
import { sendEmailNotification } from "@/lib/emailNotifications";
import {
  Users,
  Building2,
  Megaphone,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

interface PendingBlogger {
  id: string;
  user_id: string;
  category: string | null;
  followers_count: number | null;
  instagram_url: string | null;
  created_at: string;
  profile?: { full_name: string | null; email: string | null };
}

interface PendingBusiness {
  id: string;
  user_id: string;
  business_name: string;
  business_type: string | null;
  city: string | null;
  created_at: string;
  profile?: { full_name: string | null; email: string | null };
}

interface PendingCampaign {
  id: string;
  business_id: string;
  title: string;
  description: string | null;
  budget: number | null;
  created_at: string;
}

type TabType = "bloggers" | "businesses" | "campaigns";

const AdminApprovalsCenterPage = () => {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>("bloggers");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const [bloggers, setBloggers] = useState<PendingBlogger[]>([]);
  const [businesses, setBusinesses] = useState<PendingBusiness[]>([]);
  const [campaigns, setCampaigns] = useState<PendingCampaign[]>([]);

  const { toast } = useToast();

  const fetchData = async () => {
    setIsLoading(true);
    setSelectedItems([]);

    try {
      // Fetch pending bloggers
      const { data: bloggersData } = await supabase
        .from("blogger_profiles")
        .select("*")
        .eq("is_active", false)
        .order("created_at", { ascending: false });

      // Fetch profiles for bloggers
      if (bloggersData && bloggersData.length > 0) {
        const userIds = bloggersData.map((b) => b.user_id);
        const { data: profilesData } = await supabase
          .from("profiles")
          .select("user_id, full_name, email")
          .in("user_id", userIds);

        const bloggersWithProfiles = bloggersData.map((blogger) => ({
          ...blogger,
          profile: profilesData?.find((p) => p.user_id === blogger.user_id),
        }));
        setBloggers(bloggersWithProfiles);
      } else {
        setBloggers([]);
      }

      // Fetch pending businesses
      const { data: businessesData } = await supabase
        .from("business_profiles")
        .select("*")
        .eq("is_active", false)
        .order("created_at", { ascending: false });

      if (businessesData && businessesData.length > 0) {
        const userIds = businessesData.map((b) => b.user_id);
        const { data: profilesData } = await supabase
          .from("profiles")
          .select("user_id, full_name, email")
          .in("user_id", userIds);

        const businessesWithProfiles = businessesData.map((business) => ({
          ...business,
          profile: profilesData?.find((p) => p.user_id === business.user_id),
        }));
        setBusinesses(businessesWithProfiles);
      } else {
        setBusinesses([]);
      }

      // Fetch pending campaigns
      const { data: campaignsData } = await supabase
        .from("campaigns")
        .select("*")
        .eq("status", "pending")
        .order("created_at", { ascending: false });

      setCampaigns(campaignsData || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast({
        title: t("error"),
        description: t("error_fetching_data"),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSelectItem = (id: string) => {
    setSelectedItems((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleSelectAll = () => {
    const currentItems =
      activeTab === "bloggers"
        ? bloggers.map((b) => b.id)
        : activeTab === "businesses"
          ? businesses.map((b) => b.id)
          : campaigns.map((c) => c.id);

    if (selectedItems.length === currentItems.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(currentItems);
    }
  };

  const handleBulkApprove = async () => {
    if (selectedItems.length === 0) return;

    try {
      if (activeTab === "bloggers") {
        await supabase.from("blogger_profiles").update({ is_active: true }).in("id", selectedItems);
        // Send notifications to approved bloggers
        const approvedBloggers = bloggers.filter(b => selectedItems.includes(b.id));
        for (const blogger of approvedBloggers) {
          await sendApprovalNotification(blogger.user_id, "blogger");
        }
        toast({ title: t("approved"), description: t("items_selected", { count: selectedItems.length }) });
      } else if (activeTab === "businesses") {
        await supabase.from("business_profiles").update({ is_active: true }).in("id", selectedItems);
        // Send notifications to approved businesses
        const approvedBusinesses = businesses.filter(b => selectedItems.includes(b.id));
        for (const business of approvedBusinesses) {
          await sendApprovalNotification(business.user_id, "business");
        }
        toast({ title: t("approved"), description: t("items_selected", { count: selectedItems.length }) });
      } else if (activeTab === "campaigns") {
        await supabase.from("campaigns").update({ status: "active" }).in("id", selectedItems);
        // Send notifications to campaign owners
        const approvedCampaigns = campaigns.filter(c => selectedItems.includes(c.id));
        for (const campaign of approvedCampaigns) {
          await sendApprovalNotification(campaign.business_id, "campaign");
        }
        toast({ title: t("approved"), description: t("items_selected", { count: selectedItems.length }) });
      }
      fetchData();
    } catch (error) {
      toast({ title: t("error"), description: t("update_error"), variant: "destructive" });
    }
  };

  const handleBulkReject = async () => {
    if (selectedItems.length === 0) return;

    try {
      if (activeTab === "bloggers") {
        const selectedBloggers = bloggers.filter(b => selectedItems.includes(b.id));
        for (const blogger of selectedBloggers) {
          await supabase.from("blogger_profiles").delete().eq("id", blogger.id);
          await supabase.from("user_roles").delete().eq("user_id", blogger.user_id);
          await sendRejectionNotification(blogger.user_id, "blogger");
          if (blogger.profile?.email) {
            await sendEmailNotification({
              email: blogger.profile.email,
              type: "rejection",
              entityType: "blogger",
              userName: blogger.profile.full_name || undefined,
            });
          }
        }
        toast({ title: t("rejected"), description: t("items_selected", { count: selectedItems.length }) });
      } else if (activeTab === "businesses") {
        const selectedBusinesses = businesses.filter(b => selectedItems.includes(b.id));
        for (const business of selectedBusinesses) {
          await supabase.from("business_profiles").delete().eq("id", business.id);
          await supabase.from("user_roles").delete().eq("user_id", business.user_id);
          await sendRejectionNotification(business.user_id, "business");
          if (business.profile?.email) {
            await sendEmailNotification({
              email: business.profile.email,
              type: "rejection",
              entityType: "business",
              userName: business.profile.full_name || undefined,
            });
          }
        }
        toast({ title: t("rejected"), description: t("items_selected", { count: selectedItems.length }) });
      } else if (activeTab === "campaigns") {
        const selectedCampaigns = campaigns.filter(c => selectedItems.includes(c.id));
        await supabase.from("campaigns").update({ status: "rejected" }).in("id", selectedItems);
        for (const campaign of selectedCampaigns) {
          await sendRejectionNotification(campaign.business_id, "campaign");
          const { data: businessProfile } = await supabase
            .from("profiles")
            .select("email, full_name")
            .eq("user_id", campaign.business_id)
            .single();
          if (businessProfile?.email) {
            await sendEmailNotification({
              email: businessProfile.email,
              type: "rejection",
              entityType: "campaign",
              userName: businessProfile.full_name || undefined,
            });
          }
        }
        toast({ title: t("rejected"), description: t("items_selected", { count: selectedItems.length }) });
      }
      fetchData();
    } catch (error) {
      toast({ title: t("error"), description: t("update_error"), variant: "destructive" });
    }
  };

  const handleSingleApprove = async (id: string, type: TabType) => {
    try {
      if (type === "bloggers") {
        const blogger = bloggers.find(b => b.id === id);
        await supabase.from("blogger_profiles").update({ is_active: true }).eq("id", id);
        if (blogger) {
          await sendApprovalNotification(blogger.user_id, "blogger");
          if (blogger.profile?.email) {
            await sendEmailNotification({
              email: blogger.profile.email,
              type: "approval",
              entityType: "blogger",
              userName: blogger.profile.full_name || undefined,
            });
          }
        }
      } else if (type === "businesses") {
        const business = businesses.find(b => b.id === id);
        await supabase.from("business_profiles").update({ is_active: true }).eq("id", id);
        if (business) {
          await sendApprovalNotification(business.user_id, "business");
          if (business.profile?.email) {
            await sendEmailNotification({
              email: business.profile.email,
              type: "approval",
              entityType: "business",
              userName: business.profile.full_name || undefined,
            });
          }
        }
      } else if (type === "campaigns") {
        const campaign = campaigns.find(c => c.id === id);
        await supabase.from("campaigns").update({ status: "active" }).eq("id", id);
        if (campaign) {
          await sendApprovalNotification(campaign.business_id, "campaign");
          // Get business email for campaign notification
          const { data: businessProfile } = await supabase
            .from("profiles")
            .select("email, full_name")
            .eq("user_id", campaign.business_id)
            .single();
          if (businessProfile?.email) {
            await sendEmailNotification({
              email: businessProfile.email,
              type: "approval",
              entityType: "campaign",
              userName: businessProfile.full_name || undefined,
            });
          }
        }
      }
      toast({ title: t("approved"), description: t("approve_success_msg") });
      fetchData();
    } catch (error) {
      toast({ title: t("error"), description: t("update_error"), variant: "destructive" });
    }
  };

  const handleSingleReject = async (id: string, type: TabType) => {
    try {
      if (type === "bloggers") {
        const blogger = bloggers.find(b => b.id === id);
        // Delete blogger profile and role
        await supabase.from("blogger_profiles").delete().eq("id", id);
        if (blogger) {
          await supabase.from("user_roles").delete().eq("user_id", blogger.user_id);
          await sendRejectionNotification(blogger.user_id, "blogger");
          if (blogger.profile?.email) {
            await sendEmailNotification({
              email: blogger.profile.email,
              type: "rejection",
              entityType: "blogger",
              userName: blogger.profile.full_name || undefined,
            });
          }
        }
        toast({ title: t("rejected"), description: t("reject_success_msg") });
      } else if (type === "businesses") {
        const business = businesses.find(b => b.id === id);
        // Delete business profile and role
        await supabase.from("business_profiles").delete().eq("id", id);
        if (business) {
          await supabase.from("user_roles").delete().eq("user_id", business.user_id);
          await sendRejectionNotification(business.user_id, "business");
          if (business.profile?.email) {
            await sendEmailNotification({
              email: business.profile.email,
              type: "rejection",
              entityType: "business",
              userName: business.profile.full_name || undefined,
            });
          }
        }
        toast({ title: t("rejected"), description: t("reject_success_msg") });
      } else if (type === "campaigns") {
        const campaign = campaigns.find(c => c.id === id);
        await supabase.from("campaigns").update({ status: "rejected" }).eq("id", id);
        if (campaign) {
          await sendRejectionNotification(campaign.business_id, "campaign");
          const { data: businessProfile } = await supabase
            .from("profiles")
            .select("email, full_name")
            .eq("user_id", campaign.business_id)
            .single();
          if (businessProfile?.email) {
            await sendEmailNotification({
              email: businessProfile.email,
              type: "rejection",
              entityType: "campaign",
              userName: businessProfile.full_name || undefined,
            });
          }
        }
        toast({ title: t("rejected"), description: t("reject_success_msg") });
      }
      fetchData();
    } catch (error) {
      console.error("Reject error:", error);
      toast({ title: t("error"), description: t("update_error"), variant: "destructive" });
    }
  };

  const filteredBloggers = bloggers.filter(
    (b) =>
      b.profile?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.profile?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredBusinesses = businesses.filter(
    (b) =>
      b.business_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.profile?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.business_type?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredCampaigns = campaigns.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentItems =
    activeTab === "bloggers"
      ? filteredBloggers
      : activeTab === "businesses"
        ? filteredBusinesses
        : filteredCampaigns;

  return (
    <>
      <Helmet>
        <title>{t("approvals_center_title")}</title>
      </Helmet>
      <AdminDashboardLayout title={t("approvals_center")}>
        <div className="space-y-6">
          {/* Header Actions */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder={t("search")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={fetchData} disabled={isLoading}>
                <RefreshCw className={cn("w-4 h-4 ml-2", isLoading && "animate-spin")} />
                {t("refresh")}
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v as TabType); setSelectedItems([]); }}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="bloggers" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                {t("bloggers")}
                {bloggers.length > 0 && (
                  <Badge variant="secondary" className="mr-1">
                    {bloggers.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="businesses" className="flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                {t("businesses")}
                {businesses.length > 0 && (
                  <Badge variant="secondary" className="mr-1">
                    {businesses.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="campaigns" className="flex items-center gap-2">
                <Megaphone className="w-4 h-4" />
                {t("campaigns")}
                {campaigns.length > 0 && (
                  <Badge variant="secondary" className="mr-1">
                    {campaigns.length}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            {/* Bulk Actions */}
            {selectedItems.length > 0 && (
              <div className="mt-4 p-4 rounded-lg bg-muted/50 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {t("items_selected", { count: selectedItems.length })}
                </span>
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleBulkApprove} className="bg-emerald-600 hover:bg-emerald-700">
                    <CheckCircle2 className="w-4 h-4 ml-2" />
                    {t("approve_all")}
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="destructive">
                        <XCircle className="w-4 h-4 ml-2" />
                        {t("reject_all")}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t("bulk_reject_confirm_title")}</AlertDialogTitle>
                        <AlertDialogDescription>
                          {t("bulk_reject_confirm_desc", { count: selectedItems.length })}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleBulkReject}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          {t("reject")}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            )}

            {/* Bloggers Tab */}
            <TabsContent value="bloggers" className="mt-6">
              {isLoading ? (
                <div className="text-center py-12 text-muted-foreground">{t("loading")}</div>
              ) : filteredBloggers.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground">
                    <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>{t("no_pending_bloggers")}</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 px-4">
                    <Checkbox
                      checked={selectedItems.length === filteredBloggers.length && filteredBloggers.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                    <span className="text-sm text-muted-foreground">{t("select_all")}</span>
                  </div>
                  {filteredBloggers.map((blogger) => (
                    <Card key={blogger.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <Checkbox
                            checked={selectedItems.includes(blogger.id)}
                            onCheckedChange={() => handleSelectItem(blogger.id)}
                          />
                          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                            <Users className="w-6 h-6 text-primary" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{blogger.profile?.full_name || t("no_name")}</p>
                            <p className="text-sm text-muted-foreground">{blogger.profile?.email}</p>
                            <div className="flex gap-2 mt-1">
                              {blogger.category && <Badge variant="outline">{blogger.category}</Badge>}
                              {blogger.followers_count && (
                                <Badge variant="secondary">{blogger.followers_count.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")} {t("followers")}</Badge>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleSingleApprove(blogger.id, "bloggers")}
                              className="bg-emerald-600 hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button size="sm" variant="destructive">
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>{t("single_reject_confirm_title")}</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    {t("single_reject_confirm_desc")}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleSingleReject(blogger.id, "bloggers")}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    {t("reject")}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Businesses Tab */}
            <TabsContent value="businesses" className="mt-6">
              {isLoading ? (
                <div className="text-center py-12 text-muted-foreground">{t("loading")}</div>
              ) : filteredBusinesses.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground">
                    <Building2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>{t("no_pending_businesses")}</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 px-4">
                    <Checkbox
                      checked={selectedItems.length === filteredBusinesses.length && filteredBusinesses.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                    <span className="text-sm text-muted-foreground">{t("select_all")}</span>
                  </div>
                  {filteredBusinesses.map((business) => (
                    <Card key={business.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <Checkbox
                            checked={selectedItems.includes(business.id)}
                            onCheckedChange={() => handleSelectItem(business.id)}
                          />
                          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                            <Building2 className="w-6 h-6 text-primary" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{business.business_name}</p>
                            <p className="text-sm text-muted-foreground">{business.profile?.email}</p>
                            <div className="flex gap-2 mt-1">
                              {business.business_type && <Badge variant="outline">{business.business_type}</Badge>}
                              {business.city && <Badge variant="secondary">{business.city}</Badge>}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleSingleApprove(business.id, "businesses")}
                              className="bg-emerald-600 hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button size="sm" variant="destructive">
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>{t("single_reject_confirm_title")}</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    {t("single_reject_confirm_desc")}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleSingleReject(business.id, "businesses")}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    {t("reject")}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Campaigns Tab */}
            <TabsContent value="campaigns" className="mt-6">
              {isLoading ? (
                <div className="text-center py-12 text-muted-foreground">{t("loading")}</div>
              ) : filteredCampaigns.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground">
                    <Megaphone className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>{t("no_pending_campaigns")}</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 px-4">
                    <Checkbox
                      checked={selectedItems.length === filteredCampaigns.length && filteredCampaigns.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                    <span className="text-sm text-muted-foreground">{t("select_all")}</span>
                  </div>
                  {filteredCampaigns.map((campaign) => (
                    <Card key={campaign.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <Checkbox
                            checked={selectedItems.includes(campaign.id)}
                            onCheckedChange={() => handleSelectItem(campaign.id)}
                          />
                          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                            <Megaphone className="w-6 h-6 text-primary" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{campaign.title}</p>
                            <p className="text-sm text-muted-foreground line-clamp-1">
                              {campaign.description || t("no_description")}
                            </p>
                            <div className="flex gap-2 mt-1">
                              {campaign.budget && (
                                <Badge variant="secondary">{campaign.budget.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")} {t("toman")}</Badge>
                              )}
                              <Badge variant="outline">
                                <Clock className="w-3 h-3 ml-1" />
                                {new Date(campaign.created_at).toLocaleDateString(i18n.language === "fa" ? "fa-IR" : "en-US")}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleSingleApprove(campaign.id, "campaigns")}
                              className="bg-emerald-600 hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button size="sm" variant="destructive">
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>{t("single_reject_confirm_title")}</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    {t("single_reject_confirm_desc")}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleSingleReject(campaign.id, "campaigns")}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    {t("reject")}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </AdminDashboardLayout>
    </>
  );
};

export default AdminApprovalsCenterPage;
