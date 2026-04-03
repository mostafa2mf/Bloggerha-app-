import { useTranslation } from "react-i18next";
import { Search, Handshake, Rocket } from "lucide-react";

const steps = [
  {
    icon: Search,
    titleFa: "۱) کشف و انتخاب",
    descFa: "بلاگرها و کمپین‌ها را پیدا کنید و مناسب‌ترین را انتخاب کنید.",
    titleEn: "1) Discover",
    descEn: "Find bloggers and campaigns that fit your goals.",
  },
  {
    icon: Handshake,
    titleFa: "۲) هماهنگی و همکاری",
    descFa: "شرایط همکاری را تعیین کنید و توافق را نهایی کنید.",
    titleEn: "2) Collaborate",
    descEn: "Align on terms and finalize your partnership.",
  },
  {
    icon: Rocket,
    titleFa: "۳) اجرای کمپین",
    descFa: "کمپین را اجرا کنید و نتایج را دنبال کنید.",
    titleEn: "3) Launch",
    descEn: "Run your campaign and track performance.",
  },
];

const HowItWorksSection = () => {
  const { i18n } = useTranslation();

  return (
    <section className="py-16 md:py-24" id="how-it-works">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl md:text-3xl font-extrabold mb-10 text-center gold-text">
          {i18n.language === "fa" ? "چطور کار می‌کند؟" : "How it Works"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((s, i) => (
            <div key={i} className="glass rounded-2xl p-6 border-primary/20 card-hover">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <s.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-bold mb-2">
                {i18n.language === "fa" ? s.titleFa : s.titleEn}
              </h3>
              <p className="text-sm text-muted-foreground">
                {i18n.language === "fa" ? s.descFa : s.descEn}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;


