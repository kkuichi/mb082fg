/**
 * modelContent
 * -----------------
 * Centralized content and API metadata for each model displayed on the
 * Model page. This object is indexed by model id (1..4) and contains two
 * main sections:
 *  - about: { en, sk } -> human-readable texts used in the About/Manual UI
 *    - overview: short description string
 *    - capabilities: array of feature strings
 *    - technicalDetails: longer technical description
 *    - useCases: array of example use cases
 *  - api: metadata consumed by the API docs UI (endpoint, method, tasktype,
 *    instruments, wavelengths, inputFormat, outputFormat)
 *
 * The ModelPage component imports this object to render localized content
 * and to display API examples for each model. Keep field names stable so
 * UI components can safely access them.
 */

export const modelContent = {
  1: {
    // Coronal Holes Detection
    about: {
      en: {
        overview:
          "This deep learning model specializes in automatic detection and segmentation of Coronal Holes (CH) on the solar disk. Coronal holes are regions of the Sun's corona that appear darker in extreme ultraviolet (EUV) and soft X-ray images due to lower density and temperature. They are the source of high-speed solar wind streams that can affect Earth's magnetosphere.",
        capabilities: [
          "Automatic coronal hole boundary detection",
          "Multi-threshold segmentation (conservative/medium/aggressive)",
          "Heliographic coordinate calculation for detected regions",
          "Area measurement in megameters squared (Mm²)",
        ],
        technicalDetails:
          "The model uses a U-Net architecture trained on SDO/AIA 193Å and GOES/SUVI 195Å images. It processes 512×512 pixel images and outputs binary segmentation masks with detected coronal hole regions.",
        useCases: [
          "Space weather forecasting",
          "Solar wind stream prediction",
          "Long-term solar activity monitoring",
          "Research on coronal hole evolution",
        ],
      },
      sk: {
        overview:
          "Tento model hlbokého učenia sa špecializuje na automatickú detekciu a segmentáciu koronálnych dier (CH) na slnečnom disku. Koronálne diery sú oblasti slnečnej koróny, ktoré sa javia tmavšie na snímkach v extrémnom ultrafialovom (EUV) a mäkkom röntgenovom žiarení kvôli nižšej hustote a teplote. Sú zdrojom vysokorýchlostných prúdov slnečného vetra, ktoré môžu ovplyvniť magnetosféru Zeme.",
        capabilities: [
          "Automatická detekcia hraníc koronálnych dier",
          "Viacprahová segmentácia (konzervatívna/stredná/agresívna)",
          "Výpočet heliografických súradníc detekovaných oblastí",
          "Meranie plochy v megametroch štvorcových (Mm²)",
        ],
        technicalDetails:
          "Model využíva architektúru U-Net trénovanú na snímkach SDO/AIA 193Å a GOES/SUVI 195Å. Spracováva obrázky 512×512 pixelov a vytvára binárne segmentačné masky s detekovanými oblasťami koronálnych dier.",
        useCases: [
          "Predpoveď kozmického počasia",
          "Predikcia prúdov slnečného vetra",
          "Dlhodobé monitorovanie slnečnej aktivity",
          "Výskum evolúcie koronálnych dier",
        ],
      },
    },
    api: {
      endpoint: "/predict",
      method: "POST",
      tasktype: "CH",
      instruments: ["aia", "suvi"],
      wavelengths: ["193Å (AIA)", "195Å (SUVI)"],
      inputFormat: "PNG image (512×512 recommended)",
      outputFormat: "JSON with segmentation mask and statistics",
    },
  },
  2: {
    // Active Regions Detection
    about: {
      en: {
        overview:
          "This model is designed for automatic detection and analysis of Active Regions (AR) on the Sun. Active regions are areas of intense magnetic activity characterized by sunspots, plages, and associated phenomena. They are the primary sources of solar flares and coronal mass ejections (CMEs) that can cause geomagnetic storms on Earth.",
        capabilities: [
          "Active region boundary detection and segmentation",
          "Sunspot group identification",
          "Magnetic complexity assessment",
          "Area and position measurements in heliographic coordinates",
        ],
        technicalDetails:
          "The model employs a convolutional neural network trained on SDO/AIA and GOES/SUVI magnetogram and EUV observations. It can process multiple wavelength inputs to identify regions of enhanced magnetic flux concentration.",
        useCases: [
          "Solar flare prediction",
          "CME source identification",
          "Space weather alerting",
          "Solar cycle activity tracking",
        ],
      },
      sk: {
        overview:
          "Tento model je navrhnutý pre automatickú detekciu a analýzu aktívnych oblastí (AR) na Slnku. Aktívne oblasti sú miesta intenzívnej magnetickej aktivity charakterizované slnečnými škvrnami, plagami a súvisiacimi javmi. Sú primárnymi zdrojmi slnečných erupcií a koronálnych výronov hmoty (CME), ktoré môžu spôsobiť geomagnetické búrky na Zemi.",
        capabilities: [
          "Detekcia hraníc a segmentácia aktívnych oblastí",
          "Identifikácia skupín slnečných škvŕn",
          "Hodnotenie magnetickej komplexnosti",
          "Meranie plochy a polohy v heliografických súradniciach",
        ],
        technicalDetails:
          "Model využíva konvolučnú neurónovú sieť trénovanú na magnetogramoch a EUV pozorovaniach z SDO/AIA a GOES/SUVI. Dokáže spracovať vstupy z viacerých vlnových dĺžok na identifikáciu oblastí so zvýšenou koncentráciou magnetického toku.",
        useCases: [
          "Predikcia slnečných erupcií",
          "Identifikácia zdrojov CME",
          "Varovanie pred kozmickým počasím",
          "Sledovanie aktivity slnečného cyklu",
        ],
      },
    },
    api: {
      endpoint: "/predict",
      method: "POST",
      tasktype: "AR",
      instruments: ["aia", "suvi"],
      wavelengths: ["171Å, 193Å, 304Å (AIA)", "195Å (SUVI)"],
      inputFormat: "PNG image (512×512 recommended)",
      outputFormat: "JSON with segmentation mask and active region statistics",
    },
  },
  3: {
    // Galaxy Detection
    about: {
      en: {
        overview:
          "This model uses a YOLOv5 object detection architecture to identify galaxies in astronomical survey images. It was trained on data from the Sloan Digital Sky Survey (SDSS) and can detect the presence of galaxies in wide-field astronomical images.",
        capabilities: [
          "Galaxy presence detection (binary classification)",
          "Bounding box localization of detected galaxies",
          "Confidence score for each detection",
          "Batch processing of multiple images",
        ],
        technicalDetails:
          "The model is based on YOLOv5 (You Only Look Once v5) architecture, trained with custom weights on SDSS r-band images. Detection parameters: IoU threshold 0.25, confidence threshold 0.3, input resolution 1280px.",
        useCases: [
          "Automated galaxy survey processing",
          "Galaxy catalog creation",
          "Preliminary screening of astronomical images",
          "Educational tool for galaxy identification",
        ],
      },
      sk: {
        overview:
          "Tento model využíva architektúru detekcie objektov YOLOv5 na identifikáciu galaxií v astronomických prieskumných snímkach. Bol trénovaný na dátach zo Sloan Digital Sky Survey (SDSS) a dokáže detekovať prítomnosť galaxií v širokouhlých astronomických snímkach.",
        capabilities: [
          "Detekcia prítomnosti galaxie (binárna klasifikácia)",
          "Lokalizácia detekovaných galaxií ohraničujúcim rámcom",
          "Skóre istoty pre každú detekciu",
          "Dávkové spracovanie viacerých obrázkov",
        ],
        technicalDetails:
          "Model je založený na architektúre YOLOv5 (You Only Look Once v5), trénovaný s vlastnými váhami na snímkach SDSS r-band. Parametre detekcie: IoU prah 0.25, prah istoty 0.3, vstupné rozlíšenie 1280px.",
        useCases: [
          "Automatizované spracovanie prieskumov galaxií",
          "Tvorba katalógu galaxií",
          "Predbežné triedenie astronomických snímok",
          "Vzdelávací nástroj pre identifikáciu galaxií",
        ],
      },
    },
    api: {
      endpoint: "/predict_galaxy",
      method: "POST",
      tasktype: "GALAXY",
      instruments: ["sdss"],
      wavelengths: ["r-band (SDSS)"],
      inputFormat: "JPEG/PNG image",
      outputFormat: "JSON with detection results",
    },
  },
  4: {
    // Solar Flares
    about: {
      en: {
        overview:
          "This model detects solar flares using anomaly detection on Very Low Frequency (VLF) radio signal data. Solar flares cause sudden ionospheric disturbances (SIDs) that are detectable as anomalies in VLF signal strength recordings. The model uses an autoencoder neural network trained on normal (non-flare) data to identify unusual signal patterns indicative of solar flare activity.",
        capabilities: [
          "Anomaly detection in VLF signal time series",
          "Configurable detection threshold (1-99 percentile)",
          "Multi-frequency analysis (20.27kHz, 23.4kHz, 22.1kHz, 19.8kHz, 24kHz)",
          "Hourly resolution flare detection over custom 24h windows",
        ],
        technicalDetails:
          "The model uses an autoencoder architecture (128→64→32→2 neurons) trained on VLF signal features from normal conditions. It computes reconstruction error (MSE) for each data point – high MSE indicates anomalous activity consistent with solar flares. The threshold is set as a percentile of MSE values from the normal training data.",
        useCases: [
          "Solar flare detection from ground-based VLF receivers",
          "Space weather monitoring using radio signals",
          "Ionospheric disturbance detection",
          "Historical solar activity analysis",
        ],
      },
      sk: {
        overview:
          "Tento model detekuje slnečné erupcie pomocou detekcie anomálií v dátach rádiových signálov veľmi nízkej frekvencie (VLF). Slnečné erupcie spôsobujú náhle ionosférické poruchy (SID), ktoré sú detekovateľné ako anomálie v záznamoch sily VLF signálov. Model používa autoenkodérovú neurónovú sieť trénovanú na normálnych (bezporuchových) dátach na identifikáciu neobvyklých vzorcov signálu naznačujúcich slnečnú erupciu.",
        capabilities: [
          "Detekcia anomálií v časových radoch VLF signálov",
          "Konfigurovateľný prah detekcie (1-99 percentil)",
          "Viacfrekvenčná analýza (20.27kHz, 23.4kHz, 22.1kHz, 19.8kHz, 24kHz)",
          "Hodinové rozlíšenie detekcie erupcií vo vlastnom 24h okne",
        ],
        technicalDetails:
          "Model používa architektúru autoenkodéra (128→64→32→2 neuróny) trénovanú na VLF signálových vlastnostiach za normálnych podmienok. Vypočítava chybu rekonštrukcie (MSE) pre každý dátový bod – vysoká MSE indikuje anomálnu aktivitu konzistentnú so slnečnými erupciami. Prah je nastavený ako percentil MSE hodnôt z normálnych tréningových dát.",
        useCases: [
          "Detekcia slnečných erupcií z pozemných VLF prijímačov",
          "Monitorovanie kozmického počasia pomocou rádiových signálov",
          "Detekcia ionosférických porúch",
          "Analýza historickej slnečnej aktivity",
        ],
      },
    },
    api: {
      endpoint: "/predict_flare",
      method: "POST",
      tasktype: "FLARE",
      instruments: ["vlf"],
      wavelengths: ["20.27kHz, 23.4kHz, 22.1kHz, 19.8kHz, 24kHz"],
      inputFormat: "CSV time series data",
      outputFormat: "JSON with anomaly detection results",
    },
  },
};
