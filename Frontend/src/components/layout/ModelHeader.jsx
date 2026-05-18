import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Telescope } from 'lucide-react';
import { Button } from '@/components/ui/button';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeToggle from './ThemeToggle';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

const tabs = [
  { id: 'main', nameKey: 'nav.main' },
  { id: 'about', nameKey: 'nav.about' },
  { id: 'manual', nameKey: 'nav.userManual' },
  { id: 'api', nameKey: 'nav.restApi' },
];

const ModelHeader = ({ onMenuToggle, isSidebarOpen = false }) => {
  const { t } = useLanguage();
  const { modelId, section } = useParams();
  const currentSection = section || 'main';
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header 
      className={cn(
        "sticky top-0 z-30 glass-card border-b border-border transition-all duration-300",
        isScrolled ? "shadow-lg shadow-background/50" : ""
      )}
    >
      <div 
        className={cn(
          "flex items-center justify-between px-4 lg:px-6 transition-all duration-300",
          isScrolled ? "h-12" : "h-16"
        )}
      >
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onMenuToggle}
            className={cn(
              "lg:hidden relative transition-all duration-300",
              isScrolled ? "h-8 w-8" : "h-10 w-10"
            )}
            aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
          >
            <span className="sr-only">{isSidebarOpen ? "Close menu" : "Open menu"}</span>
            <div className={cn(
              "flex flex-col justify-center items-center transition-all duration-300",
              isScrolled ? "w-4 h-4" : "w-5 h-5"
            )}>
              <span 
                className={cn(
                  "block bg-foreground rounded-full transition-all duration-300 ease-in-out",
                  isScrolled ? "h-[1.5px] w-4" : "h-0.5 w-5",
                  isSidebarOpen ? "rotate-45 translate-y-[3px]" : ""
                )} 
              />
              <span 
                className={cn(
                  "block bg-foreground rounded-full transition-all duration-300 ease-in-out mt-1",
                  isScrolled ? "h-[1.5px] w-4" : "h-0.5 w-5",
                  isSidebarOpen ? "opacity-0 scale-0" : "opacity-100"
                )} 
              />
              <span 
                className={cn(
                  "block bg-foreground rounded-full transition-all duration-300 ease-in-out mt-1",
                  isScrolled ? "h-[1.5px] w-4" : "h-0.5 w-5",
                  isSidebarOpen ? "-rotate-45 -translate-y-[7px]" : ""
                )} 
              />
            </div>
          </Button>
          
          <Link to="/" className="flex items-center gap-2 lg:hidden">
            <div 
              className={cn(
                "rounded-lg bg-primary/20 flex items-center justify-center transition-all duration-300",
                isScrolled ? "w-6 h-6" : "w-8 h-8"
              )}
            >
              <Telescope className={cn(
                "text-primary transition-all duration-300",
                isScrolled ? "w-4 h-4" : "w-5 h-5"
              )} />
            </div>
            <span 
              className={cn(
                "font-display font-bold gradient-text transition-all duration-300",
                isScrolled ? "text-sm" : "text-base"
              )}
            >
              AstroHub
            </span>
          </Link>
        </div>

        {/* Top navigation tabs - visible on larger screens */}
        <nav className="hidden md:flex items-center gap-1">
          {tabs.map((tab) => (
            <Link
              key={tab.id}
              to={`/model/${modelId}/${tab.id}`}
              className={cn(
                "rounded-lg font-medium transition-all duration-300",
                isScrolled ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm",
                currentSection === tab.id
                  ? "bg-primary/20 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              )}
            >
              {t(tab.nameKey)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
};

export default ModelHeader;
