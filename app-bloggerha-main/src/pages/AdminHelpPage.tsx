import { HelpCircle, Book, MessageCircle, Phone, Mail, ExternalLink } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { AdminDashboardLayout } from "@/components/admin/AdminDashboardLayout";

const AdminHelpPage = () => {
  const helpItems = [
    {
      icon: Book,
      title: "مستندات",
      description: "راهنمای کامل استفاده از پلتفرم",
      action: "مشاهده مستندات",
      href: "#",
    },
    {
      icon: MessageCircle,
      title: "چت آنلاین",
      description: "پشتیبانی آنلاین ۲۴ ساعته",
      action: "شروع چت",
      href: "#",
    },
    {
      icon: Phone,
      title: "تماس تلفنی",
      description: "۰۲۱-۱۲۳۴۵۶۷۸",
      action: "تماس بگیرید",
      href: "tel:02112345678",
    },
    {
      icon: Mail,
      title: "ایمیل پشتیبانی",
      description: "support@bloggerha.com",
      action: "ارسال ایمیل",
      href: "mailto:support@bloggerha.com",
    },
  ];

  const faqItems = [
    {
      question: "چگونه بلاگر جدید را تایید کنم؟",
      answer: "از منوی سمت راست، قسمت 'فرم‌های در انتظار' را انتخاب کرده و روی 'اینفلوئنسرها' کلیک کنید. سپس می‌توانید هر درخواست را بررسی و تایید یا رد کنید.",
    },
    {
      question: "چگونه کمپین جدید ایجاد کنم؟",
      answer: "کمپین‌ها توسط بیزینس‌ها ایجاد می‌شوند. شما به عنوان ادمین فقط می‌توانید آن‌ها را تایید یا رد کنید.",
    },
    {
      question: "چگونه گزارش‌ها را دانلود کنم؟",
      answer: "از منوی 'گزارشات' استفاده کنید و روی دکمه 'دانلود' کلیک کنید تا فایل اکسل دریافت شود.",
    },
    {
      question: "چگونه کارمند جدید اضافه کنم؟",
      answer: "از منوی 'تنظیمات' قسمت 'مدیریت کارمندان' را پیدا کنید و روی 'افزودن کارمند' کلیک کنید.",
    },
  ];

  return (
    <>
      <Helmet>
        <title>راهنما | داشبورد ادمین</title>
      </Helmet>
      
      <AdminDashboardLayout title="راهنما و پشتیبانی" showBack>
        <div className="max-w-4xl space-y-6">
          {/* Quick Help */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {helpItems.map((item, idx) => (
              <a
                key={idx}
                href={item.href}
                className="p-4 rounded-xl bg-card/50 border border-border/50 hover:border-primary/30 hover:bg-primary/5 transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-3 group-hover:bg-primary/30 transition-colors">
                  <item.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-bold text-foreground mb-1">{item.title}</h3>
                <p className="text-sm text-muted-foreground mb-3">{item.description}</p>
                <span className="text-sm text-primary flex items-center gap-1">
                  {item.action}
                  <ExternalLink className="w-3 h-3" />
                </span>
              </a>
            ))}
          </div>

          {/* FAQ */}
          <div className="p-6 rounded-2xl bg-card/50 border border-border/50">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-chart-1/20 flex items-center justify-center">
                <HelpCircle className="w-5 h-5 text-chart-1" />
              </div>
              <h2 className="text-xl font-bold text-foreground">سوالات متداول</h2>
            </div>

            <div className="space-y-4">
              {faqItems.map((item, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-background/50 border border-border/30">
                  <h3 className="font-medium text-foreground mb-2">{item.question}</h3>
                  <p className="text-sm text-muted-foreground">{item.answer}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Contact Form Link */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-primary/10 to-chart-1/10 border border-primary/20">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h3 className="font-bold text-foreground text-lg">سوالی دارید؟</h3>
                <p className="text-sm text-muted-foreground">تیم پشتیبانی ما آماده پاسخگویی است</p>
              </div>
              <Button>
                <MessageCircle className="w-4 h-4 ml-2" />
                تماس با پشتیبانی
              </Button>
            </div>
          </div>
        </div>
      </AdminDashboardLayout>
    </>
  );
};

export default AdminHelpPage;