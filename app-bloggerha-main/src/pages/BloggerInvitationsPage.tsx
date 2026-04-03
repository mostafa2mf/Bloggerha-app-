import { useState, useEffect, useMemo } from "react";
import { Mail, Clock, MapPin, Calendar, Loader2, Check, X, Eye, Building2 } from "lucide-react";
import { format } from "date-fns-jalali";
import { faIR } from "date-fns-jalali/locale";
import { format as formatEn } from "date-fns";
import DashboardHeader from "@/components/DashboardHeader";
import DashboardBackground from "@/components/DashboardBackground";
import FloatingChat from "@/components/FloatingChat";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { sendNotification } from "@/lib/notifications";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

type InvitationStatus = "pending" | "accepted" | "rejected";

interface Invitation {
  id: string;
  business_id: string;
  business_name: string | null;
  visit_date: string | null;
  location: string | null;
  description: string | null;
  status: string;
  created_at: string;
  business_image?: string;
}

interface BusinessProfile {
  user_id: string;
  business_name: string;
  images?: string[];
}

const BloggerInvitationsPage = () => {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState<string>("all");
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [businessProfiles, setBusinessProfiles] = useState<BusinessProfile[]>([]);
  const [selectedInvitation, setSelectedInvitation] = useState<Invitation | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  const isPersian = i18n.language === "fa";

  const statusColors: Record<InvitationStatus, string> = {
    pending: "bg-yellow-500/20 text-yellow-500 border-yellow-500/30",
    accepted: "bg-green-500/20 text-green-500 border-green-500/30",
    rejected: "bg-red-500/20 text-red-500 border-red-500/30",
  };

  const statusLabels: Record<InvitationStatus, string> = {
    pending: t("pending"),
    accepted: t("accepted"),
    rejected: t("rejected"),
  };

  const fetchInvitations = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("invitations")
        .select("*")
        .eq("blogger_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setInvitations(data || []);

      if (data && data.length > 0) {
        const businessIds = [...new Set(data.map(i => i.business_id))];
        const { data: profilesData } = await supabase
          .from("business_profiles")
          .select("user_id, business_name, images")
          .in("user_id", businessIds);

        if (profilesData) {
          setBusinessProfiles(profilesData);
        }
      }
    } catch (error) {
      console.error("Error fetching invitations:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvitations();
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel("blogger-invitations")
      .on("postgres_changes", {
        event: "*",
        schema: "public",
        table: "invitations",
        filter: `blogger_id=eq.${user.id}`
      }, () => {
        fetchInvitations();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  const handleResponse = async (invitation: Invitation, status: "accepted" | "rejected") => {
    try {
      const { error } = await supabase
        .from("invitations")
        .update({ status })
        .eq("id", invitation.id);

      if (error) throw error;

      await sendNotification({
        userId: invitation.business_id,
        title: status === "accepted" ? t("invitation_accepted") : t("invitation_rejected"),
        message: status === "accepted"
          ? t("invitation_accepted_desc")
          : t("invitation_rejected_desc"),
        type: status === "accepted" ? "success" : "error",
      });

      toast({
        title: status === "accepted" ? t("invitation_accepted") : t("invitation_rejected"),
        description: status === "accepted" ? t("invitation_accepted_desc") : t("invitation_rejected_desc"),
      });

      setSelectedInvitation(null);
      fetchInvitations();
    } catch (error) {
      console.error("Error updating invitation:", error);
      toast({
        title: t("error"),
        description: t("error_updating_invitation"),
        variant: "destructive",
      });
    }
  };

  const filteredInvitations = useMemo(() => {
    if (activeTab === "all") return invitations;
    return invitations.filter(inv => inv.status === activeTab);
  }, [invitations, activeTab]);

  const getBusinessName = (invitation: Invitation) => {
    const profile = businessProfiles.find(p => p.user_id === invitation.business_id);
    return profile?.business_name || invitation.business_name || t("business");
  };

  const getBusinessImage = (invitation: Invitation) => {
    if (invitation.business_image) return invitation.business_image;
    const profile = businessProfiles.find(p => p.user_id === invitation.business_id);
    return profile?.images?.[0] || null;
  };

  const pendingCount = invitations.filter(i => i.status === "pending").length;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <DashboardBackground />
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{t("box_invitations_title")} | {t("blogger_panel")}</title>
        <meta name="description" content={t("box_invitations_desc")} />
      </Helmet>
      <div className="min-h-screen bg-background relative">
        <DashboardBackground />
        <DashboardHeader title={t("box_invitations_title")} showBack />

        <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 relative z-10">
          <div className="flex flex-wrap gap-3 mb-6 justify-center">
            <div className="flex items-center gap-2 px-4 py-2 bg-card/50 backdrop-blur-xl rounded-full border border-primary/20">
              <Mail className="w-4 h-4 text-primary" />
              <span className="text-sm text-foreground font-medium">{t("invitations_count", { count: invitations.length })}</span>
            </div>
            {pendingCount > 0 && (
              <div className="flex items-center gap-2 px-4 py-2 bg-yellow-500/10 backdrop-blur-xl rounded-full border border-yellow-500/30">
                <Clock className="w-4 h-4 text-yellow-500" />
                <span className="text-sm text-yellow-500 font-medium">{t("pending_response_count", { count: pendingCount })}</span>
              </div>
            )}
          </div>

          <Tabs defaultValue="all" className="mb-6 sm:mb-8" onValueChange={setActiveTab}>
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-4 bg-card/50 backdrop-blur-xl border border-primary/20 h-auto p-1">
              <TabsTrigger value="all" className="text-xs sm:text-sm py-2">{t("all")}</TabsTrigger>
              <TabsTrigger value="pending" className="text-xs sm:text-sm py-2">{t("pending")}</TabsTrigger>
              <TabsTrigger value="accepted" className="text-xs sm:text-sm py-2">{t("accepted")}</TabsTrigger>
              <TabsTrigger value="rejected" className="text-xs sm:text-sm py-2">{t("rejected")}</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredInvitations.map((invitation, index) => {
              const businessImage = getBusinessImage(invitation);
              return (
                <Card key={invitation.id} onClick={() => setSelectedInvitation(invitation)} className="group relative bg-card/50 backdrop-blur-xl border-primary/10 hover:border-primary/60 transition-all duration-500 overflow-hidden cursor-pointer hover:shadow-[0_0_40px_rgba(212,175,55,0.5)] hover:scale-[1.02] sm:hover:scale-[1.03] animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                  <div className="relative h-36 sm:h-40 overflow-hidden">
                    {businessImage ? (
                      <img src={businessImage} alt={getBusinessName(invitation)} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                        <Building2 className="w-12 sm:w-16 h-12 sm:h-16 text-primary/30" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" />
                    <div className="absolute top-2 sm:top-3 right-2 sm:right-3">
                      <Badge className={cn(statusColors[invitation.status as InvitationStatus], "backdrop-blur-sm text-xs")}>{statusLabels[invitation.status as InvitationStatus]}</Badge>
                    </div>
                  </div>
                  <div className="p-4 sm:p-5 relative z-10">
                    <h3 className="text-base sm:text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-1">{getBusinessName(invitation)}</h3>
                    <p className="text-muted-foreground text-xs sm:text-sm mb-3 sm:mb-4 line-clamp-2">{invitation.description || t("invite_blogger")}</p>
                    <div className="space-y-1.5 sm:space-y-2 mb-3 sm:mb-4">
                      {invitation.location && <div className="flex items-center gap-2 text-xs text-muted-foreground"><MapPin className="w-3 h-3 text-primary flex-shrink-0" /> <span className="line-clamp-1">{invitation.location}</span></div>}
                      {invitation.visit_date && <div className="flex items-center gap-2 text-xs text-muted-foreground"><Calendar className="w-3 h-3 text-primary" /> <span>{isPersian ? format(new Date(invitation.visit_date), "d MMMM yyyy - HH:mm", { locale: faIR }) : formatEn(new Date(invitation.visit_date), "PPp")}</span></div>}
                    </div>
                    {invitation.status === "pending" ? (
                      <div className="flex gap-2">
                        <Button size="sm" className="flex-1 bg-green-500 hover:bg-green-600 text-white text-xs sm:text-sm h-9" onClick={(e) => { e.stopPropagation(); handleResponse(invitation, "accepted"); }}><Check className="w-3 h-3 sm:w-4 sm:h-4 ml-1" /> {t("accept")}</Button>
                        <Button size="sm" variant="outline" className="flex-1 border-destructive/30 text-destructive hover:bg-destructive/10 text-xs sm:text-sm h-9" onClick={(e) => { e.stopPropagation(); handleResponse(invitation, "rejected"); }}><X className="w-3 h-3 sm:w-4 sm:h-4 ml-1" /> {t("reject")}</Button>
                      </div>
                    ) : (
                      <Button variant="outline" size="sm" className="w-full border-primary/30 text-primary hover:bg-primary/10 font-bold text-xs sm:text-sm h-9" onClick={(e) => { e.stopPropagation(); setSelectedInvitation(invitation); }}><Eye className="w-3 h-3 sm:w-4 sm:h-4 ml-1 sm:ml-2" /> {t("view_details")}</Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>

          {filteredInvitations.length === 0 && (
            <div className="text-center py-16 sm:py-20">
              <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <Mail className="w-10 h-10 sm:w-12 sm:h-12 text-primary/40" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">{t("no_invitations_title")}</h3>
              <p className="text-muted-foreground text-sm">{activeTab === "all" ? t("no_invitations_desc") : t("no_results_found")}</p>
            </div>
          )}

          <Dialog open={!!selectedInvitation} onOpenChange={() => setSelectedInvitation(null)}>
            <DialogContent className="max-w-lg bg-card/95 backdrop-blur-xl border-primary/20 p-0 overflow-hidden max-h-[90vh] overflow-y-auto">
              {selectedInvitation && (
                <>
                  <div className="relative h-48 sm:h-56 overflow-hidden">
                    {getBusinessImage(selectedInvitation) ? (
                      <img src={getBusinessImage(selectedInvitation)!} alt={getBusinessName(selectedInvitation)} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center">
                        <Building2 className="w-16 sm:w-20 h-16 sm:h-20 text-primary/40" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
                    <div className="absolute bottom-3 sm:bottom-4 right-3 sm:right-4 left-3 sm:left-4">
                      <Badge className={cn(statusColors[selectedInvitation.status as InvitationStatus], "backdrop-blur-sm mb-2")}>{statusLabels[selectedInvitation.status as InvitationStatus]}</Badge>
                      <DialogTitle className="text-xl sm:text-2xl font-bold text-foreground">{getBusinessName(selectedInvitation)}</DialogTitle>
                    </div>
                  </div>
                  <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                    <DialogDescription className="text-muted-foreground text-sm sm:text-base">{selectedInvitation.description || t("invite_blogger")}</DialogDescription>
                    {selectedInvitation.location && <div className="flex items-start gap-3 p-3 sm:p-4 rounded-xl bg-primary/5 border border-primary/10"><MapPin className="w-4 sm:w-5 h-4 sm:h-5 text-primary mt-0.5 flex-shrink-0" /> <div className="min-w-0"><p className="font-bold text-foreground text-xs sm:text-sm">{t("address")}</p><p className="text-muted-foreground text-xs sm:text-sm break-words">{selectedInvitation.location}</p></div></div>}
                    {selectedInvitation.visit_date && <div className="flex items-start gap-3 p-3 sm:p-4 rounded-xl bg-primary/5 border border-primary/10"><Calendar className="w-4 sm:w-5 h-4 sm:h-5 text-primary mt-0.5 flex-shrink-0" /> <div><p className="font-bold text-foreground text-xs sm:text-sm">{t("visit_date")}</p><p className="text-muted-foreground text-xs sm:text-sm">{isPersian ? format(new Date(selectedInvitation.visit_date), "EEEE، d MMMM yyyy - ساعت HH:mm", { locale: faIR }) : formatEn(new Date(selectedInvitation.visit_date), "PPPPp")}</p></div></div>}
                    {selectedInvitation.status === "pending" ? (
                      <div className="flex gap-2 sm:gap-3 pt-3 sm:pt-4">
                        <Button onClick={() => handleResponse(selectedInvitation, "accepted")} className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold shadow-lg h-10 sm:h-12 text-sm"><Check className="w-4 sm:w-5 h-4 sm:h-5 ml-1 sm:ml-2" /> {t("accept_invitation")}</Button>
                        <Button variant="outline" onClick={() => handleResponse(selectedInvitation, "rejected")} className="flex-1 border-destructive/30 text-destructive hover:bg-destructive/10 font-bold h-10 sm:h-12 text-sm"><X className="w-4 sm:w-5 h-4 sm:h-5 ml-1 sm:ml-2" /> {t("reject")}</Button>
                      </div>
                    ) : (
                      <div className="pt-3 sm:pt-4">
                        <Button variant="outline" onClick={() => setSelectedInvitation(null)} className="w-full border-primary/30 text-primary hover:bg-primary/10 h-10 sm:h-12">{t("close")}</Button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </DialogContent>
          </Dialog>
        </main>
        <FloatingChat />
      </div>
    </>
  );
};

export default BloggerInvitationsPage;