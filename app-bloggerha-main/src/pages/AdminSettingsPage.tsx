import { useState } from "react";
import { Settings, Bell, Shield, Globe, Save, Mail, Phone, Users, Plus, Trash2 } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { AdminDashboardLayout } from "@/components/admin/AdminDashboardLayout";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "react-i18next";

interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "active" | "inactive";
}

const AdminSettingsPage = () => {
  const { t } = useTranslation();
  const [settings, setSettings] = useState({
    platformName: "Bloggerha",
    supportEmail: "support@bloggerha.com",
    supportPhone: "021-12345678",
    notifications: {
      newBlogger: true,
      newBusiness: true,
      newCampaign: true,
      reviews: false,
    },
    security: {
      twoFactor: true,
      loginAlerts: true,
    },
  });

  const [employees, setEmployees] = useState<Employee[]>([
    { id: "1", name: "Ali Ahmadi", email: "ali@bloggerha.com", role: "admin", status: "active" },
    { id: "2", name: "Sara Rezaei", email: "sara@bloggerha.com", role: "support", status: "active" },
  ]);

  const [newEmployee, setNewEmployee] = useState({ name: "", email: "", role: "support" });
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleSave = () => {
    toast.success(t("settings_saved"));
  };

  const handleAddEmployee = () => {
    if (!newEmployee.name || !newEmployee.email) {
      toast.error(t("fill_all_fields"));
      return;
    }

    setEmployees([...employees, {
      id: crypto.randomUUID(),
      ...newEmployee,
      status: "active"
    }]);

    setNewEmployee({ name: "", email: "", role: "support" });
    setIsDialogOpen(false);
    toast.success(t("employee_added"));
  };

  const handleDeleteEmployee = (id: string) => {
    setEmployees(employees.filter(e => e.id !== id));
    toast.success(t("employee_deleted"));
  };

  const toggleEmployeeStatus = (id: string) => {
    setEmployees(employees.map(e =>
      e.id === id ? { ...e, status: e.status === "active" ? "inactive" : "active" } : e
    ));
  };

  return (
    <>
      <Helmet>
        <title>{t("settings")} | {t("admin_dashboard")}</title>
      </Helmet>

      <AdminDashboardLayout title={t("settings")} showBack>
        <div className="max-w-4xl space-y-6">
          {/* General Settings */}
          <div className="p-6 rounded-2xl bg-card/50 border border-border/50">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <Globe className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground">{t("general_settings")}</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  {t("platform_name")}
                </label>
                <Input
                  value={settings.platformName}
                  onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                  className="bg-background/50 border-border/50 focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  <Mail className="w-4 h-4 inline ml-2" />
                  {t("support_email")}
                </label>
                <Input
                  value={settings.supportEmail}
                  onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                  className="bg-background/50 border-border/50 focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  <Phone className="w-4 h-4 inline ml-2" />
                  {t("support_phone")}
                </label>
                <Input
                  value={settings.supportPhone}
                  onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
                  className="bg-background/50 border-border/50 focus:border-primary"
                />
              </div>
            </div>
          </div>

          {/* Employee Management */}
          <div className="p-6 rounded-2xl bg-card/50 border border-border/50">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-chart-1/20 flex items-center justify-center">
                  <Users className="w-5 h-5 text-chart-1" />
                </div>
                <h2 className="text-xl font-bold text-foreground">{t("manage_employees")}</h2>
              </div>

              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="w-4 h-4" />
                    {t("add_employee")}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{t("add_new_employee")}</DialogTitle>
                    <DialogDescription>{t("enter_employee_details")}</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div>
                      <Label>{t("fullname")}</Label>
                      <Input
                        value={newEmployee.name}
                        onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
                        placeholder={t("fullname")}
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label>{t("email")}</Label>
                      <Input
                        type="email"
                        value={newEmployee.email}
                        onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
                        placeholder="email@example.com"
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label>{t("role")}</Label>
                      <Select value={newEmployee.role} onValueChange={(v) => setNewEmployee({ ...newEmployee, role: v })}>
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">{t("admin")}</SelectItem>
                          <SelectItem value="support">{t("support")}</SelectItem>
                          <SelectItem value="editor">{t("editor")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={handleAddEmployee} className="w-full">
                      {t("add")}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="space-y-3">
              {employees.map((employee) => (
                <div key={employee.id} className="flex items-center justify-between p-4 rounded-xl bg-background/50 border border-border/30">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <Users className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{employee.name}</p>
                      <p className="text-sm text-muted-foreground">{employee.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${employee.role === "admin" ? "bg-chart-1/20 text-chart-1" :
                        employee.role === "support" ? "bg-chart-2/20 text-chart-2" :
                          "bg-chart-3/20 text-chart-3"
                      }`}>
                      {employee.role === "admin" ? t("admin") : employee.role === "support" ? t("support") : t("editor")}
                    </span>
                    <Switch
                      checked={employee.status === "active"}
                      onCheckedChange={() => toggleEmployeeStatus(employee.id)}
                    />
                    <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => handleDeleteEmployee(employee.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notification Settings */}
          <div className="p-6 rounded-2xl bg-card/50 border border-border/50">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-chart-2/20 flex items-center justify-center">
                <Bell className="w-5 h-5 text-chart-2" />
              </div>
              <h2 className="text-xl font-bold text-foreground">{t("notifications")}</h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { key: "newBlogger", title: t("new_blogger"), desc: t("new_blogger_notif_desc") },
                { key: "newBusiness", title: t("new_business"), desc: t("new_business_notif_desc") },
                { key: "newCampaign", title: t("new_campaign"), desc: t("new_campaign_notif_desc") },
                { key: "reviews", title: t("new_reviews"), desc: t("new_reviews_notif_desc") },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-4 rounded-xl bg-background/50 hover:bg-primary/5 transition-colors">
                  <div>
                    <p className="text-foreground font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <Switch
                    checked={settings.notifications[item.key as keyof typeof settings.notifications]}
                    onCheckedChange={(checked) => setSettings({
                      ...settings,
                      notifications: { ...settings.notifications, [item.key]: checked }
                    })}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Security Settings */}
          <div className="p-6 rounded-2xl bg-card/50 border border-border/50">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-chart-3/20 flex items-center justify-center">
                <Shield className="w-5 h-5 text-chart-3" />
              </div>
              <h2 className="text-xl font-bold text-foreground">{t("security")}</h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="flex items-center justify-between p-4 rounded-xl bg-background/50 hover:bg-primary/5 transition-colors">
                <div>
                  <p className="text-foreground font-medium">{t("two_factor_auth")}</p>
                  <p className="text-xs text-muted-foreground">{t("two_factor_auth_desc")}</p>
                </div>
                <Switch
                  checked={settings.security.twoFactor}
                  onCheckedChange={(checked) => setSettings({
                    ...settings,
                    security: { ...settings.security, twoFactor: checked }
                  })}
                />
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl bg-background/50 hover:bg-primary/5 transition-colors">
                <div>
                  <p className="text-foreground font-medium">{t("login_alerts")}</p>
                  <p className="text-xs text-muted-foreground">{t("login_alerts_desc")}</p>
                </div>
                <Switch
                  checked={settings.security.loginAlerts}
                  onCheckedChange={(checked) => setSettings({
                    ...settings,
                    security: { ...settings.security, loginAlerts: checked }
                  })}
                />
              </div>
            </div>
          </div>

          {/* Save Button */}
          <Button
            onClick={handleSave}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 text-lg"
          >
            <Save className="w-5 h-5 ml-2" />
            {t("save_settings")}
          </Button>
        </div>
      </AdminDashboardLayout>
    </>
  );
};

export default AdminSettingsPage;