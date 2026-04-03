import React, { useState } from "react";
import {
  User,
  Instagram,
  Phone,
  Users,
  Lock,
  Eye,
  EyeOff,
  Shield,
  Clock,
  CreditCard,
  AtSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth, BloggerSignupData } from "@/contexts/AuthContext";
import { FOLLOWER_RANGE_OPTIONS } from "@/integrations/supabase/types";
import { z } from "zod";

// =====================================================
// VALIDATION HELPERS
// =====================================================

// Iranian National ID Validator
const validateIranianNationalId = (code: string): boolean => {
  const cleanCode = code.replace(/\D/g, "");
  if (cleanCode.length !== 10) return false;
  if (/^(\d)\1{9}$/.test(cleanCode)) return false; // All same digits
  
  const check = parseInt(cleanCode[9]);
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleanCode[i]) * (10 - i);
  }
  const remainder = sum % 11;
  return (remainder < 2 && check === remainder) || (remainder >= 2 && check === 11 - remainder);
};

// Iranian Phone Validator
const validateIranianPhone = (phone: string): boolean => {
  const cleanPhone = phone.replace(/\D/g, "");
  return /^09\d{9}$/.test(cleanPhone);
};

// Username Validator
const validateUsername = (username: string): boolean => {
  const clean = username.trim().toLowerCase();
  return /^[a-z][a-z0-9_]{2,29}$/.test(clean);
};

// Schema
const bloggerRegisterSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "نام باید حداقل ۲ کاراکتر باشد")
    .max(50, "نام نباید بیشتر از ۵۰ کاراکتر باشد"),
  lastName: z
    .string()
    .trim()
    .min(2, "نام خانوادگی باید حداقل ۲ کاراکتر باشد")
    .max(50, "نام خانوادگی نباید بیشتر از ۵۰ کاراکتر باشد"),
  username: z
    .string()
    .trim()
    .min(3, "نام کاربری باید حداقل ۳ کاراکتر باشد")
    .max(30, "نام کاربری نباید بیشتر از ۳۰ کاراکتر باشد")
    .refine(validateUsername, "نام کاربری باید با حرف انگلیسی شروع شود و فقط شامل حروف، اعداد و _ باشد"),
  nationalId: z
    .string()
    .trim()
    .length(10, "کد ملی باید ۱۰ رقم باشد")
    .refine(validateIranianNationalId, "کد ملی معتبر نیست"),
  password: z
    .string()
    .min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد")
    .max(128, "رمز عبور نباید بیشتر از ۱۲۸ کاراکتر باشد")
    .regex(/[A-Z]/, "رمز عبور باید حداقل یک حرف بزرگ انگلیسی داشته باشد")
    .regex(/[0-9]/, "رمز عبور باید حداقل یک عدد داشته باشد"),
  phone: z
    .string()
    .trim()
    .refine(validateIranianPhone, "شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد"),
  instagramLink: z
    .string()
    .trim()
    .max(200, "لینک اینستاگرام نباید بیشتر از ۲۰۰ کاراکتر باشد")
    .optional()
    .or(z.literal("")),
  followersRange: z
    .string()
    .min(1, "انتخاب بازه فالوور الزامی است"),
});

// =====================================================
// COMPONENT
// =====================================================
const BloggerRegisterForm = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    username: "",
    nationalId: "",
    password: "",
    phone: "",
    instagramLink: "",
    followersRange: "",
  });

  const { toast } = useToast();
  const { signUp } = useAuth();

  // Normalize Persian/Arabic digits to English
  const normalizeDigits = (value: string): string => {
    return value
      .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d).toString())
      .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d).toString());
  };

  const handleInputChange = (field: string, value: string) => {
    let processed = value;

    if (field === "phone" || field === "nationalId") {
      processed = normalizeDigits(value).replace(/\D/g, "");
    } else if (field === "username") {
      processed = value.toLowerCase().replace(/[^a-z0-9_]/g, "");
    }

    setFormData((prev) => ({ ...prev, [field]: processed }));

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateForm = (): boolean => {
    try {
      bloggerRegisterSchema.parse(formData);
      setErrors({});
      return true;
    } catch (err) {
      if (err instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        err.errors.forEach((error) => {
          if (error.path[0]) {
            newErrors[error.path[0] as string] = error.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast({
        title: "خطا در اعتبارسنجی",
        description: "لطفاً فیلدهای فرم را بررسی کنید",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const profileData: BloggerSignupData = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        username: formData.username.trim().toLowerCase(),
        nationalId: formData.nationalId.trim(),
        phone: normalizeDigits(formData.phone).replace(/\D/g, ""),
        instagramLink: formData.instagramLink.trim() || undefined,
        followersRange: formData.followersRange,
      };

      const { error } = await signUp("blogger", formData.password, profileData);

      if (error) {
        toast({
          title: "خطا در ثبت‌نام",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      setIsSubmitted(true);
      toast({
        title: "ثبت‌نام موفق",
        description: "درخواست شما با موفقیت ثبت شد.",
      });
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

  // Success state
  if (isSubmitted) {
    return (
      <div className="text-center py-12" data-testid="blogger-register-success">
        <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-amber-500/30 to-amber-500/10 flex items-center justify-center">
          <Clock className="w-12 h-12 text-amber-500" />
        </div>
        <h3 className="text-2xl font-bold text-foreground mb-3">
          درخواست شما با موفقیت ثبت شد
        </h3>
        <p className="text-muted-foreground mb-4">
          تا ۲۴ ساعت آینده درخواست شما بررسی می‌شود.
        </p>
        <p className="text-sm text-muted-foreground">
          پس از تأیید، می‌توانید وارد پنل کاربری خود شوید.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate data-testid="blogger-register-form">
      {/* Security Badge */}
      <div className="flex items-center justify-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
        <Shield className="w-5 h-5 text-emerald-500" />
        <span className="text-sm text-emerald-600 font-medium">
          فرم امن با رمزنگاری SSL
        </span>
      </div>

      {/* Follower Requirement Notice */}
      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center">
        <p className="text-sm text-amber-600 font-medium">
          ثبت‌نام بلاگر فقط برای افرادی با حداقل ۱۵۰ هزار دنبال‌کننده امکان‌پذیر است.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* First Name */}
        <div className="space-y-2">
          <Label htmlFor="firstName" className="text-foreground/80 flex items-center gap-2">
            <User className="w-4 h-4 text-primary" />
            نام *
          </Label>
          <Input
            id="firstName"
            data-testid="blogger-firstname-input"
            required
            maxLength={50}
            value={formData.firstName}
            onChange={(e) => handleInputChange("firstName", e.target.value)}
            className={`bg-background/50 border-primary/20 focus:border-primary ${errors.firstName ? "border-destructive" : ""}`}
            placeholder="نام"
          />
          {errors.firstName && <p className="text-xs text-destructive">{errors.firstName}</p>}
        </div>

        {/* Last Name */}
        <div className="space-y-2">
          <Label htmlFor="lastName" className="text-foreground/80 flex items-center gap-2">
            <User className="w-4 h-4 text-primary" />
            نام خانوادگی *
          </Label>
          <Input
            id="lastName"
            data-testid="blogger-lastname-input"
            required
            maxLength={50}
            value={formData.lastName}
            onChange={(e) => handleInputChange("lastName", e.target.value)}
            className={`bg-background/50 border-primary/20 focus:border-primary ${errors.lastName ? "border-destructive" : ""}`}
            placeholder="نام خانوادگی"
          />
          {errors.lastName && <p className="text-xs text-destructive">{errors.lastName}</p>}
        </div>

        {/* Username */}
        <div className="space-y-2">
          <Label htmlFor="username" className="text-foreground/80 flex items-center gap-2">
            <AtSign className="w-4 h-4 text-primary" />
            نام کاربری *
          </Label>
          <Input
            id="username"
            data-testid="blogger-username-input"
            required
            maxLength={30}
            value={formData.username}
            onChange={(e) => handleInputChange("username", e.target.value)}
            className={`bg-background/50 border-primary/20 focus:border-primary ${errors.username ? "border-destructive" : ""}`}
            placeholder="username"
            dir="ltr"
          />
          {errors.username && <p className="text-xs text-destructive">{errors.username}</p>}
        </div>

        {/* National ID */}
        <div className="space-y-2">
          <Label htmlFor="nationalId" className="text-foreground/80 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-primary" />
            کد ملی *
          </Label>
          <Input
            id="nationalId"
            data-testid="blogger-nationalid-input"
            required
            maxLength={10}
            value={formData.nationalId}
            onChange={(e) => handleInputChange("nationalId", e.target.value)}
            className={`bg-background/50 border-primary/20 focus:border-primary ${errors.nationalId ? "border-destructive" : ""}`}
            placeholder="۱۲۳۴۵۶۷۸۹۰"
            dir="ltr"
          />
          {errors.nationalId && <p className="text-xs text-destructive">{errors.nationalId}</p>}
        </div>

        {/* Password */}
        <div className="space-y-2">
          <Label htmlFor="password" className="text-foreground/80 flex items-center gap-2">
            <Lock className="w-4 h-4 text-primary" />
            رمز عبور *
          </Label>
          <div className="relative">
            <Input
              id="password"
              data-testid="blogger-password-input"
              type={showPassword ? "text" : "password"}
              required
              maxLength={128}
              value={formData.password}
              onChange={(e) => handleInputChange("password", e.target.value)}
              className={`bg-background/50 border-primary/20 focus:border-primary pl-10 ${errors.password ? "border-destructive" : ""}`}
              placeholder="حداقل ۸ کاراکتر با حرف بزرگ و عدد"
              dir="ltr"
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
          {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
        </div>

        {/* Phone */}
        <div className="space-y-2">
          <Label htmlFor="phone" className="text-foreground/80 flex items-center gap-2">
            <Phone className="w-4 h-4 text-primary" />
            شماره موبایل *
          </Label>
          <Input
            id="phone"
            data-testid="blogger-phone-input"
            type="tel"
            required
            maxLength={11}
            value={formData.phone}
            onChange={(e) => handleInputChange("phone", e.target.value)}
            className={`bg-background/50 border-primary/20 focus:border-primary ${errors.phone ? "border-destructive" : ""}`}
            placeholder="۰۹۱۲۳۴۵۶۷۸۹"
            dir="ltr"
          />
          {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
        </div>

        {/* Instagram Link */}
        <div className="space-y-2">
          <Label htmlFor="instagramLink" className="text-foreground/80 flex items-center gap-2">
            <Instagram className="w-4 h-4 text-primary" />
            لینک اینستاگرام
          </Label>
          <Input
            id="instagramLink"
            data-testid="blogger-instagram-input"
            maxLength={200}
            value={formData.instagramLink}
            onChange={(e) => handleInputChange("instagramLink", e.target.value)}
            className="bg-background/50 border-primary/20 focus:border-primary"
            placeholder="https://instagram.com/username"
            dir="ltr"
          />
        </div>

        {/* Followers Range */}
        <div className="space-y-2">
          <Label className="text-foreground/80 flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            بازه تعداد فالوور *
          </Label>
          <Select
            value={formData.followersRange}
            onValueChange={(value) => {
              setFormData((prev) => ({ ...prev, followersRange: value }));
              if (errors.followersRange) {
                setErrors((prev) => ({ ...prev, followersRange: "" }));
              }
            }}
          >
            <SelectTrigger 
              className={`bg-background/50 border-primary/20 focus:border-primary ${errors.followersRange ? "border-destructive" : ""}`}
              data-testid="blogger-followers-select"
            >
              <SelectValue placeholder="انتخاب کنید" />
            </SelectTrigger>
            <SelectContent>
              {FOLLOWER_RANGE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.followersRange && <p className="text-xs text-destructive">{errors.followersRange}</p>}
        </div>
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        size="lg"
        disabled={isLoading}
        data-testid="blogger-submit-btn"
        className="w-full bg-gradient-to-r from-primary to-primary/80 text-primary-foreground hover:from-primary/90 hover:to-primary/70 shadow-lg shadow-primary/30 rounded-xl font-semibold"
      >
        {isLoading ? (
          <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
        ) : (
          <>
            <Shield className="w-5 h-5 ml-2" />
            ثبت‌نام امن بلاگر
          </>
        )}
      </Button>

      <p className="text-xs text-center text-muted-foreground">
        با ثبت‌نام، شما{" "}
        <a href="#" className="text-primary hover:underline">
          قوانین و مقررات
        </a>{" "}
        را می‌پذیرید.
      </p>
    </form>
  );
};

export default BloggerRegisterForm;
