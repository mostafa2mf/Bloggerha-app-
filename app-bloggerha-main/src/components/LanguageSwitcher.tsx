import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Globe } from "lucide-react";
import { useEffect } from "react";

export function LanguageSwitcher() {
    const { i18n } = useTranslation();

    const toggleLanguage = () => {
        const newLang = i18n.language === "fa" ? "en" : "fa";
        i18n.changeLanguage(newLang);
    };

    useEffect(() => {
        const dir = i18n.language === "fa" ? "rtl" : "ltr";
        document.documentElement.dir = dir;
        document.documentElement.lang = i18n.language;
    }, [i18n.language]);

    return (
        <Button
            variant="ghost"
            size="sm"
            onClick={toggleLanguage}
            className="flex items-center gap-2 px-2 hover:bg-primary/10 transition-colors"
        >
            <Globe className="w-4 h-4 text-muted-foreground mr-1" />
            <span className="text-xs font-bold font-sans">
                {i18n.language === "fa" ? "EN" : "FA"}
            </span>
        </Button>
    );
}
