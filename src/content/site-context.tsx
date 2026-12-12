"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import defaultContentJson from "@/content/site-content.json";
import type { SiteContent, SiteSection, ThemeConfig } from "@/content/types";
import { useLanguage } from "@/lib/i18n";
import { localizeContent } from "@/lib/localize-content";
import { setByPath } from "@/lib/paths";

const defaultContent = defaultContentJson as SiteContent;

interface SiteContentContextValue {
  content: SiteContent;
  setContent: Dispatch<SetStateAction<SiteContent>>;
  updateSection: (id: string, patch: Partial<SiteSection>) => void;
  updatePath: (path: string, value: unknown) => void;
  updateTheme: (patch: Partial<ThemeConfig>) => void;
  resetContent: () => void;
}

export const SiteContentContext = createContext<SiteContentContextValue | null>(null);

function themeToCssVars(theme: ThemeConfig): CSSProperties {
  return {
    "--paper": theme.colors.paper,
    "--white": theme.colors.white,
    "--ink": theme.colors.ink,
    "--muted": theme.colors.muted,
    "--line": theme.colors.line,
    "--accent": theme.colors.accent,
    "--accent-dark": theme.colors.accentDark,
    "--forest": theme.colors.forest,
    "--forest-soft": theme.colors.forestSoft,
    "--cream": theme.colors.cream,
    "--overlay": theme.colors.overlay,
    "--font-sans-source": theme.fonts.sans,
    "--font-serif-source": theme.fonts.serif,
    "--radius-button": theme.radii.button,
    "--radius-card": theme.radii.card,
    "--section-y": theme.spacing.sectionY,
    "--base-size": `${theme.typography.baseSize}px`,
    "--heading-scale": String(theme.typography.headingScale),
    "--button-radius": theme.buttons.radius,
    "--mobile-heading-scale": String(theme.mobile.headingScale),
    "--mobile-padding-scale": String(theme.mobile.paddingScale),
    "--mobile-button-width": theme.mobile.buttonAlign === "stretch" ? "100%" : "auto",
    "--mobile-button-justify":
      theme.mobile.buttonAlign === "left" ? "flex-start" : "center",
  } as CSSProperties;
}

export function SiteProvider({
  children,
  initialContent = defaultContent,
  content: controlledContent,
  onContentChange,
  translate = true,
}: {
  children: ReactNode;
  initialContent?: SiteContent;
  content?: SiteContent;
  onContentChange?: Dispatch<SetStateAction<SiteContent>>;
  translate?: boolean;
}) {
  const [internalContent, setInternalContent] = useState<SiteContent>(initialContent);
  const { language, setTranslations } = useLanguage();
  const content = controlledContent ?? internalContent;
  const displayContent = useMemo(() => {
    if (!translate || language === "en") return content;
    return localizeContent(content, language, content.translations ?? {});
  }, [content, language, translate]);

  const setContent = useCallback<Dispatch<SetStateAction<SiteContent>>>(
    (update) => {
      if (onContentChange) {
        onContentChange(update);
        return;
      }
      setInternalContent(update);
    },
    [onContentChange],
  );

  useEffect(() => {
    document.documentElement.style.fontSize = `${content.theme.typography.baseSize}px`;
  }, [content.theme.typography.baseSize]);

  useEffect(() => {
    if (content.translations) setTranslations(content.translations);
  }, [content.translations, setTranslations]);

  const updateSection = useCallback((id: string, patch: Partial<SiteSection>) => {
    setContent((current) => ({
      ...current,
      sections: current.sections.map((section) =>
        section.id === id ? ({ ...section, ...patch } as SiteSection) : section,
      ),
    }));
  }, [setContent]);

  const updatePath = useCallback(
    (path: string, value: unknown) => {
      setContent((current) => setByPath(current, path, value));
    },
    [setContent],
  );

  const updateTheme = useCallback(
    (patch: Partial<ThemeConfig>) => {
      setContent((current) => ({
        ...current,
        theme: { ...current.theme, ...patch },
      }));
    },
    [setContent],
  );

  const resetContent = useCallback(() => {
    setContent(initialContent);
  }, [initialContent, setContent]);

  const value = useMemo<SiteContentContextValue>(
    () => ({
      content: displayContent,
      setContent,
      updateSection,
      updatePath,
      updateTheme,
      resetContent,
    }),
    [displayContent, setContent, updateSection, updatePath, updateTheme, resetContent],
  );

  return (
    <SiteContentContext.Provider value={value}>
      <div
        className={`site-theme-root min-h-screen bg-paper font-sans text-ink antialiased ${content.theme.buttons.style === "outline" ? "theme-button-outline" : ""}`}
        style={themeToCssVars(content.theme)}
      >
        {children}
      </div>
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  const context = useContext(SiteContentContext);

  if (!context) {
    throw new Error("useSiteContent must be used inside SiteProvider");
  }

  return context;
}
