import React from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Clock, LogOut, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const PendingPage = () => {
  const { signOut, profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <>
      <Helmet>
        <title>در انتظار تأیید | بلاگرها</title>
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />

        <main className="pt-24 pb-16">
          <div className="container mx-auto px-4">
            <div className="max-w-lg mx-auto text-center">
              {/* Icon */}
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-amber-500/30 to-amber-500/10 flex items-center justify-center">
                <Clock className="w-12 h-12 text-amber-500" />
              </div>

              {/* Title */}
              <h1 className="text-2xl font-bold text-foreground mb-4">
                در انتظار تأیید
              </h1>

              {/* Message */}
              <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-xl p-6 mb-8">
                <p className="text-muted-foreground leading-relaxed">
                  اطلاعات شما هنوز توسط تیم ما تأیید نشده است.
                </p>
                <p className="text-muted-foreground leading-relaxed mt-2">
                  پس از بررسی، دسترسی شما فعال خواهد شد.
                </p>
                {profile?.username && (
                  <p className="text-sm text-muted-foreground mt-4">
                    نام کاربری: <span className="text-foreground font-medium">{profile.username}</span>
                  </p>
                )}
              </div>

              {/* Info box */}
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 mb-8">
                <p className="text-sm text-amber-600">
                  معمولاً بررسی درخواست‌ها حداکثر ۲۴ ساعت زمان می‌برد.
                </p>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  variant="outline"
                  onClick={() => navigate("/")}
                  className="border-primary/30 hover:bg-primary/10"
                >
                  <Home className="w-4 h-4 ml-2" />
                  صفحه اصلی
                </Button>
                <Button
                  variant="ghost"
                  onClick={handleLogout}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <LogOut className="w-4 h-4 ml-2" />
                  خروج از حساب
                </Button>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default PendingPage;
