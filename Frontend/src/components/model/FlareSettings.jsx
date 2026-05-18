import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Settings, CalendarDays, SlidersHorizontal, Info } from "lucide-react";

const FlareSettings = ({ settings, onSettingsChange }) => {
  const { language } = useLanguage();

  const updateSetting = (key, value) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  return (
    <Card variant="glass">
      <CardHeader className="p-4 sm:p-6">
        <CardTitle className="text-base sm:text-lg flex items-center gap-2">
          <Settings className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          {language === "en" ? "Model Settings" : "Nastavenia modelu"}
        </CardTitle>
        <CardDescription className="text-xs sm:text-sm">
          {language === "en"
            ? "Select time window and detection threshold"
            : "Vyberte časové okno a prah detekcie"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5 p-4 sm:p-6 pt-0 sm:pt-0">
        {/* Date/Time Range */}
        <div className="space-y-3">
          <Label className="text-xs sm:text-sm font-medium flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-primary" />
            {language === "en" ? "24h Time Window Start" : "Začiatok 24h okna"}
          </Label>
          <Input
            type="datetime-local"
            value={settings.startDateTime || "2013-01-06T06:00"}
            min="2013-01-06T06:00"
            max="2013-12-16T08:00"
            onChange={(e) => updateSetting("startDateTime", e.target.value)}
            className="font-mono text-xs sm:text-sm"
          />
          <p className="text-[10px] sm:text-xs text-muted-foreground">
            {language === "en"
              ? "Data available: Jan 6, 2013 – Dec 16, 2013. Max window: 24 hours."
              : "Dostupné dáta: 6.1.2013 – 16.12.2013. Max. okno: 24 hodín."}
          </p>
        </div>

        {/* Threshold Percentile Slider */}
        <div className="space-y-3">
          <Label className="text-xs sm:text-sm font-medium flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-primary" />
            {language === "en" ? "Threshold Percentile" : "Percentil prahu"}
          </Label>
          <div className="px-1">
            <Slider
              value={[settings.thresholdPercentile || 80]}
              onValueChange={([value]) =>
                updateSetting("thresholdPercentile", value)
              }
              min={1}
              max={99}
              step={1}
            />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[10px] sm:text-xs text-muted-foreground">
              1
            </span>
            <span className="text-sm font-mono font-semibold text-primary">
              {settings.thresholdPercentile || 80}
            </span>
            <span className="text-[10px] sm:text-xs text-muted-foreground">
              99
            </span>
          </div>
          <p className="text-[10px] sm:text-xs text-muted-foreground">
            {language === "en"
              ? "Higher value = fewer detections (stricter). Lower = more detections (more sensitive)."
              : "Vyššia hodnota = menej detekcií (prísnejšie). Nižšia = viac detekcií (citlivejšie)."}
          </p>
        </div>

        {/* Info */}
        <div className="p-2 sm:p-3 rounded-lg bg-secondary/50 border border-border">
          <div className="flex items-start gap-2">
            <Info className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
            <p className="text-[10px] sm:text-xs text-muted-foreground">
              {language === "en"
                ? "The model uses autoencoder-based anomaly detection on VLF signal features (20.27kHz, 24kHz) to identify solar flare signatures."
                : "Model používa detekciu anomálií na báze autoencodéra na VLF signáloch (20.27kHz, 24kHz) na identifikáciu slnečných erupcií."}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default FlareSettings;
