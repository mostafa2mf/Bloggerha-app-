import { LogOut, Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import NotificationBell from "@/components/NotificationBell";
import { cn } from "@/lib/utils";

interface AdminHeaderProps {
  title: string;
  welcomeMessage?: string;
}

export function AdminHeader({ title, welcomeMessage }: AdminHeaderProps) {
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
    return "Admin";
  };

  return (
    <header className={cn(
      "backdrop-blur-xl border-b px-4 lg:px-6 py-4",
      "bg-black/80 border-gold-500/20"
    )}>
      <div className="flex items-center justify-between">
        {/* Left Side - Welcome & Title */}
        <div className="flex items-center gap-3">
          <div>
            {welcomeMessage && (
              <p className="text-sm text-gold-500/70 mb-1 hidden sm:block">
                {welcomeMessage} 👋
              </p>
            )}
            <h1 className="text-lg lg:text-2xl font-bold text-white">{title}</h1>
          </div>
        </div>

        {/* Right Side - Actions */}
        <div className="flex items-center gap-2 lg:gap-3">
          {/* Search - Hidden on mobile */}
          <div className="relative hidden md:block">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gold-500/50" />
            <Input 
              placeholder="Search..."
              className={cn(
                "w-48 lg:w-64 pr-10 border-gold-500/20",
                "bg-black/50 text-white placeholder:text-gold-500/40",
                "focus:border-gold-500/50 focus:ring-gold-500/20"
              )}
            />
          </div>

          {/* Notifications */}
          {user && <NotificationBell />}

          {/* Profile - Hidden on small screens */}
          <div className="hidden sm:flex items-center gap-3 pr-3 border-r border-gold-500/20">
            <div className="text-left hidden md:block">
              <p className="text-sm font-medium text-white">{getUserName()}</p>
              <p className="text-xs text-gold-500/70">System Admin</p>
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
  );
}