import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";
import { Mail, ExternalLink, GraduationCap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import bednarBW from "@/assets/team/bednar-bw.jpg";

const teamMembers = [
  {
    nameEn: "doc. Ing. Peter Butka, PhD.",
    nameSk: "doc. Ing. Peter Butka, PhD.",
    roleEn: "AI & Deep Learning — Astrophysics & Geophysics",
    roleSk: "UI a hlboké učenie — astrofyzika a geofyzika",
    bioEn:
      "Artificial intelligence and deep learning methods focused on processing image, time-series and spatio-temporal data; designs advanced models for astrophysics and geophysics applications.",
    bioSk:
      "Metódy umelej inteligencie a hlbokého učenia so zameraním na spracovanie obrazových, časových a priestorovo-časových dát; venuje sa najmä návrhu pokročilých modelov pre aplikácie v astrofyzike a geofyzike.",
    email: "peter.butka@tuke.sk",
    image:
      "https://ieeexplore.ieee.org/mediastore/IEEE/content/freeimages/6287639/11323511/11346928/butka-3653555-small.gif",
    orcid: "https://orcid.org/0000-0002-1585-0986",
    scholar: "https://scholar.google.com/citations?hl=en&user=eYhPgtMAAAAJ",
  },
  {
    nameEn: "doc. Ing. Martin Sarnovský, PhD.",
    nameSk: "doc. Ing. Martin Sarnovský, PhD.",
    roleEn: "Signal & Time-Series Processing — Deep Learning",
    roleSk: "Spracovanie signálov a časových radov — hlboké učenie",
    bioEn:
      "Signal and time-series processing using deep learning; designs hybrid architectures for detection and classification of phenomena in dynamic data; focuses on adaptive learning and data drift.",
    bioSk:
      "Spracovanie signálov a časových radov pomocou hlbokého učenia, návrh hybridných architektúr pre detekciu a klasifikáciu javov v dynamických dátach; venuje sa adaptívnemu učeniu a dátovému driftu.",
    email: "martin.sarnovsky@tuke.sk",
    image:
      "https://ieeexplore.ieee.org/mediastore/IEEE/content/freeimages/6287639/11323511/11346928/sarno-3653555-small.gif",
    orcid: "https://orcid.org/0000-0003-3019-8364",
    scholar: "https://scholar.google.com/citations?user=kvMoPz4AAAAJ",
  },
  {
    nameEn: "doc. Ing. Peter Bednár, PhD.",
    nameSk: "doc. Ing. Peter Bednár, PhD.",
    roleEn: "Deep Learning Architectures — Transformers on HPC",
    roleSk: "Architektúry hlbokého učenia — transformery na HPC",
    bioEn:
      "Designs and implements deep learning architectures with experience in large transformer-based models (computations on LEONARDO and PERUN supercomputers); applies transformer architectures to astro/geo data.",
    bioSk:
      "Návrh a realizácia architektúr hlbokého učenia, skúsenosti s veľkými výpočtovými modelmi na báze transformerov (vrátane výpočtov na superpočítačoch LEONARDO a PERUN); aplikácia transformer architektúr v astro/geo dátach.",
    email: "peter.bednar@tuke.sk",
    image: bednarBW,
    orcid: "https://orcid.org/0000-0002-8206-9671",
    scholar: "https://scholar.google.com/citations?user=4bENfsUAAAAJ",
  },
  {
    nameEn: "Ing. Viera Krešňáková, PhD.",
    nameSk: "Ing. Viera Krešňáková, PhD.",
    roleEn: "Deep Learning across Domains — Astro/Geo Data",
    roleSk: "Hlboké učenie naprieč doménami — astro/geo dáta",
    bioEn:
      "Experience applying deep learning methods across multiple domains (astro/geo-physics, medicine, industry, text processing); currently focused on AI models for astro/geo data processing.",
    bioSk:
      "Skúsenosti s aplikáciou metód hlbokého učenia v rôznych doménach (astro/geo-fyzika, medicína, priemysel, spracovanie textov); venuje sa návrhu AI modelov pre spracovanie astro/geo dát.",
    email: "viera.kresnakova@tuke.sk",
    image:
      "https://ieeexplore.ieee.org/mediastore/IEEE/content/freeimages/6287639/11323511/11346928/kresn-3653555-small.gif",
    orcid: "https://orcid.org/0000-0002-0451-2279",
    scholar: "https://scholar.google.com/citations?user=VxKGdpkAAAAJ",
  },
];

const MemberCard = ({ member, index, isVisible, language }) => {
  const [expanded, setExpanded] = useState(false);
  const bio = language === "en" ? member.bioEn : member.bioSk;
  const LIMIT = 140;
  const isLong = bio.length > LIMIT;
  const displayBio =
    expanded || !isLong ? bio : bio.slice(0, LIMIT).trimEnd() + "…";

  return (
    <Card
      variant="glass"
      className={cn(
        "group transition-all duration-500 hover:scale-[1.02] hover:border-primary/40",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8",
      )}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <CardContent className="p-5 lg:p-6 text-center h-full flex flex-col items-center">
        <div className="relative mb-4 mx-auto w-28 h-28 rounded-full overflow-hidden ring-2 ring-border group-hover:ring-primary transition-all duration-300 flex-shrink-0">
          <img
            src={member.image}
            alt={language === "en" ? member.nameEn : member.nameSk}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/20 transition-colors duration-300" />
        </div>

        <h3 className="font-display font-semibold text-sm lg:text-base text-foreground mb-1 leading-tight">
          {language === "en" ? member.nameEn : member.nameSk}
        </h3>
        <p className="text-xs lg:text-sm text-primary/90 mb-3 leading-tight">
          {language === "en" ? member.roleEn : member.roleSk}
        </p>

        <p className="text-xs text-muted-foreground mb-2 leading-relaxed text-center">
          {displayBio}
        </p>
        {isLong && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="text-[11px] text-primary hover:text-primary/80 transition-colors mb-4 underline-offset-2 hover:underline"
          >
            {expanded
              ? language === "en"
                ? "Show less"
                : "Zobraziť menej"
              : language === "en"
                ? "Read more"
                : "Čítať viac"}
          </button>
        )}
        {!isLong && <div className="mb-4" />}

        <div className="mt-auto flex flex-col gap-2 w-full items-center">
          <a
            href={`mailto:${member.email}`}
            className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors bg-primary/10 px-3 py-1.5 rounded-full max-w-full"
          >
            <Mail className="w-3 h-3 shrink-0" />
            <span className="truncate">{member.email}</span>
          </a>

          <div className="flex items-center gap-2">
            <a
              href={member.orcid}
              target="_blank"
              rel="noopener noreferrer"
              title="ORCID"
              className="inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-primary transition-colors bg-secondary/50 hover:bg-secondary px-2 py-1 rounded-full"
            >
              <ExternalLink className="w-3 h-3" />
              ORCID
            </a>
            <a
              href={member.scholar}
              target="_blank"
              rel="noopener noreferrer"
              title="Google Scholar"
              className="inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-primary transition-colors bg-secondary/50 hover:bg-secondary px-2 py-1 rounded-full"
            >
              <GraduationCap className="w-3 h-3" />
              Scholar
            </a>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const TeamSection = () => {
  const { language } = useLanguage();
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });

  return (
    <section ref={ref} id="team" className="py-20 overflow-hidden">
      <div className="container mx-auto px-4">
        <div
          className={cn(
            "text-center mb-12 transition-all duration-700",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8",
          )}
        >
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            <span className="gradient-text">
              {language === "en" ? "Our Team" : "Náš Tím"}
            </span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {language === "en"
              ? "Meet the researchers and scientists behind our projects."
              : "Spoznajte výskumníkov a vedcov za našimi projektmi."}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {teamMembers.map((member, index) => (
            <MemberCard
              key={index}
              member={member}
              index={index}
              isVisible={isVisible}
              language={language}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default TeamSection;
