import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import StatsStrip from "@/components/StatsStrip";
import HowItWorksSection from "@/components/HowItWorksSection";
import AboutSection from "@/components/AboutSection";
import FAQSection from "@/components/FAQSection";
import ContactSection from "@/components/ContactSection";
import FeaturesSection from "@/components/FeaturesSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import Footer from "@/components/Footer";
import FloatingChat from "@/components/FloatingChat";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";

const Index = () => {
  const { t } = useTranslation();

  return (
    <>
      <Helmet>
        <title>{t("app_name")} | {t("platform_desc")}</title>
        <meta name="description" content={t("footer_brand_desc")} />
      </Helmet>
      <div className="min-h-screen bg-background">
        <Header />
        <main>
          <HeroSection />
          <div className="mt-4 md:mt-0">
            <StatsStrip />
          </div>
          <HowItWorksSection />
          <FeaturesSection />
          <AboutSection />
          <TestimonialsSection />
          <FAQSection />
          <ContactSection />
        </main>
        <Footer />
        <FloatingChat />
      </div>
    </>
  );
};

export default Index;
