import { Telescope } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle from "./ThemeToggle";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

const Header = ({
  onMenuToggle,
  showMenuButton = true,
  isSidebarOpen = false,
}) => {
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-30 glass-card border-b border-border">
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">
        <div className="flex items-center gap-4">
          {showMenuButton && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onMenuToggle}
              className="lg:hidden relative w-10 h-10"
              aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
            >
              <span className="sr-only">
                {isSidebarOpen ? "Close menu" : "Open menu"}
              </span>
              <div className="flex flex-col justify-center items-center w-5 h-5">
                <span
                  className={cn(
                    "block h-0.5 w-5 bg-foreground rounded-full transition-all duration-300 ease-in-out",
                    isSidebarOpen ? "rotate-45 translate-y-[3px]" : ""
                  )}
                />
                <span
                  className={cn(
                    "block h-0.5 w-5 bg-foreground rounded-full transition-all duration-300 ease-in-out mt-1",
                    isSidebarOpen ? "opacity-0 scale-0" : "opacity-100"
                  )}
                />
                <span
                  className={cn(
                    "block h-0.5 w-5 bg-foreground rounded-full transition-all duration-300 ease-in-out mt-1",
                    isSidebarOpen ? "-rotate-45 -translate-y-[7px]" : ""
                  )}
                />
              </div>
            </Button>
          )}

          <Link to="/" className="flex items-center gap-2 lg:hidden">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <Telescope className="w-5 h-5 text-primary" />
            </div>
            <span className="font-display font-bold gradient-text">
              AstroHub
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
};

export default Header;
