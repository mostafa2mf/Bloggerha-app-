import { Link } from "react-router-dom";
import { User, Building2, Shield, ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";

const dashboards = [
  {
    title: "داشبورد بلاگر",
    description: "مدیریت پروفایل، مشاهده دعوت‌ها و کمپین‌ها",
    icon: User,
    href: "/dashboard/blogger",
    gradient: "from-primary to-primary/60",
  },
  {
    title: "داشبورد بیزینس",
    description: "مدیریت کمپین‌ها و ارتباط با اینفلوئنسرها",
    icon: Building2,
    href: "/dashboard/business",
    gradient: "from-primary/80 to-primary/40",
  },
  {
    title: "داشبورد ادمین",
    description: "مدیریت کل پلتفرم و کاربران",
    icon: Shield,
    href: "/dashboard/admin",
    gradient: "from-primary/60 to-primary/20",
  },
];

const DashboardAccessSection = () => {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-muted/30 via-background to-background" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            <span className="bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
              دسترسی سریع
            </span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            به داشبورد خود وارد شوید و شروع به کار کنید
          </p>
        </div>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {dashboards.map((dashboard, index) => (
            <Link key={index} to={dashboard.href}>
              <Card className="group relative bg-card/50 backdrop-blur-xl border-primary/10 hover:border-primary/40 transition-all duration-500 overflow-hidden h-full cursor-pointer">
                {/* Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                <div className="p-8 relative z-10 text-center">
                  {/* Icon */}
                  <div className={`w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br ${dashboard.gradient} flex items-center justify-center mb-6 group-hover:scale-110 shadow-lg shadow-primary/30 group-hover:shadow-primary/50 transition-all duration-500`}>
                    <dashboard.icon className="w-10 h-10 text-primary-foreground" />
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                    {dashboard.title}
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    {dashboard.description}
                  </p>

                  {/* Arrow */}
                  <div className="flex items-center justify-center gap-2 text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-sm">ورود</span>
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                  </div>
                </div>

                {/* Bottom Gradient Line */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/0 to-transparent group-hover:via-primary/60 transition-all duration-500" />
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DashboardAccessSection;
