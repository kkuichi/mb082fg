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
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  BarChart3,
  Download,
  Image as ImageIcon,
  X,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { downloadBase64Image } from "@/services/predictionApi";
import { toast } from "@/hooks/use-toast";

const GalaxyResults = ({ results }) => {
  const { language } = useLanguage();
  const [selectedResult, setSelectedResult] = useState(0);
  const [fullscreenImage, setFullscreenImage] = useState(null);

  if (!results || results.length === 0) return null;

  const currentResult = results[selectedResult];
  const resultData = currentResult?.data;

  const handleDownloadImage = (base64Image, filename) => {
    downloadBase64Image(base64Image, filename);
    toast({
      title: language === "en" ? "Download Started" : "Sťahovanie začalo",
      description: filename,
    });
  };

  return (
    <Card variant="glass">
      <CardHeader className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              {language === "en" ? "Results" : "Výsledky"}
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              {language === "en"
                ? `${results.length} image(s) processed`
                : `${results.length} obrázok(y) spracovaných`}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0 space-y-4">
        {/* Result selector for multiple images */}
        {results.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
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
          <div className="space-y-4">
            {/* Detection result badge */}
            <div className="flex items-center justify-center p-6 rounded-xl border border-border bg-secondary/30">
              {resultData.galaxy_detected ? (
                <div className="text-center space-y-2">
                  <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto" />
                  <p className="text-lg font-semibold text-green-500">
                    {language === "en"
                      ? "Galaxy Detected!"
                      : "Galaxia detekovaná!"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {language === "en"
                      ? `${resultData.detections_count} detection(s) found with confidence ≥ ${(resultData.max_confidence * 100).toFixed(0)}%`
                      : `${resultData.detections_count} detekcia(-e) s istotou ≥ ${(resultData.max_confidence * 100).toFixed(0)}%`}
                  </p>
                </div>
              ) : (
                <div className="text-center space-y-2">
                  <XCircle className="w-12 h-12 text-muted-foreground mx-auto" />
                  <p className="text-lg font-semibold text-muted-foreground">
                    {language === "en"
                      ? "No Galaxy Detected"
                      : "Žiadna galaxia nebola detekovaná"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {language === "en"
                      ? "The model did not find any galaxy in this image."
                      : "Model nenašiel žiadnu galaxiu v tomto obrázku."}
                  </p>
                </div>
              )}
            </div>

            {/* Detections table */}
            {resultData.detections && resultData.detections.length > 0 && (
              <div className="rounded-xl border border-border overflow-hidden">
                <table className="w-full">
                  <thead className="bg-secondary/50">
                    <tr>
                      <th className="text-left text-xs sm:text-sm font-medium p-2 sm:p-3">
                        #
                      </th>
                      <th className="text-right text-xs sm:text-sm font-medium p-2 sm:p-3">
                        {language === "en" ? "Confidence" : "Istota"}
                      </th>
                      <th className="text-right text-xs sm:text-sm font-medium p-2 sm:p-3">
                        {language === "en"
                          ? "Position (x, y)"
                          : "Pozícia (x, y)"}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultData.detections.map((det, i) => (
                      <tr
                        key={i}
                        className="border-t border-border hover:bg-secondary/30 transition-colors"
                      >
                        <td className="p-2 sm:p-3 text-xs sm:text-sm">
                          {i + 1}
                        </td>
                        <td className="p-2 sm:p-3 text-xs sm:text-sm text-right font-mono">
                          <Badge
                            variant={
                              det.confidence > 0.7 ? "default" : "secondary"
                            }
                          >
                            {(det.confidence * 100).toFixed(1)}%
                          </Badge>
                        </td>
                        <td className="p-2 sm:p-3 text-xs sm:text-sm text-right font-mono">
                          {det.x_center?.toFixed(0)}, {det.y_center?.toFixed(0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Original uploaded image */}
            <div className="rounded-xl overflow-hidden border border-border bg-black/20">
              <div className="p-3 border-b border-border flex items-center justify-between">
                <span className="text-sm font-medium">
                  {language === "en" ? "Uploaded Image" : "Nahraný obrázok"}
                </span>
                {resultData.image && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      handleDownloadImage(
                        resultData.image,
                        `result_${currentResult.filename}`,
                      )
                    }
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                )}
              </div>
              {resultData.image ? (
                <img
                  src={
                    resultData.image.startsWith("data:")
                      ? resultData.image
                      : `data:image/png;base64,${resultData.image}`
                  }
                  alt="Uploaded image"
                  className="w-full object-contain cursor-pointer hover:opacity-90 transition-opacity bg-black max-h-[500px]"
                  onClick={() =>
                    setFullscreenImage(
                      resultData.image.startsWith("data:")
                        ? resultData.image
                        : `data:image/png;base64,${resultData.image}`,
                    )
                  }
                  title={
                    language === "en"
                      ? "Click to enlarge"
                      : "Kliknutím zväčšíte"
                  }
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
          </div>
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

export default GalaxyResults;
