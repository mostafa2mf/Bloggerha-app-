import { useTranslation } from "react-i18next";

const AboutSection = () => {
  const { i18n } = useTranslation();

  return (
    <section id="about" className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="glass rounded-3xl p-8 md:p-12 border-primary/20">
          <h2 className="text-2xl md:text-3xl font-extrabold mb-4 gold-text">
            {i18n.language === "fa" ? "درباره بلاگرها" : "About Bloggerha"}
          </h2>
          <p className="text-muted-foreground leading-8">
            {i18n.language === "fa"
              ? "بلاگرها یک پلتفرم مدرن برای اتصال حرفه‌ای میان بلاگرها و برندهاست. با طراحی مینیمال، سرعت بالا و رابط کاربری لوکس، تجربه‌ای ممتاز برای مدیریت کمپین‌ها و همکاری‌های اثربخش فراهم می‌کند."
              : "Bloggerha is a modern platform connecting bloggers and brands. With a minimal, premium UI and fast performance, it enables effective collaboration and campaign management."}
          </p>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;


