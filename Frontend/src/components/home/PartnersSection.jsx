import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";

const partners = [
  {
    name: "Royal Observatory of Belgium",
    acronym: "ROB",
    country: { en: "Belgium", sk: "Belgicko" },
    description: {
      en: "Solar physics, collaboration on ESA projects",
      sk: "Slnečná fyzika, spolupráca na ESA projektoch",
    },
    url: "https://www.astro.oma.be/",
    logo: "https://www.astro.oma.be/wp-content/themes/porto-child/assets/img/logoFR.png",
    gradient: "from-amber-500/30 to-orange-600/30",
  },
  {
    name: "Institute of Physics Belgrade",
    acronym: "IPB",
    country: { en: "Serbia", sk: "Srbsko" },
    description: {
      en: "Radio observations of the ionosphere, bilateral APVV projects",
      sk: "Rádiové pozorovania ionosféry, bilaterálne APVV projekty",
    },
    url: "https://www.ipb.ac.rs/",
    logo: "https://www.ipb.ac.rs/wp-content/themes/interface-pro-child/img/ipblogo-small.png",
    gradient: "from-red-500/30 to-blue-600/30",
  },
  {
    name: "Institute of Atmospheric Physics CAS",
    acronym: "ÚFA",
    country: { en: "Czechia", sk: "Česko" },
    description: {
      en: "Radio observations of the ionosphere",
      sk: "Rádiové pozorovania ionosféry",
    },
    url: "https://www.ufa.cas.cz/",
    logo: "https://www.ufa.cas.cz/wp-content/themes/vantage-child/images/ufa.svg",
    gradient: "from-blue-500/30 to-red-500/30",
  },
  {
    name: "Swedish Institute of Space Physics",
    acronym: "IRF",
    country: { en: "Sweden", sk: "Švédsko" },
    description: {
      en: "Geomagnetic storms, ESA project proposal",
      sk: "Geomagnetické búrky, návrh ESA projektu",
    },
    url: "https://www.irf.se/",
    logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQbmrdCGDQVQdjCqx2zrOeF4OOuU89x53-SlA&s",
    gradient: "from-blue-400/30 to-yellow-400/30",
  },
  {
    name: "University of Helsinki",
    acronym: "UH",
    country: { en: "Finland", sk: "Fínsko" },
    description: {
      en: "Meteors (Institute of Physics), seismic measurements (Institute of Seismology)",
      sk: "Meteory (Institute of Physics), seizmické merania (Institute of Seismology)",
    },
    url: "https://www.helsinki.fi/en",
    logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTe2WFUNUqTYPXwA2mj5UBOk7udJkurAw8JiA&s",
    gradient: "from-sky-500/30 to-indigo-600/30",
  },
  {
    name: "South African Radio Astronomy Observatory",
    acronym: "SARAO",
    country: { en: "South Africa", sk: "Južná Afrika" },
    description: {
      en: "Radio galaxies",
      sk: "Rádiové galaxie",
    },
    url: "https://www.sarao.ac.za/",
    logo: "https://www.sarao.ac.za/wp-content/uploads/2020/10/sarao_logo.png",
    gradient: "from-emerald-500/30 to-yellow-500/30",
  },
  {
    name: "Polytechnic University of Turin",
    acronym: "PoliTO",
    country: { en: "Italy", sk: "Taliansko" },
    description: {
      en: "Solar physics and space weather",
      sk: "Slnečná fyzika a kozmické počasie",
    },
    url: "https://www.polito.it/en",
    logo: "https://www.polito.it/themes/custom/polito_customizations/polito_logo_mobile.svg?v=1764328093",
    gradient: "from-blue-600/30 to-cyan-500/30",
  },
  {
    name: "European Space Agency",
    acronym: "ESA",
    country: { en: "Europe", sk: "Európa" },
    description: {
      en: "Grant projects, collaboration on final evaluation and publication of results",
      sk: "Grantové projekty, spolupráca pri finálnom vyhodnotení a publikovaní výsledkov",
    },
    url: "https://www.esa.int/",
    logo: "https://www.esa.int/extension/pillars/design/pillars/images/ESA_Logo.svg",
    gradient: "from-indigo-500/30 to-purple-600/30",
  },
];

const PartnersSection = () => {
  const { language } = useLanguage();
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });

  return (
    <section
      ref={ref}
      id="partners"
      className="py-12 sm:py-16 border-t border-border"
    >
      <div className="container mx-auto px-4">
        <div
          className={cn(
            "text-center mb-8 sm:mb-12 transition-all duration-700",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8",
          )}
        >
          <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-bold mb-3">
            <span className="gradient-text">
              {language === "en" ? "Our Partners" : "Zoznam partnerov"}
            </span>
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
            {language === "en"
              ? "International institutions we collaborate with on space and astrophysics research."
              : "Medzinárodné inštitúcie, s ktorými spolupracujeme na výskume vesmíru a astrofyziky."}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 max-w-6xl mx-auto">
          {partners.map((partner, index) => (
            <a
              key={index}
              href={partner.url}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "group flex flex-col items-center text-center gap-3 p-5 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50 hover:border-primary/40 hover:bg-card/80 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300",
                isVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4",
              )}
              style={{ transitionDelay: `${index * 60}ms` }}
            >
              <div
                className={cn(
                  "h-20 w-20 rounded-full flex items-center justify-center bg-gradient-to-br border border-border/50 shadow-inner overflow-hidden group-hover:scale-105 transition-transform duration-300",
                  partner.gradient,
                )}
              >
                {partner.logo ? (
                  <img
                    src={partner.logo}
                    alt={`${partner.name} logo`}
                    loading="lazy"
                    className="max-h-14 max-w-[80%] object-contain"
                    onError={(e) => {
                      e.currentTarget.replaceWith(
                        Object.assign(document.createElement("span"), {
                          className:
                            "font-display font-bold text-base sm:text-lg text-foreground tracking-wide",
                          textContent: partner.acronym,
                        }),
                      );
                    }}
                  />
                ) : (
                  <span className="font-display font-bold text-base sm:text-lg text-foreground tracking-wide">
                    {partner.acronym}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1 flex-1">
                <h3 className="text-sm font-semibold text-foreground leading-tight group-hover:text-primary transition-colors">
                  {partner.name}
                </h3>
                <span className="text-[11px] uppercase tracking-wider text-primary/80 font-medium">
                  {partner.country[language] || partner.country.en}
                </span>
                <p className="text-xs text-muted-foreground leading-snug mt-1">
                  {partner.description[language] || partner.description.en}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PartnersSection;
