import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Calendar, Clock, User, MapPin, Building2, Search, Loader2, Filter } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import FloatingChat from "@/components/FloatingChat";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns-jalali";
import { faIR } from "date-fns-jalali/locale";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

interface Invitation {
  id: string;
  blogger_id: string;
  business_id: string;
  campaign_id: string | null;
  status: string;
  visit_date: string | null;
  location: string | null;
  description: string | null;
  business_name: string | null;
  created_at: string;
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-500 border-yellow-500/30",
  accepted: "bg-green-500/20 text-green-500 border-green-500/30",
  rejected: "bg-red-500/20 text-red-500 border-red-500/30",
  completed: "bg-blue-500/20 text-blue-500 border-blue-500/30",
};

const AdminInvitationsPage = () => {
  const { t, i18n } = useTranslation();

  const statusLabels: Record<string, string> = {
    pending: t("pending"),
    accepted: t("accepted"),
    rejected: t("rejected"),
    completed: t("completed"),
  };

  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedInvitation, setSelectedInvitation] = useState<Invitation | null>(null);
  const { toast } = useToast();

  const fetchInvitations = async () => {
    try {
      const { data, error } = await supabase
        .from("invitations")
        .select("*")
        .order("visit_date", { ascending: true });

      if (error) throw error;
      setInvitations(data || []);
    } catch (error) {
      console.error("Error fetching invitations:", error);
      toast({
        title: t("error"),
        description: t("error_loading_reviews"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvitations();

    const channel = supabase
      .channel("admin-invitations")
      .on("postgres_changes", { event: "*", schema: "public", table: "invitations" }, () => {
        fetchInvitations();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredInvitations = invitations.filter((inv) => {
    const matchesSearch =
      inv.business_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.description?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || inv.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const upcomingInvitations = filteredInvitations.filter(
    (inv) => inv.visit_date && new Date(inv.visit_date) >= new Date() && inv.status === "accepted"
  );

  const pendingInvitations = filteredInvitations.filter((inv) => inv.status === "pending");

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
        <title>{t("box_invitations_title")} | {t("admin_dashboard")}</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title={t("box_invitations_title")} showBack />

        <main className="container mx-auto px-4 py-6">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="bg-black/40 border-primary/20 backdrop-blur-md hover:border-primary/40 transition-all card-hover overflow-hidden">
              <CardContent className="p-5 text-center relative">
                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-12 -mt-12 blur-2xl" />
                <div className="text-3xl font-bold gold-text drop-shadow-[0_0_15px_rgba(255,215,0,0.3)] mb-1">
                  {invitations.length.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}
                </div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-bold">{t("all_invitations")}</div>
              </CardContent>
            </Card>
            <Card className="bg-black/40 border-yellow-500/20 backdrop-blur-md hover:border-yellow-500/40 transition-all card-hover overflow-hidden">
              <CardContent className="p-5 text-center relative">
                <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/5 rounded-full -mr-12 -mt-12 blur-2xl" />
                <div className="text-3xl font-bold text-yellow-500 mb-1">
                  {pendingInvitations.length.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}
                </div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-bold">{t("pending")}</div>
              </CardContent>
            </Card>
            <Card className="bg-black/40 border-green-500/20 backdrop-blur-md hover:border-green-500/40 transition-all card-hover overflow-hidden">
              <CardContent className="p-5 text-center relative">
                <div className="absolute top-0 right-0 w-24 h-24 bg-green-500/5 rounded-full -mr-12 -mt-12 blur-2xl" />
                <div className="text-3xl font-bold text-green-500 mb-1">
                  {upcomingInvitations.length.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}
                </div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-bold">{t("upcoming_visits")}</div>
              </CardContent>
            </Card>
            <Card className="bg-black/40 border-blue-500/20 backdrop-blur-md hover:border-blue-500/40 transition-all card-hover overflow-hidden">
              <CardContent className="p-5 text-center relative">
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full -mr-12 -mt-12 blur-2xl" />
                <div className="text-3xl font-bold text-blue-500 mb-1">
                  {invitations.filter((i) => i.status === "completed").length.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}
                </div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-bold">{t("completed")}</div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder={t("search_placeholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10 bg-background/50 border-primary/20"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48 bg-background/50 border-primary/20">
                <Filter className="w-4 h-4 ml-2" />
                <SelectValue placeholder={t("filter_status")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("all")}</SelectItem>
                <SelectItem value="pending">{t("pending")}</SelectItem>
                <SelectItem value="accepted">{t("accepted")}</SelectItem>
                <SelectItem value="rejected">{t("rejected")}</SelectItem>
                <SelectItem value="completed">{t("completed")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Upcoming Visits Section */}
          {upcomingInvitations.length > 0 && (
            <div className="mb-8">
              <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                {t("upcoming_visits")}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {upcomingInvitations.map((inv) => (
                  <Card
                    key={inv.id}
                    onClick={() => setSelectedInvitation(inv)}
                    className="cursor-pointer hover:border-primary/40 transition-all hover:shadow-lg"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                            <Building2 className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-foreground">{inv.business_name || t("business")}</h3>
                            <p className="text-xs text-muted-foreground">{inv.location || t("no_location")}</p>
                          </div>
                        </div>
                        <Badge className={statusColors[inv.status]}>{statusLabels[inv.status]}</Badge>
                      </div>
                      {inv.visit_date && (
                        <div className="flex items-center gap-2 text-sm text-primary">
                          <Clock className="w-4 h-4" />
                          <span>{format(new Date(inv.visit_date), "d MMMM yyyy - HH:mm", { locale: i18n.language === "fa" ? faIR : undefined })}</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* All Invitations */}
          <div>
            <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              {t("all_invitations")} ({filteredInvitations.length.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")})
            </h2>
            {filteredInvitations.length === 0 ? (
              <Card className="bg-black/20 border-dashed border-primary/20 p-12 text-center rounded-3xl">
                <Calendar className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
                <p className="text-muted-foreground font-medium">{t("no_invitations_found")}</p>
              </Card>
            ) : (
              <div className="grid gap-3">
                {filteredInvitations.map((inv) => (
                  <Card
                    key={inv.id}
                    onClick={() => setSelectedInvitation(inv)}
                    className="bg-black/40 backdrop-blur-md border-primary/10 hover:border-primary/40 transition-all cursor-pointer group overflow-hidden"
                  >
                    <CardContent className="p-0 flex items-stretch">
                      <div className={cn(
                        "w-1 transition-all group-hover:w-2",
                        inv.status === "pending" ? "bg-yellow-500" :
                          inv.status === "accepted" ? "bg-green-500" :
                            inv.status === "rejected" ? "bg-red-500" :
                              "bg-blue-500"
                      )} />
                      <div className="p-4 flex-1 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center border border-primary/10 group-hover:bg-primary/20 transition-all">
                            <Building2 className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-bold text-foreground group-hover:gold-text transition-colors">{inv.business_name || t("business")}</h3>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                              {inv.location && (
                                <span className="flex items-center gap-1.5">
                                  <MapPin className="w-3.5 h-3.5 text-primary/70" />
                                  {inv.location}
                                </span>
                              )}
                              {inv.visit_date && (
                                <span className="flex items-center gap-1.5">
                                  <Calendar className="w-3.5 h-3.5 text-primary/70" />
                                  {format(new Date(inv.visit_date), "d MMMM yyyy", { locale: i18n.language === "fa" ? faIR : undefined })}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <Badge className={cn("px-4 py-1.5 rounded-full font-bold", statusColors[inv.status])}>
                          {statusLabels[inv.status]}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </main>

        {/* Detail Dialog */}
        <Dialog open={!!selectedInvitation} onOpenChange={() => setSelectedInvitation(null)}>
          <DialogContent className="max-w-lg bg-background/95 backdrop-blur-xl border-primary/30">
            <DialogHeader>
              <DialogTitle className="text-xl text-primary flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                {t("invitation_details")}
              </DialogTitle>
            </DialogHeader>
            {selectedInvitation && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center">
                      <Building2 className="w-7 h-7 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold">{selectedInvitation.business_name || t("business")}</h3>
                      <Badge className={statusColors[selectedInvitation.status]}>
                        {statusLabels[selectedInvitation.status]}
                      </Badge>
                    </div>
                  </div>
                  {selectedInvitation.description && (
                    <p className="text-muted-foreground text-sm mb-3">{selectedInvitation.description}</p>
                  )}
                  <div className="space-y-2 text-sm">
                    {selectedInvitation.location && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-primary" />
                        <span>{selectedInvitation.location}</span>
                      </div>
                    )}
                    {selectedInvitation.visit_date && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-primary" />
                        <span>
                          {format(new Date(selectedInvitation.visit_date), "d MMMM yyyy - HH:mm", { locale: i18n.language === "fa" ? faIR : undefined })}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-primary" />
                      <span>{t("registered_at")}: {format(new Date(selectedInvitation.created_at), "d MMMM yyyy", { locale: i18n.language === "fa" ? faIR : undefined })}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <FloatingChat />
      </div>
    </>
  );
};

export default AdminInvitationsPage;
