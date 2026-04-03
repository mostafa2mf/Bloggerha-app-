import { useParams } from "react-router-dom";
import DashboardHeader from "@/components/DashboardHeader";
import FloatingChat from "@/components/FloatingChat";
import { Card } from "@/components/ui/card";
import { Helmet } from "react-helmet-async";

const pageContents: Record<string, { title: string; description: string }> = {
  // Blogger pages
  explore: { title: "اکسپلور", description: "مشاهده کمپین‌ها و آفرهای جدید" },
  invitations: { title: "دعوت‌ها", description: "مدیریت دعوت‌نامه‌ها" },
  reviews: { title: "نظرات", description: "نظرات و امتیازات" },
  profile: { title: "پروفایل", description: "ویرایش اطلاعات پروفایل" },
  // Business pages
  campaigns: { title: "کمپین‌ها", description: "مدیریت کمپین‌های تبلیغاتی" },
  messages: { title: "پیام‌ها", description: "پیام‌های رسیده" },
  // Admin pages
  bloggers: { title: "مدیریت بلاگرها", description: "لیست و مدیریت بلاگرها" },
  businesses: { title: "مدیریت بیزینس‌ها", description: "لیست و مدیریت بیزینس‌ها" },
  analytics: { title: "آمار و گزارشات", description: "تحلیل عملکرد پلتفرم" },
  settings: { title: "تنظیمات", description: "تنظیمات پلتفرم" },
};

const DashboardPage = () => {
  const { role, page } = useParams();
  const content = pageContents[page || ""] || { title: "صفحه", description: "محتوای صفحه" };

  return (
    <>
      <Helmet>
        <title>{content.title} | بلاگرها</title>
        <meta name="description" content={content.description} />
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title={content.title} showBack />
        
        <main className="container mx-auto px-4 py-12">
          <Card className="bg-card/50 backdrop-blur-xl border-primary/20 p-8">
            <div className="text-center">
              <h1 className="text-2xl md:text-3xl font-bold mb-4 bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
                {content.title}
              </h1>
              <p className="text-muted-foreground mb-8">
                {content.description}
              </p>
              <div className="bg-muted/30 rounded-lg p-12 border border-primary/10">
                <p className="text-muted-foreground">
                  این بخش در حال توسعه است...
                </p>
              </div>
            </div>
          </Card>
        </main>

        <FloatingChat />
      </div>
    </>
  );
};

export default DashboardPage;
