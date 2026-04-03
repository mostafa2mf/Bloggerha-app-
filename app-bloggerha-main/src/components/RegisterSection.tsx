import { Users, Building2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import BloggerRegisterForm from "./BloggerRegisterForm";
import BusinessRegisterForm from "./BusinessRegisterForm";

const RegisterSection = () => {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />
      
      {/* Decorative Elements */}
      <div className="absolute top-1/4 left-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-0 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Blogger Registration */}
          <div id="blogger-register">
            <Card className="bg-card/50 backdrop-blur-xl border-primary/20 overflow-hidden group hover:border-primary/40 transition-all duration-500">
              {/* Header */}
              <div className="p-6 border-b border-primary/10 bg-gradient-to-r from-primary/10 to-transparent">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/30">
                    <Users className="w-7 h-7 text-primary-foreground" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-foreground">ثبت‌نام بلاگر</h2>
                    <p className="text-muted-foreground text-sm">اینفلوئنسر هستید؟ همین حالا ثبت‌نام کنید</p>
                  </div>
                </div>
              </div>
              
              {/* Form */}
              <div className="p-6">
                <BloggerRegisterForm />
              </div>

              {/* Bottom Glow */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/0 to-transparent group-hover:via-primary/40 transition-all duration-500" />
            </Card>
          </div>

          {/* Business Registration */}
          <div id="business-register">
            <Card className="bg-card/50 backdrop-blur-xl border-primary/20 overflow-hidden group hover:border-primary/40 transition-all duration-500">
              {/* Header */}
              <div className="p-6 border-b border-primary/10 bg-gradient-to-r from-transparent to-primary/10">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/80 to-primary/40 flex items-center justify-center shadow-lg shadow-primary/20">
                    <Building2 className="w-7 h-7 text-primary-foreground" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-foreground">ثبت‌نام بیزینس</h2>
                    <p className="text-muted-foreground text-sm">برند یا کسب‌وکار دارید؟ همکاری را آغاز کنید</p>
                  </div>
                </div>
              </div>
              
              {/* Form */}
              <div className="p-6">
                <BusinessRegisterForm />
              </div>

              {/* Bottom Glow */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/0 to-transparent group-hover:via-primary/40 transition-all duration-500" />
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RegisterSection;
