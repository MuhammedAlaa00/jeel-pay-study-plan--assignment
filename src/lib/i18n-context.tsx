"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";
// Static imports to ensure proper HMR
import enMessages from "../messages/en.json";
import arMessages from "../messages/ar.json";

// Define supported locales
export const LOCALES = {
  ENGLISH: "en",
  ARABIC: "ar",
} as const;

export type Locale = (typeof LOCALES)[keyof typeof LOCALES];

// Define the context type
interface I18nContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  dir: "ltr" | "rtl";
  isHydrated: boolean;
}

// Create the context
const I18nContext = createContext<I18nContextType | undefined>(undefined);

// Messages object containing all translations
const messages: Record<Locale, Record<string, unknown>> = {
  [LOCALES.ENGLISH]: enMessages,
  [LOCALES.ARABIC]: arMessages,
};

// Provider component
export function I18nProvider({ children }: { children: ReactNode }) {
  // Always start with English to match server-side rendering
  const [locale, setLocale] = useState<Locale>(LOCALES.ENGLISH);
  const [isHydrated, setIsHydrated] = useState(false);
  const router = useRouter();

  // Load correct locale after hydration
  useEffect(() => {
    const cookies = document.cookie.split(";");
    const localeCookie = cookies.find((cookie) =>
      cookie.trim().startsWith("locale=")
    );
    if (localeCookie) {
      const cookieValue = localeCookie.split("=")[1] as Locale;
      if (Object.values(LOCALES).includes(cookieValue)) {
        setLocale(cookieValue);
      }
    }
    setIsHydrated(true);
  }, []);

  // Custom setLocale function that updates cookies and triggers re-render
  const handleLanguageChange = (newLocale: string) => {
    // Update cookies immediately
    document.cookie = `locale=${newLocale}; path=/; max-age=${
      60 * 60 * 24 * 365
    }; SameSite=Lax`;

    // Update localStorage
    localStorage.setItem("locale", newLocale);

    // Update document attributes immediately for visual feedback
    document.documentElement.lang = newLocale;
    document.documentElement.dir = isRTL(newLocale) ? "rtl" : "ltr";

    // Update local state to trigger re-render
    setLocale(newLocale as Locale);

    // Trigger a soft navigation to refresh the page content without full reload
    router.refresh();
  };

  // Update document language and direction when locale changes
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = isRTL(locale) ? "rtl" : "ltr";

    // Store the selected language in both localStorage and cookies
    localStorage.setItem("locale", locale);
    document.cookie = `locale=${locale}; path=/; max-age=${
      60 * 60 * 24 * 365
    }; SameSite=Lax`;
  }, [locale]);

  /* Translation function - not used in this component but kept for reference
  const t = (key: string, params?: Record<string, unknown>): string => {
    // Split the key by dots to access nested properties
    const keys = key.split(".");
    let value = messages[locale];

    // Navigate through the nested objects
    for (const k of keys) {
      if (value && typeof value === "object" && k in value) {
        value = value[k];
      } else {
        // Return the key if translation not found
        return key;
      }
    }

    // If the value is a string, replace parameters if any
    if (typeof value === "string" && params) {
      return Object.entries(params).reduce((acc, [paramKey, paramValue]) => {
        return acc.replace(
          new RegExp(`{${paramKey}}`, "g"),
          String(paramValue)
        );
      }, value);
    }

    return typeof value === "string" ? value : key;
  };
  */

  const dir = isRTL(locale) ? "rtl" : "ltr";

  return (
    <I18nContext.Provider
      value={{ locale, setLocale: handleLanguageChange, dir, isHydrated }}
    >
      {children}
    </I18nContext.Provider>
  );
}

// Helper hook to use the i18n context
export function useI18n() {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}

// Helper to determine if the language is RTL
export function isRTL(locale: string) {
  return locale === LOCALES.ARABIC;
}

// RTL utility hook
export function useRtl() {
  const { locale } = useI18n();
  const isRtl = isRTL(locale);

  // Returns appropriate margin class based on direction
  const margin = (start: number, end: number) => {
    if (isRtl) {
      return `mr-${start} ml-${end}`;
    }
    return `ml-${start} mr-${end}`;
  };

  // Returns appropriate padding class based on direction
  const padding = (start: number, end: number) => {
    if (isRtl) {
      return `pr-${start} pl-${end}`;
    }
    return `pl-${start} pr-${end}`;
  };

  // Returns appropriate text alignment class
  const textAlign = (align: "start" | "end") => {
    if (align === "start") {
      return isRtl ? "text-right" : "text-left";
    }
    return isRtl ? "text-left" : "text-right";
  };

  // Returns appropriate flex direction class
  const flexDirection = () => {
    return isRtl ? "flex-row-reverse" : "flex-row";
  };

  return {
    isRtl,
    margin,
    padding,
    textAlign,
    flexDirection,
    dir: isRtl ? "rtl" : "ltr",
  };
}
