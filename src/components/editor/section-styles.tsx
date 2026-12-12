import type { CSSProperties } from "react";
import { EditableZone } from "@/components/editor/editable";
import type { SectionStyles } from "@/content/types";

export function sectionSurfaceClass(styles?: SectionStyles) {
  switch (styles?.colorTheme) {
    case "forest":
      return "bg-forest text-white";
    case "accent":
      return "bg-accent text-white";
    case "cream":
      return "bg-cream text-ink";
    case "white":
      return "bg-white text-ink dark:bg-paper dark:text-ink";
    default:
      return "bg-paper text-ink";
  }
}

export function sectionOverlayStyle(styles?: SectionStyles): CSSProperties {
  return { "--section-overlay-opacity": styles?.overlayOpacity ?? 0.45 } as React.CSSProperties;
}

export function SectionBackdrop({
  styles,
  sectionPath,
}: {
  styles?: SectionStyles;
  sectionPath: string;
}) {
  if (!styles?.backgroundImageSrc) return null;

  return (
    <EditableZone
      path={`${sectionPath}.styles.backgroundImageSrc`}
      type="image"
      className="absolute inset-0 z-0"
    >
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url("${styles.backgroundImageSrc}")` }}
      />
      <div
        className="absolute inset-0 bg-forest"
        style={{ opacity: styles.overlayOpacity }}
      />
    </EditableZone>
  );
}
