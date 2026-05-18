import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Database, Download, Check, Loader2, ImageIcon } from "lucide-react";
import { extractMetadataFromFilename } from "@/services/predictionApi";

// Coronal holes sample files (model 1)
const coronalHolesFiles = [
  "/test_data/ch/aia_ch_2019_09_10T12_00_00.png",
  "/test_data/ch/aia_ch_2019_09_13T00_00_00.png",
  "/test_data/ch/aia_ch_2019_09_14T18_00_00.png",
  "/test_data/ch/aia_ch_2019_09_18T00_00_00.png",
  "/test_data/ch/aia_ch_2019_09_19T06_00_00.png",
  "/test_data/ch/suvi_ch_2020_10_03T18_00_00.png",
  "/test_data/ch/suvi_ch_2020_10_09T00_00_00.png",
  "/test_data/ch/suvi_ch_2021_09_14T06_00_00.png",
  "/test_data/ch/suvi_ch_2021_10_09T12_00_00.png",
];

// Active regions sample files (model 2)
const activeRegionsFiles = [
  "/test_data/ar/aia_ar_2020_10_02T23_59_45.png",
  "/test_data/ar/aia_ar_2021_09_13T00_00_09.png",
  "/test_data/ar/aia_ar_2022_10_11T18_00_09.png",
  "/test_data/ar/aia_ar_2022_10_14T00_00_09.png",
  "/test_data/ar/aia_ar_2023_09_01T17_59_57.png",
  "/test_data/ar/suvi_ar_2023_10_12T18_00_09.png",
  "/test_data/ar/suvi_ar_2023_10_13T00_00_09.png",
  "/test_data/ar/suvi_ar_2023_10_13T06_00_09.png",
];

// Galaxy detection sample files (model 3) - split into 3 datasets
const galaxyFilesSet1 = [
  // Set 1: r-band images
  "/test_data/galaxy/fpC-005061-r5-0123.jpg",
  "/test_data/galaxy/fpC-005061-r5-0191.jpg",
  "/test_data/galaxy/fpC-005061-r5-0287.jpg",
  "/test_data/galaxy/fpC-005061-r5-0313.jpg",
  "/test_data/galaxy/fpC-005061-r4-0429.jpg",
];

const galaxyFilesSet2 = [
  // Set 2: z-band images
  "/test_data/galaxy/fpC-006104-z2-0032.jpg",
  "/test_data/galaxy/fpC-006104-z2-0027.jpg",
  "/test_data/galaxy/fpC-005225-z6-0163.jpg",
  "/test_data/galaxy/fpC-005140-z1-0038.jpg",
  "/test_data/galaxy/fpC-005194-z3-0648.jpg",
];

const galaxyFilesSet3 = [
  // Set 3: g, i, u-band images
  "/test_data/galaxy/fpC-006160-g5-0042.jpg",
  "/test_data/galaxy/fpC-006160-i5-0042.jpg",
  "/test_data/galaxy/fpC-005137-u4-0258.jpg",
  "/test_data/galaxy/fpC-005087-u3-0274.jpg",
  "/test_data/galaxy/fpC-005087-u6-0119.jpg",
];

// Sample dataset definitions with real files
const coronalHolesSampleDatasets = [
  {
    id: "aia-ch-2019",
    nameEn: "AIA Coronal Holes Sep 2019",
    nameSk: "AIA koronálne diery sep 2019",
    descEn: "SDO AIA 193Å coronal hole imagery",
    descSk: "Snímky koronálnych dier zo SDO AIA 193Å",
    files: coronalHolesFiles.filter((f) => f.includes("aia_ch_2019")),
    thumbnail: "/test_data/ch/aia_ch_2019_09_10T12_00_00.png",
  },
  {
    id: "suvi-ch-2020-2021",
    nameEn: "SUVI Coronal Holes 2020-2021",
    nameSk: "SUVI koronálne diery 2020-2021",
    descEn: "GOES-16 SUVI coronal hole observations",
    descSk: "Pozorovania koronálnych dier z GOES-16 SUVI",
    files: coronalHolesFiles.filter((f) => f.includes("suvi_ch")),
    thumbnail: "/test_data/ch/suvi_ch_2020_10_03T18_00_00.png",
  },
  {
    id: "all-ch",
    nameEn: "All Coronal Holes Data",
    nameSk: "Všetky dáta koronálnych dier",
    descEn: "Complete sample dataset (AIA + SUVI)",
    descSk: "Kompletná ukážková sada (AIA + SUVI)",
    files: coronalHolesFiles,
    thumbnail: "/test_data/ch/aia_ch_2019_09_10T12_00_00.png",
  },
];

const activeRegionsSampleDatasets = [
  {
    id: "aia-ar-2020-2023",
    nameEn: "AIA Active Regions 2020-2023",
    nameSk: "AIA aktívne regióny 2020-2023",
    descEn: "SDO AIA 171Å solar active region imagery",
    descSk: "Snímky aktívnych regiónov zo SDO AIA 171Å",
    files: activeRegionsFiles.filter((f) => f.includes("aia_ar")),
    thumbnail: "/test_data/ar/aia_ar_2020_10_02T23_59_45.png",
  },
  {
    id: "suvi-ar-oct2023",
    nameEn: "SUVI Active Regions Oct 2023",
    nameSk: "SUVI aktívne regióny okt 2023",
    descEn: "GOES-16 SUVI solar imagery with active regions",
    descSk: "Slnečné snímky GOES-16 SUVI s aktívnymi regiónmi",
    files: activeRegionsFiles.filter((f) => f.includes("suvi_ar")),
    thumbnail: "/test_data/ar/suvi_ar_2023_10_12T18_00_09.png",
  },
  {
    id: "all-ar",
    nameEn: "All Active Regions Data",
    nameSk: "Všetky dáta aktívnych regiónov",
    descEn: "Complete sample dataset (AIA + SUVI)",
    descSk: "Kompletná ukážková sada (AIA + SUVI)",
    files: activeRegionsFiles,
    thumbnail: "/test_data/ar/aia_ar_2020_10_02T23_59_45.png",
  },
];

const galaxySampleDatasets = [
  {
    id: "sdss-r-band",
    nameEn: "SDSS r-band Survey",
    nameSk: "SDSS r-band prieskum",
    descEn: "5 images from r-band filter (best for galaxies)",
    descSk: "5 snímok z r-band filtra (najlepšie pre galaxie)",
    files: galaxyFilesSet1,
    thumbnail: "/test_data/galaxy/fpC-005061-r5-0123.jpg",
  },
  {
    id: "sdss-z-band",
    nameEn: "SDSS z-band Survey",
    nameSk: "SDSS z-band prieskum",
    descEn: "5 images from z-band filter (red/infrared)",
    descSk: "5 snímok z z-band filtra (červený/infračervený)",
    files: galaxyFilesSet2,
    thumbnail: "/test_data/galaxy/fpC-006104-z2-0032.jpg",
  },
  {
    id: "sdss-multi-band",
    nameEn: "SDSS Multi-band Survey",
    nameSk: "SDSS multi-band prieskum",
    descEn: "5 images from g, i, u-band filters",
    descSk: "5 snímok z g, i, u-band filtrov",
    files: galaxyFilesSet3,
    thumbnail: "/test_data/galaxy/fpC-006160-g5-0042.jpg",
  },
];

const modelSampleData = {
  1: coronalHolesSampleDatasets,
  2: activeRegionsSampleDatasets,
  3: galaxySampleDatasets,
};

/**
 * Fetch image from URL and convert to File object
 */
const fetchImageAsFile = async (url) => {
  const response = await fetch(url);
  const blob = await response.blob();
  const filename = url.split("/").pop();
  return new File([blob], filename, { type: "image/png" });
};

/**
 * Load all files from a dataset
 */
export const loadSampleDataset = async (datasetId, modelId, onProgress) => {
  const datasets = modelSampleData[modelId] || [];
  const dataset = datasets.find((d) => d.id === datasetId);

  if (!dataset) {
    throw new Error(`Dataset ${datasetId} not found`);
  }

  const files = [];
  const total = dataset.files.length;

  for (let i = 0; i < dataset.files.length; i++) {
    const url = dataset.files[i];
    const file = await fetchImageAsFile(url);
    const metadata = extractMetadataFromFilename(file.name);

    files.push({
      id: `sample-${Date.now()}-${i}`,
      name: file.name,
      size: file.size,
      type: file.type,
      status: "valid",
      rawFile: file,
      metadata,
      preview: URL.createObjectURL(file),
    });

    onProgress?.(((i + 1) / total) * 100);
  }

  return files;
};

const SampleData = ({
  onUseSample,
  selectedDatasetId,
  modelId,
  onLoadSampleFiles,
}) => {
  const { t, language } = useLanguage();
  const [loadingDataset, setLoadingDataset] = useState(null);
  const [loadProgress, setLoadProgress] = useState(0);
  const [expandedDataset, setExpandedDataset] = useState(null);

  const sampleDatasets = modelSampleData[modelId] || [];

  const handleLoadDataset = async (datasetId) => {
    if (loadingDataset) return;

    setLoadingDataset(datasetId);
    setLoadProgress(0);

    try {
      const files = await loadSampleDataset(datasetId, modelId, (progress) => {
        setLoadProgress(progress);
      });

      onUseSample(datasetId);
      onLoadSampleFiles?.(files);
    } catch (error) {
      console.error("Failed to load sample dataset:", error);
    } finally {
      setLoadingDataset(null);
      setLoadProgress(0);
    }
  };

  const toggleExpand = (datasetId) => {
    setExpandedDataset(expandedDataset === datasetId ? null : datasetId);
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Card variant="glass">
      <CardHeader className="p-4 sm:p-6">
        <CardTitle className="text-base sm:text-lg flex items-center gap-2">
          <Database className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          {t("model.sampleData")}
        </CardTitle>
        <CardDescription className="text-xs sm:text-sm">
          {t("model.sampleDataDesc")}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
        <div className="grid gap-3">
          {sampleDatasets.map((dataset) => (
            <div key={dataset.id} className="space-y-2">
              <div
                className={`flex items-center gap-2 sm:gap-4 p-2 sm:p-3 rounded-lg border transition-all duration-200 cursor-pointer ${
                  selectedDatasetId === dataset.id
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/50 bg-secondary/30"
                }`}
                onClick={() => toggleExpand(dataset.id)}
              >
                <img
                  src={dataset.thumbnail}
                  alt={language === "en" ? dataset.nameEn : dataset.nameSk}
                  className="w-12 h-12 sm:w-16 sm:h-16 rounded-lg object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-xs sm:text-sm truncate">
                    {language === "en" ? dataset.nameEn : dataset.nameSk}
                  </h4>
                  <p className="text-[10px] sm:text-xs text-muted-foreground line-clamp-1 sm:line-clamp-none">
                    {language === "en" ? dataset.descEn : dataset.descSk}
                  </p>
                  <div className="flex items-center gap-3 mt-0.5 sm:mt-1 text-[10px] sm:text-xs text-muted-foreground">
                    <span>
                      {dataset.files.length}{" "}
                      {language === "en" ? "images" : "obr."}
                    </span>
                  </div>
                </div>
                <Button
                  variant={
                    selectedDatasetId === dataset.id ? "default" : "outline"
                  }
                  size="sm"
                  className="shrink-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLoadDataset(dataset.id);
                  }}
                  disabled={loadingDataset !== null}
                >
                  {loadingDataset === dataset.id ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                      {Math.round(loadProgress)}%
                    </>
                  ) : selectedDatasetId === dataset.id ? (
                    <>
                      <Check className="w-4 h-4 mr-1" />
                      {language === "en" ? "Loaded" : "Načítané"}
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-1" />
                      {language === "en" ? "Load" : "Načítať"}
                    </>
                  )}
                </Button>
              </div>

              {/* Expanded preview of files */}
              {expandedDataset === dataset.id && (
                <div className="ml-4 p-3 rounded-lg bg-secondary/20 border border-border">
                  <p className="text-xs text-muted-foreground mb-2">
                    {language === "en"
                      ? "Files in this dataset:"
                      : "Súbory v tejto sade:"}
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                    {dataset.files.map((file, index) => {
                      const filename = file.split("/").pop();
                      const metadata = extractMetadataFromFilename(filename);
                      return (
                        <div
                          key={index}
                          className="group relative aspect-square rounded-md overflow-hidden border border-border bg-background"
                        >
                          <img
                            src={file}
                            alt={filename}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-1">
                            <Badge
                              variant="outline"
                              className="text-[10px] mb-1"
                            >
                              {metadata.instrument.toUpperCase()}
                            </Badge>
                            <span className="text-[9px] text-muted-foreground text-center">
                              {metadata.date}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ))}

          {sampleDatasets.length === 0 && (
            <div className="text-center py-6 text-muted-foreground">
              <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">
                {language === "en"
                  ? "No sample data available for this model"
                  : "Pre tento model nie sú dostupné ukážkové dáta"}
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default SampleData;
