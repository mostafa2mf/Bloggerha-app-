import { useState } from "react";
import { Users, Search, Eye, Instagram, CheckCircle, XCircle } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { Helmet } from "react-helmet-async";

interface Blogger {
  id: string;
  name: string;
  email: string;
  instagram: string;
  followers: number;
  category: string;
  campaigns: number;
  joinDate: string;
  deactivatedAt: string;
  reason: string;
}

const mockInactiveBloggers: Blogger[] = [
  {
    id: "1",
    name: "نیلوفر صادقی",
    email: "niloofar@email.com",
    instagram: "@niloofar_beauty",
    followers: 32000,
    category: "زیبایی",
    campaigns: 5,
    joinDate: "۱۴۰۱/۰۸/۱۰",
    deactivatedAt: "۱۴۰۲/۰۶/۱۵",
    reason: "عدم فعالیت طولانی",
  },
  {
    id: "2",
    name: "امیر حسینی",
    email: "amir@email.com",
    instagram: "@amir_travel",
    followers: 55000,
    category: "سفر",
    campaigns: 3,
    joinDate: "۱۴۰۲/۰۲/۰۱",
    deactivatedAt: "۱۴۰۲/۰۷/۲۰",
    reason: "درخواست کاربر",
  },
];

const AdminInactiveBloggersPage = () => {
  const [bloggers, setBloggers] = useState<Blogger[]>(mockInactiveBloggers);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBlogger, setSelectedBlogger] = useState<Blogger | null>(null);

  const filteredBloggers = bloggers.filter(
    (b) =>
      b.name.includes(searchQuery) ||
      b.email.includes(searchQuery) ||
      b.instagram.includes(searchQuery)
  );

  const handleActivate = (id: string) => {
    setBloggers(bloggers.filter((b) => b.id !== id));
    setSelectedBlogger(null);
    toast({
      title: "فعال شد",
      description: "حساب بلاگر دوباره فعال شد",
    });
  };

  const handleDelete = (id: string) => {
    setBloggers(bloggers.filter((b) => b.id !== id));
    setSelectedBlogger(null);
    toast({
      title: "حذف شد",
      description: "حساب بلاگر به‌طور کامل حذف شد",
      variant: "destructive",
    });
  };

  return (
    <>
      <Helmet>
        <title>بلاگرهای غیرفعال | داشبورد ادمین</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title="بلاگرهای غیرفعال" showBack />

        <main className="container mx-auto px-4 py-8">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <Card className="bg-gradient-to-br from-red-500/10 to-orange-500/5 border-red-500/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-red-500 to-orange-600 text-white">
                  <XCircle className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{bloggers.length}</div>
                  <div className="text-sm text-muted-foreground">بلاگر غیرفعال</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              placeholder="جستجو بر اساس نام، ایمیل یا اینستاگرام..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>

          {/* Bloggers List */}
          <div className="grid gap-4">
            {filteredBloggers.map((blogger) => (
              <Card
                key={blogger.id}
                className="hover:shadow-lg hover:border-primary/30 transition-all duration-300 opacity-70 hover:opacity-100"
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center text-white font-bold">
                        {blogger.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-semibold">{blogger.name}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Instagram className="w-4 h-4" />
                          {blogger.instagram}
                          <Badge variant="secondary">{blogger.category}</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="destructive">{blogger.reason}</Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setSelectedBlogger(blogger)}
                      >
                        <Eye className="w-5 h-5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-emerald-500 hover:text-emerald-600 hover:bg-emerald-500/10"
                        onClick={() => handleActivate(blogger.id)}
                      >
                        <CheckCircle className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredBloggers.length === 0 && (
              <Card className="p-8 text-center">
                <div className="text-muted-foreground">بلاگر غیرفعالی یافت نشد</div>
              </Card>
            )}
          </div>
        </main>

        {/* Detail Dialog */}
        <Dialog open={!!selectedBlogger} onOpenChange={() => setSelectedBlogger(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>جزئیات بلاگر غیرفعال</DialogTitle>
            </DialogHeader>
            {selectedBlogger && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center text-white text-xl font-bold">
                    {selectedBlogger.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{selectedBlogger.name}</h3>
                    <p className="text-muted-foreground">{selectedBlogger.email}</p>
                  </div>
                </div>

                <div className="p-3 bg-destructive/10 rounded-lg border border-destructive/20">
                  <div className="text-sm text-muted-foreground">دلیل غیرفعال‌سازی</div>
                  <div className="font-medium text-destructive">{selectedBlogger.reason}</div>
                  <div className="text-sm text-muted-foreground mt-1">تاریخ: {selectedBlogger.deactivatedAt}</div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm text-muted-foreground">فالوور</div>
                    <div className="font-medium">{selectedBlogger.followers.toLocaleString()}</div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm text-muted-foreground">کمپین‌ها</div>
                    <div className="font-medium">{selectedBlogger.campaigns}</div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    className="flex-1 bg-emerald-500 hover:bg-emerald-600"
                    onClick={() => handleActivate(selectedBlogger.id)}
                  >
                    <CheckCircle className="w-4 h-4 ml-2" />
                    فعال‌سازی مجدد
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => handleDelete(selectedBlogger.id)}
                  >
                    حذف کامل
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

export default AdminInactiveBloggersPage;
