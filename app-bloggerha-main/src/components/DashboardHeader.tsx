import { Link, useNavigate } from "react-router-dom";
import { LogOut, User, Building2, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import BackButton from "./BackButton";
import NotificationBell from "./NotificationBell";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

interface DashboardHeaderProps {
  title: string;
  showBack?: boolean;
}

const DashboardHeader = ({ title, showBack = false }: DashboardHeaderProps) => {
  const { signOut, user, role, profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  const { t } = useTranslation();

  // Get personalized title
  const getPersonalizedTitle = () => {
    if (role === "business" && profile?.businessName) {
      return `${t("dashboard")} ${profile.businessName}`;
    }
    if (role === "blogger" && profile?.fullName) {
      const firstName = profile.fullName.split(" ")[0];
      return `${t("dashboard")} ${firstName}`;
    }
    if (role === "admin") {
      return t("admin_login");
    }
    return title;
  };

  // Get role icon
  const getRoleIcon = () => {
    if (role === "business") return Building2;
    if (role === "blogger") return User;
    if (role === "admin") return Shield;
    return User;
  };

  const RoleIcon = getRoleIcon();

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-primary/20">
      {/* Top gradient line */}
      <div className="h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent" />

      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Left Side */}
          <div className="flex items-center gap-2 md:gap-4">
            {showBack && <BackButton />}

            {!showBack && (
              <Link to="/" className="flex items-center gap-2 md:gap-3 group">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-gradient-to-br from-primary via-primary/80 to-primary/60 flex items-center justify-center shadow-lg shadow-primary/30">
                  <span className="text-primary-foreground font-bold text-sm md:text-lg">B</span>
                </div>
                <span className="hidden sm:block text-lg md:text-xl font-bold bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
                  Bloggerha
                </span>
              </Link>
            )}
          </div>

          {/* Center Title */}
          <div className="flex items-center gap-2">
            <div className="hidden md:flex w-8 h-8 rounded-lg bg-primary/10 items-center justify-center">
              <RoleIcon className="w-4 h-4 text-primary" />
            </div>
            <h1 className="text-sm md:text-xl font-bold text-foreground truncate max-w-[150px] md:max-w-none">
              {getPersonalizedTitle()}
            </h1>
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-1 md:gap-2">
            {user && <NotificationBell />}
            <Button
              variant="outline"
              size="sm"
              className="gap-1 md:gap-2 border-primary/30 text-primary hover:bg-primary/10 text-xs md:text-sm px-2 md:px-4"
              onClick={handleLogout}
            >
              <LogOut className="w-3 h-3 md:w-4 md:h-4" />
              <span className="hidden sm:inline">{t("logout")}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Bottom gradient line */}
      <div className="h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
    </header>
  );
};

export default DashboardHeader;
