import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const MODEL = "gemini-3.5-flash-lite";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
const MAX_BATCH_SIZE = 80;

const SYSTEM_INSTRUCTION = `You are a professional English-to-Malayalam translator working on a Syro-Malabar Catholic church website in Birmingham, United Kingdom.
Translate every provided English string into natural, warm, faithful Malayalam suitable for a parish website.
Preserve proper names, place names, emails, URLs, phone numbers, Bible references, file names, and formatting. Transliterate names naturally where that reads better.
Keep the tone welcoming and respectful. Return JSON only, with no markdown or code fences.
The JSON must be a single object whose keys are exactly the original English strings and whose values are the Malayalam translations. Do not add, remove, or change any key.`;

const SKIPPED_KEYS = new Set([
  "theme",
  "translations",
  "id",
  "type",
  "slug",
  "href",
  "src",
  "fileName",
  "videoId",
  "icon",
  "mapUrl",
  "mapEmbedSrc",
  "backgroundImageSrc",
  "colorTheme",
  "style",
  "enabled",
  "styles",
  "email",
  "phone",
  "mobile",
  "fax",
]);

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function isTranslatableString(value) {
  if (typeof value !== "string") return false;

  const text = value.trim();
  if (text.length < 2) return false;
  if (!/[A-Za-z]/.test(text)) return false;
  if (/^<[^>]+>$/.test(text)) return false;
  if (/^(?:https?:\/\/|mailto:|tel:|\/\/)/i.test(text)) return false;
  if (/^[./][\w./-]*$/.test(text)) return false;
  if (/[\w-]+\.(?:png|jpe?g|gif|webp|avif|svg|pdf|docx?|xlsx?|pptx?|txt|csv|zip|mp4|mov|webm)$/i.test(text)) {
    return false;
  }
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return false;

  const digits = (text.match(/\d/g) ?? []).length;
  if (digits >= 7 && /^[\d\s()+\-–—.,/]+$/.test(text)) return false;
  if (/^[\d\s.,:%+\-–—/()]+$/.test(text)) return false;

  return true;
}

const UI_SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx"]);
const UI_SOURCE_SKIP_DIRS = new Set(["node_modules", ".next", "public", "desktop-mac"]);

async function walkSourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;

    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (UI_SOURCE_SKIP_DIRS.has(entry.name)) continue;
      files.push(...(await walkSourceFiles(fullPath)));
      continue;
    }

    if (UI_SOURCE_EXTENSIONS.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }

  return files;
}

export async function collectUiStrings(root = process.cwd()) {
  const files = await walkSourceFiles(path.join(root, "src"));
  const strings = new Set();

  for (const file of files) {
    const source = await readFile(file, "utf8");
    const literalPattern = /\bt\(\s*"[^"]+"\s*,\s*("(?:[^"\\]|\\.)*")/g;
    const heroPattern = /\bpageHero\(\s*[^,]+,\s*"[^"]+"\s*,\s*("(?:[^"\\]|\\.)*")/g;

    for (const pattern of [literalPattern, heroPattern]) {
      let match;
      while ((match = pattern.exec(source))) {
        try {
          const value = JSON.parse(match[1]);
          if (isTranslatableString(value)) strings.add(value);
        } catch {}
      }
    }
  }

  return [...strings].sort();
}

export function collectContentStrings(content) {
  const strings = new Set();

  const visit = (value) => {
    if (typeof value === "string") {
      if (isTranslatableString(value)) strings.add(value);
      return;
    }

    if (Array.isArray(value)) {
      for (const item of value) visit(item);
      return;
    }

    if (!isPlainObject(value)) return;

    for (const [key, child] of Object.entries(value)) {
      if (SKIPPED_KEYS.has(key)) continue;
      visit(child);
    }
  };

  visit(content);

  return [...strings].sort();
}

function existingTranslations(content) {
  return isPlainObject(content?.translations) ? content.translations : {};
}

function hasTranslation(translations, key) {
  return typeof translations[key] === "string" && translations[key].trim() !== "";
}

function extractJson(text) {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("No JSON object returned");
  }

  return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
}

function normalizeTranslations(parsed, batch) {
  const allowed = new Set(batch);
  const output = {};

  const add = (source, translation) => {
    if (!allowed.has(source)) return;
    if (typeof translation !== "string") return;
    const translated = translation.trim();
    if (!translated) return;
    output[source] = translated;
  };

  if (Array.isArray(parsed)) {
    for (const item of parsed) {
      if (!isPlainObject(item)) continue;
      const source = item.source ?? item.key ?? item.english;
      const translation = item.translation ?? item.malayalam ?? item.value;
      if (typeof source === "string") add(source, translation);
    }
    return output;
  }

  if (!isPlainObject(parsed)) return output;

  const map = isPlainObject(parsed.translations) ? parsed.translations : parsed;

  if (Array.isArray(map)) {
    for (const item of map) {
      if (!isPlainObject(item)) continue;
      const source = item.source ?? item.key ?? item.english;
      const translation = item.translation ?? item.malayalam ?? item.value;
      if (typeof source === "string") add(source, translation);
    }
    return output;
  }

  for (const [source, translation] of Object.entries(map)) {
    add(source, translation);
  }

  return output;
}

async function translateBatch(batch, apiKey) {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Translate these website strings to Malayalam. Return the JSON object with the exact English strings as keys:\n\n${JSON.stringify(batch)}`,
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.2,
        maxOutputTokens: 8192,
      },
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Gemini request failed (${response.status})`);
  }

  const result = await response.json();
  const text =
    result.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";

  return normalizeTranslations(extractJson(text), batch);
}

export async function syncContentTranslations(content, options = {}) {
  if (!isPlainObject(content)) return content;

  const warn = typeof options.onWarning === "function" ? options.onWarning : () => {};
  const apiKey = String(options.apiKey ?? process.env.GEMINI_API_KEY ?? "").trim();
  const translations = { ...existingTranslations(content) };
  const uiStrings = options.skipUiStrings
    ? []
    : await collectUiStrings(options.root ?? process.cwd()).catch((error) => {
        warn(`Unable to collect UI strings: ${error instanceof Error ? error.message : String(error)}`);
        return [];
      });
  const strings = [...new Set([...collectContentStrings(content), ...uiStrings])].sort();
  const missing = strings.filter((value) => !hasTranslation(translations, value));

  if (missing.length === 0) return content;

  if (!apiKey) {
    warn(
      `GEMINI_API_KEY is not set; ${missing.length} translation${
        missing.length === 1 ? "" : "s"
      } could not be updated.`,
    );
    return content;
  }

  const merged = { ...translations };

  try {
    for (let index = 0; index < missing.length; index += MAX_BATCH_SIZE) {
      const batch = missing.slice(index, index + MAX_BATCH_SIZE);
      const translated = await translateBatch(batch, apiKey);
      Object.assign(merged, translated);
    }
  } catch (error) {
    warn(
      `Gemini translation failed: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
    return content;
  }

  return { ...content, translations: merged };
}
