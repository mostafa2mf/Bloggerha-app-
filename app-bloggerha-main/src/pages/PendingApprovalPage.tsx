import { Clock, MessageCircle, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";

const PendingApprovalPage = () => {
  const { signOut, role } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate("/auth");
  };

  const roleText = role === "blogger" ? "بلاگر" : role === "business" ? "کسب‌وکار" : "";

  return (
    <>
      <Helmet>
        <title>در انتظار تایید | اینفلوئنسر هاب</title>
        <meta name="description" content="درخواست شما در حال بررسی است" />
      </Helmet>
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 bg-card/80 backdrop-blur-xl border-primary/20 text-center">
          {/* Icon */}
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
            <Clock className="w-10 h-10 text-primary animate-pulse" />
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-foreground mb-3">
            در انتظار تایید
          </h1>

          {/* Description */}
          <p className="text-muted-foreground mb-6 leading-relaxed">
            درخواست ثبت‌نام شما به عنوان <span className="text-primary font-bold">{roleText}</span> با موفقیت ثبت شد و در حال بررسی توسط تیم ما است.
          </p>

          {/* Status Box */}
          <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 mb-6">
            <div className="flex items-center gap-3 justify-center">
              <span className="w-3 h-3 rounded-full bg-amber-500 animate-pulse" />
              <span className="text-sm text-foreground font-medium">
                وضعیت: در حال بررسی
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              معمولاً بررسی درخواست‌ها ۲۴ تا ۴۸ ساعت زمان می‌برد
            </p>
          </div>

          {/* Info */}
          <p className="text-sm text-muted-foreground mb-6">
            پس از تایید حساب کاربری، یک اعلان برای شما ارسال خواهد شد و می‌توانید به داشبورد خود دسترسی پیدا کنید.
          </p>

          {/* Actions */}
          <div className="space-y-3">
            <Button
              variant="outline"
              className="w-full border-primary/30 text-primary hover:bg-primary/10"
              onClick={() => window.open("mailto:support@influencerhub.ir")}
            >
              <MessageCircle className="w-4 h-4 ml-2" />
              تماس با پشتیبانی
            </Button>
            
            <Button
              variant="ghost"
              className="w-full text-muted-foreground hover:text-destructive"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4 ml-2" />
              خروج از حساب
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
};

export default PendingApprovalPage;
