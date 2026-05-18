import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import gbFlag from '@/assets/flags/gb.png';
import skFlag from '@/assets/flags/sk.png';

const LanguageSwitcher = () => {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => setLanguage('en')}
        className={cn(
          "flex items-center justify-center w-8 h-8 rounded-md transition-all duration-200 overflow-hidden",
          language === 'en' 
            ? "scale-100" 
            : "opacity-40 hover:opacity-100 hover:scale-105"
        )}
        aria-label="English"
      >
        <img src={gbFlag} alt="English" className="w-6 h-4 object-cover rounded-sm" />
      </button>
      <button
        onClick={() => setLanguage('sk')}
        className={cn(
          "flex items-center justify-center w-8 h-8 rounded-md transition-all duration-200 overflow-hidden",
          language === 'sk' 
            ? "scale-100" 
            : "opacity-40 hover:opacity-100 hover:scale-105"
        )}
        aria-label="Slovenčina"
      >
        <img src={skFlag} alt="Slovenčina" className="w-6 h-4 object-cover rounded-sm" />
      </button>
    </div>
  );
};

export default LanguageSwitcher;
