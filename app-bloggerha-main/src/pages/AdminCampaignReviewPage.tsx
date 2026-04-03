import { useState } from "react";
import { Megaphone, Search, Eye, RefreshCw, Calendar, Building2, Star, CheckCircle } from "lucide-react";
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
  lastActiveDate: string;
  performance: "excellent" | "good" | "average" | "poor";
  totalReach: number;
  bloggersWorked: number;
}

const mockCampaignsForReview: Campaign[] = [
  {
    id: "1",
    title: "کمپین نوروزی ۱۴۰۲",
    businessName: "فروشگاه آریا",
    budget: "۱۰۰,۰۰۰,۰۰۰ تومان",
    lastActiveDate: "۱۴۰۲/۰۱/۱۵",
    performance: "excellent",
    totalReach: 2500000,
    bloggersWorked: 15,
  },
  {
    id: "2",
    title: "کمپین یلدا",
    businessName: "برند گلرنگ",
    budget: "۷۵,۰۰۰,۰۰۰ تومان",
    lastActiveDate: "۱۴۰۱/۰۹/۳۰",
    performance: "good",
    totalReach: 1800000,
    bloggersWorked: 12,
  },
  {
    id: "3",
    title: "معرفی محصول جدید",
    businessName: "تک‌نو",
    budget: "۵۰,۰۰۰,۰۰۰ تومان",
    lastActiveDate: "۱۴۰۱/۱۱/۲۰",
    performance: "average",
    totalReach: 900000,
    bloggersWorked: 8,
  },
];

const AdminCampaignReviewPage = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>(mockCampaignsForReview);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

  const filteredCampaigns = campaigns.filter(
    (c) =>
      c.title.includes(searchQuery) ||
      c.businessName.includes(searchQuery)
  );

  const getPerformanceBadge = (performance: string) => {
    switch (performance) {
      case "excellent":
        return <Badge className="bg-emerald-500/20 text-emerald-600 border-emerald-500/30">عالی</Badge>;
      case "good":
        return <Badge className="bg-blue-500/20 text-blue-600 border-blue-500/30">خوب</Badge>;
      case "average":
        return <Badge className="bg-amber-500/20 text-amber-600 border-amber-500/30">متوسط</Badge>;
      case "poor":
        return <Badge className="bg-red-500/20 text-red-600 border-red-500/30">ضعیف</Badge>;
      default:
        return null;
    }
  };

  const handleReactivate = (id: string) => {
    setCampaigns(campaigns.filter((c) => c.id !== id));
    setSelectedCampaign(null);
    toast({
      title: "فعال شد",
      description: "کمپین برای دوره جدید فعال شد",
    });
  };

  return (
    <>
      <Helmet>
        <title>بازبینی کمپین‌ها | داشبورد ادمین</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title="بازبینی کمپین‌ها" showBack />

        <main className="container mx-auto px-4 py-8">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card className="bg-gradient-to-br from-yellow-500/10 to-amber-500/5 border-yellow-500/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-yellow-500 to-amber-600 text-white">
                  <Star className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{campaigns.length}</div>
                  <div className="text-sm text-muted-foreground">کمپین برای بازبینی</div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border-emerald-500/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    {campaigns.filter((c) => c.performance === "excellent" || c.performance === "good").length}
                  </div>
                  <div className="text-sm text-muted-foreground">عملکرد خوب</div>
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

          {/* Campaigns Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCampaigns.map((campaign) => (
              <Card
                key={campaign.id}
                className="hover:shadow-lg hover:border-primary/30 transition-all duration-300 cursor-pointer"
                onClick={() => setSelectedCampaign(campaign)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center text-white">
                      <Star className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{campaign.title}</h3>
                      <div className="text-sm text-muted-foreground">{campaign.businessName}</div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">عملکرد</span>
                      {getPerformanceBadge(campaign.performance)}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="p-2 bg-muted/50 rounded-lg text-center">
                        <div className="font-bold text-primary">{(campaign.totalReach / 1000000).toFixed(1)}M</div>
                        <div className="text-muted-foreground text-xs">ریچ</div>
                      </div>
                      <div className="p-2 bg-muted/50 rounded-lg text-center">
                        <div className="font-bold">{campaign.bloggersWorked}</div>
                        <div className="text-muted-foreground text-xs">بلاگر</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      آخرین فعالیت: {campaign.lastActiveDate}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredCampaigns.length === 0 && (
            <Card className="p-8 text-center">
              <div className="text-muted-foreground">کمپینی برای بازبینی یافت نشد</div>
            </Card>
          )}
        </main>

        {/* Detail Dialog */}
        <Dialog open={!!selectedCampaign} onOpenChange={() => setSelectedCampaign(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>بازبینی کمپین</DialogTitle>
            </DialogHeader>
            {selectedCampaign && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center text-white">
                    <Star className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{selectedCampaign.title}</h3>
                    <p className="text-muted-foreground">{selectedCampaign.businessName}</p>
                  </div>
                  {getPerformanceBadge(selectedCampaign.performance)}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-muted/50 rounded-lg text-center">
                    <div className="text-xl font-bold text-primary">{(selectedCampaign.totalReach / 1000000).toFixed(1)}M</div>
                    <div className="text-sm text-muted-foreground">کل ریچ</div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg text-center">
                    <div className="text-xl font-bold">{selectedCampaign.bloggersWorked}</div>
                    <div className="text-sm text-muted-foreground">بلاگر همکار</div>
                  </div>
                </div>

                <div className="p-3 bg-muted/50 rounded-lg">
                  <div className="text-sm text-muted-foreground">بودجه کل</div>
                  <div className="font-medium text-primary">{selectedCampaign.budget}</div>
                </div>

                <div className="p-3 bg-muted/50 rounded-lg">
                  <div className="text-sm text-muted-foreground">آخرین فعالیت</div>
                  <div className="font-medium">{selectedCampaign.lastActiveDate}</div>
                </div>

                <div className="flex gap-2">
                  <Button
                    className="flex-1 bg-primary hover:bg-primary/90"
                    onClick={() => handleReactivate(selectedCampaign.id)}
                  >
                    <RefreshCw className="w-4 h-4 ml-2" />
                    فعال‌سازی دوره جدید
                  </Button>
                  <Button variant="outline">
                    <Eye className="w-4 h-4 ml-2" />
                    گزارش کامل
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
};

export default AdminCampaignReviewPage;
