import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Sparkles,
  ArrowRight,
  Telescope,
  Star,
  Rocket,
  Globe2,
} from "lucide-react";

const Hero = () => {
  const { t } = useLanguage();

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Stars */}
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-foreground/30 rounded-full animate-twinkle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 3}s`,
            }}
          />
        ))}

        {/* Glowing orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-float" />
        <div
          className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-accent/10 rounded-full blur-3xl animate-float"
          style={{ animationDelay: "2s" }}
        />
      </div>

      <div className="relative z-10 container mx-auto px-4 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-8 animate-fade-in">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-muted-foreground">
            Space Research Laboratory
          </span>
        </div>

        {/* Main title */}
        <h1
          className="font-display text-[clamp(2.5rem,8vw,6rem)] font-bold mb-4 sm:mb-6 animate-fade-in"
          style={{ animationDelay: "0.1s" }}
        >
          <span className="gradient-text text-glow">AstroHub</span>
        </h1>

        {/* Subtitle */}
        <p
          className="text-[clamp(1rem,3vw,1.5rem)] text-muted-foreground max-w-3xl mx-auto mb-8 sm:mb-12 px-2 animate-fade-in"
          style={{ animationDelay: "0.2s" }}
        >
          {t("home.description")}
        </p>

        {/* CTA Buttons */}
        <div
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-fade-in"
          style={{ animationDelay: "0.3s" }}
        >
          <Link to="/model/1">
            <Button variant="hero" size="xl" className="group">
              {t("home.exploreModels")}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
          <Button
            variant="heroOutline"
            size="xl"
            onClick={() => {
              document.getElementById("team")?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            }}
          >
            {t("home.learnMore")}
          </Button>
        </div>

        {/* Stats */}
        <div
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 max-w-4xl mx-auto animate-fade-in"
          style={{ animationDelay: "0.4s" }}
        >
          {[
            { icon: Telescope, value: "4", label: t("home.stats.models") },
            { icon: Star, value: "6", label: t("home.stats.projects") },
            { icon: Rocket, value: "24", label: t("home.stats.researchers") },
            { icon: Globe2, value: "150+", label: t("home.stats.papers") },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div
                key={i}
                className="glass-card p-4 sm:p-6 rounded-xl hover:border-primary/30 transition-colors"
              >
                <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary mx-auto mb-2 sm:mb-3" />
                <div className="font-display text-xl sm:text-3xl font-bold gradient-text mb-1">
                  {stat.value}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};

export default Hero;
