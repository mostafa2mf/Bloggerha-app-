import { useState } from "react";
import { Megaphone, Search, Eye, Play, Calendar, Building2, XCircle } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { Helmet } from "react-helmet-async";

interface Campaign {
  id: string;
  title: string;
  businessName: string;
  budget: string;
  endDate: string;
  reason: string;
  deactivatedAt: string;
}

const mockInactiveCampaigns: Campaign[] = [
  {
    id: "1",
    title: "کمپین زمستانی پوشاک",
    businessName: "فروشگاه آریا",
    budget: "۶۰,۰۰۰,۰۰۰ تومان",
    endDate: "۱۴۰۱/۱۱/۳۰",
    reason: "اتمام دوره",
    deactivatedAt: "۱۴۰۱/۱۱/۳۰",
  },
  {
    id: "2",
    title: "معرفی محصول جدید",
    businessName: "شرکت نوآور",
    budget: "۴۰,۰۰۰,۰۰۰ تومان",
    endDate: "۱۴۰۲/۰۱/۱۵",
    reason: "توقف توسط بیزینس",
    deactivatedAt: "۱۴۰۲/۰۱/۱۰",
  },
];

const AdminInactiveCampaignsPage = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>(mockInactiveCampaigns);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

  const filteredCampaigns = campaigns.filter(
    (c) =>
      c.title.includes(searchQuery) ||
      c.businessName.includes(searchQuery)
  );

  const handleReactivate = (id: string) => {
    setCampaigns(campaigns.filter((c) => c.id !== id));
    setSelectedCampaign(null);
    toast({
      title: "فعال شد",
      description: "کمپین دوباره فعال شد",
    });
  };

  return (
    <>
      <Helmet>
        <title>کمپین‌های غیرفعال | داشبورد ادمین</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title="کمپین‌های غیرفعال" showBack />

        <main className="container mx-auto px-4 py-8">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <Card className="bg-gradient-to-br from-gray-500/10 to-gray-600/5 border-gray-500/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-gray-500 to-gray-600 text-white">
                  <XCircle className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{campaigns.length}</div>
                  <div className="text-sm text-muted-foreground">کمپین غیرفعال</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              placeholder="جستجو کمپین..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>

          {/* Campaigns List */}
          <div className="grid gap-4">
            {filteredCampaigns.map((campaign) => (
              <Card
                key={campaign.id}
                className="hover:shadow-lg transition-all duration-300 opacity-70 hover:opacity-100"
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center text-white">
                        <Megaphone className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{campaign.title}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Building2 className="w-4 h-4" />
                          {campaign.businessName}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{campaign.reason}</Badge>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        {campaign.deactivatedAt}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setSelectedCampaign(campaign)}
                      >
                        <Eye className="w-5 h-5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-emerald-500 hover:text-emerald-600 hover:bg-emerald-500/10"
                        onClick={() => handleReactivate(campaign.id)}
                      >
                        <Play className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredCampaigns.length === 0 && (
              <Card className="p-8 text-center">
                <div className="text-muted-foreground">کمپین غیرفعالی یافت نشد</div>
              </Card>
            )}
          </div>
        </main>

        {/* Detail Dialog */}
        <Dialog open={!!selectedCampaign} onOpenChange={() => setSelectedCampaign(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>جزئیات کمپین غیرفعال</DialogTitle>
            </DialogHeader>
            {selectedCampaign && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center text-white">
                    <Megaphone className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{selectedCampaign.title}</h3>
                    <p className="text-muted-foreground">{selectedCampaign.businessName}</p>
                  </div>
                </div>

                <div className="p-3 bg-destructive/10 rounded-lg border border-destructive/20">
                  <div className="text-sm text-muted-foreground">دلیل غیرفعال‌سازی</div>
                  <div className="font-medium">{selectedCampaign.reason}</div>
                  <div className="text-sm text-muted-foreground mt-1">تاریخ: {selectedCampaign.deactivatedAt}</div>
                </div>

                <div className="p-3 bg-muted/50 rounded-lg">
                  <div className="text-sm text-muted-foreground">بودجه</div>
                  <div className="font-medium">{selectedCampaign.budget}</div>
                </div>

                <Button
                  className="w-full bg-emerald-500 hover:bg-emerald-600"
                  onClick={() => handleReactivate(selectedCampaign.id)}
                >
                  <Play className="w-4 h-4 ml-2" />
                  فعال‌سازی مجدد
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
};

export default AdminInactiveCampaignsPage;
