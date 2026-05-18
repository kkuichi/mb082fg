import { createContext, useContext, useState } from "react";

const translations = {
  en: {
    // Navigation
    "nav.home": "Home",
    "nav.models": "Models",
    "nav.about": "About",
    "nav.userManual": "User Manual",
    "nav.restApi": "REST API",
    "nav.main": "Main",

    // Homepage
    "home.title": "AstroHub",
    "home.subtitle": "Space Research Laboratory",
    "home.description":
      "Explore the universe through advanced astronomical models and cutting-edge data analysis tools.",
    "home.exploreModels": "Explore Models",
    "home.learnMore": "Learn More",
    "home.projects": "Our Projects",
    "home.projectsDesc":
      "Discover our ongoing research initiatives and breakthrough discoveries.",
    "home.gallery": "Cosmic Gallery",
    "home.galleryDesc":
      "Stunning images from our telescopes and space missions.",
    "home.stats.models": "AI Models",
    "home.stats.projects": "Projects",
    "home.stats.researchers": "Researchers",
    "home.stats.papers": "Publications",

    // Models
    "model.upload": "Upload Data",
    "model.uploadDesc":
      "Upload your astronomical data (PNG, FITS, satellite images)",
    "model.sampleData": "Sample Data",
    "model.sampleDataDesc": "No data? Try our sample datasets",
    "model.settings": "Model Settings",
    "model.settingsDesc": "Configure parameters for optimal results",
    "model.run": "Run Model",
    "model.running": "Processing...",
    "model.results": "Results",
    "model.download": "Download Results",
    "model.noResults": "Run the model to see results",
    "model.dragDrop": "Drag and drop files here, or click to browse",
    "model.supportedFormats": "Supported formats: PNG, JPG, FITS",
    "model.maxSize": "Max file size: 50MB",
    "model.validating": "Validating...",
    "model.valid": "File valid",
    "model.invalid": "Invalid file",
    "model.useSample": "Use Sample Data",

    // Settings
    "settings.normalization": "Normalization",
    "settings.threshold": "Threshold",
    "settings.sensitivity": "Sensitivity",
    "settings.outputFormat": "Output Format",
    "settings.resolution": "Resolution",

    // Status
    "status.idle": "Ready",
    "status.uploading": "Uploading...",
    "status.processing": "Processing...",
    "status.complete": "Complete",
    "status.error": "Error",

    // Model names
    "model1.name": "Coronal Hole Segmentation",
    "model1.desc": "Segment and analyze coronal holes in solar imagery",
    "model2.name": "Active Region Segmentation",
    "model2.desc": "Detect and segment active regions on the Sun",
    "model3.name": "Galaxy Detection",
    "model3.desc": "Detect galaxies in astronomical images using YOLOv5",
    "model4.name": "Solar Flare Detection",
    "model4.desc": "Anomaly detection of solar flares from VLF signal data",

    // About
    "about.title": "About This Model",
    "about.overview": "Overview",
    "about.capabilities": "Capabilities",
    "about.requirements": "Requirements",

    // Footer
    "footer.copyright": "© 2026 AstroHub. All rights reserved.",
    "footer.contact": "Contact",
    "footer.terms": "Terms of Service",
    "footer.privacy": "Privacy Policy",
  },
  sk: {
    // Navigation
    "nav.home": "Domov",
    "nav.models": "Modely",
    "nav.about": "O modeli",
    "nav.userManual": "Používateľská príručka",
    "nav.restApi": "REST API",
    "nav.main": "Hlavná",

    // Homepage
    "home.title": "AstroHub",
    "home.subtitle": "Laboratórium vesmírneho výskumu",
    "home.description":
      "Objavujte vesmír prostredníctvom pokročilých astronomických modelov a najmodernejších nástrojov na analýzu dát.",
    "home.exploreModels": "Preskúmať modely",
    "home.learnMore": "Zistiť viac",
    "home.projects": "Naše projekty",
    "home.projectsDesc":
      "Objavte naše prebiehajúce výskumné iniciatívy a prelomové objavy.",
    "home.gallery": "Kozmická galéria",
    "home.galleryDesc":
      "Ohromujúce snímky z našich teleskopov a vesmírnych misií.",
    "home.stats.models": "AI Modely",
    "home.stats.projects": "Projekty",
    "home.stats.researchers": "Výskumníci",
    "home.stats.papers": "Publikácie",

    // Models
    "model.upload": "Nahrať dáta",
    "model.uploadDesc":
      "Nahrajte vaše astronomické dáta (PNG, FITS, satelitné snímky)",
    "model.sampleData": "Ukážkové dáta",
    "model.sampleDataDesc": "Nemáte dáta? Vyskúšajte naše vzorové datasety",
    "model.settings": "Nastavenia modelu",
    "model.settingsDesc": "Nakonfigurujte parametre pre optimálne výsledky",
    "model.run": "Spustiť model",
    "model.running": "Spracováva sa...",
    "model.results": "Výsledky",
    "model.download": "Stiahnuť výsledky",
    "model.noResults": "Spustite model pre zobrazenie výsledkov",
    "model.dragDrop": "Pretiahnite súbory sem, alebo kliknite pre výber",
    "model.supportedFormats": "Podporované formáty: PNG, JPG, FITS",
    "model.maxSize": "Max. veľkosť súboru: 50MB",
    "model.validating": "Overovanie...",
    "model.valid": "Súbor platný",
    "model.invalid": "Neplatný súbor",
    "model.useSample": "Použiť ukážkové dáta",

    // Settings
    "settings.normalization": "Normalizácia",
    "settings.threshold": "Prahová hodnota",
    "settings.sensitivity": "Citlivosť",
    "settings.outputFormat": "Výstupný formát",
    "settings.resolution": "Rozlíšenie",

    // Status
    "status.idle": "Pripravený",
    "status.uploading": "Nahráva sa...",
    "status.processing": "Spracováva sa...",
    "status.complete": "Dokončené",
    "status.error": "Chyba",

    // Model names
    "model1.name": "Segmentácia koronálnych dier",
    "model1.desc":
      "Segmentácia a analýza koronálnych dier v slnečných snímkach",
    "model2.name": "Segmentácia aktívnych regiónov",
    "model2.desc": "Detekcia a segmentácia aktívnych regiónov na Slnku",
    "model3.name": "Detekcia galaxií",
    "model3.desc": "Detekcia galaxií v astronomických snímkach pomocou YOLOv5",
    "model4.name": "Detekcia slnečných erupcií",
    "model4.desc": "Detekcia anomálií slnečných erupcií z VLF signálových dát",

    // About
    "about.title": "O tomto modeli",
    "about.overview": "Prehľad",
    "about.capabilities": "Schopnosti",
    "about.requirements": "Požiadavky",

    // Footer
    "footer.copyright": "© 2026 AstroHub. Všetky práva vyhradené.",
    "footer.contact": "Kontakt",
    "footer.terms": "Podmienky služby",
    "footer.privacy": "Zásady ochrany osobných údajov",
  },
};

const LanguageContext = createContext(undefined);

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState("en");

  const t = (key) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
