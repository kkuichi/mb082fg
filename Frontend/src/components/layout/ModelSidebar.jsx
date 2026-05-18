import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import {
  Sun, 
  Flame, 
  CloudMoon, 
  Rocket, 
  Home,
  ChevronRight,
  Info,
  BookOpen,
  Code2,
  Play,
  Telescope
} from 'lucide-react';

const models = [
  { id: 1, icon: Sun, nameKey: 'model1.name' },
  { id: 2, icon: Flame, nameKey: 'model2.name' },
  { id: 3, icon: CloudMoon, nameKey: 'model3.name' },
  { id: 4, icon: Rocket, nameKey: 'model4.name' },
];

const subNav = [
  { id: 'main', icon: Play, nameKey: 'nav.main' },
  { id: 'about', icon: Info, nameKey: 'nav.about' },
  { id: 'manual', icon: BookOpen, nameKey: 'nav.userManual' },
  { id: 'api', icon: Code2, nameKey: 'nav.restApi' },
];

const ModelSidebar = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const location = useLocation();
  const { modelId, section } = useParams();
  const currentSection = section || 'main';
  const [expandedModel, setExpandedModel] = useState(modelId ? Number(modelId) : null);

  const toggleModel = (id) => {
    setExpandedModel(prev => prev === id ? null : id);
  };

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
        <nav className="p-4 space-y-2 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 180px)' }}>
          <Link
            to="/"
            onClick={onClose}
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-200"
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
                const isActiveModel = modelId === String(model.id);
                const isExpanded = expandedModel === model.id;
                
                return (
                  <div key={model.id}>
                    <button
                      onClick={() => toggleModel(model.id)}
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group w-full text-left",
                        isActiveModel
                          ? "bg-primary/20 text-primary"
                          : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                      )}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium flex-1 text-sm">{t(model.nameKey)}</span>
                      <ChevronRight className={cn(
                        "w-4 h-4 transition-transform duration-200",
                        isExpanded ? "rotate-90" : ""
                      )} />
                    </button>
                    
                    {/* Sub-navigation for expanded model */}
                    {isExpanded && (
                      <div className="ml-4 mt-1 space-y-1 border-l border-border pl-4">
                        {subNav.map((item) => {
                          const SubIcon = item.icon;
                          const isActiveSection = isActiveModel && currentSection === item.id;
                          
                          return (
                            <Link
                              key={item.id}
                              to={`/model/${model.id}/${item.id}`}
                              onClick={onClose}
                              className={cn(
                                "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all duration-200",
                                isActiveSection
                                  ? "bg-secondary text-foreground"
                                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                              )}
                            >
                              <SubIcon className="w-4 h-4" />
                              <span>{t(item.nameKey)}</span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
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

export default ModelSidebar;
