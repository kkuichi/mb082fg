import { useLanguage } from "@/contexts/LanguageContext";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Award } from "lucide-react";
import { cn } from "@/lib/utils";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useState, useEffect } from "react";

const projects = [
  {
    id: 1,
    titleEn: "SCSS-Net: Solar Corona Structures Segmentation",
    titleSk: "SCSS-Net: Segmentácia štruktúr slnečnej koróny",
    descEn:
      "Development of SCSS-Net — a deep neural network algorithm for the segmentation of solar corona structures. ESA grant call project.",
    descSk:
      "Vývoj algoritmu SCSS-Net na segmentáciu štruktúr slnečnej koróny pomocou hlbokých neurónových sietí. Projekt grantovej výzvy ESA.",
    status: "active",
    date: "2024 – 2026",
    funder: "ESA",
    tags: ["Deep Learning", "Solar Corona", "Segmentation"],
  },
  {
    id: 2,
    titleEn:
      "ASPIS — Autonomous Service for Prediction of Ionospheric Scintillations",
    titleSk: "ASPIS — Autonómna služba na predikciu ionosférických scintilácií",
    descEn:
      "Feasibility study of a data-driven autonomous service for the prediction of ionospheric scintillations. ESA grant call project.",
    descSk:
      "Štúdia uskutočniteľnosti dátovo riadenej autonómnej služby na predikciu ionosférických scintilácií. Projekt grantovej výzvy ESA.",
    status: "completed",
    date: "2022 – 2023",
    funder: "ESA",
    tags: ["Ionosphere", "Prediction", "Data-driven"],
  },
  {
    id: 3,
    titleEn:
      "SK-S2P-Edu — Slovak universities curriculum adaptation toward S2P market",
    titleSk:
      "SK-S2P-Edu — Adaptácia kurikula slovenských univerzít pre trh S2P",
    descEn:
      "Proposal for the adaptation of Slovak university curricula toward the Science-to-Practice (S2P) market. ESA grant call project.",
    descSk:
      "Návrh adaptácie kurikúl slovenských univerzít pre trh Science-to-Practice (S2P). Projekt grantovej výzvy ESA.",
    status: "completed",
    date: "2022 – 2023",
    funder: "ESA",
    tags: ["Education", "Curriculum", "S2P"],
  },
  {
    id: 4,
    titleEn: "G2net — Gravitational Waves, Geophysics and Machine Learning",
    titleSk: "G2net — Gravitačné vlny, geofyzika a strojové učenie",
    descEn:
      "A network for Gravitational Waves, Geophysics and Machine Learning. COST Action CA17137.",
    descSk:
      "Sieť pre gravitačné vlny, geofyziku a strojové učenie. COST akcia CA17137.",
    status: "completed",
    date: "2019 – 2023",
    funder: "COST CA17137",
    tags: ["Gravitational Waves", "Geophysics", "ML"],
  },
  {
    id: 5,
    titleEn: "BIG-SKY-EARTH — Big Data Era in Sky and Earth Observation",
    titleSk: "BIG-SKY-EARTH — Éra Big Data v pozorovaní oblohy a Zeme",
    descEn: "Big Data Era in Sky and Earth Observation. COST Action TD1403.",
    descSk: "Éra Big Data v pozorovaní oblohy a Zeme. COST akcia TD1403.",
    status: "completed",
    date: "2017 – 2019",
    funder: "COST TD1403",
    tags: ["Big Data", "Sky Observation", "Earth Observation"],
  },
];

const ProjectsList = () => {
  const { t, language } = useLanguage();
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });
  const [api, setApi] = useState(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;

    setCurrent(api.selectedScrollSnap());
    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, [api]);

  return (
    <section ref={ref} id="projects" className="py-20">
      <div className="container mx-auto px-4">
        <div
          className={cn(
            "text-center mb-12 transition-all duration-700",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8",
          )}
        >
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            <span className="gradient-text">{t("home.projects")}</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {t("home.projectsDesc")}
          </p>
        </div>

        <div
          className={cn(
            "max-w-2xl mx-auto transition-all duration-700 px-4 sm:px-8 lg:px-0",
            isVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-12",
          )}
        >
          <Carousel className="w-full" setApi={setApi}>
            <CarouselContent>
              {projects.map((project) => (
                <CarouselItem key={project.id}>
                  <Card variant="glow" className="group cursor-pointer">
                    <CardHeader className="p-4 sm:p-6">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-4">
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-base sm:text-lg mb-2 group-hover:text-primary transition-colors">
                            {language === "en"
                              ? project.titleEn
                              : project.titleSk}
                          </CardTitle>
                          <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
                              {project.date}
                            </span>
                            <span className="flex items-center gap-1">
                              <Award className="w-3 h-3 sm:w-4 sm:h-4" />
                              {project.funder}
                            </span>
                          </div>
                        </div>
                        <Badge
                          variant={
                            project.status === "active"
                              ? "default"
                              : "secondary"
                          }
                          className={cn(
                            "text-xs shrink-0 self-start",
                            project.status === "active"
                              ? "bg-primary/20 text-primary"
                              : "",
                          )}
                        >
                          {project.status === "active"
                            ? language === "en"
                              ? "active"
                              : "aktívny"
                            : language === "en"
                              ? "completed"
                              : "dokončený"}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
                      <CardDescription className="mb-4 text-xs sm:text-sm">
                        {language === "en" ? project.descEn : project.descSk}
                      </CardDescription>
                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {project.tags.map((tag) => (
                          <Badge
                            key={tag}
                            variant="outline"
                            className="text-[10px] sm:text-xs"
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="-left-2 sm:-left-4 lg:-left-12 w-8 h-8 sm:w-10 sm:h-10" />
            <CarouselNext className="-right-2 sm:-right-4 lg:-right-12 w-8 h-8 sm:w-10 sm:h-10" />
          </Carousel>

          <div className="flex justify-center gap-2 mt-6">
            {projects.map((_, index) => (
              <button
                key={index}
                onClick={() => api?.scrollTo(index)}
                className={cn(
                  "w-2 h-2 rounded-full transition-all duration-300",
                  current === index
                    ? "bg-primary w-6"
                    : "bg-muted-foreground/30 hover:bg-muted-foreground/50",
                )}
                aria-label={`Go to project ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProjectsList;
