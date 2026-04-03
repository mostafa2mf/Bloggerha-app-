import React from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { XCircle, LogOut, Home, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const RejectedPage = () => {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <>
      <Helmet>
        <title>درخواست تأیید نشد | بلاگرها</title>
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />

        <main className="pt-24 pb-16">
          <div className="container mx-auto px-4">
            <div className="max-w-lg mx-auto text-center">
              {/* Icon */}
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-destructive/30 to-destructive/10 flex items-center justify-center">
                <XCircle className="w-12 h-12 text-destructive" />
              </div>

              {/* Title */}
              <h1 className="text-2xl font-bold text-foreground mb-4">
                درخواست تأیید نشد
              </h1>

              {/* Message */}
              <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-xl p-6 mb-8">
                <p className="text-muted-foreground leading-relaxed">
                  درخواست شما در حال حاضر تأیید نشده است.
                </p>
                <p className="text-muted-foreground leading-relaxed mt-2">
                  برای اطلاعات بیشتر با پشتیبانی در تماس باشید.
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
                  variant="outline"
                  onClick={() => navigate("/contact")}
                  className="border-primary/30 hover:bg-primary/10"
                >
                  <MessageCircle className="w-4 h-4 ml-2" />
                  تماس با پشتیبانی
                </Button>
                <Button
                  variant="ghost"
                  onClick={handleLogout}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <LogOut className="w-4 h-4 ml-2" />
                  خروج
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

export default RejectedPage;
