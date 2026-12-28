"use client";

import { useMemo, useState } from "react";
import { Download, ExternalLink, FileText, Search, X } from "lucide-react";
import { PageHero } from "@/components/pages/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { useSiteContent } from "@/content";
import { useLanguage } from "@/lib/i18n";

export function NewsletterPageContent() {
  const { content } = useSiteContent();
  const { t } = useLanguage();
  const data = content.pages.newsletter;
  const [query, setQuery] = useState("");
  const [activeYear, setActiveYear] = useState("all");
  const [selectedIssue, setSelectedIssue] = useState<{ label: string; href: string } | null>(null);

  const filteredYears = useMemo(() => {
    const term = query.trim().toLowerCase();

    return data.years
      .filter((year) => activeYear === "all" || year.year === activeYear)
      .map((year) => ({
        ...year,
        issues: year.issues.filter((issue) =>
          issue.label.toLowerCase().includes(term),
        ),
      }))
      .filter((year) => year.issues.length > 0);
  }, [data.years, query, activeYear]);

  const totalResults = filteredYears.reduce((sum, year) => sum + year.issues.length, 0);
  const latestIssue = useMemo(() => {
    const firstYear = [...data.years].sort((a, b) => Number(b.year) - Number(a.year))[0];
    return firstYear?.issues?.[0] ?? null;
  }, [data.years]);

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        eyebrow={data.eyebrow}
        title={data.title}
        description={data.description}
        eyebrowPath="pages.newsletter.eyebrow"
        titlePath="pages.newsletter.title"
        descriptionPath="pages.newsletter.description"
      />

      <section className="section-pad relative overflow-hidden bg-paper">
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
          <Reveal>
            <div className="liquid-glass mb-12 flex flex-col gap-4 rounded-[1.5rem] p-4 md:flex-row md:items-center md:justify-between">
              <label className="glass-input flex items-center gap-3 rounded-full px-4 py-3 md:w-80">
                <Search className="h-4 w-4 shrink-0 text-accent-dark" strokeWidth={1.7} />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t("Search by date, e.g. January", "Search by date, e.g. January")}
                  aria-label={t("Search newsletters by date", "Search newsletters by date")}
                  className="w-full bg-transparent text-base text-ink outline-none placeholder:text-muted sm:text-sm"
                />

              </label>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveYear("all")}
                  className={`rounded-full px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] transition-colors ${
                    activeYear === "all"
                      ? "bg-forest text-white"
                      : "border border-line text-muted hover:text-ink"
                  }`}
                >
                  {t("All years", "All years")}
                </button>
                {data.years.map((year) => (
                  <button
                    key={year.id}
                    type="button"
                    onClick={() => setActiveYear(year.year)}
                    className={`rounded-full px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] transition-colors ${
                      activeYear === year.year
                        ? "bg-forest text-white"
                        : "border border-line text-muted hover:text-ink"
                    }`}
                  >
                    {year.year}
                  </button>
                ))}
                <span className="ml-1 text-[0.7rem] uppercase tracking-[0.16em] text-muted">
                  {totalResults} {t("issues", "issues")}
                </span>
              </div>
            </div>
          </Reveal>

          {latestIssue && !query && activeYear === "all" ? (
            <Reveal className="mb-10">
              <button
                type="button"
                onClick={() => setSelectedIssue({ label: latestIssue.label, href: latestIssue.href })}
                className="group flex w-full items-center justify-between gap-4 rounded-[1.5rem] border border-line bg-cream/60 px-5 py-5 text-left transition-all hover:border-accent/40 hover:bg-cream sm:px-6"
              >
                <div className="flex items-center gap-4">
                  <div className="grid h-12 w-12 place-items-center rounded-full bg-forest text-white">
                    <FileText className="h-5 w-5" strokeWidth={1.6} />
                  </div>
                  <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-accent-dark">{t("Latest issue", "Latest issue")}</p>
                    <p className="mt-1 font-serif text-2xl text-ink sm:text-3xl">{latestIssue.label}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-line px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted group-hover:text-ink">
                  {t("Read now", "Read now")}
                </span>
              </button>
            </Reveal>
          ) : null}

          {filteredYears.length === 0 ? (
            <p className="liquid-glass-surface rounded-[1.5rem] border-dashed px-4 sm:px-6 py-12 text-center text-sm text-muted">
              {t("No newsletters match your search. Try a different date or year.", "No newsletters match your search. Try a different date or year.")}
            </p>
          ) : null}

          {filteredYears.map((year, yearIndex) => (
            <div
              key={year.id}
              className={yearIndex > 0 ? "mt-16 border-t border-line pt-14" : ""}
            >
              <Reveal>
                <h2 className="font-serif text-[clamp(1.85rem,5vw,3.8rem)] font-medium leading-none text-ink">
                  {t("Newsletters", "Newsletters")} {year.year}
                </h2>
              </Reveal>

              <div className="mt-8 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
                {year.issues.map((issue, index) => (
                  <Reveal key={issue.id} delay={(index % 4) * 50}>
                    <button
                      type="button"
                      onClick={() => setSelectedIssue({ label: issue.label, href: issue.href })}
                      className="group flex w-full items-center gap-3 border-b border-line py-3 text-left text-sm text-muted transition-colors hover:text-accent-dark"
                    >
                      <FileText
                        className="h-4 w-4 shrink-0 text-accent-dark"
                        strokeWidth={1.6}
                      />
                      <span className="underline-offset-4 group-hover:underline">
                        {issue.label}
                      </span>
                      <span className="ml-auto text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted/70 group-hover:text-accent-dark">
                        {t("View", "View")}
                      </span>
                    </button>
                  </Reveal>
                ))}
              </div>
            </div>
          ))}

          <Reveal className="mt-14 border-t border-line pt-10">
            <p className="max-w-3xl text-sm leading-7 text-muted">{data.note}</p>
          </Reveal>
        </div>
      </section>

      {selectedIssue ? (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={selectedIssue.label}
          onClick={() => setSelectedIssue(null)}
        >
          <div
            className="flex h-full max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-[1.25rem] bg-paper shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="truncate font-serif text-xl text-ink sm:text-2xl">{selectedIssue.label}</p>
                <p className="text-[0.7rem] uppercase tracking-[0.16em] text-muted">{t("St. Benedict Voice newsletter", "St. Benedict Voice newsletter")}</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={selectedIssue.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted hover:text-ink"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t("Open", "Open")}</span>
                </a>
                <a
                  href={selectedIssue.href}
                  download
                  className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted hover:text-ink"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t("Download", "Download")}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedIssue(null)}
                  className="inline-flex items-center justify-center rounded-full bg-forest p-2 text-white hover:bg-forest-soft"
                  aria-label={t("Close", "Close")}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-[#525659]">
              <iframe
                src={`${selectedIssue.href}#view=FitH`}
                title={selectedIssue.label}
                className="h-full min-h-[70vh] w-full"
              />
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
