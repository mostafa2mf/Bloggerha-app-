import { useState, useEffect } from "react";
import { Database, Table, Users, Building2, Megaphone, Star, CalendarDays, MessageSquare, Bell, Loader2, RefreshCw } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface TableStats {
  name: string;
  displayName: string;
  icon: React.ElementType;
  count: number;
  color: string;
}

const AdminDatabasePage = () => {
  const [loading, setLoading] = useState(true);
  const [tables, setTables] = useState<TableStats[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);

  useEffect(() => {
    fetchDatabaseStats();
  }, []);

  const fetchDatabaseStats = async () => {
    try {
      setLoading(true);

      const [
        bloggersRes,
        businessesRes,
        campaignsRes,
        reviewsRes,
        invitationsRes,
        messagesRes,
        notificationsRes,
        profilesRes,
        rolesRes,
      ] = await Promise.all([
        supabase.from("blogger_profiles").select("id", { count: "exact", head: true }),
        supabase.from("business_profiles").select("id", { count: "exact", head: true }),
        supabase.from("campaigns").select("id", { count: "exact", head: true }),
        supabase.from("reviews").select("id", { count: "exact", head: true }),
        supabase.from("invitations").select("id", { count: "exact", head: true }),
        supabase.from("messages").select("id", { count: "exact", head: true }),
        supabase.from("notifications").select("id", { count: "exact", head: true }),
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("user_roles").select("id", { count: "exact", head: true }),
      ]);

      const tableData: TableStats[] = [
        { name: "blogger_profiles", displayName: "پروفایل بلاگرها", icon: Users, count: bloggersRes.count || 0, color: "text-primary" },
        { name: "business_profiles", displayName: "پروفایل بیزینس‌ها", icon: Building2, count: businessesRes.count || 0, color: "text-chart-1" },
        { name: "campaigns", displayName: "کمپین‌ها", icon: Megaphone, count: campaignsRes.count || 0, color: "text-chart-2" },
        { name: "reviews", displayName: "ریویوها", icon: Star, count: reviewsRes.count || 0, color: "text-yellow-500" },
        { name: "invitations", displayName: "دعوت‌ها", icon: CalendarDays, count: invitationsRes.count || 0, color: "text-chart-3" },
        { name: "messages", displayName: "پیام‌ها", icon: MessageSquare, count: messagesRes.count || 0, color: "text-blue-500" },
        { name: "notifications", displayName: "اعلان‌ها", icon: Bell, count: notificationsRes.count || 0, color: "text-orange-500" },
        { name: "profiles", displayName: "پروفایل‌ها", icon: Users, count: profilesRes.count || 0, color: "text-purple-500" },
        { name: "user_roles", displayName: "نقش‌ها", icon: Users, count: rolesRes.count || 0, color: "text-pink-500" },
      ];

      setTables(tableData);
      setTotalRecords(tableData.reduce((sum, t) => sum + t.count, 0));
    } catch (error) {
      console.error("Error fetching database stats:", error);
      toast.error("خطا در بارگذاری اطلاعات");
    } finally {
      setLoading(false);
    }
  };

  const getMaxCount = () => Math.max(...tables.map(t => t.count), 1);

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
        <title>پایگاه داده | داشبورد ادمین</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title="پایگاه داده" showBack />
        
        <main className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                <Database className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">وضعیت پایگاه داده</h2>
                <p className="text-sm text-muted-foreground">آمار جداول و رکوردها</p>
              </div>
            </div>
            <Button onClick={fetchDatabaseStats} variant="outline" className="gap-2">
              <RefreshCw className="w-4 h-4" />
              بروزرسانی
            </Button>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
              <CardContent className="p-4 text-center">
                <Database className="w-8 h-8 mx-auto text-primary mb-2" />
                <p className="text-3xl font-bold text-primary">{tables.length}</p>
                <p className="text-xs text-muted-foreground">تعداد جداول</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-chart-1/10 to-chart-1/5 border-chart-1/20">
              <CardContent className="p-4 text-center">
                <Table className="w-8 h-8 mx-auto text-chart-1 mb-2" />
                <p className="text-3xl font-bold text-chart-1">{totalRecords}</p>
                <p className="text-xs text-muted-foreground">کل رکوردها</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/5 border-green-500/20">
              <CardContent className="p-4 text-center">
                <Users className="w-8 h-8 mx-auto text-green-500 mb-2" />
                <p className="text-3xl font-bold text-green-500">
                  {tables.find(t => t.name === "profiles")?.count || 0}
                </p>
                <p className="text-xs text-muted-foreground">کل کاربران</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-chart-2/10 to-chart-2/5 border-chart-2/20">
              <CardContent className="p-4 text-center">
                <Megaphone className="w-8 h-8 mx-auto text-chart-2 mb-2" />
                <p className="text-3xl font-bold text-chart-2">
                  {tables.find(t => t.name === "campaigns")?.count || 0}
                </p>
                <p className="text-xs text-muted-foreground">کل کمپین‌ها</p>
              </CardContent>
            </Card>
          </div>

          {/* Tables List */}
          <Card className="bg-background/40 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Table className="w-5 h-5 text-primary" />
                جداول پایگاه داده
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {tables.map(table => {
                const IconComponent = table.icon;
                const percentage = (table.count / getMaxCount()) * 100;
                
                return (
                  <div key={table.name} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center",
                          table.color === "text-primary" && "bg-primary/20",
                          table.color === "text-chart-1" && "bg-chart-1/20",
                          table.color === "text-chart-2" && "bg-chart-2/20",
                          table.color === "text-chart-3" && "bg-chart-3/20",
                          table.color === "text-yellow-500" && "bg-yellow-500/20",
                          table.color === "text-blue-500" && "bg-blue-500/20",
                          table.color === "text-orange-500" && "bg-orange-500/20",
                          table.color === "text-purple-500" && "bg-purple-500/20",
                          table.color === "text-pink-500" && "bg-pink-500/20"
                        )}>
                          <IconComponent className={cn("w-4 h-4", table.color)} />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{table.displayName}</p>
                          <p className="text-xs text-muted-foreground font-mono">{table.name}</p>
                        </div>
                      </div>
                      <div className="text-left">
                        <p className={cn("text-lg font-bold", table.color)}>{table.count}</p>
                        <p className="text-xs text-muted-foreground">رکورد</p>
                      </div>
                    </div>
                    <Progress 
                      value={percentage} 
                      className="h-2"
                    />
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Info Card */}
          <Card className="mt-6 bg-blue-500/10 border-blue-500/20">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Database className="w-5 h-5 text-blue-500 mt-0.5" />
                <div>
                  <h4 className="font-medium text-foreground">نکته</h4>
                  <p className="text-sm text-muted-foreground">
                    این صفحه آمار لحظه‌ای جداول پایگاه داده را نمایش می‌دهد. برای مدیریت پیشرفته‌تر می‌توانید از پنل Cloud استفاده کنید.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </>
  );
};

export default AdminDatabasePage;