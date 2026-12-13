/**
 * Liturgical calendar (Roman Rite, as followed by the Syro-Malabar Mission).
 *
 * Each day resolves to a season or a feast, and therefore to a liturgical
 * colour. From that colour we derive a small palette for the website:
 *   - primary   : the liturgical colour itself
 *   - secondary : its complement (used as the contrasting secondary colour)
 *   - surface   : a dark shade of the primary, used for page/panel backgrounds
 *   - accent    : a readable mid shade of the primary for buttons
 *   - accentText: a light tint of the primary for labels on dark surfaces
 *   - secondaryText: a light tint of the complement for contrasting labels
 */

export type LiturgicalColourKey = "green" | "violet" | "white" | "red" | "rose" | "black" | "blue";

export interface LiturgicalSeason {
  key: string;
  name: string;
  feast?: string;
  colour: LiturgicalColourKey;
  /** Primary liturgical colour (hex). */
  primary: string;
  /** Complementary, contrasting colour (hex). */
  secondary: string;
  /** Readable text colour to place on the primary. */
  onPrimary: string;
  /** Kept for backwards compatibility with the old badge. */
  color: string;
  accent: string;
  starts: Date;
  ends: Date;
}

export interface LiturgicalTheme extends LiturgicalSeason {
  surface: string;
  surfaceSoft: string;
  accent: string;
  accentText: string;
  secondaryText: string;
  secondaryMid: string;
  secondarySoft: string;
  accentTop: string;
  accentBottom: string;
  line: string;
  ink: string;
  muted: string;
}

/* ------------------------------------------------------------------ */
/* Colour helpers                                                      */
/* ------------------------------------------------------------------ */

const COLOURS: Record<LiturgicalColourKey, string> = {
  green: "#2e7d4f",
  violet: "#5b3a8c",
  // White is rendered as gold on screen: pure white is unusable as an
  // on-screen accent, and gold is the traditional substitute for white.
  white: "#c9a24b",
  red: "#b3261e",
  rose: "#e8aab9",
  black: "#3a3440",
  blue: "#7ea7d8",
};

function hexToHsl(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let hh: number;
  if (max === r) hh = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) hh = ((b - r) / d + 2) / 6;
  else hh = ((r - g) / d + 4) / 6;
  return [hh, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 1) + 1) % 1;
  const sat = Math.min(1, Math.max(0, s));
  const lum = Math.min(1, Math.max(0, l));
  if (sat === 0) {
    const v = Math.round(lum * 255);
    return "#" + [v, v, v].map((n) => n.toString(16).padStart(2, "0")).join("");
  }
  const q = lum < 0.5 ? lum * (1 + sat) : lum + sat - lum * sat;
  const p = 2 * lum - q;
  const channel = (t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  return (
    "#" +
    [channel(hue + 1 / 3), channel(hue), channel(hue - 1 / 3)]
      .map((v) => Math.round(v * 255).toString(16).padStart(2, "0"))
      .join("")
  );
}

function luminance(hex: string): number {
  const h = hex.replace("#", "");
  const channels = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const linear = channels.map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function readableText(bg: string): string {
  return contrastRatio("#ffffff", bg) >= contrastRatio("#141210", bg) ? "#ffffff" : "#141210";
}

function complement(hex: string): string {
  const [h, s, l] = hexToHsl(hex);
  return hslToHex(h + 0.5, s, l);
}

/* ------------------------------------------------------------------ */
/* Date helpers                                                        */
/* ------------------------------------------------------------------ */

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/**
 * "Today" in the parish's timezone, so the season changes at local midnight
 * rather than UTC midnight (which would be an hour out during British Summer
 * Time).
 */
function todayInLondon(now = new Date()): Date {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return new Date(value("year"), value("month") - 1, value("day"), 12);
}

function sundayOnOrAfter(date: Date) {
  const d = startOfDay(date);
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
  return d;
}

function sundayOnOrBefore(date: Date) {
  const d = startOfDay(date);
  d.setDate(d.getDate() - d.getDay());
  return d;
}

function easterSunday(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/* ------------------------------------------------------------------ */
/* Calendar                                                            */
/* ------------------------------------------------------------------ */

interface Bounds {
  key: string;
  name: string;
  colour: LiturgicalColourKey;
  starts: Date;
  ends: Date; // inclusive
}

interface Feast {
  name: string;
  colour: LiturgicalColourKey;
  date: Date;
}

/** Fixed-date feasts (month is 0-based). */
const FIXED_FEASTS: Array<{ month: number; day: number; name: string; colour: LiturgicalColourKey }> = [
  { month: 0, day: 1, name: "Divine Motherhood of Mary", colour: "blue" },
  { month: 1, day: 2, name: "Presentation of Our Lady", colour: "blue" },
  { month: 1, day: 5, name: "Commemoration of the Dead", colour: "violet" },
  { month: 2, day: 25, name: "Annunciation", colour: "blue" },
  { month: 6, day: 3, name: "Dukhrana of St. Thomas", colour: "red" },
  { month: 6, day: 4, name: "Feast of the Twelve Apostles", colour: "red" },
  { month: 7, day: 6, name: "Transfiguration", colour: "white" },
  { month: 7, day: 15, name: "Assumption of Our Lady", colour: "blue" },
  { month: 8, day: 8, name: "Nativity of Our Lady", colour: "blue" },
  { month: 8, day: 14, name: "Exaltation of the Holy Cross", colour: "white" },
  { month: 9, day: 7, name: "Our Lady of the Rosary", colour: "blue" },
  { month: 10, day: 1, name: "All Saints", colour: "white" },
  { month: 10, day: 2, name: "Commemoration of the Dead", colour: "violet" },
  { month: 11, day: 8, name: "Immaculate Conception", colour: "blue" },
  { month: 11, day: 25, name: "Nativity of Our Lord", colour: "white" },
];

const EASTER_FEASTS: Array<{ offset: number; name: string; colour: LiturgicalColourKey }> = [
  { offset: -7, name: "Palm Sunday", colour: "green" },
  { offset: -3, name: "Pesaha Thursday", colour: "white" },
  { offset: -2, name: "Passion Friday", colour: "red" },
  { offset: -1, name: "Great Saturday", colour: "violet" },
  { offset: 0, name: "Easter Sunday", colour: "white" },
  { offset: 39, name: "Ascension of the Lord", colour: "white" },
  { offset: 49, name: "Pentecost", colour: "red" },
  { offset: 56, name: "Holy Trinity", colour: "white" },
  { offset: 60, name: "Corpus Christi", colour: "white" },
];

function seasonsForYear(year: number): Bounds[] {
  const easter = easterSunday(year);
  const ashWednesday = addDays(easter, -46);
  const pentecost = addDays(easter, 49);
  const christmas = new Date(year, 11, 25);
  const adventOne = addDays(sundayOnOrBefore(new Date(year, 11, 24)), -21);

  // Epiphany: Sunday between 2 and 8 January (England & Wales).
  const epiphany = sundayOnOrAfter(new Date(year, 0, 2));
  const baptism = epiphany.getDate() >= 7 ? addDays(epiphany, 1) : addDays(epiphany, 7);

  return [
    {
      key: "christmas",
      name: "Christmas Season",
      colour: "white",
      starts: christmas,
      ends: new Date(year + 1, 0, 0),
    },
    {
      key: "ordinary-1",
      name: "Ordinary Time",
      colour: "green",
      starts: addDays(baptism, 1),
      ends: addDays(ashWednesday, -1),
    },
    {
      key: "lent",
      name: "Lent",
      colour: "violet",
      starts: ashWednesday,
      ends: addDays(easter, -1),
    },
    {
      key: "easter",
      name: "Easter Season",
      colour: "white",
      starts: easter,
      ends: addDays(pentecost, -1),
    },
    {
      key: "ordinary-2",
      name: "Ordinary Time",
      colour: "green",
      starts: addDays(pentecost, 1),
      ends: addDays(adventOne, -1),
    },
    {
      key: "advent",
      name: "Advent",
      colour: "violet",
      starts: adventOne,
      ends: new Date(year, 11, 24),
    },
  ];
}

function seasonFor(date: Date): Bounds {
  const year = date.getFullYear();
  // Span two calendar years so early January resolves correctly.
  const candidates = [...seasonsForYear(year - 1), ...seasonsForYear(year)];
  const match = candidates.find(
    (season) => date >= season.starts && date <= season.ends && season.starts.getFullYear() >= year - 1,
  );
  if (match) return match;

  // Christmas runs across the new year: Dec 25 (previous year) → Baptism.
  const epiphany = sundayOnOrAfter(new Date(year, 0, 2));
  const baptism = epiphany.getDate() >= 7 ? addDays(epiphany, 1) : addDays(epiphany, 7);
  if (date <= baptism) {
    return {
      key: "christmas",
      name: "Christmas Season",
      colour: "white",
      starts: new Date(year - 1, 11, 25),
      ends: baptism,
    };
  }

  return {
    key: "ordinary",
    name: "Ordinary Time",
    colour: "green",
    starts: baptism,
    ends: new Date(year, 11, 24),
  };
}

function feastsFor(date: Date): Feast[] {
  const year = date.getFullYear();
  const easter = easterSunday(year);
  const feasts: Feast[] = EASTER_FEASTS.map((f) => ({
    name: f.name,
    colour: f.colour,
    date: addDays(easter, f.offset),
  }));

  for (const f of FIXED_FEASTS) {
    feasts.push({
      name: f.name,
      colour: f.colour,
      date: new Date(year, f.month, f.day),
    });
  }

  // Christ the King: last Sunday before Advent.
  const adventOne = addDays(sundayOnOrBefore(new Date(year, 11, 24)), -21);
  feasts.push({ name: "Christ the King", colour: "white", date: addDays(adventOne, -7) });

  // Gaudete / Laetare are deliberately not treated as colour changes: rose is
  // optional in the rubrics and the parish prefers to stay in Advent/Lent
  // violet on those Sundays.

  return feasts;
}

function buildResult(
  season: Bounds,
  feast: Feast | undefined,
  colour: LiturgicalColourKey,
): LiturgicalSeason {
  const primary = COLOURS[colour];
  const secondary = complement(primary);
  return {
    key: feast ? `${season.key}-${feast.name.toLowerCase().replace(/[^a-z]+/g, "-")}` : season.key,
    name: season.name,
    feast: feast?.name,
    colour,
    primary,
    secondary,
    onPrimary: readableText(primary),
    color: primary,
    accent: secondary,
    starts: season.starts,
    ends: season.ends,
  };
}

export function getLiturgicalSeason(date: Date = todayInLondon()): LiturgicalSeason {
  const today = startOfDay(date);
  const season = seasonFor(today);
  const feast = feastsFor(today).find(
    (f) => f.date.getTime() === today.getTime(),
  );
  return buildResult(season, feast, feast?.colour ?? season.colour);
}

export function getLiturgicalTheme(date: Date = todayInLondon()): LiturgicalTheme | null {
  const season = getLiturgicalSeason(date);
  // Only apply colour changes on feast days (not ordinary season days).
  if (!season.feast) return null;

  const [hue, saturation] = hexToHsl(season.primary);
  const [sh, ss] = hexToHsl(season.secondary);

  const isLight = season.colour === "blue";
  const surface = isLight ? hslToHex(hue, saturation * 0.35, 0.88) : hslToHex(hue, saturation * 0.85, 0.15);
  const surfaceSoft = isLight ? hslToHex(hue, saturation * 0.30, 0.82) : hslToHex(hue, saturation * 0.8, 0.22);
  const accent = isLight ? hslToHex(hue, saturation * 0.55, 0.42) : hslToHex(hue, saturation * 0.9, 0.34);
  const accentTop = isLight ? hslToHex(hue, saturation * 0.50, 0.52) : hslToHex(hue, saturation * 0.85, 0.46);
  const accentBottom = isLight ? hslToHex(hue, saturation * 0.60, 0.32) : hslToHex(hue, saturation * 0.95, 0.24);
  const accentText = isLight ? hslToHex(hue, saturation * 0.55, 0.28) : hslToHex(hue, saturation * 0.55, 0.8);
  const secondaryText = isLight ? hslToHex(sh, ss * 0.45, 0.30) : hslToHex(sh, ss * 0.55, 0.8);
  const secondaryMid = isLight ? hslToHex(sh, ss * 0.40, 0.40) : hslToHex(sh, ss * 0.5, 0.66);
  const secondarySoft = isLight ? hslToHex(sh, ss * 0.35, 0.50) : hslToHex(sh, ss * 0.45, 0.56);
  const line = isLight ? hslToHex(hue, saturation * 0.30, 0.72) : hslToHex(hue, saturation * 0.75, 0.3);

  return {
    ...season,
    surface,
    surfaceSoft,
    accent,
    accentText,
    secondaryText,
    secondaryMid,
    secondarySoft,
    accentTop,
    accentBottom,
    line,
    ink: isLight ? "#18202C" : "#f7f2ea",
    muted: isLight ? "#525863" : "#d9cfc2",
  };
}

/**
 * Stylesheet that repaints the whole site with the current liturgical colour.
 *
 * Only feast days get a colour override. Normal days return an empty string so
 * the default (parchment) theme remains.
 */
export function seasonThemeCss(date: Date = todayInLondon()): string {
  const theme = getLiturgicalTheme(date);
  if (!theme) return "";
  return `
    html, body { background: ${theme.surface} !important; }
    html .site-theme-root.site-theme-root,
    html.dark .site-theme-root.site-theme-root {
      --paper: ${theme.surface} !important;
      --cream: ${theme.surfaceSoft} !important;
      --forest: ${theme.surfaceSoft} !important;
      --forest-soft: ${theme.line} !important;
      --accent: ${theme.accent} !important;
      --accent-dark: ${theme.accentText} !important;
      --accent-top: ${theme.accentTop} !important;
      --accent-bottom: ${theme.accentBottom} !important;
      --gold: ${theme.secondaryText} !important;
      --rose: ${theme.secondaryText} !important;
      --teal: ${theme.secondaryMid} !important;
      --violet: ${theme.secondarySoft} !important;
      --line: ${theme.line} !important;
      --ink: ${theme.ink} !important;
      --muted: ${theme.muted} !important;
      --overlay: ${theme.surface}cc !important;
      --season-primary: ${theme.primary};
      --season-secondary: ${theme.secondary};
      --season-surface: ${theme.surface};
    }
  `;
}
