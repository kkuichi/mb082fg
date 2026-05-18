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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  BarChart3,
  Download,
  Image as ImageIcon,
  Table2,
  FileText,
  X,
  MapPin,
  AlertCircle,
} from "lucide-react";
import { downloadBase64Image } from "@/services/predictionApi";
import { toast } from "@/hooks/use-toast";

const ModelResults = ({ results }) => {
  const { t, language } = useLanguage();
  const [selectedResult, setSelectedResult] = useState(0);
  const [fullscreenImage, setFullscreenImage] = useState(null);

  // Handle case when results is in old mock format or empty
  if (!results || results.length === 0) {
    return null;
  }

  // Check if we have real API results
  const isRealData = results[0]?.data?.image;

  const currentResult = results[selectedResult];
  const resultData = currentResult?.data;

  const handleDownloadImage = (base64Image, filename) => {
    downloadBase64Image(base64Image, filename);
    toast({
      title: language === "en" ? "Download Started" : "Sťahovanie začalo",
      description: filename,
    });
  };

  const handleDownloadAllResults = () => {
    // Download all successful results
    results.forEach((result) => {
      if (result.success && result.data?.image) {
        const base64Image = result.data.image;
        const filename = `result_${result.filename || "image"}.png`;
        downloadBase64Image(base64Image, filename);
      }
    });
    toast({
      title: language === "en" ? "Download Started" : "Sťahovanie začalo",
      description:
        language === "en"
          ? `Downloading ${results.filter((r) => r.success).length} result(s)`
          : `Sťahovanie ${
              results.filter((r) => r.success).length
            } výsledok(ov)`,
    });
  };

  // If it's not real API data, show a placeholder
  if (!isRealData) {
    return (
      <Card variant="glass">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            {t("model.results")}
          </CardTitle>
          <CardDescription>
            {language === "en"
              ? "Processing complete"
              : "Spracovanie dokončené"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            {language === "en"
              ? "Results will appear here after processing."
              : "Výsledky sa zobrazia tu po spracovaní."}
          </p>
        </CardContent>
      </Card>
    );
  }

  const stats = resultData.stats;
  const regions = stats?.regions || stats?.holes || [];

  return (
    <Card variant="glass">
      <CardHeader className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              {t("model.results")}
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              {language === "en"
                ? `${results.length} image(s) processed`
                : `${results.length} obrázok(y) spracovaných`}
            </CardDescription>
          </div>
          <Button
            variant="default"
            size="sm"
            onClick={handleDownloadAllResults}
            className="w-full sm:w-auto"
          >
            <Download className="w-4 h-4 mr-2" />
            {t("model.download")}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
        {/* Result selector for multiple images */}
        {results.length > 1 && (
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
            {results.map((result, index) => (
              <Button
                key={index}
                variant={selectedResult === index ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedResult(index)}
                className="shrink-0 text-xs sm:text-sm"
              >
                <span className="max-w-[100px] sm:max-w-none truncate">
                  {result.filename || `Image ${index + 1}`}
                </span>
                {!result.success && (
                  <AlertCircle className="w-3 h-3 ml-1 text-destructive" />
                )}
              </Button>
            ))}
          </div>
        )}

        {/* Error state */}
        {!currentResult.success && (
          <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive">
            <p className="font-medium">
              {language === "en" ? "Processing failed" : "Spracovanie zlyhalo"}
            </p>
            <p className="text-sm mt-1">{currentResult.error}</p>
          </div>
        )}

        {/* Success state */}
        {currentResult.success && resultData && (
          <Tabs defaultValue="images" className="w-full">
            <TabsList className="w-full grid grid-cols-3 mb-4">
              <TabsTrigger
                value="images"
                className="gap-1 sm:gap-2 text-xs sm:text-sm px-2 sm:px-3"
              >
                <ImageIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden xs:inline sm:inline">
                  {language === "en" ? "Images" : "Obrázky"}
                </span>
              </TabsTrigger>
              <TabsTrigger
                value="regions"
                className="gap-1 sm:gap-2 text-xs sm:text-sm px-2 sm:px-3"
              >
                <Table2 className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden xs:inline sm:inline">
                  {language === "en" ? "Regions" : "Oblasti"}
                </span>
              </TabsTrigger>
              <TabsTrigger
                value="metadata"
                className="gap-1 sm:gap-2 text-xs sm:text-sm px-2 sm:px-3"
              >
                <FileText className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden xs:inline sm:inline">
                  {language === "en" ? "Metadata" : "Metadáta"}
                </span>
              </TabsTrigger>
            </TabsList>

            {/* Images Tab */}
            <TabsContent value="images" className="space-y-4">
              {/* Single 3-panel image from backend */}
              <div className="rounded-xl overflow-hidden border border-border bg-black/20">
                <div className="p-3 border-b border-border flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {language === "en"
                      ? "Analysis Results"
                      : "Výsledky analýzy"}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      handleDownloadImage(
                        resultData.image,
                        `result_${currentResult.filename}`
                      )
                    }
                    disabled={!resultData.image}
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
                {resultData.image ? (
                  <img
                    src={
                      resultData.image.startsWith("data:")
                        ? resultData.image
                        : `data:image/png;base64,${resultData.image}`
                    }
                    alt="Analysis results"
                    className="w-full object-contain cursor-pointer hover:opacity-90 transition-opacity bg-black"
                    onClick={() =>
                      setFullscreenImage(
                        resultData.image.startsWith("data:")
                          ? resultData.image
                          : `data:image/png;base64,${resultData.image}`
                      )
                    }
                    title={
                      language === "en"
                        ? "Click to enlarge"
                        : "Kliknutím zväčšíte"
                    }
                    onError={(e) => {
                      console.error(
                        "Image failed to load:",
                        resultData.image?.substring(0, 100)
                      );
                      e.target.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="p-8 text-center text-muted-foreground">
                    <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>
                      {language === "en"
                        ? "No image available"
                        : "Obrázok nie je k dispozícii"}
                    </p>
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Regions Tab */}
            <TabsContent value="regions">
              <div className="rounded-xl border border-border overflow-hidden overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
                <table className="w-full min-w-[320px]">
                  <thead className="bg-secondary/50">
                    <tr>
                      <th className="text-left text-xs sm:text-sm font-medium p-2 sm:p-3">
                        {language === "en" ? "Label" : "Označenie"}
                      </th>
                      <th className="text-right text-xs sm:text-sm font-medium p-2 sm:p-3">
                        {language === "en" ? "Area (Mm²)" : "Plocha (Mm²)"}
                      </th>
                      <th className="text-right text-xs sm:text-sm font-medium p-2 sm:p-3">
                        {language === "en" ? "Lat" : "Šírka"}
                      </th>
                      <th className="text-right text-xs sm:text-sm font-medium p-2 sm:p-3">
                        {language === "en" ? "Long" : "Dĺžka"}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {regions.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="p-4 sm:p-6 text-center text-muted-foreground text-sm"
                        >
                          {language === "en"
                            ? "No regions detected"
                            : "Žiadne oblasti neboli detekované"}
                        </td>
                      </tr>
                    ) : (
                      regions.map((region) => (
                        <tr
                          key={region.label}
                          className="border-t border-border hover:bg-secondary/30 transition-colors"
                        >
                          <td className="p-2 sm:p-3 text-xs sm:text-sm">
                            <Badge variant="outline" className="gap-1 text-xs">
                              <MapPin className="w-3 h-3" />
                              {region.label}
                            </Badge>
                          </td>
                          <td className="p-2 sm:p-3 text-xs sm:text-sm text-right font-mono">
                            {region.area_mm2?.toFixed(2)}
                          </td>
                          <td className="p-2 sm:p-3 text-xs sm:text-sm text-right font-mono">
                            {region.latitude?.toFixed(2)}°
                          </td>
                          <td className="p-2 sm:p-3 text-xs sm:text-sm text-right font-mono">
                            {region.longitude?.toFixed(2)}°
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {regions.length > 0 && (
                <div className="flex justify-end mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const csv = [
                        "Label,Area (Mm²),Latitude,Longitude",
                        ...regions.map(
                          (r) =>
                            `${r.label},${r.area_mm2},${r.latitude},${r.longitude}`
                        ),
                      ].join("\n");
                      const blob = new Blob([csv], { type: "text/csv" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `regions_${currentResult.filename}.csv`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="w-full sm:w-auto"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {language === "en" ? "Export CSV" : "Exportovať CSV"}
                  </Button>
                </div>
              )}
            </TabsContent>

            {/* Metadata Tab */}
            <TabsContent value="metadata">
              <div className="rounded-xl border border-border p-4 sm:p-6 bg-secondary/30 space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:gap-4 text-xs sm:text-sm">
                  <div>
                    <span className="text-muted-foreground">
                      {language === "en" ? "Date" : "Dátum"}
                    </span>
                    <p className="font-mono mt-1 text-xs sm:text-sm">
                      {resultData.date || "N/A"}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">
                      {language === "en" ? "Time" : "Čas"}
                    </span>
                    <p className="font-mono mt-1 text-xs sm:text-sm">
                      {resultData.time || "N/A"}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">
                      {language === "en" ? "Task Type" : "Typ úlohy"}
                    </span>
                    <p className="font-mono mt-1 uppercase text-xs sm:text-sm">
                      {resultData.tasktype || "N/A"}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">
                      {language === "en" ? "Threshold" : "Prah"}
                    </span>
                    <p className="font-mono mt-1 text-xs sm:text-sm">
                      {resultData.threshold || "N/A"}
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        )}

        {/* Fullscreen Image Dialog */}
        <Dialog
          open={!!fullscreenImage}
          onOpenChange={() => setFullscreenImage(null)}
        >
          <DialogContent
            className="max-w-[95vw] w-full max-h-[95vh] p-0 bg-background/95 backdrop-blur-sm border-border"
            aria-describedby={undefined}
          >
            <DialogTitle className="sr-only">
              {language === "en"
                ? "Fullscreen image view"
                : "Zobrazenie obrázka na celú obrazovku"}
            </DialogTitle>
            <div className="relative w-full h-full flex items-center justify-center p-4">
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 z-10"
                onClick={() => setFullscreenImage(null)}
              >
                <X className="w-5 h-5" />
              </Button>
              {fullscreenImage && (
                <img
                  src={fullscreenImage}
                  alt="Fullscreen view"
                  className="max-w-full max-h-[90vh] object-contain"
                />
              )}
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default ModelResults;
