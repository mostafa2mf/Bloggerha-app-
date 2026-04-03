import { useState, useEffect } from "react";
import { MapPin, Calendar, ChevronDown, Clock, Send, X, Filter, Loader2 } from "lucide-react";
import { format, addDays } from "date-fns";
import { faIR } from "date-fns/locale";
import DashboardHeader from "@/components/DashboardHeader";
import DashboardBackground from "@/components/DashboardBackground";
import FloatingChat from "@/components/FloatingChat";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Helmet } from "react-helmet-async";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

interface Campaign {
  id: string;
  title: string;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  business_id: string;
  business_name?: string;
  business_type?: string;
  city?: string;
  address?: string;
  images?: string[];
}

const BloggerExplorePage = () => {
  const { t, i18n } = useTranslation();
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [dateRange, setDateRange] = useState<Date | undefined>(undefined);
  const [sentInvitations, setSentInvitations] = useState<string[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { user } = useAuth();
  const today = new Date();

  const isPersian = i18n.language === "fa";

  const cities = [
    { id: "tehran", name: isPersian ? "تهران" : "Tehran", active: true },
    { id: "shiraz", name: isPersian ? "شیراز" : "Shiraz", active: true },
    { id: "isfahan", name: isPersian ? "اصفهان" : "Isfahan", active: true },
    { id: "mashhad", name: isPersian ? "مشهد" : "Mashhad", active: true },
    { id: "kish", name: isPersian ? "کیش" : "Kish", active: true },
    { id: "tabriz", name: isPersian ? "تبریز" : "Tabriz", active: true },
  ];

  const businessTypes = [
    { id: "all", name: t("all"), icon: "🏢" },
    { id: "restaurant", name: isPersian ? "رستوران" : "Restaurant", icon: "🍽️" },
    { id: "cafe", name: isPersian ? "کافه" : "Cafe", icon: "☕" },
    { id: "hotel", name: isPersian ? "هتل" : "Hotel", icon: "🏨" },
    { id: "beauty", name: isPersian ? "سالن زیبایی" : "Beauty Salon", icon: "💆" },
    { id: "fastfood", name: isPersian ? "فست‌فود" : "Fast Food", icon: "🍔" },
  ];

  useEffect(() => {
    fetchCampaigns();
    if (user) {
      fetchSentInvitations();
    }
  }, [user]);

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const { data: campaignsData, error: campaignsError } = await supabase
        .from("campaigns")
        .select("*")
        .eq("status", "active");

      if (campaignsError) throw campaignsError;

      if (!campaignsData || campaignsData.length === 0) {
        setCampaigns([]);
        setLoading(false);
        return;
      }

      const businessIds = [...new Set(campaignsData.map(c => c.business_id))];

      const { data: businessProfiles, error: businessError } = await supabase
        .from("business_profiles")
        .select("user_id, business_name, business_type, city, address, images")
        .in("user_id", businessIds);

      if (businessError) throw businessError;

      const campaignsWithBusiness = campaignsData.map(campaign => {
        const business = businessProfiles?.find(b => b.user_id === campaign.business_id);
        return {
          ...campaign,
          business_name: business?.business_name || t("unknown_business"),
          business_type: business?.business_type || "",
          city: business?.city || "",
          address: business?.address || "",
          images: business?.images || [],
        };
      });

      setCampaigns(campaignsWithBusiness);
    } catch (error) {
      console.error("Error fetching campaigns:", error);
      toast({
        title: t("error"),
        description: t("error_fetching_campaigns"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchSentInvitations = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from("invitations")
        .select("campaign_id")
        .eq("blogger_id", user.id);
      if (error) throw error;
      const campaignIds = data?.map(inv => inv.campaign_id).filter(Boolean) as string[];
      setSentInvitations(campaignIds);
    } catch (error) {
      console.error("Error fetching sent invitations:", error);
    }
  };

  const filteredCampaigns = campaigns.filter(campaign => {
    const cityMatch = selectedCity === "all" || campaign.city?.toLowerCase() === selectedCity.toLowerCase() || campaign.city === cities.find(c => c.id === selectedCity)?.name;
    const typeMatch = selectedType === "all" || campaign.business_type?.toLowerCase() === selectedType.toLowerCase() || campaign.business_type === businessTypes.find(t => t.id === selectedType)?.name;
    let dateMatch = true;
    if (dateRange && campaign.start_date) {
      const campaignDate = new Date(campaign.start_date);
      dateMatch = campaignDate >= today && campaignDate <= dateRange;
    }
    return cityMatch && typeMatch && dateMatch;
  });

  const handleSendInvitation = async (campaignId: string, businessId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!user) {
      toast({
        title: t("login_required"),
        description: t("login_required_desc"),
        variant: "destructive",
      });
      return;
    }

    if (sentInvitations.includes(campaignId)) {
      try {
        const { error } = await supabase
          .from("invitations")
          .delete()
          .eq("blogger_id", user.id)
          .eq("campaign_id", campaignId);
        if (error) throw error;
        setSentInvitations(prev => prev.filter(id => id !== campaignId));
        toast({ title: t("cancel_request"), description: t("request_canceled") });
      } catch (error) {
        console.error("Error canceling invitation:", error);
        toast({ title: t("error"), description: t("error_canceling_request"), variant: "destructive" });
      }
    } else {
      try {
        const { error } = await supabase
          .from("invitations")
          .insert({
            blogger_id: user.id,
            business_id: businessId,
            campaign_id: campaignId,
            status: "pending",
          });
        if (error) throw error;
        setSentInvitations(prev => [...prev, campaignId]);
        toast({ title: t("request_sent"), description: t("request_sent") });
      } catch (error) {
        console.error("Error sending invitation:", error);
        toast({ title: t("error"), description: t("error_sending_request"), variant: "destructive" });
      }
    }
  };

  const isInvitationSent = (campaignId: string) => sentInvitations.includes(campaignId);
  const activeFiltersCount = (selectedCity !== "all" ? 1 : 0) + (selectedType !== "all" ? 1 : 0) + (dateRange ? 1 : 0);
  const getDefaultImage = () => "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop";

  return (
    <>
      <Helmet>
        <title>{t("box_explore_title")} | {t("blogger_panel")}</title>
        <meta name="description" content={t("box_explore_desc")} />
      </Helmet>
      <div className="min-h-screen bg-background relative">
        <DashboardBackground />
        <DashboardHeader title={t("box_explore_title")} showBack />

        <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 relative z-10">
          {/* Filters Section */}
          <div className="flex flex-wrap gap-2 sm:gap-4 mb-6 sm:mb-8 justify-center">
            {/* City Switcher */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-1.5 sm:gap-2 border-primary/30 bg-card/50 backdrop-blur-xl text-primary hover:bg-primary/10 min-w-[120px] sm:min-w-[150px] text-xs sm:text-sm h-9 sm:h-10">
                  <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="flex items-center gap-1.5 sm:gap-2">
                    {selectedCity === "all" ? t("all_cities") : cities.find(c => c.id === selectedCity)?.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-auto" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-card/95 backdrop-blur-xl border-primary/20 min-w-[180px]">
                <DropdownMenuLabel className="text-xs text-muted-foreground">{t("select_city")}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setSelectedCity("all")} className={cn("cursor-pointer flex items-center gap-3", selectedCity === "all" ? "text-primary font-bold bg-primary/10" : "text-foreground")}>
                  <span className="w-2.5 h-2.5 rounded-full bg-primary flex-shrink-0" />
                  <span className="flex-1">{t("all_cities")}</span>
                </DropdownMenuItem>
                {cities.map(city => (
                  <DropdownMenuItem key={city.id} onClick={() => setSelectedCity(city.id)} className={cn("cursor-pointer flex items-center gap-3", selectedCity === city.id ? "text-primary font-bold bg-primary/10" : city.active ? "text-foreground" : "text-muted-foreground/60")}>
                    <span className={cn("w-2.5 h-2.5 rounded-full flex-shrink-0", city.active ? "bg-green-500" : "bg-orange-400/60")} />
                    <span className="flex-1">{city.name}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Business Type Filter */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-1.5 sm:gap-2 border-primary/30 bg-card/50 backdrop-blur-xl text-primary hover:bg-primary/10 min-w-[110px] sm:min-w-[140px] text-xs sm:text-sm h-9 sm:h-10">
                  <Filter className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>{businessTypes.find(t => t.id === selectedType)?.name}</span>
                  {selectedType !== "all" && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
                  <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-auto" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-card/95 backdrop-blur-xl border-primary/20 min-w-[180px]">
                <DropdownMenuLabel className="text-xs text-muted-foreground">{t("select_business_type")}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {businessTypes.map(type => (
                  <DropdownMenuItem key={type.id} onClick={() => setSelectedType(type.id)} className={cn("cursor-pointer flex items-center gap-3", selectedType === type.id ? "text-primary font-bold bg-primary/10" : "text-foreground")}>
                    <span className="text-base">{type.icon}</span>
                    <span>{type.name}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Date Filter */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="gap-1.5 sm:gap-2 border-primary/30 bg-card/50 backdrop-blur-xl text-primary hover:bg-primary/10 min-w-[140px] sm:min-w-[180px] text-xs sm:text-sm h-9 sm:h-10">
                  <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="truncate">{dateRange ? format(dateRange, "d MMMM", { locale: isPersian ? faIR : undefined }) : t("all_dates")}</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-card backdrop-blur-xl border-primary/20 shadow-2xl" align="center">
                <CalendarComponent mode="single" selected={dateRange} onSelect={setDateRange} disabled={(date) => date < today || date > addDays(today, 30)} initialFocus className="p-3 sm:p-4 pointer-events-auto rounded-xl" locale={isPersian ? faIR : undefined} />
                {dateRange && (
                  <div className="p-2 border-t border-primary/10">
                    <Button variant="ghost" size="sm" className="w-full text-xs text-muted-foreground hover:text-primary" onClick={() => setDateRange(undefined)}>{t("clear_filters")}</Button>
                  </div>
                )}
              </PopoverContent>
            </Popover>

            {activeFiltersCount > 0 && (
              <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-primary h-9 sm:h-10" onClick={() => { setSelectedCity("all"); setSelectedType("all"); setDateRange(undefined); }}>
                <X className="w-3.5 h-3.5 ml-1" />
                {t("clear_filters")}
              </Button>
            )}
          </div>

          {/* Results Count */}
          <div className="text-center mb-4 sm:mb-6">
            <p className="text-xs sm:text-sm text-muted-foreground">
              {loading ? t("loading") : t("active_campaigns_count", { count: filteredCampaigns.length })}
              {selectedCity !== "all" && ` ${isPersian ? "در" : "in"} ${cities.find(c => c.id === selectedCity)?.name}`}
              {selectedType !== "all" && ` • ${businessTypes.find(t => t.id === selectedType)?.name}`}
            </p>
          </div>

          {loading && (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          )}

          {!loading && filteredCampaigns.length === 0 && (
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                <Calendar className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">{t("no_campaigns_found")}</h3>
              <p className="text-muted-foreground text-sm mb-4">{t("no_campaigns_desc")}</p>
              {activeFiltersCount > 0 && <Button variant="outline" onClick={() => { setSelectedCity("all"); setSelectedType("all"); setDateRange(undefined); }}>{t("clear_filters")}</Button>}
            </div>
          )}

          {!loading && filteredCampaigns.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {filteredCampaigns.map((campaign, index) => (
                <Card key={campaign.id} onClick={() => setSelectedCampaign(campaign)} className="group relative bg-card/50 backdrop-blur-xl border-primary/10 hover:border-primary/60 transition-all duration-500 overflow-hidden cursor-pointer hover:shadow-[0_0_40px_rgba(212,175,55,0.5)] hover:scale-[1.02] sm:hover:scale-[1.03] animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                  <div className="relative h-40 sm:h-48 overflow-hidden">
                    <img src={campaign.images && campaign.images.length > 0 ? campaign.images[0] : getDefaultImage()} alt={campaign.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" />
                    {campaign.business_type && <div className="absolute top-2 sm:top-3 right-2 sm:right-3 px-2 sm:px-3 py-1 bg-primary/90 text-primary-foreground text-xs rounded-full font-bold backdrop-blur-sm">{campaign.business_type}</div>}
                  </div>
                  <div className="p-4 sm:p-5 relative z-10">
                    <h3 className="text-base sm:text-lg font-bold text-foreground mb-1.5 sm:mb-2 group-hover:text-primary transition-colors line-clamp-1">{campaign.title}</h3>
                    <p className="text-xs text-primary/80 mb-1">{campaign.business_name}</p>
                    <p className="text-muted-foreground text-xs sm:text-sm mb-3 sm:mb-4 line-clamp-2">{campaign.description || t("no_description")}</p>
                    <div className="space-y-1.5 sm:space-y-2 mb-3 sm:mb-4">
                      {campaign.address && <div className="flex items-center gap-2 text-xs text-muted-foreground"><MapPin className="w-3 h-3 text-primary flex-shrink-0" /> <span className="line-clamp-1">{campaign.address}</span></div>}
                      {campaign.start_date && <div className="flex items-center gap-2 text-xs text-muted-foreground"><Clock className="w-3 h-3 text-primary" /> <span>{format(new Date(campaign.start_date), "d MMMM yyyy", { locale: isPersian ? faIR : undefined })}</span></div>}
                    </div>
                    <Button onClick={(e) => handleSendInvitation(campaign.id, campaign.business_id, e)} className={cn("w-full gap-2 transition-all duration-300 text-xs sm:text-sm h-9 sm:h-10", isInvitationSent(campaign.id) ? "bg-green-600/20 text-green-400 border border-green-500/30 hover:bg-red-600/20 hover:text-red-400 hover:border-red-500/30" : "bg-primary text-primary-foreground hover:bg-primary/90")}>
                      {isInvitationSent(campaign.id) ? <><X className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> <span>{t("cancel_request")}</span></> : <><Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> <span>{t("apply_collaboration")}</span></>}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </main>

        <FloatingChat />

        <Dialog open={!!selectedCampaign} onOpenChange={() => setSelectedCampaign(null)}>
          <DialogContent className="bg-card/95 backdrop-blur-xl border-primary/20 max-w-lg p-0 overflow-hidden">
            {selectedCampaign && (
              <>
                <div className="relative h-48 sm:h-56">
                  <img src={selectedCampaign.images && selectedCampaign.images.length > 0 ? selectedCampaign.images[0] : getDefaultImage()} alt={selectedCampaign.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-card/50 to-transparent" />
                  {selectedCampaign.business_type && <div className="absolute top-4 right-4 px-3 py-1 bg-primary/90 text-primary-foreground text-xs rounded-full font-bold">{selectedCampaign.business_type}</div>}
                </div>
                <div className="p-5 sm:p-6">
                  <DialogTitle className="text-xl sm:text-2xl font-bold text-foreground mb-2">{selectedCampaign.title}</DialogTitle>
                  <p className="text-sm text-primary/80 mb-3">{selectedCampaign.business_name}</p>
                  <DialogDescription className="text-muted-foreground text-sm mb-4">{selectedCampaign.description || t("no_description")}</DialogDescription>
                  <div className="space-y-3 mb-6">
                    {selectedCampaign.address && <div className="flex items-center gap-3 text-sm text-muted-foreground"><MapPin className="w-4 h-4 text-primary" /> <span>{selectedCampaign.address}</span></div>}
                    {selectedCampaign.start_date && <div className="flex items-center gap-3 text-sm text-muted-foreground"><Clock className="w-4 h-4 text-primary" /> <span>{t("start")}: {format(new Date(selectedCampaign.start_date), "d MMMM yyyy", { locale: isPersian ? faIR : undefined })}</span></div>}
                    {selectedCampaign.end_date && <div className="flex items-center gap-3 text-sm text-muted-foreground"><Calendar className="w-4 h-4 text-primary" /> <span>{t("end")}: {format(new Date(selectedCampaign.end_date), "d MMMM yyyy", { locale: isPersian ? faIR : undefined })}</span></div>}
                  </div>
                  <div className="flex gap-3">
                    <Button onClick={(e) => { handleSendInvitation(selectedCampaign.id, selectedCampaign.business_id, e); setSelectedCampaign(null); }} className={cn("flex-1 gap-2", isInvitationSent(selectedCampaign.id) ? "bg-red-600/20 text-red-400 border border-red-500/30 hover:bg-red-600/30" : "bg-primary text-primary-foreground hover:bg-primary/90")}>
                      {isInvitationSent(selectedCampaign.id) ? <><X className="w-4 h-4" /> <span>{t("cancel_request")}</span></> : <><Send className="w-4 h-4" /> <span>{t("apply_collaboration")}</span></>}
                    </Button>
                    <Button variant="outline" onClick={() => setSelectedCampaign(null)} className="border-primary/30 text-primary hover:bg-primary/10">{t("close")}</Button>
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

export default BloggerExplorePage;
