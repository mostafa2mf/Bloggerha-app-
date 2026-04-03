import { useState } from "react";
import { Users, Search, Eye, Instagram, Ban, CheckCircle } from "lucide-react";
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
  isActive: boolean;
}

const mockBloggers: Blogger[] = [
  {
    id: "1",
    name: "سارا احمدی",
    email: "sara@email.com",
    instagram: "@sara_lifestyle",
    followers: 45000,
    category: "لایف‌استایل",
    campaigns: 12,
    joinDate: "۱۴۰۲/۰۳/۱۵",
    isActive: true,
  },
  {
    id: "2",
    name: "علی رضایی",
    email: "ali@email.com",
    instagram: "@ali_tech",
    followers: 78000,
    category: "تکنولوژی",
    campaigns: 8,
    joinDate: "۱۴۰۲/۰۵/۲۰",
    isActive: true,
  },
  {
    id: "3",
    name: "مریم کریمی",
    email: "maryam@email.com",
    instagram: "@maryam_food",
    followers: 120000,
    category: "غذا و آشپزی",
    campaigns: 25,
    joinDate: "۱۴۰۱/۱۱/۱۰",
    isActive: true,
  },
  {
    id: "4",
    name: "رضا محمدی",
    email: "reza@email.com",
    instagram: "@reza_fitness",
    followers: 95000,
    category: "ورزش",
    campaigns: 15,
    joinDate: "۱۴۰۲/۰۱/۰۵",
    isActive: true,
  },
];

const AdminActiveBloggersPage = () => {
  const [bloggers, setBloggers] = useState<Blogger[]>(mockBloggers);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBlogger, setSelectedBlogger] = useState<Blogger | null>(null);

  const filteredBloggers = bloggers.filter(
    (b) =>
      b.name.includes(searchQuery) ||
      b.email.includes(searchQuery) ||
      b.instagram.includes(searchQuery) ||
      b.category.includes(searchQuery)
  );

  const handleDeactivate = (id: string) => {
    setBloggers(bloggers.map((b) => (b.id === id ? { ...b, isActive: false } : b)));
    setSelectedBlogger(null);
    toast({
      title: "غیرفعال شد",
      description: "حساب بلاگر غیرفعال شد",
      variant: "destructive",
    });
  };

  return (
    <>
      <Helmet>
        <title>بلاگرهای فعال | داشبورد ادمین</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title="بلاگرهای فعال" showBack />

        <main className="container mx-auto px-4 py-8">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card className="bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border-emerald-500/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{bloggers.filter((b) => b.isActive).length}</div>
                  <div className="text-sm text-muted-foreground">بلاگر فعال</div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/5 border-blue-500/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
                  <Instagram className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    {bloggers.reduce((acc, b) => acc + b.followers, 0).toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground">مجموع فالوورها</div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/5 border-purple-500/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 text-white">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    {bloggers.reduce((acc, b) => acc + b.campaigns, 0)}
                  </div>
                  <div className="text-sm text-muted-foreground">کل کمپین‌ها</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              placeholder="جستجو بر اساس نام، ایمیل، اینستاگرام یا دسته‌بندی..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>

          {/* Bloggers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBloggers.filter((b) => b.isActive).map((blogger) => (
              <Card
                key={blogger.id}
                className="hover:shadow-lg hover:border-primary/30 transition-all duration-300 cursor-pointer"
                onClick={() => setSelectedBlogger(blogger)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-lg font-bold">
                      {blogger.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-semibold">{blogger.name}</h3>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Instagram className="w-4 h-4" />
                        {blogger.instagram}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="p-2 bg-muted/50 rounded-lg text-center">
                      <div className="font-bold text-primary">{blogger.followers.toLocaleString()}</div>
                      <div className="text-muted-foreground text-xs">فالوور</div>
                    </div>
                    <div className="p-2 bg-muted/50 rounded-lg text-center">
                      <div className="font-bold text-emerald-500">{blogger.campaigns}</div>
                      <div className="text-muted-foreground text-xs">کمپین</div>
                    </div>
                  </div>
                  <Badge variant="secondary" className="mt-3">{blogger.category}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredBloggers.filter((b) => b.isActive).length === 0 && (
            <Card className="p-8 text-center">
              <div className="text-muted-foreground">بلاگری یافت نشد</div>
            </Card>
          )}
        </main>

        {/* Detail Dialog */}
        <Dialog open={!!selectedBlogger} onOpenChange={() => setSelectedBlogger(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>پروفایل بلاگر</DialogTitle>
            </DialogHeader>
            {selectedBlogger && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-2xl font-bold">
                    {selectedBlogger.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold">{selectedBlogger.name}</h3>
                    <p className="text-muted-foreground">{selectedBlogger.email}</p>
                    <Badge variant="secondary" className="mt-1">{selectedBlogger.category}</Badge>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-muted/50 rounded-lg text-center">
                    <div className="text-xl font-bold text-primary">{selectedBlogger.followers.toLocaleString()}</div>
                    <div className="text-sm text-muted-foreground">فالوور</div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg text-center">
                    <div className="text-xl font-bold text-emerald-500">{selectedBlogger.campaigns}</div>
                    <div className="text-sm text-muted-foreground">کمپین</div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm text-muted-foreground">اینستاگرام</div>
                    <div className="font-medium">{selectedBlogger.instagram}</div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm text-muted-foreground">تاریخ عضویت</div>
                    <div className="font-medium">{selectedBlogger.joinDate}</div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1">
                    <Eye className="w-4 h-4 ml-2" />
                    مشاهده کامل
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => handleDeactivate(selectedBlogger.id)}
                  >
                    <Ban className="w-4 h-4 ml-2" />
                    غیرفعال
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

export default AdminActiveBloggersPage;
