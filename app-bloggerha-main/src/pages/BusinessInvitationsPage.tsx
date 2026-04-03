import { useState, useEffect } from "react";
import { Calendar, Clock, User, MapPin, Plus, Loader2, Send, Users } from "lucide-react";
import { format } from "date-fns-jalali";
import { faIR } from "date-fns-jalali/locale";
import DashboardHeader from "@/components/DashboardHeader";
import DashboardBackground from "@/components/DashboardBackground";
import AuthRequired from "@/components/AuthRequired";
import { Helmet } from "react-helmet-async";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { invitationSchema, VALIDATION_LIMITS } from "@/lib/validations";

interface Invitation {
  id: string;
  blogger_id: string;
  status: string;
  visit_date: string | null;
  location: string | null;
  description: string | null;
  business_name: string | null;
  created_at: string;
}

interface ActiveBlogger {
  user_id: string;
  instagram_url: string | null;
  followers_count: number | null;
  category: string | null;
}

interface BloggerProfile {
  user_id: string;
  instagram_url: string | null;
  category: string | null;
  followers_count: number | null;
}

interface Profile {
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-500",
  accepted: "bg-green-500/20 text-green-500",
  rejected: "bg-red-500/20 text-red-500",
  completed: "bg-blue-500/20 text-blue-500",
};

const BusinessInvitationsPage = () => {
  const { t } = useTranslation();

  const statusLabels: Record<string, string> = {
    pending: t("pending"),
    accepted: t("accepted"),
    rejected: t("rejected"),
    completed: t("completed"),
  };
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [activeBloggers, setActiveBloggers] = useState<ActiveBlogger[]>([]);
  const [bloggerProfiles, setBloggerProfiles] = useState<BloggerProfile[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [businessName, setBusinessName] = useState("");
  const [formData, setFormData] = useState({
    bloggerId: "",
    visitDate: "",
    visitTime: "",
    location: "",
    description: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchInvitations = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("invitations")
        .select("*")
        .eq("business_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setInvitations(data || []);
    } catch (error) {
      console.error("Error fetching invitations:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchActiveBloggers = async () => {
    try {
      const { data, error } = await supabase
        .from("blogger_profiles")
        .select("user_id, instagram_url, followers_count, category")
        .eq("is_active", true);

      if (error) throw error;
      setActiveBloggers(data || []);
      setBloggerProfiles(data || []);

      // Fetch profiles for blogger names
      if (data && data.length > 0) {
        const userIds = data.map(b => b.user_id);
        const { data: profilesData } = await supabase
          .from("profiles")
          .select("user_id, full_name, avatar_url")
          .in("user_id", userIds);

        if (profilesData) {
          setProfiles(profilesData);
        }
      }
    } catch (error) {
      console.error("Error fetching bloggers:", error);
    }
  };

  const fetchBusinessName = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("business_profiles")
      .select("business_name")
      .eq("user_id", user.id)
      .maybeSingle();

    if (data?.business_name) {
      setBusinessName(data.business_name);
    }
  };

  useEffect(() => {
    // If route is reached without auth (shouldn't happen), avoid infinite spinner.
    if (!user) {
      setLoading(false);
      return;
    }

    fetchInvitations();
    fetchBusinessName();
    fetchActiveBloggers();

    const channel = supabase
      .channel("business-invitations")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "invitations",
          filter: `business_id=eq.${user.id}`,
        },
        () => {
          fetchInvitations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    // Validate form data with zod
    const validationResult = invitationSchema.safeParse(formData);

    if (!validationResult.success) {
      const fieldErrors: Record<string, string> = {};
      validationResult.error.errors.forEach((err) => {
        const field = err.path[0] as string;
        fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      toast({
        title: t("login"),
        description: validationResult.error.errors[0]?.message || t("invalid_message"),
        variant: "destructive",
      });
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const visitDateTime = formData.visitDate && formData.visitTime
        ? new Date(`${formData.visitDate}T${formData.visitTime}`).toISOString()
        : null;

      const { error } = await supabase.from("invitations").insert({
        business_id: user.id,
        blogger_id: validationResult.data.bloggerId,
        visit_date: visitDateTime,
        location: validationResult.data.location || null,
        description: validationResult.data.description || null,
        business_name: businessName,
        status: "pending",
      });

      if (error) throw error;

      toast({
        title: t("invitation_sent"),
        description: t("invitation_sent"),
      });

      setIsDialogOpen(false);
      setFormData({
        bloggerId: "",
        visitDate: "",
        visitTime: "",
        location: "",
        description: "",
      });
      fetchInvitations();
    } catch (error) {
      console.error("Error creating invitation:", error);
      toast({
        title: t("login"),
        description: t("error_sending_invitation"),
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const formatFollowers = (count: number | null) => {
    if (!count) return "0";
    if (count >= 1000000) return (count / 1000000).toFixed(1) + "M";
    if (count >= 1000) return (count / 1000).toFixed(1) + "K";
    return count.toString();
  };

  const getBloggerInfo = (bloggerId: string) => {
    const profile = profiles.find(p => p.user_id === bloggerId);
    const bloggerProfile = bloggerProfiles.find(b => b.user_id === bloggerId);
    return {
      name: profile?.full_name || bloggerProfile?.instagram_url?.replace("https://instagram.com/", "@") || t("platform_desc"),
      avatar: profile?.avatar_url,
      category: bloggerProfile?.category,
    };
  };

  // Group invitations by date
  const groupedByDate = invitations.reduce((acc, inv) => {
    if (inv.visit_date) {
      const dateKey = format(new Date(inv.visit_date), "yyyy-MM-dd");
      if (!acc[dateKey]) acc[dateKey] = [];
      acc[dateKey].push(inv);
    }
    return acc;
  }, {} as Record<string, Invitation[]>);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <AuthRequired title={t("box_invitations_title")} description={t("box_invitations_desc")} />;
  }

  return (
    <>
      <Helmet>
        <title>{t("box_invitations_title")} | {t("business_dashboard_label")}</title>
      </Helmet>
      <div className="min-h-screen bg-background relative">
        <DashboardBackground />
        <DashboardHeader title={t("box_invitations_title")} showBack />

        <main className="container mx-auto px-4 py-8 relative z-10">
          {/* Stats & Create Button */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div className="grid grid-cols-3 gap-4">
              <Card className="bg-black/40 border-primary/20 backdrop-blur-md hover:border-primary/40 transition-all card-hover">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold gold-text drop-shadow-[0_0_10px_rgba(255,215,0,0.3)]">{invitations.length}</div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">{t("all_invitations")}</div>
                </CardContent>
              </Card>
              <Card className="bg-black/40 border-emerald-500/20 backdrop-blur-md hover:border-emerald-500/40 transition-all card-hover">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-emerald-500">{invitations.filter(i => i.status === "accepted").length}</div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">{t("accepted")}</div>
                </CardContent>
              </Card>
              <Card className="bg-black/40 border-amber-500/20 backdrop-blur-md hover:border-amber-500/40 transition-all card-hover">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-amber-500">{invitations.filter(i => i.status === "pending").length}</div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">{t("pending")}</div>
                </CardContent>
              </Card>
            </div>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all h-12 px-8 rounded-full font-bold group">
                  <Plus className="w-5 h-5 ml-2 group-hover:rotate-90 transition-transform" />
                  {t("new_invitation")}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg bg-background/95 backdrop-blur-xl border-primary/30">
                <DialogHeader>
                  <DialogTitle className="text-xl text-primary flex items-center gap-2">
                    <Send className="w-5 h-5" />
                    {t("invite_blogger")}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Blogger Selection */}
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-primary" />
                      {t("select_influencer")} *
                    </Label>
                    <Select
                      value={formData.bloggerId}
                      onValueChange={(value) => setFormData({ ...formData, bloggerId: value })}
                    >
                      <SelectTrigger className="bg-background/50 border-primary/20">
                        <SelectValue placeholder={t("select_influencer_placeholder")} />
                      </SelectTrigger>
                      <SelectContent>
                        {activeBloggers.length === 0 ? (
                          <SelectItem value="none" disabled>{t("no_active_bloggers")}</SelectItem>
                        ) : (
                          activeBloggers.map((blogger) => (
                            <SelectItem key={blogger.user_id} value={blogger.user_id}>
                              <div className="flex items-center gap-2">
                                <span className="font-medium">
                                  {blogger.instagram_url?.replace("https://instagram.com/", "@") || t("platform_desc")}
                                </span>
                                <Badge variant="outline" className="text-xs">
                                  {formatFollowers(blogger.followers_count)} {t("followers")}
                                </Badge>
                                {blogger.category && (
                                  <Badge className="text-xs bg-primary/20 text-primary">
                                    {blogger.category}
                                  </Badge>
                                )}
                              </div>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>{t("visit_date")}</Label>
                      <Input
                        type="date"
                        value={formData.visitDate}
                        onChange={(e) => setFormData({ ...formData, visitDate: e.target.value })}
                        className="bg-background/50 border-primary/20"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>{t("visit_time")}</Label>
                      <Input
                        type="time"
                        value={formData.visitTime}
                        onChange={(e) => setFormData({ ...formData, visitTime: e.target.value })}
                        className="bg-background/50 border-primary/20"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>{t("location")}</Label>
                    <Input
                      placeholder={t("address_placeholder")}
                      value={formData.location}
                      onChange={(e) => {
                        setFormData({ ...formData, location: e.target.value });
                        if (errors.location) setErrors({ ...errors, location: "" });
                      }}
                      maxLength={VALIDATION_LIMITS.invitations.locationMax}
                      className={`bg-background/50 border-primary/20 ${errors.location ? "border-destructive" : ""}`}
                    />
                    {errors.location && <p className="text-sm text-destructive">{errors.location}</p>}
                    <p className="text-xs text-muted-foreground">{formData.location.length}/{VALIDATION_LIMITS.invitations.locationMax}</p>
                  </div>
                  <div className="space-y-2">
                    <Label>{t("description")}</Label>
                    <Textarea
                      placeholder={t("invitation_desc_placeholder")}
                      value={formData.description}
                      onChange={(e) => {
                        setFormData({ ...formData, description: e.target.value });
                        if (errors.description) setErrors({ ...errors, description: "" });
                      }}
                      maxLength={VALIDATION_LIMITS.invitations.descriptionMax}
                      className={`bg-background/50 border-primary/20 min-h-[100px] ${errors.description ? "border-destructive" : ""}`}
                    />
                    {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
                    <p className="text-xs text-muted-foreground">{formData.description.length}/{VALIDATION_LIMITS.invitations.descriptionMax}</p>
                  </div>
                  <Button
                    type="submit"
                    disabled={submitting || !formData.bloggerId}
                    className="w-full bg-gradient-to-r from-primary to-primary/80"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Send className="w-4 h-4 ml-2" />
                        {t("send_invitation")}
                      </>
                    )}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Invitations List */}
          {invitations.length === 0 ? (
            <Card className="p-12 text-center">
              <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">{t("no_invitations_sent")}</h3>
              <p className="text-muted-foreground mb-4">{t("no_invitations_sent")}</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {Object.entries(groupedByDate).map(([date, dateInvitations]) => (
                <div key={date}>
                  <h3 className="text-sm font-semibold text-primary mb-3 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {format(new Date(date), "d MMMM yyyy", { locale: faIR })}
                  </h3>
                  <div className="space-y-4">
                    {dateInvitations.map((inv) => {
                      const bloggerInfo = getBloggerInfo(inv.blogger_id);
                      return (
                        <Card key={inv.id} className="bg-black/40 backdrop-blur-md border-primary/10 hover:border-primary/40 transition-all group overflow-hidden">
                          <CardContent className="p-0 flex items-stretch">
                            <div className="w-1.5 bg-primary/20 group-hover:bg-primary transition-colors" />
                            <div className="p-5 flex-1 flex items-center justify-between flex-wrap gap-4">
                              <div className="flex items-center gap-4">
                                {bloggerInfo.avatar ? (
                                  <div className="relative">
                                    <img
                                      src={bloggerInfo.avatar}
                                      alt={bloggerInfo.name}
                                      className="w-14 h-14 rounded-2xl object-cover border-2 border-primary/20 group-hover:border-primary/50 transition-all"
                                    />
                                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 border-2 border-background rounded-full animate-pulse" />
                                  </div>
                                ) : (
                                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 group-hover:bg-primary/20 transition-all">
                                    <User className="w-7 h-7 text-primary/60" />
                                  </div>
                                )}
                                <div>
                                  <h4 className="font-bold text-lg text-foreground group-hover:gold-text transition-colors">{bloggerInfo.name}</h4>
                                  <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                                    {bloggerInfo.category && (
                                      <Badge variant="outline" className="text-[10px] bg-primary/5 border-primary/20 h-5">{bloggerInfo.category}</Badge>
                                    )}
                                    {inv.location && (
                                      <span className="flex items-center gap-1.5 opacity-70 group-hover:opacity-100">
                                        <MapPin className="w-3.5 h-3.5 text-primary" />
                                        {inv.location}
                                      </span>
                                    )}
                                    {inv.visit_date && (
                                      <span className="flex items-center gap-1.5 opacity-70 group-hover:opacity-100">
                                        <Clock className="w-3.5 h-3.5 text-primary" />
                                        {format(new Date(inv.visit_date), "HH:mm", { locale: faIR })}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <Badge className={cn("px-4 py-1.5 rounded-full font-bold shadow-sm", statusColors[inv.status])}>
                                {statusLabels[inv.status]}
                              </Badge>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Invitations without date */}
              {invitations.filter(i => !i.visit_date).length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground mb-3">{t("no_date_specified")}</h3>
                  <div className="space-y-3">
                    {invitations.filter(i => !i.visit_date).map((inv) => {
                      const bloggerInfo = getBloggerInfo(inv.blogger_id);
                      return (
                        <Card key={inv.id} className="hover:border-primary/40 transition-all">
                          <CardContent className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              {bloggerInfo.avatar ? (
                                <img
                                  src={bloggerInfo.avatar}
                                  alt={bloggerInfo.name}
                                  className="w-12 h-12 rounded-full object-cover border-2 border-primary/20"
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                                  <User className="w-6 h-6 text-primary" />
                                </div>
                              )}
                              <div>
                                <h4 className="font-semibold text-foreground">{bloggerInfo.name}</h4>
                                {inv.description && (
                                  <p className="text-sm text-muted-foreground">{inv.description}</p>
                                )}
                              </div>
                            </div>
                            <Badge className={statusColors[inv.status]}>
                              {statusLabels[inv.status]}
                            </Badge>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </>
  );
};

export default BusinessInvitationsPage;
