#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  collectContentStrings,
  collectUiStrings,
  syncContentTranslations,
} from "../src/lib/translation-sync-core.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const contentPath = path.join(root, "src", "content", "site-content.json");
const mlTranslationsPath = path.join(root, "src", "content", "ml-translations.json");
const envPath = path.join(root, ".env.local");

async function readJson(filePath, fallback) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    if (fallback !== undefined) return fallback;
    throw error;
  }
}

async function loadEnvLocal() {
  let raw;

  try {
    raw = await readFile(envPath, "utf8");
  } catch {
    return;
  }

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const equals = trimmed.indexOf("=");
    if (equals === -1) continue;

    const key = trimmed.slice(0, equals).trim();
    let value = trimmed.slice(equals + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function missingStrings(strings, translations) {
  return strings.filter(
    (value) =>
      typeof translations[value] !== "string" || translations[value].trim() === "",
  );
}

async function main() {
  await loadEnvLocal();

  const content = await readJson(contentPath);
  const baseTranslations = await readJson(mlTranslationsPath, {});
  const storedTranslations = isPlainObject(content.translations)
    ? content.translations
    : {};

  const existingTranslations = {
    ...(isPlainObject(baseTranslations) ? baseTranslations : {}),
    ...storedTranslations,
  };

  const contentForSync = { ...content, translations: existingTranslations };
  const uiStrings = await collectUiStrings(root);
  const strings = [...new Set([...collectContentStrings(contentForSync), ...uiStrings])].sort();
  const missingBefore = missingStrings(strings, existingTranslations);
  const warnings = [];

  const cliApiKey = process.argv
    .slice(2)
    .find((argument) => argument.startsWith("--api-key="))
    ?.slice("--api-key=".length);
  const apiKey = String(cliApiKey ?? process.env.GEMINI_API_KEY ?? "").trim();

  const result = await syncContentTranslations(contentForSync, {
    apiKey,
    onWarning: (message) => warnings.push(message),
    skipUiStrings: true,
  });

  const resultTranslations = isPlainObject(result.translations)
    ? result.translations
    : {};
  const missingAfter = missingStrings(strings, resultTranslations);
  const added = missingBefore.filter(
    (value) =>
      typeof resultTranslations[value] === "string" &&
      resultTranslations[value].trim() !== "",
  ).length;

  await writeFile(contentPath, `${JSON.stringify(result, null, 2)}\n`, "utf8");

  console.log(`Source strings: ${strings.length}`);
  console.log(`Missing translations before: ${missingBefore.length}`);
  console.log(`Strings added: ${added}`);
  console.log(`Missing translations after: ${missingAfter.length}`);

  if (missingBefore.length === 0) {
    console.log("Gemini: not needed (nothing missing)");
  } else if (!apiKey) {
    console.log("Gemini: no (pass --api-key=KEY or set GEMINI_API_KEY)");
  } else if (added > 0) {
    console.log("Gemini: yes");
  } else {
    console.log("Gemini: no (no translations were returned)");
  }

  if (warnings.length > 0) {
    console.log("Warnings:");
    for (const warning of warnings) console.log(`- ${warning}`);
  }

  console.log(`Updated ${path.relative(root, contentPath)}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
