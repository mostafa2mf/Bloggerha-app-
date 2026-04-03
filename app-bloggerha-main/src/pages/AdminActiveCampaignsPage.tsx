import { useState } from "react";
import { Megaphone, Search, Eye, Pause, Calendar, DollarSign, Building2, Users } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { Helmet } from "react-helmet-async";

interface Campaign {
  id: string;
  title: string;
  businessName: string;
  budget: string;
  startDate: string;
  endDate: string;
  progress: number;
  bloggersJoined: number;
  totalBloggers: number;
}

const mockActiveCampaigns: Campaign[] = [
  {
    id: "1",
    title: "کمپین بهاره لوازم آرایشی",
    businessName: "برند گلرنگ",
    budget: "۸۰,۰۰۰,۰۰۰ تومان",
    startDate: "۱۴۰۲/۰۱/۱۵",
    endDate: "۱۴۰۲/۰۲/۱۵",
    progress: 75,
    bloggersJoined: 8,
    totalBloggers: 10,
  },
  {
    id: "2",
    title: "معرفی گوشی جدید",
    businessName: "موبایل شاپ",
    budget: "۱۲۰,۰۰۰,۰۰۰ تومان",
    startDate: "۱۴۰۲/۰۲/۰۱",
    endDate: "۱۴۰۲/۰۳/۰۱",
    progress: 45,
    bloggersJoined: 5,
    totalBloggers: 12,
  },
  {
    id: "3",
    title: "کمپین فیتنس تابستان",
    businessName: "باشگاه انرژی",
    budget: "۴۵,۰۰۰,۰۰۰ تومان",
    startDate: "۱۴۰۲/۰۴/۰۱",
    endDate: "۱۴۰۲/۰۵/۰۱",
    progress: 20,
    bloggersJoined: 3,
    totalBloggers: 8,
  },
];

const AdminActiveCampaignsPage = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>(mockActiveCampaigns);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

  const filteredCampaigns = campaigns.filter(
    (c) =>
      c.title.includes(searchQuery) ||
      c.businessName.includes(searchQuery)
  );

  const handlePause = (id: string) => {
    setCampaigns(campaigns.filter((c) => c.id !== id));
    setSelectedCampaign(null);
    toast({
      title: "متوقف شد",
      description: "کمپین موقتاً متوقف شد",
    });
  };

  return (
    <>
      <Helmet>
        <title>کمپین‌های فعال | داشبورد ادمین</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title="کمپین‌های فعال" showBack />

        <main className="container mx-auto px-4 py-8">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card className="bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border-emerald-500/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                  <Megaphone className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{campaigns.length}</div>
                  <div className="text-sm text-muted-foreground">کمپین فعال</div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/5 border-blue-500/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    {campaigns.reduce((acc, c) => acc + c.bloggersJoined, 0)}
                  </div>
                  <div className="text-sm text-muted-foreground">بلاگر فعال</div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-primary to-primary/60 text-primary-foreground">
                  <DollarSign className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold">۲۴۵M</div>
                  <div className="text-sm text-muted-foreground">مجموع بودجه</div>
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
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white">
                      <Megaphone className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{campaign.title}</h3>
                      <div className="text-sm text-muted-foreground">{campaign.businessName}</div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">پیشرفت</span>
                        <span className="font-medium">{campaign.progress}%</span>
                      </div>
                      <Progress value={campaign.progress} className="h-2" />
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">بلاگرها</span>
                      <span className="font-medium">{campaign.bloggersJoined}/{campaign.totalBloggers}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      {campaign.startDate} - {campaign.endDate}
                    </div>

                    <Badge className="bg-emerald-500/20 text-emerald-600 border-emerald-500/30">
                      {campaign.budget}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredCampaigns.length === 0 && (
            <Card className="p-8 text-center">
              <div className="text-muted-foreground">کمپین فعالی یافت نشد</div>
            </Card>
          )}
        </main>

        {/* Detail Dialog */}
        <Dialog open={!!selectedCampaign} onOpenChange={() => setSelectedCampaign(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>جزئیات کمپین</DialogTitle>
            </DialogHeader>
            {selectedCampaign && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white">
                    <Megaphone className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{selectedCampaign.title}</h3>
                    <p className="text-muted-foreground">{selectedCampaign.businessName}</p>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">پیشرفت کمپین</span>
                    <span className="font-medium">{selectedCampaign.progress}%</span>
                  </div>
                  <Progress value={selectedCampaign.progress} className="h-3" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-muted/50 rounded-lg text-center">
                    <div className="text-xl font-bold text-primary">{selectedCampaign.bloggersJoined}</div>
                    <div className="text-sm text-muted-foreground">بلاگر فعال</div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg text-center">
                    <div className="text-xl font-bold">{selectedCampaign.totalBloggers}</div>
                    <div className="text-sm text-muted-foreground">کل بلاگرها</div>
                  </div>
                </div>

                <div className="p-3 bg-muted/50 rounded-lg">
                  <div className="text-sm text-muted-foreground">بودجه</div>
                  <div className="font-medium text-primary">{selectedCampaign.budget}</div>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1">
                    <Eye className="w-4 h-4 ml-2" />
                    گزارش کامل
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => handlePause(selectedCampaign.id)}
                  >
                    <Pause className="w-4 h-4 ml-2" />
                    توقف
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

export default AdminActiveCampaignsPage;
