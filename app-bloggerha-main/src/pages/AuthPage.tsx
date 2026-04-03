import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, User, LogIn } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Helmet } from "react-helmet-async";
import { z } from "zod";
import { useTranslation } from "react-i18next";

const AuthPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const loginSchema = z.object({
    email: z.string().email(t("email_error")),
    password: z.string().min(6, t("password_min_error")),
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const validated = loginSchema.parse(formData);
      const { error } = await signIn(validated.email, validated.password);

      if (error) {
        if (error.message.includes("Invalid login")) {
          toast.error(t("invalid_credentials"));
        } else if (error.message.includes("Email not confirmed")) {
          toast.error(t("email_not_confirmed"));
        } else {
          toast.error(t("login_error") + error.message);
        }
      } else {
        toast.success(t("login_success"));
        navigate("/");
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        toast.error(err.errors[0].message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>{t("login")} | {t("app_name")}</title>
        <meta name="description" content={t("login")} />
      </Helmet>
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        {/* Background Effects */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        </div>

        <div className="w-full max-w-md relative z-10">
          {/* Logo */}
          <Link to="/" className="flex items-center justify-center gap-3 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary via-primary/80 to-primary/60 flex items-center justify-center shadow-lg shadow-primary/30">
              <span className="text-primary-foreground font-bold text-2xl">B</span>
            </div>
            <span className="text-3xl font-bold bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
              {t("app_name")}
            </span>
          </Link>

          {/* Auth Card */}
          <div className="bg-background/40 backdrop-blur-xl border border-primary/20 rounded-3xl p-8 shadow-2xl">
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-background/40 border border-primary/20 p-1 rounded-xl mb-6">
                <TabsTrigger
                  value="login"
                  className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg"
                >
                  {t("login")}
                </TabsTrigger>
                <TabsTrigger
                  value="register"
                  className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg"
                >
                  {t("register")}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      {t("email")}
                    </label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="email@example.com"
                      className="bg-background/50 border-primary/30 focus:border-primary"
                      dir="ltr"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <Lock className="w-4 h-4" />
                      {t("password")}
                    </label>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder="••••••••"
                        className="bg-background/50 border-primary/30 focus:border-primary px-10"
                        dir="ltr"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 text-lg mt-6"
                  >
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    ) : (
                      <>
                        <LogIn className="w-5 h-5 ml-2" />
                        {t("login")}
                      </>
                    )}
                  </Button>
                </form>

                {/* Quick Test Accounts */}
                <div className="mt-6 pt-6 border-t border-primary/20">
                  <p className="text-xs text-muted-foreground text-center mb-3">ورود سریع برای تست:</p>
                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="border-primary/30 text-xs"
                      onClick={() => setFormData({ email: "admin@test.com", password: "admin123" })}
                    >
                      {t("admin")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="border-primary/30 text-xs"
                      onClick={() => setFormData({ email: "blogger@test.com", password: "blogger123" })}
                    >
                      {t("blogger_label")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="border-primary/30 text-xs"
                      onClick={() => setFormData({ email: "business@test.com", password: "business123" })}
                    >
                      {t("brand_label")}
                    </Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="register">
                <div className="space-y-4">
                  <p className="text-center text-muted-foreground mb-4">
                    {t("select_account_type")}
                  </p>

                  <Link to="/register/blogger">
                    <Button
                      variant="outline"
                      className="w-full py-6 border-primary/30 text-foreground hover:bg-primary/10 hover:border-primary mb-3"
                    >
                      <User className="w-5 h-5 ml-2" />
                      {t("register_as_blogger")}
                    </Button>
                  </Link>

                  <Link to="/register/business">
                    <Button
                      variant="outline"
                      className="w-full py-6 border-primary/30 text-foreground hover:bg-primary/10 hover:border-primary"
                    >
                      <User className="w-5 h-5 ml-2" />
                      {t("register_as_business")}
                    </Button>
                  </Link>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Back to Home */}
          <div className="text-center mt-6">
            <Link to="/" className="text-muted-foreground hover:text-primary transition-colors">
              {t("back_to_home")}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default AuthPage;
