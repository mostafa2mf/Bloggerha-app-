import { ReactNode } from "react";
import { AdminSidebar } from "./AdminSidebar";
import { AdminBackground } from "./AdminBackground";
import { Button } from "@/components/ui/button";
import { LogOut, Search, User, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import NotificationBell from "@/components/NotificationBell";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

interface AdminDashboardLayoutProps {
  children: ReactNode;
  title?: string;
  welcomeMessage?: string;
  showBack?: boolean;
}

export function AdminDashboardLayout({
  children,
  title,
  welcomeMessage,
  showBack = false
}: AdminDashboardLayoutProps) {
  const { t } = useTranslation();
  const { signOut, user, profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  const getUserName = () => {
    if (profile?.firstName) {
      return profile.firstName;
    }
    if (profile?.username) {
      return profile.username;
    }
    return t("admin_default_name");
  };

  const displayTitle = title || t("dashboard");

  return (
    <div className="min-h-screen relative w-full bg-black">
      {/* Background */}
      <AdminBackground />

      {/* Sidebar - Always visible on right side */}
      <AdminSidebar />

      {/* Main Content - Always offset for the sidebar */}
      <div className="mr-0 lg:mr-72 min-h-screen flex flex-col relative z-10">
        {/* Header */}
        <header className={cn(
          "backdrop-blur-xl border-b px-4 lg:px-6 py-4 sticky top-0 z-30",
          "bg-black/80 border-gold-500/20"
        )}>
          <div className="flex items-center justify-between">
            {/* Right Side - Back + Title */}
            <div className="flex items-center gap-3">
              {showBack && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigate(-1)}
                  className="text-gold-500/70 hover:text-gold-500"
                >
                  <ArrowRight className="w-5 h-5" />
                </Button>
              )}

              <div>
                {welcomeMessage && (
                  <p className="text-sm text-gold-500/70 mb-1 hidden sm:block">
                    {welcomeMessage} 👋
                  </p>
                )}
                <h1 className="text-lg lg:text-2xl font-bold text-white">{displayTitle}</h1>
              </div>
            </div>

            {/* Left Side - Actions */}
            <div className="flex items-center gap-2 lg:gap-3">
              {/* Search - Hidden on mobile */}
              <div className="relative hidden md:block">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gold-500/50" />
                <Input
                  placeholder={t("search")}
                  className={cn(
                    "w-48 lg:w-64 pr-10 border-gold-500/20",
                    "bg-black/50 text-white placeholder:text-gold-500/40",
                    "focus:border-gold-500/50 focus:ring-gold-500/20"
                  )}
                />
              </div>

              {/* Language Switcher */}
              <LanguageSwitcher />

              {/* Notifications */}
              {user && <NotificationBell />}

              {/* Profile - Hidden on small screens */}
              <div className="hidden sm:flex items-center gap-3 pr-3 border-r border-gold-500/20">
                <div className="text-left hidden md:block">
                  <p className="text-sm font-medium text-white">{getUserName()}</p>
                  <p className="text-xs text-gold-500/70">{t("system_admin")}</p>
                </div>
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center",
                  "bg-gradient-to-br from-gold-500 to-gold-600"
                )}>
                  <User className="w-5 h-5 text-black" />
                </div>
              </div>

              {/* Logout */}
              <Button
                variant="ghost"
                size="icon"
                className="text-gold-500/70 hover:text-red-500 hover:bg-red-500/10"
                onClick={handleLogout}
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}