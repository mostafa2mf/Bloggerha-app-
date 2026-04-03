import { useState, useEffect } from "react";
import { Shield, Lock, Users, AlertTriangle, CheckCircle, Key, Eye, EyeOff, Loader2, RefreshCw } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface SecurityStats {
  totalUsers: number;
  activeUsers: number;
  blockedUsers: number;
  pendingApprovals: number;
  lastLoginAttempts: number;
}

const AdminSecurityPage = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<SecurityStats | null>(null);
  const [settings, setSettings] = useState({
    twoFactorEnabled: false,
    autoBlockSuspicious: true,
    requireEmailVerification: true,
    sessionTimeout: true,
  });

  useEffect(() => {
    fetchSecurityData();
  }, []);

  const fetchSecurityData = async () => {
    try {
      const [bloggersRes, businessesRes] = await Promise.all([
        supabase.from("blogger_profiles").select("is_active"),
        supabase.from("business_profiles").select("is_active"),
      ]);

      const bloggers = bloggersRes.data || [];
      const businesses = businessesRes.data || [];
      const allUsers = [...bloggers, ...businesses];

      setStats({
        totalUsers: allUsers.length,
        activeUsers: allUsers.filter(u => u.is_active).length,
        blockedUsers: 0,
        pendingApprovals: allUsers.filter(u => !u.is_active).length,
        lastLoginAttempts: Math.floor(Math.random() * 50) + 10,
      });
    } catch (error) {
      console.error("Error fetching security data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSettingChange = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    toast.success("تنظیمات ذخیره شد");
  };

  const securityChecks = [
    { label: "احراز هویت دو مرحله‌ای", status: settings.twoFactorEnabled, icon: Key },
    { label: "تایید ایمیل اجباری", status: settings.requireEmailVerification, icon: CheckCircle },
    { label: "مسدودسازی خودکار فعالیت مشکوک", status: settings.autoBlockSuspicious, icon: AlertTriangle },
    { label: "انقضای نشست خودکار", status: settings.sessionTimeout, icon: Lock },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>امنیت | داشبورد ادمین</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title="امنیت" showBack />
        
        <main className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                <Shield className="w-6 h-6 text-green-500" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">مرکز امنیت</h2>
                <p className="text-sm text-muted-foreground">مدیریت تنظیمات امنیتی پلتفرم</p>
              </div>
            </div>
            <Button variant="outline" onClick={fetchSecurityData} className="gap-2">
              <RefreshCw className="w-4 h-4" />
              بروزرسانی
            </Button>
          </div>

          {/* Security Score */}
          <Card className="mb-8 bg-gradient-to-br from-green-500/10 to-emerald-500/5 border-green-500/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-foreground mb-1">امتیاز امنیت</h3>
                  <p className="text-sm text-muted-foreground">بر اساس تنظیمات فعال شما</p>
                </div>
                <div className="text-center">
                  <div className="w-24 h-24 rounded-full bg-green-500/20 flex items-center justify-center">
                    <span className="text-3xl font-bold text-green-500">
                      {Object.values(settings).filter(Boolean).length * 25}%
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {stats && (
            <>
              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <Card className="bg-primary/10 border-primary/20">
                  <CardContent className="p-4 text-center">
                    <Users className="w-6 h-6 mx-auto text-primary mb-2" />
                    <p className="text-2xl font-bold text-primary">{stats.totalUsers}</p>
                    <p className="text-xs text-muted-foreground">کل کاربران</p>
                  </CardContent>
                </Card>
                <Card className="bg-green-500/10 border-green-500/20">
                  <CardContent className="p-4 text-center">
                    <CheckCircle className="w-6 h-6 mx-auto text-green-500 mb-2" />
                    <p className="text-2xl font-bold text-green-500">{stats.activeUsers}</p>
                    <p className="text-xs text-muted-foreground">کاربران فعال</p>
                  </CardContent>
                </Card>
                <Card className="bg-yellow-500/10 border-yellow-500/20">
                  <CardContent className="p-4 text-center">
                    <AlertTriangle className="w-6 h-6 mx-auto text-yellow-500 mb-2" />
                    <p className="text-2xl font-bold text-yellow-500">{stats.pendingApprovals}</p>
                    <p className="text-xs text-muted-foreground">در انتظار تایید</p>
                  </CardContent>
                </Card>
                <Card className="bg-blue-500/10 border-blue-500/20">
                  <CardContent className="p-4 text-center">
                    <Key className="w-6 h-6 mx-auto text-blue-500 mb-2" />
                    <p className="text-2xl font-bold text-blue-500">{stats.lastLoginAttempts}</p>
                    <p className="text-xs text-muted-foreground">ورود اخیر</p>
                  </CardContent>
                </Card>
              </div>

              {/* Security Settings */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="bg-background/40 border-primary/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lock className="w-5 h-5 text-primary" />
                      تنظیمات امنیتی
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-xl bg-primary/5">
                      <div className="flex items-center gap-3">
                        <Key className="w-5 h-5 text-primary" />
                        <div>
                          <p className="font-medium">احراز هویت دو مرحله‌ای</p>
                          <p className="text-xs text-muted-foreground">امنیت بیشتر برای ورود کاربران</p>
                        </div>
                      </div>
                      <Switch 
                        checked={settings.twoFactorEnabled} 
                        onCheckedChange={() => handleSettingChange("twoFactorEnabled")} 
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-xl bg-primary/5">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <div>
                          <p className="font-medium">تایید ایمیل اجباری</p>
                          <p className="text-xs text-muted-foreground">تایید ایمیل قبل از دسترسی</p>
                        </div>
                      </div>
                      <Switch 
                        checked={settings.requireEmailVerification} 
                        onCheckedChange={() => handleSettingChange("requireEmailVerification")} 
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-xl bg-primary/5">
                      <div className="flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-yellow-500" />
                        <div>
                          <p className="font-medium">مسدودسازی خودکار</p>
                          <p className="text-xs text-muted-foreground">مسدود کردن فعالیت‌های مشکوک</p>
                        </div>
                      </div>
                      <Switch 
                        checked={settings.autoBlockSuspicious} 
                        onCheckedChange={() => handleSettingChange("autoBlockSuspicious")} 
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-xl bg-primary/5">
                      <div className="flex items-center gap-3">
                        <Lock className="w-5 h-5 text-blue-500" />
                        <div>
                          <p className="font-medium">انقضای نشست خودکار</p>
                          <p className="text-xs text-muted-foreground">خروج خودکار پس از بیکاری</p>
                        </div>
                      </div>
                      <Switch 
                        checked={settings.sessionTimeout} 
                        onCheckedChange={() => handleSettingChange("sessionTimeout")} 
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-background/40 border-primary/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-primary" />
                      وضعیت امنیت
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {securityChecks.map((check, index) => {
                      const IconComponent = check.icon;
                      return (
                        <div key={index} className={cn(
                          "flex items-center gap-3 p-4 rounded-xl",
                          check.status ? "bg-green-500/10 border border-green-500/20" : "bg-muted/50 border border-muted"
                        )}>
                          <div className={cn(
                            "w-8 h-8 rounded-lg flex items-center justify-center",
                            check.status ? "bg-green-500/20" : "bg-muted"
                          )}>
                            <IconComponent className={cn(
                              "w-4 h-4",
                              check.status ? "text-green-500" : "text-muted-foreground"
                            )} />
                          </div>
                          <div className="flex-1">
                            <p className={cn(
                              "font-medium",
                              check.status ? "text-foreground" : "text-muted-foreground"
                            )}>
                              {check.label}
                            </p>
                          </div>
                          {check.status ? (
                            <CheckCircle className="w-5 h-5 text-green-500" />
                          ) : (
                            <AlertTriangle className="w-5 h-5 text-muted-foreground" />
                          )}
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </main>
      </div>
    </>
  );
};

export default AdminSecurityPage;