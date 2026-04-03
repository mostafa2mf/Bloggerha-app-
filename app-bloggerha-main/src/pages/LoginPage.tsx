import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { AtSign, Lock, Eye, EyeOff, LogIn, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});

  const { toast } = useToast();
  const { signInWithUsername, user, profile, loading } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user && profile) {
      // Redirect based on status and role
      if (profile.status === "approved") {
        if (profile.isActive) {
          navigate("/splash", { replace: true });
        }
      } else if (profile.status === "pending") {
        navigate("/pending", { replace: true });
      } else if (profile.status === "rejected") {
        navigate("/rejected", { replace: true });
      } else if (profile.status === "blocked") {
        navigate("/blocked", { replace: true });
      }
    }
  }, [user, profile, loading, navigate]);

  const validateForm = (): boolean => {
    const newErrors: { username?: string; password?: string } = {};

    if (!username.trim()) {
      newErrors.username = "نام کاربری الزامی است";
    } else if (username.trim().length < 3) {
      newErrors.username = "نام کاربری باید حداقل ۳ کاراکتر باشد";
    }

    if (!password) {
      newErrors.password = "رمز عبور الزامی است";
    } else if (password.length < 8) {
      newErrors.password = "رمز عبور باید حداقل ۸ کاراکتر باشد";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await signInWithUsername(username.trim(), password);

      if (error) {
        toast({
          title: "خطا در ورود",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      // Success - navigation will happen via useEffect
      toast({
        title: "ورود موفق",
        description: "در حال انتقال...",
      });

      // Navigate to splash for loading experience
      navigate("/splash", { replace: true });
    } catch (err) {
      toast({
        title: "خطا",
        description: err instanceof Error ? err.message : "خطای ناشناخته",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUsernameChange = (value: string) => {
    // Only allow valid username characters
    const cleaned = value.toLowerCase().replace(/[^a-z0-9_]/g, "");
    setUsername(cleaned);
    if (errors.username) {
      setErrors((prev) => ({ ...prev, username: undefined }));
    }
  };

  return (
    <>
      <Helmet>
        <title>ورود | بلاگرها</title>
        <meta name="description" content="ورود به حساب کاربری در پلتفرم بلاگرها" />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />

        <main className="pt-24 pb-16">
          <div className="container mx-auto px-4">
            <div className="max-w-md mx-auto">
              {/* Card */}
              <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl p-8 shadow-xl">
                {/* Header */}
                <div className="text-center mb-8">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <LogIn className="w-8 h-8 text-primary" />
                  </div>
                  <h1 className="text-2xl font-bold text-foreground mb-2">
                    ورود به حساب کاربری
                  </h1>
                  <p className="text-muted-foreground text-sm">
                    برای دسترسی به پنل خود وارد شوید
                  </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  {/* Username */}
                  <div className="space-y-2">
                    <Label htmlFor="username" className="text-foreground/80 flex items-center gap-2">
                      <AtSign className="w-4 h-4 text-primary" />
                      نام کاربری
                    </Label>
                    <Input
                      id="username"
                      type="text"
                      value={username}
                      onChange={(e) => handleUsernameChange(e.target.value)}
                      className={`bg-background/50 border-primary/20 focus:border-primary ${errors.username ? "border-destructive" : ""}`}
                      placeholder="نام کاربری خود را وارد کنید"
                      dir="ltr"
                      autoComplete="username"
                      autoFocus
                    />
                    {errors.username && (
                      <p className="text-xs text-destructive">{errors.username}</p>
                    )}
                  </div>

                  {/* Password */}
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-foreground/80 flex items-center gap-2">
                      <Lock className="w-4 h-4 text-primary" />
                      رمز عبور
                    </Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (errors.password) {
                            setErrors((prev) => ({ ...prev, password: undefined }));
                          }
                        }}
                        className={`bg-background/50 border-primary/20 focus:border-primary pl-10 ${errors.password ? "border-destructive" : ""}`}
                        placeholder="رمز عبور خود را وارد کنید"
                        dir="ltr"
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-xs text-destructive">{errors.password}</p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    size="lg"
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-primary to-primary/80 text-primary-foreground hover:from-primary/90 hover:to-primary/70 shadow-lg shadow-primary/30 rounded-xl font-semibold"
                  >
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    ) : (
                      <>
                        <LogIn className="w-5 h-5 ml-2" />
                        ورود
                      </>
                    )}
                  </Button>
                </form>

                {/* Divider */}
                <div className="relative my-8">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border/50"></div>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card/50 px-2 text-muted-foreground">یا</span>
                  </div>
                </div>

                {/* Register Links */}
                <div className="space-y-3">
                  <p className="text-center text-sm text-muted-foreground mb-4">
                    حساب کاربری ندارید؟
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <Link to="/register/blogger">
                      <Button
                        variant="outline"
                        className="w-full border-primary/30 hover:bg-primary/10"
                      >
                        <UserPlus className="w-4 h-4 ml-2" />
                        ثبت‌نام بلاگر
                      </Button>
                    </Link>
                    <Link to="/register/business">
                      <Button
                        variant="outline"
                        className="w-full border-primary/30 hover:bg-primary/10"
                      >
                        <UserPlus className="w-4 h-4 ml-2" />
                        ثبت‌نام بیزینس
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default LoginPage;
