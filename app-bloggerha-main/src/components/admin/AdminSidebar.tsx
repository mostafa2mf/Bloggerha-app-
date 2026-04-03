import { Link, useLocation } from "react-router-dom";
import {
  Users,
  Building2,
  Settings,
  BarChart3,
  Megaphone,
  MessageSquare,
  FileCheck,
  Star,
  UserCheck,
  Clock,
  CheckCircle2,
  XCircle,
  CalendarDays,
  LayoutDashboard,
  ChevronDown,
  Headphones,
  Award,
  Shield,
  Bell,
  FileText,
  Activity,
  Database,
  CreditCard,
  HelpCircle,
  History,
  ClipboardList,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAdminPendingCounts } from "@/hooks/useAdminPendingCounts";
import { SidebarBadge } from "./SidebarBadge";
import { useTranslation } from "react-i18next";

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
  badgeKey?: keyof ReturnType<typeof useAdminPendingCounts>["counts"];
}

interface NavGroup {
  title: string;
  icon: React.ElementType;
  items: NavItem[];
  badgeKey?: keyof ReturnType<typeof useAdminPendingCounts>["counts"];
}

// Sidebar content component (reusable for desktop and mobile)
function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation();
  const location = useLocation();
  const [openGroups, setOpenGroups] = useState<string[]>([]);
  const { counts } = useAdminPendingCounts();

  const navGroups: NavGroup[] = [
    {
      title: t("pending_forms"),
      icon: FileCheck,
      badgeKey: undefined,
      items: [
        { title: t("bloggers"), href: "/dashboard/admin/pending-bloggers", icon: Users, badgeKey: "pendingBloggers" },
        { title: t("businesses"), href: "/dashboard/admin/pending-businesses", icon: Building2, badgeKey: "pendingBusinesses" },
        { title: t("campaigns"), href: "/dashboard/admin/campaigns/pending", icon: Megaphone, badgeKey: "pendingCampaigns" },
      ],
    },
    {
      title: t("messages"),
      icon: MessageSquare,
      badgeKey: "unreadMessages",
      items: [
        { title: t("support_chat"), href: "/dashboard/admin/messages/support", icon: Headphones, badgeKey: "unreadMessages" },
      ],
    },
    {
      title: t("campaigns"),
      icon: Megaphone,
      items: [
        { title: t("active"), href: "/dashboard/admin/campaigns/active", icon: CheckCircle2 },
        { title: t("inactive"), href: "/dashboard/admin/campaigns/inactive", icon: XCircle },
        { title: t("past"), href: "/dashboard/admin/campaigns/past", icon: History },
        { title: t("review"), href: "/dashboard/admin/campaigns/review", icon: Star },
      ],
    },
    {
      title: t("bloggers"),
      icon: Users,
      items: [
        { title: t("all_bloggers"), href: "/dashboard/admin/bloggers", icon: Users },
        { title: t("active"), href: "/dashboard/admin/bloggers/active", icon: UserCheck },
        { title: t("inactive"), href: "/dashboard/admin/bloggers/inactive", icon: XCircle },
        { title: t("top_rated"), href: "/dashboard/admin/bloggers/top-rated", icon: Award },
      ],
    },
    {
      title: t("businesses"),
      icon: Building2,
      items: [
        { title: t("all_businesses"), href: "/dashboard/admin/businesses", icon: Building2 },
        { title: t("active"), href: "/dashboard/admin/businesses/active", icon: CheckCircle2 },
        { title: t("inactive"), href: "/dashboard/admin/businesses/inactive", icon: XCircle },
      ],
    },
    {
      title: t("reviews"),
      icon: Star,
      badgeKey: "pendingReviews",
      items: [
        { title: t("pending_approval_tab"), href: "/dashboard/admin/reviews", icon: Clock, badgeKey: "pendingReviews" },
        { title: t("approved"), href: "/dashboard/admin/reviews/approved", icon: CheckCircle2 },
        { title: t("rejected"), href: "/dashboard/admin/reviews/rejected", icon: XCircle },
      ],
    },
    {
      title: t("invitations"),
      icon: CalendarDays,
      items: [
        { title: t("all_invitations"), href: "/dashboard/admin/invitations", icon: CalendarDays },
        { title: t("pending"), href: "/dashboard/admin/invitations/pending", icon: Clock },
        { title: t("accepted"), href: "/dashboard/admin/invitations/accepted", icon: CheckCircle2 },
      ],
    },
  ];

  const singleItems: NavItem[] = [
    { title: t("approvals_center"), href: "/dashboard/admin/approvals", icon: ClipboardList },
    { title: t("analytics"), href: "/dashboard/admin/analytics", icon: BarChart3 },
    { title: t("reports"), href: "/dashboard/admin/reports", icon: FileText },
    { title: t("activities"), href: "/dashboard/admin/activity", icon: Activity },
    { title: t("notifications"), href: "/dashboard/admin/notifications", icon: Bell },
    { title: t("security"), href: "/dashboard/admin/security", icon: Shield },
    { title: t("payments"), href: "/dashboard/admin/payments", icon: CreditCard },
    { title: t("database"), href: "/dashboard/admin/database", icon: Database },
    { title: t("help"), href: "/dashboard/admin/help", icon: HelpCircle },
    { title: t("settings"), href: "/dashboard/admin/settings", icon: Settings },
  ];

  const isActive = (href: string) => location.pathname === href;

  const isGroupActive = (group: NavGroup) => group.items.some((item) => location.pathname === item.href);

  const toggleGroup = (title: string) => {
    setOpenGroups((prev) => (prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]));
  };

  const isGroupOpen = (title: string) =>
    openGroups.includes(title) || navGroups.find((g) => g.title === title && isGroupActive(g));

  const handleClick = () => {
    onNavigate?.();
  };

  const getGroupBadgeCount = (group: NavGroup) => {
    if (group.badgeKey) return counts[group.badgeKey];
    // Sum of all item badges in the group
    return group.items.reduce((sum, item) => {
      if (item.badgeKey) return sum + (counts[item.badgeKey] || 0);
      return sum;
    }, 0);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-4 lg:p-6 border-b border-sidebar-border/50 shrink-0">
        <Link to="/" className="flex items-center gap-3" onClick={handleClick}>
          <div
            className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center shadow-lg",
              "bg-gradient-to-br from-sidebar-primary to-sidebar-primary/60"
            )}
          >
            <span className="text-sidebar-primary-foreground font-bold text-lg">B</span>
          </div>
          <span className="text-xl font-bold text-sidebar-foreground">{t("app_name")}</span>
        </Link>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1">
        <nav className="p-3 lg:p-4 space-y-1">
          {/* Dashboard Link */}
          <Link
            to="/dashboard/admin"
            onClick={handleClick}
            className={cn(
              "flex items-center gap-3 px-3 lg:px-4 py-2.5 lg:py-3 rounded-xl transition-all font-medium text-sm lg:text-base",
              isActive("/dashboard/admin")
                ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-lg"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
            )}
          >
            <LayoutDashboard className="w-4 h-4 lg:w-5 lg:h-5" />
            <span>{t("dashboard")}</span>
          </Link>

          {/* Nav Groups */}
          {navGroups.map((group) => {
            const groupBadgeCount = getGroupBadgeCount(group);
            return (
              <div key={group.title} className="space-y-1">
                <button
                  onClick={() => toggleGroup(group.title)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 lg:px-4 py-2.5 lg:py-3 rounded-xl transition-all font-medium text-sm lg:text-base",
                    isGroupActive(group)
                      ? "bg-sidebar-accent/70 text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/40"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <group.icon className="w-4 h-4 lg:w-5 lg:h-5" />
                    <span>{group.title}</span>
                    {!isGroupOpen(group.title) && <SidebarBadge count={groupBadgeCount} />}
                  </div>
                  <ChevronDown className={cn("w-4 h-4 transition-transform", isGroupOpen(group.title) && "rotate-180")} />
                </button>

                {isGroupOpen(group.title) && (
                  <div className="mr-0 lg:mr-0 space-y-0.5 border-r-0 lg:border-r-2 border-sidebar-border/50 pr-3 lg:pr-4">
                    {group.items.map((item) => (
                      <Link
                        key={item.href}
                        to={item.href}
                        onClick={handleClick}
                        className={cn(
                          "flex items-center justify-between gap-3 px-3 lg:px-4 py-2 rounded-lg transition-all text-xs lg:text-sm",
                          isActive(item.href)
                            ? "bg-sidebar-primary text-sidebar-primary-foreground"
                            : "text-sidebar-foreground/60 hover:bg-sidebar-accent/40 hover:text-sidebar-accent-foreground"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <item.icon className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                          <span>{item.title}</span>
                        </div>
                        {item.badgeKey && <SidebarBadge count={counts[item.badgeKey]} />}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {/* Single Items */}
          <div className="pt-3 lg:pt-4 mt-3 lg:mt-4 border-t border-sidebar-border/50 space-y-1">
            {singleItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                onClick={handleClick}
                className={cn(
                  "flex items-center gap-3 px-3 lg:px-4 py-2.5 lg:py-3 rounded-xl transition-all font-medium text-sm lg:text-base",
                  isActive(item.href)
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-lg"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                )}
              >
                <item.icon className="w-4 h-4 lg:w-5 lg:h-5" />
                <span>{item.title}</span>
              </Link>
            ))}
          </div>
        </nav>
      </ScrollArea>
    </div>
  );
}

// Desktop sidebar - ALWAYS visible, fixed position
export function AdminSidebar() {
  return (
    <aside
      className={cn(
        "flex w-72 h-screen flex-col border-l fixed right-0 top-0 z-40 hidden lg:flex",
        "bg-sidebar-background/95 backdrop-blur-xl border-sidebar-border/50",
        "dark:bg-sidebar-background/90"
      )}
    >
      <SidebarContent />
    </aside>
  );
}
