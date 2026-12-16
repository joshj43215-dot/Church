"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, MessageCircle, Quote } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { useSiteContent } from "@/content";
import { useLanguage } from "@/lib/i18n";

interface Verse {
  text: string;
  reference: string;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
// Monday 1 January 2024 (UTC) anchors the weekly rotation.
const EPOCH_MONDAY = Date.UTC(2024, 0, 1);

function verseForWeek(verses: Verse[], date: Date): Verse | null {
  if (verses.length === 0) return null;
  const weekIndex = Math.floor((date.getTime() - EPOCH_MONDAY) / WEEK_MS);
  const index = ((weekIndex % verses.length) + verses.length) % verses.length;
  return verses[index];
}

export function VerseOfWeek() {
  const { content } = useSiteContent();
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  // Reuse the verses already on the site (Story + church-group quotes, each
  // with Malayalam translations), de-duplicated by reference.
  const verses = useMemo<Verse[]>(() => {
    const seen = new Set<string>();
    const collected: Verse[] = [];
    const add = (verse?: Verse) => {
      if (!verse?.text || !verse.reference || seen.has(verse.reference)) return;
      seen.add(verse.reference);
      collected.push({ text: verse.text, reference: verse.reference });
    };

    const story = content.sections.find(
      (section) => section.type === "story" && section.enabled,
    );
    if (story?.type === "story") add(story.data.verse);
    for (const group of content.pages.groups.groups) {
      for (const quote of group.quotes ?? []) add(quote);
    }
    return collected;
  }, [content]);

  const [verse, setVerse] = useState<Verse | null>(null);

  useEffect(() => {
    setVerse(verseForWeek(verses, new Date()));
  }, [verses]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  if (!verse) return null;

  const shareText = `${verse.text} — ${verse.reference}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-label={t("verseWeek.eyebrow", "Verse of the week")}
      className="relative overflow-hidden bg-paper py-12 sm:py-16 md:py-20"
    >
<div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
        <Reveal className="mx-auto max-w-3xl">
          <article className="liquid-glass-surface glass-lift rounded-[1.5rem] p-6 text-center sm:p-10">
            <p className="eyebrow flex items-center justify-center gap-3 text-accent-dark">
              <span className="h-px w-8 bg-accent" />
              {t("verseWeek.eyebrow", "Verse of the week")}
              <span className="h-px w-8 bg-accent" />
            </p>

            <span className="mx-auto mt-6 grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-accent/20 via-gold/25 to-teal/20 text-accent-dark shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
              <Quote className="h-5 w-5" strokeWidth={1.6} />
            </span>

            <blockquote className="mt-6">
              <p className="font-serif text-[clamp(1.35rem,3.2vw,2rem)] font-medium leading-snug text-ink">
                {verse.text}
              </p>
              <cite className="mt-5 block text-[0.72rem] font-semibold uppercase not-italic tracking-[0.2em] text-muted">
                {verse.reference}
              </cite>
            </blockquote>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="liquid-glass-surface glass-lift inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-ink transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <MessageCircle className="h-4 w-4 text-accent-dark" strokeWidth={1.8} />
                {t("verseWeek.shareWhatsApp", "Share on WhatsApp")}
              </a>
              <button
                type="button"
                onClick={handleCopy}
                aria-live="polite"
                className="liquid-glass-surface glass-lift inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-ink transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-accent-dark" strokeWidth={1.8} />
                ) : (
                  <Copy className="h-4 w-4 text-accent-dark" strokeWidth={1.8} />
                )}
                {copied
                  ? t("verseWeek.copied", "Copied")
                  : t("verseWeek.copy", "Copy verse")}
              </button>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
