import { useTranslation } from "react-i18next";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    qFa: "آیا ثبت‌نام رایگان است؟",
    aFa: "بله، ثبت‌نام اولیه برای بلاگرها و بیزینس‌ها رایگان است.",
    qEn: "Is registration free?",
    aEn: "Yes, initial registration for bloggers and businesses is free.",
  },
  {
    qFa: "آیا نیاز به تایید ادمین است؟",
    aFa: "در فاز بعدی، تایید ادمین برای دسترسی کامل در نظر گرفته می‌شود.",
    qEn: "Is admin approval required?",
    aEn: "In a future phase, admin approval will be required for full access.",
  },
  {
    qFa: "آیا پنل ادمین وجود دارد؟",
    aFa: "خیر، فعلاً هیچ UI یا مسیر ادمینی وجود ندارد.",
    qEn: "Is there an admin panel?",
    aEn: "No. Currently there is no admin UI or routes.",
  },
];

const FAQSection = () => {
  const { i18n } = useTranslation();

  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl md:text-3xl font-extrabold mb-8 text-center gold-text">
          {i18n.language === "fa" ? "سؤالات متداول" : "FAQ"}
        </h2>

        <div className="max-w-3xl mx-auto glass rounded-2xl p-4 md:p-6 border-primary/20">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((f, i) => (
              <AccordionItem key={i} value={`item-${i}`}>
                <AccordionTrigger>
                  {i18n.language === "fa" ? f.qFa : f.qEn}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {i18n.language === "fa" ? f.aFa : f.aEn}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;


