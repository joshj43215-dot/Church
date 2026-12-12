import type { SiteContent } from "../content/types";

export interface SyncTranslationOptions {
  apiKey?: string;
  onWarning?: (message: string) => void;
  root?: string;
  skipUiStrings?: boolean;
}

export function isTranslatableString(value: unknown): boolean;

export function collectContentStrings(content: unknown): string[];

export function collectUiStrings(root?: string): Promise<string[]>;

export function syncContentTranslations(
  content: SiteContent,
  options?: SyncTranslationOptions,
): Promise<SiteContent>;
