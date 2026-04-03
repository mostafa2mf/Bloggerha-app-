import { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

interface PendingItem {
  title: string;
  count: number;
  href: string;
  icon: LucideIcon;
}

interface AdminPendingCardProps {
  items: PendingItem[];
}

export function AdminPendingCard({ items }: AdminPendingCardProps) {
  const { t, i18n } = useTranslation();
  return (
    <Card className={cn(
      "bg-card/60 backdrop-blur-md border-border/30",
      "dark:bg-card/80 dark:border-border/50"
    )}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-semibold">{t("pending_review_title")}</CardTitle>
        <Link to="/dashboard/admin/pending-bloggers" className="text-sm text-primary hover:underline">
          {t("view_all")}
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {items.map((item, idx) => (
            <Link
              key={idx}
              to={item.href}
              className={cn(
                "flex items-center justify-between p-4 rounded-xl transition-all group",
                "bg-background/40 hover:bg-primary/5",
                "dark:bg-background/50 dark:hover:bg-primary/10"
              )}
            >
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                  "bg-primary/10 group-hover:bg-primary/20"
                )}>
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <span className="font-medium text-foreground">{item.title}</span>
              </div>
              <Badge
                variant={item.count > 0 ? "default" : "secondary"}
                className={item.count > 0 ? "bg-primary text-primary-foreground" : ""}
              >
                {item.count.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}
              </Badge>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}