import { useState, useEffect } from "react";
import { Users, Search, Eye, Ban, CheckCircle, Instagram, Mail, Phone, Plus, UserPlus } from "lucide-react";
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

const bloggerSchema = z.object({
  full_name: z.string().min(2, "validation_name_min").max(100),
  email: z.string().email("validation_email_invalid"),
  phone: z.string().regex(/^09\d{9}$/, "validation_phone_format"),
  instagram_url: z.string().optional(),
  followers_count: z.string().optional(),
  category: z.string().optional(),
  bio: z.string().max(500).optional(),
});

interface Blogger {
  id: string;
  user_id: string;
  name: string;
  email: string;
  phone: string;
  instagram: string;
  followers: number;
  category: string;
  bio: string;
  status: "active" | "pending" | "blocked";
  joinDate: string;
}

const AdminBloggersPage = () => {
  const { t } = useTranslation();
  const [bloggers, setBloggers] = useState<Blogger[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBlogger, setSelectedBlogger] = useState<Blogger | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    instagram_url: "",
    followers_count: "",
    category: "",
    bio: "",
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchBloggers();
  }, []);

  const fetchBloggers = async () => {
    try {
      const { data: bloggerProfiles, error } = await supabase
        .from("blogger_profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const bloggersWithDetails = await Promise.all(
        (bloggerProfiles || []).map(async (bp) => {
          const { data: profile } = await supabase
            .from("profiles")
            .select("full_name, email, phone")
            .eq("user_id", bp.user_id)
            .maybeSingle();

          return {
            id: bp.id,
            user_id: bp.user_id,
            name: profile?.full_name || t("no_name"),
            email: profile?.email || "",
            phone: profile?.phone || "",
            instagram: bp.instagram_url || "",
            followers: bp.followers_count || 0,
            category: bp.category || "",
            bio: bp.bio || "",
            status: bp.is_active ? "active" : "pending",
            joinDate: bp.created_at,
          } as Blogger;
        })
      );

      setBloggers(bloggersWithDetails);
    } catch (error) {
      console.error("Error fetching bloggers:", error);
      toast.error(t("error_fetching_bloggers"));
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (blogger: Blogger, newStatus: Blogger["status"]) => {
    try {
      const isActive = newStatus === "active";
      const { error } = await supabase
        .from("blogger_profiles")
        .update({ is_active: isActive })
        .eq("id", blogger.id);

      if (error) throw error;

      setBloggers(bloggers.map(b => b.id === blogger.id ? { ...b, status: newStatus } : b));
      toast.success(t("status_updated_success"));
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error updating blogger:", error);
      toast.error(t("status_update_error"));
    }
  };

  const handleAddBlogger = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});

    const validation = bloggerSchema.safeParse(formData);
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
      // Note: In a real app, you'd create a user account first
      // This is just for admin to add blogger profile data
      toast.info(t("add_blogger_info_message"));
      setIsAddDialogOpen(false);
    } catch (error) {
      console.error("Error adding blogger:", error);
      toast.error(t("add_blogger_error"));
    } finally {
      setSaving(false);
    }
  };

  const filteredBloggers = bloggers.filter(b =>
    b.name.includes(searchQuery) || b.instagram.includes(searchQuery) || b.email.includes(searchQuery)
  );

  const filterByStatus = (status: Blogger["status"]) => filteredBloggers.filter(b => b.status === status);

  const formatFollowers = (count: number) => {
    if (count >= 1000000) return (count / 1000000).toFixed(1) + "M";
    if (count >= 1000) return (count / 1000).toFixed(1) + "K";
    return count.toString();
  };

  const getStatusBadge = (status: Blogger["status"]) => {
    switch (status) {
      case "active": return <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-500 text-xs">{t("active")}</span>;
      case "pending": return <span className="px-3 py-1 rounded-full bg-primary/20 text-primary text-xs">{t("pending")}</span>;
      case "blocked": return <span className="px-3 py-1 rounded-full bg-red-500/20 text-red-500 text-xs">{t("blocked")}</span>;
    }
  };

  const BloggerCard = ({ blogger }: { blogger: Blogger }) => (
    <div
      onClick={() => { setSelectedBlogger(blogger); setIsDialogOpen(true); }}
      className="p-4 rounded-xl bg-background/40 border border-primary/20 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20 transition-all duration-300 cursor-pointer"
    >
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center text-2xl border-2 border-primary">
          👤
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-foreground">{blogger.name}</h3>
            {getStatusBadge(blogger.status)}
          </div>
          <p className="text-sm text-primary">{blogger.instagram || t("no_instagram")}</p>
          <p className="text-xs text-muted-foreground">{formatFollowers(blogger.followers)} {t("followers")} • {blogger.category || t("no_category")}</p>
        </div>
        <Eye className="w-5 h-5 text-primary/50" />
      </div>
    </div>
  );

  return (
    <>
      <Helmet>
        <title>{t("manage_bloggers_title")}</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title={t("manage_bloggers")} showBack />

        <main className="container mx-auto px-4 py-8">
          {/* Search & Add */}
          <div className="max-w-xl mx-auto mb-8 flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary/50" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("search_bloggers_placeholder")}
                className="pr-12 bg-background/50 border-primary/30 focus:border-primary"
              />
            </div>
            <Button onClick={() => setIsAddDialogOpen(true)} className="gap-2">
              <UserPlus className="w-4 h-4" />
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
              <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg">{t("all")} ({filteredBloggers.length})</TabsTrigger>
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
                    {filteredBloggers.map(b => <BloggerCard key={b.id} blogger={b} />)}
                  </div>
                  {filteredBloggers.length === 0 && <div className="text-center py-12 text-muted-foreground">{t("no_bloggers_found")}</div>}
                </TabsContent>
                <TabsContent value="active">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filterByStatus("active").map(b => <BloggerCard key={b.id} blogger={b} />)}
                  </div>
                </TabsContent>
                <TabsContent value="pending">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filterByStatus("pending").map(b => <BloggerCard key={b.id} blogger={b} />)}
                  </div>
                </TabsContent>
                <TabsContent value="blocked">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filterByStatus("blocked").map(b => <BloggerCard key={b.id} blogger={b} />)}
                  </div>
                </TabsContent>
              </>
            )}
          </Tabs>
        </main>

        {/* Blogger Detail Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-lg bg-background/95 backdrop-blur-xl border-primary/30">
            {selectedBlogger && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-xl border-2 border-primary">
                      👤
                    </div>
                    <div>
                      <span className="text-xl text-foreground">{selectedBlogger.name}</span>
                      <div className="mt-1">{getStatusBadge(selectedBlogger.status)}</div>
                    </div>
                  </DialogTitle>
                </DialogHeader>

                <div className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                        <Instagram className="w-4 h-4" /> {t("instagram")}
                      </div>
                      <p className="text-primary font-medium">{selectedBlogger.instagram || "-"}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                        <Users className="w-4 h-4" /> {t("followers")}
                      </div>
                      <p className="text-foreground font-medium">{formatFollowers(selectedBlogger.followers)}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                        <Mail className="w-4 h-4" /> {t("email")}
                      </div>
                      <p className="text-foreground font-medium text-sm">{selectedBlogger.email || "-"}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                        <Phone className="w-4 h-4" /> {t("phone")}
                      </div>
                      <p className="text-foreground font-medium">{selectedBlogger.phone || "-"}</p>
                    </div>
                  </div>

                  {selectedBlogger.bio && (
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <p className="text-muted-foreground text-sm mb-1">{t("bio")}</p>
                      <p className="text-foreground text-sm">{selectedBlogger.bio}</p>
                    </div>
                  )}

                  <div className="flex gap-3 pt-4">
                    {selectedBlogger.status !== "active" && (
                      <Button onClick={() => handleStatusChange(selectedBlogger, "active")} className="flex-1 bg-green-600 hover:bg-green-700">
                        <CheckCircle className="w-4 h-4 ml-2" /> {t("activation")}
                      </Button>
                    )}
                    {selectedBlogger.status === "active" && (
                      <Button onClick={() => handleStatusChange(selectedBlogger, "pending")} variant="outline" className="flex-1">
                        <Ban className="w-4 h-4 ml-2" /> {t("deactivation")}
                      </Button>
                    )}
                    {selectedBlogger.status !== "blocked" && (
                      <Button onClick={() => handleStatusChange(selectedBlogger, "blocked")} variant="destructive" className="flex-1">
                        <Ban className="w-4 h-4 ml-2" /> {t("block")}
                      </Button>
                    )}
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Add Blogger Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="max-w-lg bg-background/95 backdrop-blur-xl border-primary/30">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                  <UserPlus className="w-5 h-5 text-primary" />
                </div>
                {t("add_new_blogger")}
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleAddBlogger} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="full_name">{t("full_name_required")}</Label>
                  <Input
                    id="full_name"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    className="bg-background/50"
                  />
                  {formErrors.full_name && <p className="text-xs text-destructive">{formErrors.full_name}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">{t("email_required")}</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="bg-background/50"
                  />
                  {formErrors.email && <p className="text-xs text-destructive">{formErrors.email}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">{t("phone_required")}</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="09123456789"
                    className="bg-background/50"
                  />
                  {formErrors.phone && <p className="text-xs text-destructive">{formErrors.phone}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="instagram_url">{t("instagram")}</Label>
                  <Input
                    id="instagram_url"
                    value={formData.instagram_url}
                    onChange={(e) => setFormData({ ...formData, instagram_url: e.target.value })}
                    placeholder={t("instagram_username_placeholder")}
                    className="bg-background/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="followers_count">{t("followers")}</Label>
                  <Input
                    id="followers_count"
                    value={formData.followers_count}
                    onChange={(e) => setFormData({ ...formData, followers_count: e.target.value })}
                    placeholder={t("followers_placeholder")}
                    className="bg-background/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">{t("category_label")}</Label>
                  <Input
                    id="category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder={t("category_placeholder")}
                    className="bg-background/50"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">{t("bio")}</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  className="bg-background/50"
                  rows={3}
                />
              </div>

              <p className="text-xs text-muted-foreground">
                {t("add_blogger_info_message")}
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

export default AdminBloggersPage;