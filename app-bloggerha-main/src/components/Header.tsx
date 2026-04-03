import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useTranslation } from "react-i18next";
import { Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === "fa" ? "en" : "fa";
    i18n.changeLanguage(newLang);
  };

  const navItems = [
    { label: t("home"), href: "/" },
    { label: t("about"), href: "#about" },
    { label: t("contact"), href: "#contact" },
  ];

  return (
    <header
      data-testid="main-header"
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
        isScrolled
          ? "bg-background/70 backdrop-blur-2xl border-b border-primary/10 shadow-2xl shadow-primary/5"
          : "bg-transparent"
      )}
    >
      {/* Top gradient line */}
      <div className="h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-60" />

      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group" data-testid="header-logo">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/30 rounded-2xl blur-xl group-hover:blur-2xl transition-all" />
              <img
                src="/assets/logo.png"
                alt="بلاگرها"
                className="relative w-12 h-12 object-contain group-hover:scale-110 transition-all duration-300"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black bg-gradient-to-r from-primary via-primary/90 to-primary/70 bg-clip-text text-transparent">
                Bloggerha
              </span>
              <span className="text-[10px] text-muted-foreground font-medium -mt-1">پلتفرم اینفلوئنسر مارکتینگ</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-2" data-testid="desktop-nav">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="px-5 py-2.5 text-foreground hover:text-primary hover:bg-primary/10 rounded-2xl transition-all duration-300 relative group text-base font-bold tracking-wide"
              >
                {item.label}
                <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-0 h-1 bg-gradient-to-r from-primary to-primary/60 group-hover:w-2/3 transition-all duration-300 rounded-full" />
              </a>
            ))}
          </nav>

          {/* Language/Theme */}
          <div className="hidden lg:flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleLanguage}
              className="text-primary hover:bg-primary/10 rounded-xl"
              title={i18n.language === "fa" ? "Switch to English" : "تغییر به فارسی"}
              data-testid="language-toggle-btn"
            >
              <Globe className="w-5 h-5" />
            </Button>
            <ThemeToggle />
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2.5 text-primary hover:bg-primary/10 rounded-xl transition-colors"
            data-testid="mobile-menu-btn"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Bottom gradient line */}
      <div className="h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

      {/* Mobile Menu */}
      <div
        className={cn(
          "lg:hidden absolute top-full left-0 right-0 bg-background/98 backdrop-blur-2xl border-b border-primary/10 transition-all duration-300 overflow-hidden",
          isMobileMenuOpen ? "max-h-screen opacity-100" : "max-h-0 opacity-0"
        )}
        data-testid="mobile-menu"
      >
        <div className="container mx-auto px-4 py-6 space-y-2">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className="block py-3 px-4 text-foreground/70 hover:text-primary hover:bg-primary/5 rounded-xl transition-all font-medium"
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>
    </header>
  );
};

export default Header;
