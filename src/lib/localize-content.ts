import mlTranslations from "@/content/ml-translations.json";

export type ContentLanguage = "ml";

const defaultTranslations = mlTranslations as Record<string, string>;

const translationMapCache = new WeakMap<
  Record<string, string>,
  Record<ContentLanguage, Record<string, string>>
>();

const localizedCache = new WeakMap<
  Record<string, string>,
  WeakMap<object, unknown>
>();

const skippedKeys = new Set(["translations"]);

const glyphs: Record<string, string> = {
  "അ": "a",
  "ആ": "aa",
  "ഇ": "i",
  "ഈ": "ee",
  "ഉ": "u",
  "ഊ": "oo",
  "ഋ": "ru",
  "എ": "e",
  "ഏ": "e",
  "ഐ": "ai",
  "ഒ": "o",
  "ഓ": "o",
  "ഔ": "au",
  "ക": "ka",
  "ഖ": "kha",
  "ഗ": "ga",
  "ഘ": "gha",
  "ങ": "nga",
  "ച": "cha",
  "ഛ": "chha",
  "ജ": "ja",
  "ഝ": "jha",
  "ഞ": "nya",
  "ട": "ta",
  "ഠ": "tha",
  "ഡ": "da",
  "ഢ": "dha",
  "ണ": "na",
  "ത": "tha",
  "ഥ": "tha",
  "ദ": "da",
  "ധ": "dha",
  "ന": "na",
  "പ": "pa",
  "ഫ": "pha",
  "ബ": "ba",
  "ഭ": "bha",
  "മ": "ma",
  "യ": "ya",
  "ര": "ra",
  "ല": "la",
  "വ": "va",
  "ശ": "sha",
  "ഷ": "sha",
  "സ": "sa",
  "ഹ": "ha",
  "ള": "la",
  "റ": "ra",
  "ൺ": "n",
  "ൻ": "n",
  "ർ": "r",
  "ൽ": "l",
  "ൾ": "l",
  "ൿ": "k",
  "ം": "m",
  "ഃ": "ah",
  "ാ": "aa",
  "ി": "i",
  "ീ": "ee",
  "ു": "u",
  "ൂ": "oo",
  "ൃ": "ru",
  "െ": "e",
  "േ": "e",
  "ൈ": "ai",
  "ൊ": "o",
  "ോ": "o",
  "ൗ": "au",
};

function stripA(value: string) {
  return value.endsWith("a") ? value.slice(0, -1) : value;
}

function isConsonant(value: string) {
  return /[\u0D15-\u0D39\u0D7A]/.test(value);
}

const phraseOverrides: Record<string, string> = {
  "ഹോം": "Home",
  "ഞങ്ങളെക്കുറിച്ച്": "Njangalekurichu",
  "ശുശ്രൂഷകൾ": "Services",
  "പരിപാടികൾ": "Events",
  "ചിത്രശാല": "Gallery",
  "ഭരണസമിതി": "Administration",
  "വാർത്താപത്രം": "Newsletter",
  "സംഘടനകൾ": "Groups",
  "ഡൗൺലോഡ്": "Download",
  "വിഭവങ്ങൾ": "Resources",
  "സുരക്ഷ": "Safety",
  "ബന്ധപ്പെടുക": "Contact",
  "മലയാളം": "Malayalam",
  "ഞായറാഴ്ച": "Sunday",
  "ഞായർ കുർബാന": "Sunday Qurbana",
  "കുർബാന": "Qurbana",
  "സെന്റ് ബെനഡിക്ട് മിഷൻ": "St. Benedict Mission",
  "സെന്റ് ബെനഡിക്ട്": "St. Benedict",
  "സാൾട്ട്ലി": "Saltley",
  "ബർമിംഗ്ഹാം": "Birmingham",
  "ഇംഗ്ലീഷ്": "English",
  "ദൈവം": "Daivam",
  "ഞങ്ങൾ": "Njangal",
  "നിങ്ങൾ": "Ningal",
  "വരൂ": "Varu",
  "പ്രാർത്ഥിക്കൂ": "Prarthikkku",
};

export function hasMalayalamScript(value: string) {
  return /[\u0D00-\u0D7F]/.test(value);
}

export function romanizeMalayalam(value: string) {
  let source = value;
  for (const [phrase, replacement] of Object.entries(phraseOverrides)) {
    source = source.split(phrase).join(replacement);
  }
  const chars = Array.from(source);
  let output = "";

  for (let index = 0; index < chars.length; index += 1) {
    const char = chars[index];
    const next = chars[index + 1];

    if (char === "്") continue;

    if (isConsonant(char)) {
      const base = glyphs[char] ?? char;
      if (next === "്") {
        output += stripA(base);
        continue;
      }
      if (next && glyphs[next] && !isConsonant(next)) {
        output += stripA(base) + glyphs[next];
        index += 1;
        continue;
      }
      output += base;
      continue;
    }

    output += glyphs[char] ?? char;
  }

  return output.replace(/\s+([,.!?;:])/g, "$1").replace(/\s{2,}/g, " ");
}

function mapsFor(translations: Record<string, string>) {
  const cached = translationMapCache.get(translations);
  if (cached) return cached;

  const maps: Record<ContentLanguage, Record<string, string>> = {
    ml: translations,
  };

  translationMapCache.set(translations, maps);
  return maps;
}

function cacheFor(translations: Record<string, string>) {
  const cached = localizedCache.get(translations);
  if (cached) return cached;
  const created = new WeakMap<object, unknown>();
  localizedCache.set(translations, created);
  return created;
}

function translateValue(
  value: string,
  maps: Record<ContentLanguage, Record<string, string>>,
  language: ContentLanguage,
) {
  const map = maps[language];
  const direct = map[value];
  if (direct) return direct;

  const trimmed = value.trim();
  if (trimmed === value) return value;
  const translated = map[trimmed];
  if (!translated) return value;

  return value.replace(trimmed, translated);
}

function localizeNode<T>(
  value: T,
  maps: Record<ContentLanguage, Record<string, string>>,
  language: ContentLanguage,
  cache: WeakMap<object, unknown>,
): T {
  if (typeof value === "string") {
    return translateValue(value, maps, language) as T;
  }

  if (!value || typeof value !== "object") return value;

  const cached = cache.get(value as object);
  if (cached) return cached as T;

  if (Array.isArray(value)) {
    let changed = false;
    const out = value.map((item) => {
      const localized = localizeNode(item, maps, language, cache);
      if (localized !== item) changed = true;
      return localized;
    });
    const result = (changed ? out : value) as T;
    cache.set(value as object, result);
    return result;
  }

  let changed = false;
  const output: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    if (skippedKeys.has(key)) {
      output[key] = item;
      continue;
    }
    const localized = localizeNode(item, maps, language, cache);
    if (localized !== item) changed = true;
    output[key] = localized;
  }
  const result = (changed ? output : value) as T;
  cache.set(value as object, result);
  return result;
}

export function localizeContent<T>(
  value: T,
  language: ContentLanguage = "ml",
  translations: Record<string, string> = defaultTranslations,
): T {
  return localizeNode(value, mapsFor(translations), language, cacheFor(translations));
}
