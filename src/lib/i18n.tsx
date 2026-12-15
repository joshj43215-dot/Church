"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import defaultContentJson from "@/content/site-content.json";

export type Language = "en" | "ml";

const STORAGE_KEY = "sbm-language";
const LANGUAGES: Language[] = ["en", "ml"];

export const languageLabels: Record<Language, string> = {
  en: "English",
  ml: "മലയാളം",
};

export const languageShortLabels: Record<Language, string> = {
  en: "EN",
  ml: "മല",
};

let langSwitchTimeout: number | undefined;

const navKeys: Record<string, string> = {
  "/": "nav.home",
  "/#home": "nav.home",
  "/quick-access": "nav.quickAccess",
  "/#story": "nav.whoWeAre",
  "/history": "nav.history",
  "/#services": "nav.services",
  "/events": "nav.events",
  "/gallery": "nav.gallery",
  "/administration": "nav.administration",
  "/newsletter": "nav.newsletter",
  "/church-groups": "nav.groups",
  "/downloads": "nav.downloads",
  "/resources": "nav.resources",
  "/safeguarding": "nav.safeguarding",
  "/contact": "nav.contact",
};

export function navKeyForHref(href: string) {
  return navKeys[href];
}

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  setTranslations: (translations: Record<string, string>) => void;
  t: (key: string, fallback: string) => string;
  pageHero: (
    pathname: string,
    field: "eyebrow" | "title" | "description",
    fallback: string,
  ) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readStoredLanguage(): Language | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return LANGUAGES.includes(stored as Language) ? (stored as Language) : null;
  } catch {
    return null;
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [translations, setTranslationsState] = useState<Record<string, string>>(
    defaultContentJson.translations ?? {},
  );

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const stored = readStoredLanguage();
      if (stored) setLanguageState(stored);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language === "ml" ? "ml" : "en";
    document.documentElement.dataset.language = language;
  }, [language]);

  const setTranslations = useCallback((next: Record<string, string>) => {
    setTranslationsState((current) => (current === next ? current : next));
  }, []);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState((current) => {
      if (current === next) return current;
      try {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!reduce) {
          document.documentElement.classList.add("lang-switching");
          if (langSwitchTimeout) window.clearTimeout(langSwitchTimeout);
          langSwitchTimeout = window.setTimeout(() => {
            document.documentElement.classList.remove("lang-switching");
            langSwitchTimeout = undefined;
          }, 260);
        }
      } catch {}
      return next;
    });
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {}
  }, []);

  const value = useMemo<LanguageContextValue>(() => {
    const translateText = (source: string) => translations[source] ?? source;

    return {
      language,
      setLanguage,
      setTranslations,
      t: (_key, fallback) => {
        if (language === "en") return fallback;
        return translateText(fallback);
      },
      pageHero: (_pathname, _field, fallback) => {
        if (language === "en") return fallback;
        return translateText(fallback);
      },
    };
  }, [language, setLanguage, setTranslations, translations]);

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
