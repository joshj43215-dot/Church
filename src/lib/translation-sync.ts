import type { SiteContent } from "@/content/types";
import { syncContentTranslations as syncContentTranslationsCore } from "./translation-sync-core.mjs";

export {
  collectContentStrings,
  collectUiStrings,
  isTranslatableString,
} from "./translation-sync-core.mjs";

export async function syncContentTranslations(
  content: SiteContent,
  options: { apiKey?: string } = {},
): Promise<SiteContent> {
  return (await syncContentTranslationsCore(content, options)) as SiteContent;
}
