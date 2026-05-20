import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useLanguage } from "@/contexts/LanguageContext";
import ModelHeader from "@/components/layout/ModelHeader";
import ModelSidebar from "@/components/layout/ModelSidebar";
import FileUpload from "@/components/model/FileUpload";
import SampleData from "@/components/model/SampleData";
import ModelSettings from "@/components/model/ModelSettings";
import FlareSettings from "@/components/model/FlareSettings";
import ModelResults from "@/components/model/ModelResults";
import GalaxyResults from "@/components/model/GalaxyResults";
import FlareResults from "@/components/model/FlareResults";
import ProcessingStatus from "@/components/model/ProcessingStatus";
import {
  MainContentSkeleton,
  AboutSkeleton,
  ApiSkeleton,
} from "@/components/model/ModelSkeletons";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Play,
  BookOpen,
  Code2,
  Sun,
  Flame,
  CloudMoon,
  Rocket,
  Globe2,
  AlertCircle,
  Clock,
  Beaker,
  Activity,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import {
  predictMultipleImages,
  predictMultipleGalaxies,
} from "@/services/predictionApi";
import { loadFlareData, detectFlares } from "@/services/flareDetection";
import { modelContent } from "@/data/modelContent";

const modelInfo = {
  1: {
    icon: Sun,
    nameKey: "model1.name",
    descKey: "model1.desc",
    color: "primary",
    tasktype: "CH", // Coronal Holes
  },
  2: {
    icon: Flame,
    nameKey: "model2.name",
    descKey: "model2.desc",
    color: "orange-400",
    tasktype: "AR", // Active Regions
  },
  3: {
    icon: CloudMoon,
    nameKey: "model3.name",
    descKey: "model3.desc",
    color: "purple-400",
    tasktype: "GALAXY",
  },
  4: {
    icon: Rocket,
    nameKey: "model4.name",
    descKey: "model4.desc",
    color: "orange-400",
    tasktype: "FLARE",
  },
};

const ModelPage = () => {
  const { modelId, section = "main" } = useParams();
  const { t, language } = useLanguage();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [selectedSample, setSelectedSample] = useState();
  const [processingState, setProcessingState] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState(null);
  const [errorDetails, setErrorDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [settings, setSettings] = useState({
    threshold: "medium",
    outputFormat: "png",
    // Flare model settings
    startDateTime: "2013-05-07T07:00",
    thresholdPercentile: 80,
  });
  const [flareData, setFlareData] = useState(null);
  const [flareResults, setFlareResults] = useState(null);

  const model = modelInfo[modelId] || modelInfo["1"];
  const Icon = model.icon;

  // Check if this model has backend support
  const hasBackendSupport = model.tasktype !== null;

  // --- Lifecycle: reset state when switching models/sections ---
  // When `modelId` or `section` changes, clear local state to ensure a
  // consistent UI (skeletons and transition states).
  // Also load model-specific data when needed (e.g., flare dataset).
  // Reset all data and show loading skeleton when switching between models
  useEffect(() => {
    setIsLoading(true);
    setUploadedFiles([]);
    setSelectedSample(undefined);
    setProcessingState("idle");
    setProgress(0);
    setResults(null);
    setErrorDetails(null);
    setFlareResults(null);
    setFlareData(null);

    // Load flare data if model 4
    if (modelId === "4") {
      loadFlareData()
        .then((data) => {
          setFlareData(data);
        })
        .catch((err) => {
          console.error("Failed to load flare data:", err);
        });
    }

    // Simulate brief loading for smooth transition
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 400);

    return () => clearTimeout(timer);
  }, [modelId, section]);

  const handleRunModel = async () => {
    // --- Run model handler ---
    // Main handler for running model processing. Distinguishes between:
    // - FLARE: uses local dataset, no file uploads
    // - GALAXY: calls a dedicated galaxy API
    // - others: sends uploaded files as requests to the backend
    // The function updates `processingState`, `progress`, `results` and
    // shows toast notifications for success/error.
    // Flare model - different flow (no file upload needed)
    if (model.tasktype === "FLARE") {
      if (!flareData) {
        toast({
          title: language === "en" ? "Data not loaded" : "Dáta nie sú načítané",
          description:
            language === "en"
              ? "Flare dataset is still loading..."
              : "Dataset erupcií sa stále načítava...",
          variant: "destructive",
        });
        return;
      }

      setProcessingState("processing");
      setProgress(0);
      setFlareResults(null);
      setResults(null);

      try {
        // Simulate brief processing
        setProgress(50);
        const result = await detectFlares(
          flareData,
          settings.startDateTime,
          settings.thresholdPercentile,
        );
        setProgress(100);
        setFlareResults(result);
        setProcessingState("complete");

        toast({
          title:
            language === "en" ? "Processing Complete" : "Spracovanie dokončené",
          description:
            language === "en"
              ? `Found ${result.totalAnomalies} anomalies in ${result.totalRows} hours`
              : `Nájdených ${result.totalAnomalies} anomálií v ${result.totalRows} hodinách`,
        });
      } catch (error) {
        setProcessingState("error");
        setErrorDetails(error.message);
      }
      return;
    }

    // Get valid files
    const validFiles = uploadedFiles.filter(
      (f) => f.status === "valid" && f.rawFile,
    );

    if (validFiles.length === 0 && !selectedSample) {
      toast({
        title: language === "en" ? "No data selected" : "Žiadne dáta vybrané",
        description:
          language === "en"
            ? "Please upload files or select sample data"
            : "Prosím, nahrajte súbory alebo vyberte ukážkové dáta",
        variant: "destructive",
      });
      return;
    }

    // Check if model has backend support
    if (!hasBackendSupport) {
      toast({
        title:
          language === "en" ? "Model Not Available" : "Model nie je dostupný",
        description:
          language === "en"
            ? "This model does not have backend processing yet."
            : "Tento model ešte nemá implementované backendové spracovanie.",
        variant: "destructive",
      });
      return;
    }

    setResults(null);
    setErrorDetails(null);
    setProcessingState("processing");
    setProgress(0);

    try {
      let apiResults;

      if (model.tasktype === "GALAXY") {
        // Galaxies: use a dedicated API that accepts multiple files
        // (progress callback updates the UI progress bar).
        apiResults = await predictMultipleGalaxies(validFiles, (p) => {
          setProgress(p);
        });
      } else {
        // Solar segmentation models: build a request object per file
        // containing metadata expected by the backend. This keeps the
        // frontend agnostic of the server internals — we only provide
        // instrument/date/time/threshold along with the raw file.
        const requests = validFiles.map((file) => ({
          file: file.rawFile,
          threshold: settings.threshold,
          tasktype: model.tasktype,
          instrument: file.metadata?.instrument || "aia",
          date: file.metadata?.date || new Date().toISOString().split("T")[0],
          time: file.metadata?.time || "12:00:00",
        }));

        apiResults = await predictMultipleImages(requests, (p) => {
          setProgress(p);
        });
      }

      // Check if all failed (likely connection issue)
      const allFailed = apiResults.every((r) => !r.success);
      const firstError = apiResults.find((r) => !r.success)?.error || "";

      if (allFailed && firstError.includes("Failed to fetch")) {
        setProcessingState("error");
        setErrorDetails(
          "Failed to fetch - Cannot connect to the AstroHub backend services",
        );
        toast({
          title: language === "en" ? "Connection Failed" : "Pripojenie zlyhalo",
          description:
            language === "en"
              ? "Cannot reach Flask backend. See details below."
              : "Nie je možné sa pripojiť k Flask backendu. Pozrite si detaily nižšie.",
          variant: "destructive",
        });
        return;
      }

      setProcessingState("complete");
      setResults(apiResults);

      // Count successes and failures
      const successCount = apiResults.filter((r) => r.success).length;
      const failCount = apiResults.filter((r) => !r.success).length;

      if (failCount === 0) {
        toast({
          title:
            language === "en" ? "Processing Complete" : "Spracovanie dokončené",
          description:
            language === "en"
              ? `Successfully processed ${successCount} image(s)`
              : `Úspešne spracovaných ${successCount} obrázok(ov)`,
        });
      } else if (successCount > 0) {
        toast({
          title:
            language === "en" ? "Partially Complete" : "Čiastočne dokončené",
          description:
            language === "en"
              ? `${successCount} succeeded, ${failCount} failed`
              : `${successCount} úspešných, ${failCount} zlyhalo`,
          variant: "destructive",
        });
      } else {
        setProcessingState("error");
        setErrorDetails(firstError);
        toast({
          title:
            language === "en" ? "Processing Failed" : "Spracovanie zlyhalo",
          description:
            language === "en"
              ? "All images failed to process."
              : "Všetky obrázky zlyhali pri spracovaní.",
          variant: "destructive",
        });
      }
    } catch (error) {
      setProcessingState("error");
      setErrorDetails(error.message);
      toast({
        title: language === "en" ? "Error" : "Chyba",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDownload = (type) => {
    toast({
      title: language === "en" ? "Download Started" : "Sťahovanie začalo",
      description:
        language === "en"
          ? `Downloading ${type} results...`
          : `Sťahovanie ${type} výsledkov...`,
    });
  };

  const renderContent = () => {
    // --- Render content by section ---
    // Decides which view to render based on `section` (about, api, manual, main)
    // and `isLoading`. Shows skeletons during transitions for smooth UX.
    // For the main section, further distinguishes FLARE/GALAXY/other models
    // and renders corresponding components.
    // Show skeleton loading during transitions
    if (isLoading) {
      switch (section) {
        case "about":
          return <AboutSkeleton />;
        case "api":
          return <ApiSkeleton />;
        case "manual":
          return <AboutSkeleton />;
        case "main":
        default:
          return <MainContentSkeleton />;
      }
    }

    switch (section) {
      case "about": {
        const content =
          modelContent[modelId]?.about?.[language] ||
          modelContent["1"].about[language];
        const apiInfo = modelContent[modelId]?.api;
        const isComingSoon = apiInfo?.status === "Coming soon";

        return (
          <div className="max-w-4xl mx-auto space-y-6">
            <Card variant="glass">
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-primary/20 flex items-center justify-center">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <CardTitle className="text-2xl">
                        {t(model.nameKey)}
                      </CardTitle>
                      {isComingSoon && (
                        <Badge
                          variant="outline"
                          className="border-amber-500/50 text-amber-500"
                        >
                          <Clock className="w-3 h-3 mr-1" />
                          {language === "en" ? "Coming Soon" : "Pripravujeme"}
                        </Badge>
                      )}
                    </div>
                    <CardDescription className="text-base">
                      {t(model.descKey)}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-display text-lg mb-3">
                    {t("about.overview")}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {content.overview}
                  </p>
                </div>

                <div>
                  <h3 className="font-display text-lg mb-3">
                    {t("about.capabilities")}
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {content.capabilities.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 text-muted-foreground"
                      >
                        <div className="w-2 h-2 rounded-full bg-primary" />
                        {item}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-lg mb-3">
                    {language === "en"
                      ? "Technical Details"
                      : "Technické detaily"}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {content.technicalDetails}
                  </p>
                </div>

                <div>
                  <h3 className="font-display text-lg mb-3">
                    {language === "en" ? "Use Cases" : "Prípady použitia"}
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {content.useCases.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 text-muted-foreground"
                      >
                        <Beaker className="w-4 h-4 text-primary" />
                        {item}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-lg mb-3">
                    {t("about.requirements")}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline">PNG/JPEG</Badge>
                    <Badge variant="outline">512×512 px</Badge>
                    <Badge variant="outline">Max. 50 MB</Badge>
                    {apiInfo?.instruments?.map((inst, i) => (
                      <Badge key={i} variant="secondary">
                        {inst.toUpperCase()}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      }

      case "manual":
        return (
          <div className="max-w-4xl mx-auto space-y-6">
            <Card variant="glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-6 h-6 text-primary" />
                  {t("nav.userManual")}
                </CardTitle>
              </CardHeader>
              <CardContent className="prose prose-invert max-w-none">
                <h3 className="font-display">
                  {language === "en" ? "Getting Started" : "Začíname"}
                </h3>
                <p className="text-muted-foreground">
                  {language === "en"
                    ? "This guide will help you understand how to use the model effectively for your astronomical analysis tasks."
                    : "Táto príručka vám pomôže pochopiť, ako efektívne používať model pre vaše úlohy astronomickej analýzy."}
                </p>

                <h4 className="font-display mt-6">
                  {language === "en"
                    ? "Step 1: Prepare Your Data"
                    : "Krok 1: Pripravte vaše dáta"}
                </h4>
                <ul className="text-muted-foreground list-disc list-inside space-y-2">
                  <li>
                    {language === "en"
                      ? "Ensure images are in supported formats (PNG, JPEG, or FITS)"
                      : "Uistite sa, že snímky sú v podporovaných formátoch (PNG, JPEG alebo FITS)"}
                  </li>
                  <li>
                    {language === "en"
                      ? "Images should be at least 256×256 pixels"
                      : "Snímky by mali mať minimálne 256×256 pixelov"}
                  </li>
                  <li>
                    {language === "en"
                      ? "Use naming convention: {instrument}_{type}_{date}T{time}.png (e.g., aia_ch_2019_09_10T12_00_00.png)"
                      : "Použite konvenciu pomenovania: {instrument}_{type}_{date}T{time}.png (napr. aia_ch_2019_09_10T12_00_00.png)"}
                  </li>
                </ul>

                <h4 className="font-display mt-6">
                  {language === "en"
                    ? "Step 2: Configure Settings"
                    : "Krok 2: Nakonfigurujte nastavenia"}
                </h4>
                <p className="text-muted-foreground">
                  {language === "en"
                    ? "Select the detection threshold: Conservative (fewer, more certain regions), Medium (balanced), or Non-conservative (more regions)."
                    : "Vyberte prah detekcie: Konzervatívny (menej, istejších oblastí), Stredný (vyvážený), alebo Nekonzervatívny (viac oblastí)."}
                </p>

                <h4 className="font-display mt-6">
                  {language === "en"
                    ? "Step 3: Run Analysis"
                    : "Krok 3: Spustite analýzu"}
                </h4>
                <p className="text-muted-foreground">
                  {language === "en"
                    ? 'Click the "Run Model" button to start processing. The results will show detected regions with their coordinates and areas.'
                    : 'Kliknite na tlačidlo "Spustiť model" pre začatie spracovania. Výsledky zobrazia detekované oblasti s ich súradnicami a plochami.'}
                </p>
              </CardContent>
            </Card>
          </div>
        );

      case "api": {
        const apiInfo = modelContent[modelId]?.api || modelContent["1"].api;
        const isComingSoon = apiInfo?.status === "Coming soon";
        const regionName = apiInfo.tasktype === "AR" ? "regions" : "holes";

        return (
          <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6 px-1 sm:px-0">
            <Card variant="glass">
              <CardHeader className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                      <Code2 className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                      REST API
                    </CardTitle>
                    <CardDescription className="text-sm mt-1">
                      {language === "en"
                        ? "Integrate this model into your applications"
                        : "Integrujte tento model do vašich aplikácií"}
                    </CardDescription>
                  </div>
                  {isComingSoon && (
                    <Badge
                      variant="outline"
                      className="border-amber-500/50 text-amber-500 w-fit"
                    >
                      <Clock className="w-3 h-3 mr-1" />
                      {language === "en" ? "Coming Soon" : "Pripravujeme"}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6 pt-0 sm:pt-0">
                {/* API Overview - responsive grid */}
                <div className="grid grid-cols-2 gap-2 sm:gap-4">
                  <div className="p-2 sm:p-3 rounded-lg bg-secondary/30 border border-border">
                    <div className="text-[10px] sm:text-xs text-muted-foreground mb-0.5 sm:mb-1">
                      Task Type
                    </div>
                    <div className="font-mono font-semibold text-sm sm:text-base">
                      {apiInfo.tasktype}
                    </div>
                  </div>
                  <div className="p-2 sm:p-3 rounded-lg bg-secondary/30 border border-border">
                    <div className="text-[10px] sm:text-xs text-muted-foreground mb-0.5 sm:mb-1">
                      {language === "en" ? "Instruments" : "Prístroje"}
                    </div>
                    <div className="font-mono font-semibold text-sm sm:text-base">
                      {apiInfo.instruments?.join(", ").toUpperCase()}
                    </div>
                  </div>
                  <div className="p-2 sm:p-3 rounded-lg bg-secondary/30 border border-border">
                    <div className="text-[10px] sm:text-xs text-muted-foreground mb-0.5 sm:mb-1">
                      {language === "en" ? "Input" : "Vstup"}
                    </div>
                    <div className="font-mono font-semibold text-xs sm:text-sm">
                      {apiInfo.inputFormat}
                    </div>
                  </div>
                  <div className="p-2 sm:p-3 rounded-lg bg-secondary/30 border border-border">
                    <div className="text-[10px] sm:text-xs text-muted-foreground mb-0.5 sm:mb-1">
                      {language === "en" ? "Wavelengths" : "Vlnové dĺžky"}
                    </div>
                    <div className="font-mono font-semibold text-[10px] sm:text-xs truncate">
                      {apiInfo.wavelengths?.[0]}
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-display text-base sm:text-lg mb-2 sm:mb-3">
                    Endpoint
                  </h4>
                  <div className="p-2 sm:p-4 rounded-lg bg-secondary/50 border border-border font-mono text-xs sm:text-sm overflow-x-auto">
                    <span className="text-green-400">{apiInfo.method}</span>{" "}
                    <span className="break-all">{apiInfo.endpoint}</span>
                  </div>
                </div>

                <div>
                  <h4 className="font-display text-base sm:text-lg mb-2 sm:mb-3">
                    {language === "en" ? "Request Body" : "Telo požiadavky"}
                  </h4>
                  <pre className="p-2 sm:p-4 rounded-lg bg-secondary/50 border border-border font-mono text-[10px] sm:text-sm overflow-x-auto whitespace-pre-wrap sm:whitespace-pre">
                    {`{
  "image": "<base64-encoded-image>",
  "threshold": "medium",
  "tasktype": "${apiInfo.tasktype}",
  "instrument": "${apiInfo.instruments?.[0] || "aia"}",
  "date": "2024-06-01",
  "time": "12:00:00"
}`}
                  </pre>
                </div>

                <div>
                  <h4 className="font-display text-base sm:text-lg mb-2 sm:mb-3">
                    {language === "en"
                      ? "Response Example"
                      : "Príklad odpovede"}
                  </h4>
                  <pre className="p-2 sm:p-4 rounded-lg bg-secondary/50 border border-border font-mono text-[10px] sm:text-sm overflow-x-auto whitespace-pre-wrap sm:whitespace-pre">
                    {`{
  "image": "<base64-result>",
  "mask": "<compressed-mask>",
  "threshold": 0.5,
  "tasktype": "${apiInfo.tasktype}",
  "stats": {
    "obs_time": "2024-06-01T12:00:00Z",
    "instrument": "${apiInfo.instruments?.[0] || "aia"}",
    "disk": { "cx": 256, "cy": 256, "r_px": 200.5 },
    "${regionName}": [
      {
        "label": 1,
        "area_mm2": 1234.56,
        "centroid_px": [150.2, 280.5],
        "latitude": 15.2,
        "longitude": -22.4
      }
    ]
  }
}`}
                  </pre>
                </div>

                <div>
                  <h4 className="font-display text-base sm:text-lg mb-2 sm:mb-3">
                    {language === "en" ? "Python Example" : "Python príklad"}
                  </h4>
                  <pre className="p-2 sm:p-4 rounded-lg bg-secondary/50 border border-border font-mono text-[10px] sm:text-sm overflow-x-auto whitespace-pre-wrap sm:whitespace-pre">
                    {`import requests
import base64

with open("solar.png", "rb") as f:
    img_b64 = base64.b64encode(f.read()).decode()

response = requests.post(
    "http://your-server:5001/predict",
    json={
        "image": img_b64,
        "threshold": "medium",
        "tasktype": "${apiInfo.tasktype}",
        "instrument": "${apiInfo.instruments?.[0] || "aia"}",
        "date": "2024-06-01",
        "time": "12:00:00"
    }
)

result = response.json()
print(f"Found {len(result['stats']['${regionName}'])} ${regionName}")`}
                  </pre>
                </div>

                {isComingSoon && (
                  <div className="p-3 sm:p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
                    <div className="flex items-center gap-2 text-amber-500">
                      <Clock className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                      <span className="font-semibold text-sm sm:text-base">
                        {language === "en"
                          ? "API under development"
                          : "API vo vývoji"}
                      </span>
                    </div>
                    <p className="text-muted-foreground text-xs sm:text-sm mt-2">
                      {language === "en"
                        ? "The endpoint shown is a preview. Implementation may differ when released."
                        : "Zobrazený endpoint je náhľad. Implementácia sa môže po vydaní líšiť."}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );
      }

      case "main":
      default: {
        const isGalaxyModel = model.tasktype === "GALAXY";
        const isFlareModel = model.tasktype === "FLARE";

        // Flare model has its own layout (no file upload, no sample data)
        if (isFlareModel) {
          return (
            <div className="space-y-3 md:space-y-4">
              {/* Flare Settings */}
              <FlareSettings
                settings={settings}
                onSettingsChange={setSettings}
              />

              {/* Info about the dataset */}
              <Card variant="glass">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-start gap-3">
                    <Activity className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                    <div>
                      <h3 className="font-medium text-sm mb-1">
                        {language === "en"
                          ? "VLF Signal Dataset"
                          : "Dataset VLF signálov"}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {language === "en"
                          ? `Loaded ${flareData?.length || 0} hourly measurements (Jan 6 – Dec 16, 2013). Select a 24h time window and threshold, then click Run.`
                          : `Načítaných ${flareData?.length || 0} hodinových meraní (6.1. – 16.12.2013). Vyberte 24h okno a prah, potom kliknite Spustiť.`}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Run button - hidden on mobile where fixed bottom button is shown */}
              <div className="hidden lg:flex justify-center">
                <Button
                  variant="hero"
                  size="lg"
                  onClick={handleRunModel}
                  disabled={processingState === "processing" || !flareData}
                  className="min-w-[220px]"
                >
                  <Play className="w-5 h-5 mr-2" />
                  {processingState === "processing"
                    ? t("model.running")
                    : t("model.run")}
                </Button>
              </div>

              {/* Processing status */}
              <ProcessingStatus
                state={processingState}
                progress={progress}
                errorDetails={errorDetails}
                onRetry={
                  processingState === "error" ? handleRunModel : undefined
                }
              />

              {/* Flare Results */}
              {flareResults && (
                <FlareResults
                  results={flareResults.results}
                  threshold={flareResults.threshold}
                  totalAnomalies={flareResults.totalAnomalies}
                  totalRows={flareResults.totalRows}
                />
              )}
            </div>
          );
        }

        return (
          <div className="space-y-3 md:space-y-4">
            {/* Backend status warning for unsupported models */}
            {!hasBackendSupport && (
              <Card
                variant="glass"
                className="border-yellow-500/50 bg-yellow-500/5"
              >
                <CardContent className="py-3 md:py-4">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-500 shrink-0" />
                    <p className="text-xs md:text-sm text-yellow-500">
                      {language === "en"
                        ? "This model does not have backend processing implemented yet. Only models 1 (Coronal Holes) and 2 (Active Regions) are currently supported."
                        : "Tento model ešte nemá implementované backendové spracovanie. Momentálne sú podporované iba modely 1 (Koronálne diery) a 2 (Aktívne oblasti)."}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* File Upload */}
            <FileUpload onFilesChange={setUploadedFiles} />

            {/* Settings - only for solar segmentation models */}
            {!isGalaxyModel && (
              <ModelSettings
                settings={settings}
                onSettingsChange={setSettings}
                modelId={modelId}
              />
            )}

            {/* Sample Data */}
            <SampleData
              onUseSample={setSelectedSample}
              selectedDatasetId={selectedSample}
              modelId={modelId}
              onLoadSampleFiles={(files) => {
                setUploadedFiles((prev) => {
                  const nonSampleFiles = prev.filter(
                    (f) => !f.id.startsWith("sample-"),
                  );
                  return [...nonSampleFiles, ...files];
                });
              }}
            />

            {/* Run button - hidden on mobile where fixed bottom button is shown */}
            <div className="hidden lg:flex justify-center">
              <Button
                variant="hero"
                size="lg"
                onClick={handleRunModel}
                disabled={
                  processingState === "processing" || !hasBackendSupport
                }
                className="min-w-[220px]"
              >
                <Play className="w-5 h-5 mr-2" />
                {processingState === "processing"
                  ? t("model.running")
                  : t("model.run")}
              </Button>
            </div>

            {/* Processing status */}
            <ProcessingStatus
              state={processingState}
              progress={progress}
              errorDetails={errorDetails}
              onRetry={processingState === "error" ? handleRunModel : undefined}
            />

            {/* Results */}
            {results && results.length > 0 && (
              <div>
                {isGalaxyModel ? (
                  <GalaxyResults results={results} />
                ) : (
                  <ModelResults results={results} onDownload={handleDownload} />
                )}
              </div>
            )}
          </div>
        );
      }
    }
  };

  return (
    <>
      <Helmet>
        <title>{t(model.nameKey)} - AstroHub</title>
        <meta name="description" content={t(model.descKey)} />
      </Helmet>

      <div className="min-h-screen flex w-full">
        <ModelSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="flex-1 flex flex-col min-h-screen lg:ml-72">
          <ModelHeader
            onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
            isSidebarOpen={sidebarOpen}
          />

          <main className="flex-1 p-4 lg:p-6 pb-24">
            {/* Page header */}
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-2">
                <Icon className="w-6 h-6 text-primary" />
                <h1 className="font-display text-2xl font-bold gradient-text">
                  {t(model.nameKey)}
                </h1>
                {hasBackendSupport && (
                  <Badge variant="outline" className="text-xs">
                    {model.tasktype}
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground">{t(model.descKey)}</p>
            </div>

            {renderContent()}
          </main>

          {/* Mobile fixed bottom Run button - only on main section */}
          {section === "main" && (
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/80 backdrop-blur-lg border-t border-border lg:hidden z-30">
              <Button
                variant="hero"
                size="lg"
                onClick={handleRunModel}
                disabled={
                  processingState === "processing" ||
                  (!hasBackendSupport && model.tasktype !== "FLARE")
                }
                className="w-full"
              >
                <Play className="w-5 h-5 mr-2" />
                {processingState === "processing"
                  ? t("model.running")
                  : t("model.run")}
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ModelPage;
