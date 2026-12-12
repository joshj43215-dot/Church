"use client";

import { useMemo, useState } from "react";
import { FileText, Search } from "lucide-react";
import { PageHero } from "@/components/pages/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { useSiteContent } from "@/content";

export function NewsletterPageContent() {
  const { content } = useSiteContent();
  const data = content.pages.newsletter;
  const [query, setQuery] = useState("");
  const [activeYear, setActiveYear] = useState("all");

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
                  placeholder="Search by date, e.g. January"
                  aria-label="Search newsletters by date"
                  className="w-full bg-transparent text-base text-ink outline-none placeholder:text-muted/60 sm:text-sm"
                />
                {query ? (
                  <button type="button" aria-label="Clear search" onClick={()=>{const el=document.querySelector('input[type=search]') as HTMLInputElement|null; if(el){el.classList.add('dissolve-out'); setTimeout(()=>{setQuery(''); el.classList.remove('dissolve-out');},220);} else {setQuery('');}}} className="text-muted hover:text-ink transition-colors px-1">×</button>
                ) : null}
              </label>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveYear("all")}
                  className={`rounded-full px-4 py-2 text-[0.6rem] font-semibold uppercase tracking-[0.16em] transition-colors ${
                    activeYear === "all"
                      ? "bg-forest text-white"
                      : "border border-line text-muted hover:text-ink"
                  }`}
                >
                  All years
                </button>
                {data.years.map((year) => (
                  <button
                    key={year.id}
                    type="button"
                    onClick={() => setActiveYear(year.year)}
                    className={`rounded-full px-4 py-2 text-[0.6rem] font-semibold uppercase tracking-[0.16em] transition-colors ${
                      activeYear === year.year
                        ? "bg-forest text-white"
                        : "border border-line text-muted hover:text-ink"
                    }`}
                  >
                    {year.year}
                  </button>
                ))}
                <span className="ml-1 text-[0.6rem] uppercase tracking-[0.16em] text-muted">
                  {totalResults} issues
                </span>
              </div>
            </div>
          </Reveal>

          {filteredYears.length === 0 ? (
            <p className="liquid-glass-surface rounded-[1.5rem] border-dashed px-4 sm:px-6 py-12 text-center text-sm text-muted">
              No newsletters match your search. Try a different date or year.
            </p>
          ) : null}

          {filteredYears.map((year, yearIndex) => (
            <div
              key={year.id}
              className={yearIndex > 0 ? "mt-16 border-t border-line pt-14" : ""}
            >
              <Reveal>
                <h2 className="font-serif text-[clamp(1.85rem,5vw,3.8rem)] font-light leading-none text-ink">
                  Newsletters {year.year}
                </h2>
              </Reveal>

              <div className="mt-8 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
                {year.issues.map((issue, index) => (
                  <Reveal key={issue.id} delay={(index % 4) * 50}>
                    <a
                      href={issue.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-3 border-b border-line py-3 text-sm text-muted transition-colors hover:text-accent-dark"
                    >
                      <FileText
                        className="h-4 w-4 shrink-0 text-accent-dark"
                        strokeWidth={1.6}
                      />
                      <span className="underline-offset-4 group-hover:underline">
                        {issue.label}
                      </span>
                    </a>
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
    </main>
  );
}
