import { Link } from "react-router-dom";
import { Instagram, MessageCircle, Mail, Phone, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";

const Footer = () => {
  const { t, i18n } = useTranslation();
  const isPersian = i18n.language === "fa";

  return (
    <footer id="contact" className="relative overflow-hidden">
      {/* Top Gradient Line */}
      <div className="h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

      {/* Background */}
      <div className="bg-gradient-to-b from-background via-muted/30 to-background">
        <div className="container mx-auto px-4 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            {/* Brand */}
            <div className="lg:col-span-1">
              <Link to="/" className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary via-primary/80 to-primary/60 flex items-center justify-center shadow-lg shadow-primary/30">
                  <span className="text-primary-foreground font-bold text-xl">B</span>
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
                  {t("app_name")}
                </span>
              </Link>
              <p className="text-muted-foreground leading-relaxed mb-6">
                {t("footer_brand_desc")}
              </p>
              {/* Social Icons */}
              <div className="flex items-center gap-3">
                <a
                  href="#"
                  className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary hover:bg-primary/20 hover:border-primary/40 transition-all"
                >
                  <Instagram className="w-5 h-5" />
                </a>
                <a
                  href="#"
                  className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary hover:bg-primary/20 hover:border-primary/40 transition-all"
                >
                  <MessageCircle className="w-5 h-5" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-lg font-bold text-foreground mb-6">{t("quick_links")}</h3>
              <ul className="space-y-3">
                <li>
                  <Link to="/" className="text-muted-foreground hover:text-primary transition-colors">
                    {t("home")}
                  </Link>
                </li>
                <li>
                  <Link to="/register/blogger" className="text-muted-foreground hover:text-primary transition-colors">
                    {t("register_blogger")}
                  </Link>
                </li>
                <li>
                  <Link to="/register/business" className="text-muted-foreground hover:text-primary transition-colors">
                    {t("register_business")}
                  </Link>
                </li>
                <li>
                  <a href="#about" className="text-muted-foreground hover:text-primary transition-colors">
                    {t("about")}
                  </a>
                </li>
              </ul>
            </div>

            {/* Dashboard Links */}
            <div>
              <h3 className="text-lg font-bold text-foreground mb-6">{t("dashboards")}</h3>
              <ul className="space-y-3">
                <li>
                  <Link to="/dashboard/blogger" className="text-muted-foreground hover:text-primary transition-colors">
                    {t("blogger_dashboard")}
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard/business" className="text-muted-foreground hover:text-primary transition-colors">
                    {t("business_dashboard_label")}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h3 className="text-lg font-bold text-foreground mb-6">{t("contact")}</h3>
              <ul className="space-y-4">
                <li className="flex items-center gap-3 text-muted-foreground">
                  <Mail className="w-5 h-5 text-primary" />
                  <span>info@bloggerha.com</span>
                </li>
                <li className="flex items-center gap-3 text-muted-foreground">
                  <Phone className="w-5 h-5 text-primary" />
                  <span dir="ltr">{isPersian ? "۰۲۱-۱۲۳۴۵۶۷۸" : "021-12345678"}</span>
                </li>
                <li className="flex items-center gap-3 text-muted-foreground">
                  <MapPin className="w-5 h-5 text-primary" />
                  <span>{isPersian ? "تهران، ایران" : "Tehran, Iran"}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-primary/10">
          <div className="container mx-auto px-4 py-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <p className="text-muted-foreground text-sm">
                {t("copyright")}
              </p>
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <a href="#" className="hover:text-primary transition-colors">
                  {t("terms")}
                </a>
                <a href="#" className="hover:text-primary transition-colors">
                  {t("privacy")}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Gradient Line */}
      <div className="h-1 bg-gradient-to-r from-primary/20 via-primary to-primary/20" />
    </footer>
  );
};

export default Footer;
