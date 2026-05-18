import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useLanguage } from "@/contexts/LanguageContext";
import Header from "@/components/layout/Header";
import HomeSidebar from "@/components/layout/HomeSidebar";
import Hero from "@/components/home/Hero";
import ProjectsList from "@/components/home/ProjectsList";
import TeamSection from "@/components/home/TeamSection";
import PartnersSection from "@/components/home/PartnersSection";
import { cn } from "@/lib/utils";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";

// Publications data
const publications = [
  {
    year: 2025,
    authors:
      "BUTKA, P. - SARNOVSKÝ, M. - KREŠŇÁKOVÁ, V. - MACKOVJAK, Š. - KALIŠKOVÁ, L.",
    title:
      "Solar Corona Structures Detection and Segmentation Using Deep Neural Networks: A Survey",
    journal: "IEEE Access (2025)",
    link: "https://ieeexplore.ieee.org/document/11346928",
  },
  {
    year: 2025,
    authors:
      "MAJIRSKÝ, A. - MACKOVJAK, Š. - KOSTÁROVÁ, S. - MAGLI, E. - BUTKA, P. - LONGÉPÉ, N.",
    title:
      "Combining Solar Imagery and In Situ Data for Prediction of Geomagnetic Storms",
    journal: "The Astrophysical Journal, Vol. 995, No. 1, 50",
    link: "https://iopscience.iop.org/article/10.3847/1538-4357/ae1cc7/meta",
  },
  {
    year: 2025,
    authors:
      "CHROBÁKOVÁ, Ž. - KREŠŇÁKOVÁ, V. - NAGY, R. - GAZDOVÁ, J. - BUTKA, P.",
    title:
      "Deep Learning-based Detection and Segmentation of Edge-on and Highly Inclined Galaxies",
    journal:
      "Publications of the Astronomical Society of the Pacific, Vol. 137, 034101",
    link: "https://iopscience.iop.org/article/10.1088/1538-3873/adbcd6/meta",
  },
  {
    year: 2021,
    authors:
      "MASLEJ-KREŠŇÁKOVÁ, V. - KUNDRÁT, A. - MACKOVJAK, Š. - BUTKA, P. et al.",
    title:
      "Automatic Detection of Atmospherics and Tweek Atmospherics in Radio Spectrograms Based on a Deep Learning Approach",
    journal: "Earth and Space Science, Vol. 8, No. 11, e2021EA002007",
    link: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2021EA002007",
  },
  {
    year: 2021,
    authors: "MASLEJ-KREŠŇÁKOVÁ, V. - EL BOUCHEFRY, K. - BUTKA, P.",
    title:
      "Morphological classification of compact and extended radio galaxies using convolutional neural networks and data augmentation techniques",
    journal:
      "Monthly Notices of the Royal Astronomical Society, Vol. 505, No. 1, pp. 1464–1475",
    link: "https://academic.oup.com/mnras/article/505/1/1464/6276747",
  },
  {
    year: 2021,
    authors: "ČOKINA, M. - MASLEJ-KREŠŇÁKOVÁ, V. - BUTKA, P. - PARIMUCHA, Š.",
    title:
      "Automatic classification of eclipsing binary stars using deep learning methods",
    journal: "Astronomy and Computing, Vol. 36, 100488",
    link: "https://www.sciencedirect.com/science/article/pii/S2213133721000421",
  },
  {
    year: 2021,
    authors: "MACKOVJAK, Š. - HARMAN, M. - MASLEJ-KREŠŇÁKOVÁ, V. - BUTKA, P.",
    title: "SCSS-Net: solar corona structures segmentation by deep learning",
    journal:
      "Monthly Notices of the Royal Astronomical Society, Vol. 508, No. 3, pp. 3111–3124",
    link: "https://academic.oup.com/mnras/article/508/3/3111/6382144",
  },
];

// Publications Section with scroll animation
const PublicationsSection = ({ language }) => {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });

  return (
    <section
      ref={ref}
      id="publications"
      className="py-10 sm:py-16 border-t border-border"
    >
      <div className="container mx-auto px-4">
        <div
          className={cn(
            "text-center mb-6 sm:mb-10 transition-all duration-700",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8",
          )}
        >
          <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-bold mb-3 sm:mb-4">
            <span className="gradient-text">
              {language === "en" ? "Publications" : "Publikácie"}
            </span>
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto px-2">
            {language === "en"
              ? "Selected research publications from our team."
              : "Vybrané výskumné publikácie nášho tímu."}
          </p>
        </div>

        <div className="max-w-4xl mx-auto space-y-3 sm:space-y-4">
          {publications.map((pub, index) => (
            <div
              key={index}
              className={cn(
                "p-3 sm:p-4 rounded-lg bg-secondary/30 border border-border/50 hover:bg-secondary/50 transition-all duration-300",
                isVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4",
              )}
              style={{ transitionDelay: `${index * 50}ms` }}
            >
              <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3">
                <span className="text-primary font-bold text-xs sm:text-sm shrink-0">
                  ({pub.year})
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] sm:text-xs text-muted-foreground mb-1 break-words">
                    {pub.authors}
                  </p>
                  <h3 className="text-xs sm:text-sm font-medium text-foreground mb-1 leading-tight">
                    {pub.link ? (
                      <a
                        href={pub.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-primary transition-colors"
                      >
                        {pub.title}
                      </a>
                    ) : (
                      pub.title
                    )}
                  </h3>
                  <p className="text-[10px] sm:text-xs text-muted-foreground italic break-words">
                    {pub.journal}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Index = () => {
  const { t, language } = useLanguage();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <Helmet>
        <title>AstroHub - Space Research Laboratory</title>
        <meta
          name="description"
          content="Explore the universe through advanced astronomical models and cutting-edge data analysis tools at AstroHub Space Research Laboratory."
        />
      </Helmet>

      <div className="min-h-screen flex w-full">
        <HomeSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="flex-1 flex flex-col min-h-screen w-full lg:ml-72">
          <Header
            onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
            isSidebarOpen={sidebarOpen}
          />

          <main className="flex-1">
            <Hero />
            <TeamSection />
            <ProjectsList />

            {/* Publications Section */}
            <PublicationsSection language={language} />

            {/* Partners Section */}
            <PartnersSection />

            {/* Footer */}
            <footer className="border-t border-border py-6 sm:py-8">
              <div className="container mx-auto px-4">
                <div className="flex flex-col gap-3 sm:gap-4 md:flex-row md:items-center md:justify-between">
                  <p className="text-xs sm:text-sm text-muted-foreground text-center md:text-left">
                    {t("footer.copyright")}
                  </p>
                  <div className="flex flex-wrap items-center justify-center md:justify-end gap-4 sm:gap-6 text-xs sm:text-sm text-muted-foreground">
                    <a
                      href="#"
                      className="hover:text-foreground transition-colors"
                    >
                      {t("footer.contact")}
                    </a>
                    <a
                      href="#"
                      className="hover:text-foreground transition-colors"
                    >
                      {t("footer.terms")}
                    </a>
                    <a
                      href="#"
                      className="hover:text-foreground transition-colors"
                    >
                      {t("footer.privacy")}
                    </a>
                  </div>
                </div>
              </div>
            </footer>
          </main>
        </div>
      </div>
    </>
  );
};

export default Index;
