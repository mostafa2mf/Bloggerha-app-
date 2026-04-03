import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

interface AdminReminderBannerProps {
  pendingCount: number;
}

export function AdminReminderBanner({ pendingCount }: AdminReminderBannerProps) {
  const { t, i18n } = useTranslation();
  return (
    <Card className={cn(
      "border-primary/30 overflow-hidden",
      "bg-gradient-to-r from-primary/15 via-primary/10 to-transparent",
      "dark:from-primary/20 dark:via-primary/10"
    )}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-1">{t("dont_forget")}</h3>
            <p className="text-sm text-muted-foreground">
              {t("pending_requests_reminder", { count: pendingCount })}
            </p>
          </div>
          <Link
            to="/dashboard/admin/pending-bloggers"
            className={cn(
              "px-6 py-2.5 rounded-xl font-medium shadow-lg transition-colors",
              "bg-primary text-primary-foreground hover:bg-primary/90"
            )}
          >
            {t("check_now")}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}