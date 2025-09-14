import { useI18n, LOCALES } from "@/lib/i18n-context";
import { Button } from "@/components/ui/button";
import { Globe } from "lucide-react";
import { useLocale } from "next-intl";
export function LanguageSwitcher() {
  const { setLocale } = useI18n();
  const locale = useLocale();
  // Toggle language without changing URL
  const toggleLanguage = () => {
    setLocale(locale === LOCALES.ENGLISH ? LOCALES.ARABIC : LOCALES.ENGLISH);
  };

  return (
    <div className="relative inline-block text-left">
      <Button
        variant="ghost"
        size="sm"
        className="h-8 flex items-center space-x-1"
        onClick={toggleLanguage}
      >
        <Globe className="h-4 w-4 mr-1" />
        <span>{locale === LOCALES.ENGLISH ? "العربية" : "English"}</span>
      </Button>
    </div>
  );
}
