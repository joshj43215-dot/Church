"use client";

import { useEffect } from "react";
import { getLiturgicalTheme, seasonThemeCss } from "@/lib/liturgical";

/**
 * Keeps the liturgical colours current in tabs that stay open.
 *
 * The stylesheet itself is server-rendered (see `SeasonTheme`); this only
 * rewrites it when the date changes, the tab wakes up, or the user navigates.
 */
export function SeasonThemeSync() {
  useEffect(() => {
    const apply = () => {
      const theme = getLiturgicalTheme();
      const styleEl = document.getElementById("liturgical-season-theme");
      if (styleEl) styleEl.textContent = seasonThemeCss();
      if (theme) {
        document.documentElement.dataset.season = theme.key;
        document.documentElement.dataset.seasonName = theme.feast ?? theme.name;
      } else {
        delete document.documentElement.dataset.season;
        delete document.documentElement.dataset.seasonName;
      }
    };

    apply();

    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 30);
    const timeout = window.setTimeout(apply, midnight.getTime() - now.getTime());
    const onVisible = () => {
      if (document.visibilityState === "visible") apply();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return null;
}
