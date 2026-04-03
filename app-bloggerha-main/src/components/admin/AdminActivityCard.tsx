import { TrendingUp, Eye, CalendarDays } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

interface ActivityStat {
  label: string;
  value: number;
  total: number;
}

interface AdminActivityCardProps {
  activityStats: ActivityStat[];
  invitations: number;
  pendingReviews: number;
}

export function AdminActivityCard({
  activityStats,
  invitations,
  pendingReviews
}: AdminActivityCardProps) {
  const { t, i18n } = useTranslation();
  return (
    <Card className={cn(
      "bg-card/60 backdrop-blur-md border-border/30",
      "dark:bg-card/80 dark:border-border/50"
    )}>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          {t("activity_stats")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {activityStats.map((stat, idx) => (
          <div key={idx} className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{stat.label}</span>
              <span className="font-medium text-foreground">
                {stat.value.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")} / {stat.total.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}
              </span>
            </div>
            <Progress
              value={stat.total > 0 ? (stat.value / stat.total) * 100 : 0}
              className="h-2"
            />
          </div>
        ))}

        <div className="pt-4 border-t border-border">
          <div className="grid grid-cols-2 gap-4">
            <div className={cn(
              "text-center p-4 rounded-xl",
              "bg-background/40 dark:bg-background/50"
            )}>
              <Eye className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
              <p className="text-2xl font-bold text-foreground">{invitations.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</p>
              <p className="text-xs text-muted-foreground">{t("invitation_label")}</p>
            </div>
            <div className={cn(
              "text-center p-4 rounded-xl",
              "bg-background/40 dark:bg-background/50"
            )}>
              <CalendarDays className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
              <p className="text-2xl font-bold text-foreground">{pendingReviews.toLocaleString(i18n.language === "fa" ? "fa-IR" : "en-US")}</p>
              <p className="text-xs text-muted-foreground">{t("new_review")}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}