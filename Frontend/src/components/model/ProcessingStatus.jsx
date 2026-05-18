import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle2, AlertCircle, Clock, RefreshCw, Server } from 'lucide-react';
import { cn } from '@/lib/utils';

const ProcessingStatus = ({ state, progress = 0, message, errorDetails, onRetry }) => {
  const { language } = useLanguage();
  
  const getIcon = () => { 
    switch (state) { 
      case 'idle': 
        return <Clock className="w-8 h-8 text-muted-foreground" />; 
      case 'uploading': 
      case 'processing': 
        return <Loader2 className="w-8 h-8 text-primary animate-spin" />; 
      case 'complete': 
        return <CheckCircle2 className="w-8 h-8 text-green-400" />; 
      case 'error': 
        return <AlertCircle className="w-8 h-8 text-destructive" />; 
      default:
        return null;
    } 
  };
  
  const getLabel = () => { 
    switch (state) { 
      case 'idle': 
        return language === 'en' ? 'Ready' : 'Pripravené'; 
      case 'uploading': 
        return language === 'en' ? 'Uploading...' : 'Nahrávanie...'; 
      case 'processing': 
        return language === 'en' ? 'Processing...' : 'Spracovanie...'; 
      case 'complete': 
        return language === 'en' ? 'Complete' : 'Dokončené'; 
      case 'error': 
        return language === 'en' ? 'Error' : 'Chyba'; 
      default:
        return '';
    } 
  };
  
  const getColorClass = () => { 
    switch (state) { 
      case 'idle': 
        return 'border-muted'; 
      case 'uploading': 
      case 'processing': 
        return 'border-primary/50 animate-pulse-glow'; 
      case 'complete': 
        return 'border-green-500/50'; 
      case 'error': 
        return 'border-destructive/50'; 
      default:
        return '';
    } 
  };
  
  if (state === 'idle') return null;
  
  const isConnectionError = errorDetails?.includes('Failed to fetch') || 
                            errorDetails?.includes('NetworkError') ||
                            errorDetails?.includes('CORS') ||
                            errorDetails?.includes('localhost');
  
  return (
    <Card variant="glass" className={cn('border-2', getColorClass())}>
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          {getIcon()}
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">{getLabel()}</h4>
              {(state === 'uploading' || state === 'processing') && (
                <span className="text-sm text-muted-foreground">{progress}%</span>
              )}
            </div>
            {(state === 'uploading' || state === 'processing') && (
              <Progress value={progress} className="h-2" />
            )}
            {message && (
              <p className="text-sm text-muted-foreground mt-2">{message}</p>
            )}
          </div>
        </div>
        
        {/* Processing info */}
        {state === 'processing' && (
          <div className="mt-4 p-3 rounded-lg bg-secondary/50 border border-border">
            <div className="flex items-center gap-2 text-sm">
              <div className="relative">
                <div className="w-2 h-2 bg-primary rounded-full" />
                <div className="absolute inset-0 w-2 h-2 bg-primary rounded-full animate-ping" />
              </div>
              <span className="text-muted-foreground">
                {language === 'en' 
                  ? 'Model is analyzing your data. This may take a few moments...'
                  : 'Model analyzuje vaše dáta. Môže to chvíľu trvať...'
                }
              </span>
            </div>
          </div>
        )}
        
        {/* Error details */}
        {state === 'error' && (
          <div className="mt-4 space-y-3">
            {isConnectionError ? (
              <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                <div className="flex items-start gap-3">
                  <Server className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-destructive">
                      {language === 'en' 
                        ? 'Cannot connect to Flask backend' 
                        : 'Nie je možné sa pripojiť k Flask backendu'
                      }
                    </p>
                    
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                <p className="text-sm text-destructive">{errorDetails || message}</p>
              </div>
            )}
            
            {onRetry && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={onRetry}
                className="w-full"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                {language === 'en' ? 'Try Again' : 'Skúsiť znova'}
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProcessingStatus;
