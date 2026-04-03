import { useState, useEffect } from "react";
import { Star, Quote } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

const TestimonialsSection = () => {
  const { t, i18n } = useTranslation();
  const [currentIndex, setCurrentIndex] = useState(0);
  const { ref, isVisible } = useScrollAnimation();
  const isPersian = i18n.language === "fa";

  const testimonials = [
    {
      name: isPersian ? "سارا احمدی" : "Sara Ahmadi",
      role: isPersian ? "بلاگر مد و فشن" : "Fashion Blogger",
      avatar: isPersian ? "س" : "S",
      content: isPersian ? "بلاگرها بهترین پلتفرمی بود که برای همکاری با برندها پیدا کردم." : "Bloggerha was the best platform I found for collaborating with brands.",
      rating: 5,
    },
    {
      name: isPersian ? "علی رضایی" : "Ali Rezaei",
      role: isPersian ? "مدیر بازاریابی" : "Marketing Manager",
      avatar: isPersian ? "ع" : "A",
      content: isPersian ? "پیدا کردن اینفلوئنسر مناسب با بلاگرها خیلی ساده شده." : "Finding the right influencer has become very easy with Bloggerha.",
      rating: 5,
    },
    {
      name: isPersian ? "نازنین کریمی" : "Nazanin Karimi",
      role: isPersian ? "بلاگر سفر" : "Travel Blogger",
      avatar: isPersian ? "ن" : "N",
      content: isPersian ? "داشبورد حرفه‌ای و امکان مدیریت همکاری‌ها واقعاً عالیه!" : "The professional dashboard and collaboration management are truly great!",
      rating: 5,
    },
  ];

  // Auto-slide
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  return (
    <section ref={ref} className="py-20 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-muted/10 to-transparent" />

      <div className={cn(
        "container mx-auto px-4 relative z-10 transition-all duration-700",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
      )}>
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            {t("user_testimonials")}
          </h2>
          <p className="text-muted-foreground text-sm">
            {t("testimonials_subtitle")}
          </p>
        </div>

        {/* Testimonials Cards */}
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-3 gap-4">
            {testimonials.map((item, index) => (
              <div
                key={index}
                className={cn(
                  "bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl p-6 transition-all duration-500",
                  currentIndex === index && "border-primary/30 bg-primary/5 scale-105"
                )}
              >
                <Quote className="w-6 h-6 text-primary/40 mb-3" />
                <p className="text-foreground/80 text-sm leading-relaxed mb-4">
                  "{item.content}"
                </p>

                <div className="flex items-center gap-1 mb-3">
                  {[...Array(item.rating)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-primary text-primary" />
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                    <span className="text-primary-foreground font-bold text-sm">
                      {item.avatar}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground text-sm">{item.name}</h4>
                    <p className="text-xs text-muted-foreground">{item.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Dots */}
          <div className="flex items-center justify-center gap-2 mt-8">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={cn(
                  "w-2 h-2 rounded-full transition-all",
                  index === currentIndex ? "w-6 bg-primary" : "bg-primary/30"
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
