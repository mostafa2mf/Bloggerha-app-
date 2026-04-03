import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";

const ContactSection = () => {
  const { i18n } = useTranslation();
  const { toast } = useToast();

  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = i18n.language === "fa" ? "نام ضروری است" : "Name is required";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = i18n.language === "fa" ? "ایمیل نامعتبر است" : "Invalid email";
    if (!form.message.trim() || form.message.trim().length < 10)
      e.message = i18n.language === "fa" ? "پیام حداقل ۱۰ کاراکتر" : "Message must be 10+ chars";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) {
      toast({
        title: i18n.language === "fa" ? "خطا در اعتبارسنجی" : "Validation error",
        description: i18n.language === "fa" ? "لطفاً فیلدها را بررسی کنید" : "Please check the fields",
        variant: "destructive",
      });
      return;
    }
    setLoading(true);
    try {
      // Backend-ready (UI-only now):
      // await fetch("/api/contact", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(form),
      // });
      toast({
        title: i18n.language === "fa" ? "ارسال شد" : "Sent",
        description:
          i18n.language === "fa"
            ? "پیام شما با موفقیت ثبت شد. به زودی با شما تماس می‌گیریم."
            : "Your message was submitted. We'll get back to you soon.",
      });
      setForm({ name: "", email: "", message: "" });
    } catch {
      toast({
        title: i18n.language === "fa" ? "خطا" : "Error",
        description:
          i18n.language === "fa"
            ? "در حال حاضر امکان ارسال واقعی فعال نیست."
            : "Submission is not active right now.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto glass rounded-3xl p-6 md:p-8 border-primary/20">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Mail className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-xl md:text-2xl font-extrabold gold-text">
              {i18n.language === "fa" ? "تماس با ما" : "Contact Us"}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="space-y-2">
              <Label htmlFor="name">{i18n.language === "fa" ? "نام" : "Name"}</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={`bg-background/50 border-primary/20 ${errors.name ? "border-destructive" : ""}`}
                placeholder={i18n.language === "fa" ? "نام شما" : "Your name"}
              />
              {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">{i18n.language === "fa" ? "ایمیل" : "Email"}</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={`bg-background/50 border-primary/20 ${errors.email ? "border-destructive" : ""}`}
                placeholder="email@example.com"
                dir="ltr"
              />
              {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">{i18n.language === "fa" ? "پیام" : "Message"}</Label>
              <Textarea
                id="message"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className={`bg-background/50 border-primary/20 min-h-[120px] ${errors.message ? "border-destructive" : ""}`}
                placeholder={i18n.language === "fa" ? "متن پیام شما..." : "Write your message..."}
              />
              {errors.message && <p className="text-xs text-destructive">{errors.message}</p>}
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-primary to-primary/80 text-primary-foreground hover:from-primary/90 hover:to-primary/70 shadow-lg shadow-primary/30 rounded-xl font-semibold"
            >
              {i18n.language === "fa" ? "ارسال پیام" : "Send Message"}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;


