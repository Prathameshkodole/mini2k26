import { Globe, ChevronDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useSettings, type Language, type Currency } from "@/contexts/SettingsContext";

const SettingsDropdown = () => {
  const { language, currency, setLanguage, setCurrency, languages, currencies, t } = useSettings();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-1 text-xs">
          <Globe className="w-3.5 h-3.5" />
          {languages[language].slice(0, 2).toUpperCase()} / {currency}
          <ChevronDown className="w-3 h-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel className="text-xs">{t("settings.language")}</DropdownMenuLabel>
        {(Object.entries(languages) as [Language, string][]).map(([code, name]) => (
          <DropdownMenuItem key={code} onClick={() => setLanguage(code)} className={language === code ? "bg-accent" : ""}>
            {name}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-xs">{t("settings.currency")}</DropdownMenuLabel>
        {(Object.entries(currencies) as [Currency, string][]).map(([code, symbol]) => (
          <DropdownMenuItem key={code} onClick={() => setCurrency(code)} className={currency === code ? "bg-accent" : ""}>
            {symbol} {code}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default SettingsDropdown;
