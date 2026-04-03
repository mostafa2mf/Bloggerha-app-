import { useState, useEffect } from "react";
import { Activity, Users, Building2, Megaphone, Star, CalendarDays, MessageSquare, Clock, Loader2 } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import { Helmet } from "react-helmet-async";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { format } from "date-fns-jalali";

interface ActivityItem {
  id: string;
  type: "blogger" | "business" | "campaign" | "review" | "invitation" | "message";
  title: string;
  description: string;
  timestamp: string;
  icon: React.ElementType;
  color: string;
}

const AdminActivityPage = () => {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      const activityList: ActivityItem[] = [];

      // Fetch recent bloggers
      const { data: bloggers } = await supabase
        .from("blogger_profiles")
        .select("id, created_at, category, is_active")
        .order("created_at", { ascending: false })
        .limit(10);

      bloggers?.forEach(b => {
        activityList.push({
          id: `blogger-${b.id}`,
          type: "blogger",
          title: b.is_active ? "بلاگر جدید تایید شد" : "ثبت‌نام بلاگر جدید",
          description: `دسته‌بندی: ${b.category || "نامشخص"}`,
          timestamp: b.created_at,
          icon: Users,
          color: "text-primary",
        });
      });

      // Fetch recent businesses
      const { data: businesses } = await supabase
        .from("business_profiles")
        .select("id, created_at, business_name, is_active")
        .order("created_at", { ascending: false })
        .limit(10);

      businesses?.forEach(b => {
        activityList.push({
          id: `business-${b.id}`,
          type: "business",
          title: b.is_active ? "بیزینس جدید تایید شد" : "ثبت‌نام بیزینس جدید",
          description: b.business_name,
          timestamp: b.created_at,
          icon: Building2,
          color: "text-chart-1",
        });
      });

      // Fetch recent campaigns
      const { data: campaigns } = await supabase
        .from("campaigns")
        .select("id, created_at, title, status")
        .order("created_at", { ascending: false })
        .limit(10);

      campaigns?.forEach(c => {
        activityList.push({
          id: `campaign-${c.id}`,
          type: "campaign",
          title: c.status === "active" ? "کمپین فعال شد" : c.status === "pending" ? "کمپین جدید ایجاد شد" : "وضعیت کمپین تغییر کرد",
          description: c.title,
          timestamp: c.created_at,
          icon: Megaphone,
          color: "text-chart-2",
        });
      });

      // Fetch recent reviews
      const { data: reviews } = await supabase
        .from("reviews")
        .select("id, created_at, status, rating")
        .order("created_at", { ascending: false })
        .limit(10);

      reviews?.forEach(r => {
        activityList.push({
          id: `review-${r.id}`,
          type: "review",
          title: r.status === "approved" ? "ریویو تایید شد" : r.status === "pending" ? "ریویو جدید ثبت شد" : "ریویو رد شد",
          description: `امتیاز: ${r.rating || 0}/5`,
          timestamp: r.created_at,
          icon: Star,
          color: "text-yellow-500",
        });
      });

      // Fetch recent invitations
      const { data: invitations } = await supabase
        .from("invitations")
        .select("id, created_at, status, business_name")
        .order("created_at", { ascending: false })
        .limit(10);

      invitations?.forEach(i => {
        activityList.push({
          id: `invitation-${i.id}`,
          type: "invitation",
          title: i.status === "accepted" ? "دعوت پذیرفته شد" : i.status === "pending" ? "دعوت جدید ارسال شد" : "دعوت رد شد",
          description: i.business_name || "بیزینس",
          timestamp: i.created_at || new Date().toISOString(),
          icon: CalendarDays,
          color: "text-chart-3",
        });
      });

      // Fetch recent messages
      const { data: messages } = await supabase
        .from("messages")
        .select("id, created_at, sender_type, subject")
        .order("created_at", { ascending: false })
        .limit(10);

      messages?.forEach(m => {
        activityList.push({
          id: `message-${m.id}`,
          type: "message",
          title: "پیام جدید دریافت شد",
          description: m.subject || `از طرف: ${m.sender_type}`,
          timestamp: m.created_at,
          icon: MessageSquare,
          color: "text-blue-500",
        });
      });

      // Sort by timestamp
      activityList.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      setActivities(activityList.slice(0, 50));
    } catch (error) {
      console.error("Error fetching activities:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timestamp: string) => {
    try {
      return format(new Date(timestamp), "yyyy/MM/dd - HH:mm");
    } catch {
      return timestamp;
    }
  };

  const getRelativeTime = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = now.getTime() - time.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "همین الان";
    if (minutes < 60) return `${minutes} دقیقه پیش`;
    if (hours < 24) return `${hours} ساعت پیش`;
    if (days < 7) return `${days} روز پیش`;
    return formatTime(timestamp);
  };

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
        <title>فعالیت‌ها | داشبورد ادمین</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title="فعالیت‌ها" showBack />
        
        <main className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
              <Activity className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">لاگ فعالیت‌ها</h2>
              <p className="text-sm text-muted-foreground">تمام فعالیت‌های اخیر در پلتفرم</p>
            </div>
          </div>

          {/* Activity Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="bg-primary/10 border-primary/20">
              <CardContent className="p-4 text-center">
                <Users className="w-6 h-6 mx-auto text-primary mb-2" />
                <p className="text-2xl font-bold text-primary">
                  {activities.filter(a => a.type === "blogger").length}
                </p>
                <p className="text-xs text-muted-foreground">فعالیت بلاگر</p>
              </CardContent>
            </Card>
            <Card className="bg-chart-1/10 border-chart-1/20">
              <CardContent className="p-4 text-center">
                <Building2 className="w-6 h-6 mx-auto text-chart-1 mb-2" />
                <p className="text-2xl font-bold text-chart-1">
                  {activities.filter(a => a.type === "business").length}
                </p>
                <p className="text-xs text-muted-foreground">فعالیت بیزینس</p>
              </CardContent>
            </Card>
            <Card className="bg-chart-2/10 border-chart-2/20">
              <CardContent className="p-4 text-center">
                <Megaphone className="w-6 h-6 mx-auto text-chart-2 mb-2" />
                <p className="text-2xl font-bold text-chart-2">
                  {activities.filter(a => a.type === "campaign").length}
                </p>
                <p className="text-xs text-muted-foreground">فعالیت کمپین</p>
              </CardContent>
            </Card>
            <Card className="bg-yellow-500/10 border-yellow-500/20">
              <CardContent className="p-4 text-center">
                <Star className="w-6 h-6 mx-auto text-yellow-500 mb-2" />
                <p className="text-2xl font-bold text-yellow-500">
                  {activities.filter(a => a.type === "review").length}
                </p>
                <p className="text-xs text-muted-foreground">فعالیت ریویو</p>
              </CardContent>
            </Card>
          </div>

          {/* Activity Timeline */}
          <Card className="bg-background/40 border-primary/20">
            <ScrollArea className="h-[600px]">
              <div className="p-6 space-y-4">
                {activities.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>هیچ فعالیتی ثبت نشده است</p>
                  </div>
                ) : (
                  activities.map((activity, index) => {
                    const IconComponent = activity.icon;
                    return (
                      <div
                        key={activity.id}
                        className={cn(
                          "flex items-start gap-4 p-4 rounded-xl transition-all hover:bg-primary/5",
                          index === 0 && "bg-primary/5 border border-primary/20"
                        )}
                      >
                        <div className={cn(
                          "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
                          activity.type === "blogger" && "bg-primary/20",
                          activity.type === "business" && "bg-chart-1/20",
                          activity.type === "campaign" && "bg-chart-2/20",
                          activity.type === "review" && "bg-yellow-500/20",
                          activity.type === "invitation" && "bg-chart-3/20",
                          activity.type === "message" && "bg-blue-500/20"
                        )}>
                          <IconComponent className={cn("w-5 h-5", activity.color)} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-foreground">{activity.title}</h4>
                          <p className="text-sm text-muted-foreground truncate">{activity.description}</p>
                        </div>
                        <div className="text-left shrink-0">
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {getRelativeTime(activity.timestamp)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </ScrollArea>
          </Card>
        </main>
      </div>
    </>
  );
};

export default AdminActivityPage;