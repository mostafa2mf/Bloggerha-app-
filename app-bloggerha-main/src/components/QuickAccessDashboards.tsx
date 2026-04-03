import { Link } from "react-router-dom";
import { User, Building2, Shield, Sparkles, ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const dashboards = [
  {
    title: "داشبورد بلاگر",
    description: "مدیریت دعوت‌نامه‌ها، ریویوها و پروفایل",
    href: "/dashboard/blogger",
    icon: User,
    gradient: "from-primary to-primary/60",
  },
  {
    title: "داشبورد بیزینس",
    description: "مدیریت کمپین‌ها، دعوت‌ها و پیام‌ها",
    href: "/dashboard/business",
    icon: Building2,
    gradient: "from-primary/80 to-primary/40",
  },
  {
    title: "داشبورد ادمین",
    description: "مدیریت کاربران، کمپین‌ها و تنظیمات",
    href: "/dashboard/admin",
    icon: Shield,
    gradient: "from-primary/70 to-primary/30",
  },
];

const QuickAccessDashboards = () => {
  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-12">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 mb-6">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-xs text-primary font-medium">دسترسی سریع</span>
          </div>
          
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            <span className="bg-gradient-to-l from-primary to-primary/70 bg-clip-text text-transparent">
              ورود به داشبوردها
            </span>
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            یک داشبورد انتخاب کنید و شروع کنید
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {dashboards.map((dashboard, index) => (
            <Link key={dashboard.href} to={dashboard.href} className="block animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
              <Card className="group cursor-pointer bg-card/30 backdrop-blur-xl border-primary/10 hover:border-primary/40 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/20 hover:-translate-y-2 overflow-hidden h-full">
                {/* Shimmer Effect */}
                <div className="absolute inset-0 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                </div>
                
                {/* Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                {/* Corner Accent */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-primary/20 to-transparent rounded-bl-full opacity-50 group-hover:opacity-100 transition-opacity" />
                
                <CardContent className="p-8 text-center relative z-10">
                  <div className={`w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br ${dashboard.gradient} flex items-center justify-center shadow-xl shadow-primary/30 group-hover:shadow-primary/50 group-hover:scale-110 transition-all duration-500`}>
                    <dashboard.icon className="w-10 h-10 text-primary-foreground" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                    {dashboard.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {dashboard.description}
                  </p>
                  
                  {/* Arrow */}
                  <div className="flex items-center justify-center gap-2 text-primary">
                    <span className="text-sm font-medium opacity-60 group-hover:opacity-100 transition-opacity">ورود</span>
                    <ArrowLeft className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:-translate-x-2 transition-all duration-300" />
                  </div>
                </CardContent>
                
                {/* Bottom Gradient Line */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/0 to-transparent group-hover:via-primary transition-all duration-500" />
                
                {/* Side accent */}
                <div className="absolute top-0 right-0 w-1 h-0 bg-gradient-to-b from-primary to-primary/50 group-hover:h-full transition-all duration-500" />
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default QuickAccessDashboards;
