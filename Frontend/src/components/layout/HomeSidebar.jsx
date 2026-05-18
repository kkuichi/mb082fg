import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { 
  Sun, 
  Flame, 
  CloudMoon, 
  Rocket, 
  Home,
  ChevronRight,
  Telescope
} from 'lucide-react';

const models = [
  { id: 1, icon: Sun, nameKey: 'model1.name' },
  { id: 2, icon: Flame, nameKey: 'model2.name' },
  { id: 3, icon: CloudMoon, nameKey: 'model3.name' },
  { id: 4, icon: Rocket, nameKey: 'model4.name' },
  
];

const HomeSidebar = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const location = useLocation();

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 h-screen w-72 glass-card border-r border-border z-50",
          "transform transition-transform duration-300 ease-in-out flex flex-col",
          "lg:translate-x-0 lg:fixed lg:z-40",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="p-6 border-b border-border">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-colors">
              <Telescope className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl gradient-text">AstroHub</h1>
              <p className="text-xs text-muted-foreground">{t('home.subtitle')}</p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          <Link
            to="/"
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
              location.pathname === '/'
                ? "bg-primary/20 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary"
            )}
          >
            <Home className="w-5 h-5" />
            <span className="font-medium">{t('nav.home')}</span>
          </Link>

          <div className="pt-4">
            <h3 className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              {t('nav.models')}
            </h3>
            <div className="space-y-1">
              {models.map((model) => {
                const Icon = model.icon;
                const isActive = location.pathname === `/model/${model.id}`;
                
                return (
                  <Link
                    key={model.id}
                    to={`/model/${model.id}`}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group",
                      isActive
                        ? "bg-primary/20 text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium flex-1">{t(model.nameKey)}</span>
                    <ChevronRight className={cn(
                      "w-4 h-4 transition-transform duration-200",
                      isActive ? "translate-x-0" : "-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                    )} />
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border">
          <div className="text-xs text-muted-foreground text-center">
            {t('footer.copyright')}
          </div>
        </div>
      </aside>
    </>
  );
};

export default HomeSidebar;
