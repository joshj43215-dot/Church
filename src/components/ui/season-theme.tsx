import { seasonThemeCss } from "@/lib/liturgical";

/**
 * Server-rendered liturgical season styling.
 *
 * Rendering the stylesheet on the server means the correct colour is already
 * in the HTML: no green flash before hydration, and it still works with
 * JavaScript disabled. `SeasonThemeSync` (mounted in the body) keeps
 * long-lived tabs current.
 */
export function SeasonTheme() {
  return (
    <style
      id="liturgical-season-theme"
      dangerouslySetInnerHTML={{ __html: seasonThemeCss() }}
    />
  );
}
