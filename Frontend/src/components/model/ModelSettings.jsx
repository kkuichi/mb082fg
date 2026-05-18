import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Settings } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const ModelSettings = ({ settings, onSettingsChange, modelId }) => {
  const { t, language } = useLanguage();
  const updateSetting = (key, value) => { 
    onSettingsChange({ ...settings, [key]: value }); 
  };

  // Threshold options based on Flask backend
  const thresholdOptions = [
    { 
      value: 'conservative', 
      labelEn: 'Conservative', 
      labelSk: 'Konzervatívny',
      descEn: 'Fewer, more certain regions',
      descSk: 'Menej, ale istejších oblastí'
    },
    { 
      value: 'medium', 
      labelEn: 'Medium', 
      labelSk: 'Stredný',
      descEn: 'Balanced detection',
      descSk: 'Vyvážená detekcia'
    },
    { 
      value: 'nonconservative', 
      labelEn: 'Non-conservative', 
      labelSk: 'Nekonzervatívny',
      descEn: 'More, possibly less certain regions',
      descSk: 'Viac, možno menej istých oblastí'
    },
  ];

  return (
    <Card variant="glass">
      <CardHeader className="p-4 sm:p-6">
        <CardTitle className="text-base sm:text-lg flex items-center gap-2">
          <Settings className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          {t('model.settings')}
        </CardTitle>
        <CardDescription className="text-xs sm:text-sm">{t('model.settingsDesc')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6 pt-0 sm:pt-0">
        {/* Threshold Selection - Main setting from API */}
        <div className="space-y-2 sm:space-y-3">
          <Label className="text-xs sm:text-sm font-medium">
            {language === 'en' ? 'Detection Threshold' : 'Prah detekcie'}
          </Label>
          <RadioGroup 
            value={settings.threshold} 
            onValueChange={(value) => updateSetting('threshold', value)}
            className="space-y-2"
          >
            {thresholdOptions.map((option) => (
              <div 
                key={option.value} 
                className={`flex items-start space-x-2 sm:space-x-3 p-2 sm:p-3 rounded-lg border transition-colors cursor-pointer ${
                  settings.threshold === option.value 
                    ? 'border-primary bg-primary/10' 
                    : 'border-border hover:border-primary/50 hover:bg-secondary/50'
                }`}
                onClick={() => updateSetting('threshold', option.value)}
              >
                <RadioGroupItem value={option.value} id={option.value} className="mt-0.5" />
                <div className="flex-1">
                  <Label htmlFor={option.value} className="text-xs sm:text-sm font-medium cursor-pointer">
                    {language === 'en' ? option.labelEn : option.labelSk}
                  </Label>
                  <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5">
                    {language === 'en' ? option.descEn : option.descSk}
                  </p>
                </div>
              </div>
            ))}
          </RadioGroup>
        </div>


        {/* Info about automatic extraction */}
        <div className="p-2 sm:p-3 rounded-lg bg-secondary/50 border border-border">
          <p className="text-[10px] sm:text-xs text-muted-foreground">
            {language === 'en' 
              ? 'Instrument, date, and time are automatically extracted from the filename (e.g., aia_ch_2019_09_10T12_00_00.png).'
              : 'Prístroj, dátum a čas sa automaticky extrahujú z názvu súboru (napr. aia_ch_2019_09_10T12_00_00.png).'
            }
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default ModelSettings;
