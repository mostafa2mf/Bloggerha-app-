import { useState, useEffect } from "react";
import { Building2, Search, Eye, Ban, CheckCircle, MapPin, Phone, Globe, Plus } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import { Helmet } from "react-helmet-async";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";
import { useTranslation } from "react-i18next";

const businessSchema = z.object({
  business_name: z.string().min(2, "validation_business_name_min").max(100),
  business_type: z.string().optional(),
  city: z.string().optional(),
  phone: z.string().optional(),
  website: z.string().optional(),
  description: z.string().max(500).optional(),
});

interface Business {
  id: string;
  user_id: string;
  name: string;
  type: string;
  city: string;
  phone: string;
  website: string;
  description: string;
  status: "active" | "pending" | "blocked";
  joinDate: string;
  campaigns: number;
}

const AdminBusinessesPage = () => {
  const { t } = useTranslation();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    business_name: "",
    business_type: "",
    city: "",
    phone: "",
    website: "",
    description: "",
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchBusinesses();
  }, []);

  const fetchBusinesses = async () => {
    try {
      const { data: businessProfiles, error } = await supabase
        .from("business_profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const businessesWithDetails = await Promise.all(
        (businessProfiles || []).map(async (bp) => {
          // Get campaign count
          const { count } = await supabase
            .from("campaigns")
            .select("*", { count: "exact", head: true })
            .eq("business_id", bp.user_id);

          // Get phone from profiles
          const { data: profile } = await supabase
            .from("profiles")
            .select("phone")
            .eq("user_id", bp.user_id)
            .maybeSingle();

          return {
            id: bp.id,
            user_id: bp.user_id,
            name: bp.business_name,
            type: bp.business_type || "",
            city: bp.city || "",
            phone: profile?.phone || "",
            website: bp.website || "",
            description: bp.description || "",
            status: bp.is_active ? "active" : "pending",
            joinDate: bp.created_at,
            campaigns: count || 0,
          } as Business;
        })
      );

      setBusinesses(businessesWithDetails);
    } catch (error) {
      console.error("Error fetching businesses:", error);
      toast.error(t("error_fetching_businesses"));
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (business: Business, newStatus: Business["status"]) => {
    try {
      const isActive = newStatus === "active";
      const { error } = await supabase
        .from("business_profiles")
        .update({ is_active: isActive })
        .eq("id", business.id);

      if (error) throw error;

      setBusinesses(businesses.map(b => b.id === business.id ? { ...b, status: newStatus } : b));
      toast.success(t("status_updated_business_success"));
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error updating business:", error);
      toast.error(t("status_update_business_error"));
    }
  };

  const handleAddBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});

    const validation = businessSchema.safeParse(formData);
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
      toast.info(t("add_business_info_message"));
      setIsAddDialogOpen(false);
    } catch (error) {
      console.error("Error adding business:", error);
      toast.error(t("add_business_error"));
    } finally {
      setSaving(false);
    }
  };

  const filteredBusinesses = businesses.filter(b =>
    b.name.includes(searchQuery) || b.city.includes(searchQuery) || b.type.includes(searchQuery)
  );

  const filterByStatus = (status: Business["status"]) => filteredBusinesses.filter(b => b.status === status);

  const getStatusBadge = (status: Business["status"]) => {
    switch (status) {
      case "active": return <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-500 text-xs">{t("active")}</span>;
      case "pending": return <span className="px-3 py-1 rounded-full bg-primary/20 text-primary text-xs">{t("pending")}</span>;
      case "blocked": return <span className="px-3 py-1 rounded-full bg-red-500/20 text-red-500 text-xs">{t("blocked")}</span>;
    }
  };

  const BusinessCard = ({ business }: { business: Business }) => (
    <div
      onClick={() => { setSelectedBusiness(business); setIsDialogOpen(true); }}
      className="p-4 rounded-xl bg-background/40 border border-primary/20 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20 transition-all duration-300 cursor-pointer"
    >
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center text-2xl border-2 border-primary">
          🏢
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-foreground">{business.name}</h3>
            {getStatusBadge(business.status)}
          </div>
          <p className="text-sm text-primary">{business.type || t("unknown_type")}</p>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <MapPin className="w-3 h-3" /> {business.city || t("unknown_city")} • {business.campaigns} {t("campaigns_count")}
          </p>
        </div>
        <Eye className="w-5 h-5 text-primary/50" />
      </div>
    </div>
  );

  return (
    <>
      <Helmet>
        <title>{t("manage_businesses_title")}</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title={t("manage_businesses")} showBack />

        <main className="container mx-auto px-4 py-8">
          {/* Search & Add */}
          <div className="max-w-xl mx-auto mb-8 flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary/50" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("search_businesses_placeholder")}
                className="pr-12 bg-background/50 border-primary/30 focus:border-primary"
              />
            </div>
            <Button onClick={() => setIsAddDialogOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              {t("add")}
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto mb-8">
            <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30 text-center">
              <p className="text-2xl font-bold text-green-500">{filterByStatus("active").length}</p>
              <p className="text-sm text-muted-foreground">{t("active")}</p>
            </div>
            <div className="p-4 rounded-xl bg-primary/10 border border-primary/30 text-center">
              <p className="text-2xl font-bold text-primary">{filterByStatus("pending").length}</p>
              <p className="text-sm text-muted-foreground">{t("pending")}</p>
            </div>
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-center">
              <p className="text-2xl font-bold text-red-500">{filterByStatus("blocked").length}</p>
              <p className="text-sm text-muted-foreground">{t("blocked")}</p>
            </div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="all" className="max-w-4xl mx-auto">
            <TabsList className="grid w-full grid-cols-4 bg-background/40 border border-primary/20 p-1 rounded-xl mb-6">
              <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg">{t("all")} ({filteredBusinesses.length})</TabsTrigger>
              <TabsTrigger value="active" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg">{t("active")}</TabsTrigger>
              <TabsTrigger value="pending" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg">{t("pending")}</TabsTrigger>
              <TabsTrigger value="blocked" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg">{t("blocked")}</TabsTrigger>
            </TabsList>

            {loading ? (
              <div className="text-center py-12 text-muted-foreground">{t("loading")}</div>
            ) : (
              <>
                <TabsContent value="all">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredBusinesses.map(b => <BusinessCard key={b.id} business={b} />)}
                  </div>
                  {filteredBusinesses.length === 0 && <div className="text-center py-12 text-muted-foreground">{t("no_businesses_found")}</div>}
                </TabsContent>
                <TabsContent value="active">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filterByStatus("active").map(b => <BusinessCard key={b.id} business={b} />)}
                  </div>
                </TabsContent>
                <TabsContent value="pending">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filterByStatus("pending").map(b => <BusinessCard key={b.id} business={b} />)}
                  </div>
                </TabsContent>
                <TabsContent value="blocked">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filterByStatus("blocked").map(b => <BusinessCard key={b.id} business={b} />)}
                  </div>
                </TabsContent>
              </>
            )}
          </Tabs>
        </main>

        {/* Business Detail Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-lg bg-background/95 backdrop-blur-xl border-primary/30">
            {selectedBusiness && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center text-xl border-2 border-primary">
                      🏢
                    </div>
                    <div>
                      <span className="text-xl text-foreground">{selectedBusiness.name}</span>
                      <div className="mt-1">{getStatusBadge(selectedBusiness.status)}</div>
                    </div>
                  </DialogTitle>
                </DialogHeader>

                <div className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                        <Building2 className="w-4 h-4" /> {t("business_type")}
                      </div>
                      <p className="text-foreground font-medium">{selectedBusiness.type || "-"}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                        <MapPin className="w-4 h-4" /> {t("city")}
                      </div>
                      <p className="text-foreground font-medium">{selectedBusiness.city || "-"}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                        <Phone className="w-4 h-4" /> {t("phone")}
                      </div>
                      <p className="text-foreground font-medium text-sm">{selectedBusiness.phone || "-"}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                        <Globe className="w-4 h-4" /> {t("website")}
                      </div>
                      <p className="text-primary font-medium text-sm">{selectedBusiness.website || "-"}</p>
                    </div>
                  </div>

                  {selectedBusiness.description && (
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <p className="text-muted-foreground text-sm mb-1">{t("description")}</p>
                      <p className="text-foreground text-sm">{selectedBusiness.description}</p>
                    </div>
                  )}

                  <div className="p-4 rounded-lg bg-primary/10 border border-primary/20 text-center">
                    <p className="text-3xl font-bold text-primary">{selectedBusiness.campaigns}</p>
                    <p className="text-sm text-muted-foreground">{t("campaigns_count")}</p>
                  </div>

                  <div className="flex gap-3 pt-4">
                    {selectedBusiness.status !== "active" && (
                      <Button onClick={() => handleStatusChange(selectedBusiness, "active")} className="flex-1 bg-green-600 hover:bg-green-700">
                        <CheckCircle className="w-4 h-4 ml-2" /> {t("activation")}
                      </Button>
                    )}
                    {selectedBusiness.status === "active" && (
                      <Button onClick={() => handleStatusChange(selectedBusiness, "pending")} variant="outline" className="flex-1">
                        <Ban className="w-4 h-4 ml-2" /> {t("deactivation")}
                      </Button>
                    )}
                    {selectedBusiness.status !== "blocked" && (
                      <Button onClick={() => handleStatusChange(selectedBusiness, "blocked")} variant="destructive" className="flex-1">
                        <Ban className="w-4 h-4 ml-2" /> {t("block")}
                      </Button>
                    )}
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Add Business Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="max-w-lg bg-background/95 backdrop-blur-xl border-primary/30">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Plus className="w-5 h-5 text-primary" />
                </div>
                {t("add_new_business")}
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleAddBusiness} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="business_name">{t("business_name_required")}</Label>
                  <Input
                    id="business_name"
                    value={formData.business_name}
                    onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                    className="bg-background/50"
                  />
                  {formErrors.business_name && <p className="text-xs text-destructive">{formErrors.business_name}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="business_type">{t("business_type_label")}</Label>
                  <Input
                    id="business_type"
                    value={formData.business_type}
                    onChange={(e) => setFormData({ ...formData, business_type: e.target.value })}
                    placeholder={t("category_placeholder")}
                    className="bg-background/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">{t("city_label")}</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="bg-background/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">{t("phone_label")}</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="bg-background/50"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="website">{t("website_label")}</Label>
                <Input
                  id="website"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="example.com"
                  className="bg-background/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">{t("description_label")}</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="bg-background/50"
                  rows={3}
                />
              </div>

              <p className="text-xs text-muted-foreground">
                {t("add_business_info_message")}
              </p>

              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)} className="flex-1">
                  {t("close")}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
};

export default AdminBusinessesPage;