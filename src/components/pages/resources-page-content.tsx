"use client";

import { useState } from "react";
import { ChevronDown, Download, FileText } from "lucide-react";
import { EditableText } from "@/components/editor/editable";
import { Reveal } from "@/components/ui/reveal";
import { useSiteContent } from "@/content";
import type { ResourceItem } from "@/content/types";
import { PageHero } from "@/components/pages/page-hero";

function downloadResource(item: ResourceItem) {
  const text = [
    item.title.toUpperCase(),
    item.description,
    "",
    ...item.body,
    "",
    "St. Benedict Mission, Saltley, Birmingham",
  ].join("\n");

  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  const fileName =
    item.fileName.replace(/[^a-z0-9._-]/gi, "-").replace(/-+/g, "-") || "resource.txt";

  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function ResourcesPageContent() {
  const { content } = useSiteContent();
  const data = content.pages.resources;
  const [expanded, setExpanded] = useState<string | null>(data.items[0]?.id ?? null);

  return (
    <main id="main-content" className="flex-1">
      <PageHero
        eyebrow={data.eyebrow}
        title={data.title}
        description={data.description}
        eyebrowPath="pages.resources.eyebrow"
        titlePath="pages.resources.title"
        descriptionPath="pages.resources.description"
      />

      <section className="section-pad relative overflow-hidden bg-paper">
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
          <div className="grid gap-8 md:grid-cols-2">
            {data.items.map((item, index) => {
              const isOpen = expanded === item.id;

              return (
                <Reveal key={item.id} delay={index * 90}>
                  <article className="h-full liquid-glass-surface glass-lift rounded-[var(--radius-card)] p-7 shadow-[0_18px_45px_rgba(2, 40, 22, 0.35)] md:p-9">
                    <div className="flex items-start justify-between gap-4">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-cream text-accent-dark">
                        <FileText className="h-5 w-5" strokeWidth={1.6} />
                      </span>
                      <EditableText
                        path={`pages.resources.items.${index}.updatedLabel`}
                        value={item.updatedLabel}
                        className="eyebrow text-right text-accent-dark"
                      />
                    </div>

                    {item.href ? (
                      <a href={item.href} className="mt-7 inline-block">
                        <EditableText
                          as="p"
                          path={`pages.resources.items.${index}.category`}
                          value={item.category}
                          className="eyebrow text-accent-dark underline decoration-line underline-offset-4 hover:text-accent"
                        />
                      </a>
                    ) : (
                      <EditableText
                        as="p"
                        path={`pages.resources.items.${index}.category`}
                        value={item.category}
                        className="eyebrow mt-7 text-accent-dark"
                      />
                    )}
                    {item.href ? (
                      <a href={item.href} className="group/link mt-4 block">
                        <EditableText
                          as="h2"
                          path={`pages.resources.items.${index}.title`}
                          value={item.title}
                          className="font-serif text-[1.9rem] leading-tight text-ink underline decoration-line underline-offset-4 transition-colors group-hover/link:text-accent sm:text-[2.6rem] sm:leading-none"
                        />
                      </a>
                    ) : (
                      <EditableText
                        as="h2"
                        path={`pages.resources.items.${index}.title`}
                        value={item.title}
                        className="mt-4 font-serif text-[1.9rem] leading-tight text-ink sm:text-[2.6rem] sm:leading-none"
                      />
                    )}
                    <EditableText
                      as="p"
                      path={`pages.resources.items.${index}.description`}
                      value={item.description}
                      className="mt-4 text-sm leading-7 text-muted"
                    />

                    <div className="mt-8 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => setExpanded(isOpen ? null : item.id)}
                        className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 text-[0.74rem] font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:border-accent hover:text-accent-dark"
                        aria-expanded={isOpen}
                      >
                        <EditableText
                          path={`pages.resources.items.${index}.viewLabel`}
                          value={item.viewLabel}
                        />
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadResource(item)}
                        className="site-button inline-flex items-center gap-2 rounded-full bg-forest px-5 py-3 text-[0.74rem] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#9E7B3E] hover:text-[#F7F4EE]"
                      >
                        <Download className="h-3.5 w-3.5" strokeWidth={1.8} />
                        <EditableText
                          path={`pages.resources.items.${index}.downloadLabel`}
                          value={item.downloadLabel}
                        />
                      </button>
                    </div>

                    {isOpen ? (
                      <div className="mt-8 border-t border-line pt-7">
                        <p className="eyebrow text-muted">Contents</p>
                        <div className="mt-5 space-y-4">
                          {item.body.map((line, lineIndex) => {
                            const urlMatch = line.match(/https?:\/\/[^\s]+/);
                            const href = urlMatch?.[0] || (lineIndex === 0 ? item.href : undefined);
                            return href ? (
                              <a key={lineIndex} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noopener noreferrer" : undefined} className="block text-sm leading-7 text-accent underline decoration-line underline-offset-4 hover:text-accent-dark">
                                <EditableText
                                  as="span"
                                  path={`pages.resources.items.${index}.body.${lineIndex}`}
                                  value={line}
                                />
                              </a>
                            ) : (
                              <EditableText
                                key={lineIndex}
                                as="p"
                                path={`pages.resources.items.${index}.body.${lineIndex}`}
                                value={line}
                                className="text-sm leading-7 text-muted"
                              />
                            );
                          })}
                        </div>
                      </div>
                    ) : null}
                  </article>
                </Reveal>
              );
            })}
          </div>

          <Reveal className="mt-14 border-t border-line pt-10">
            <EditableText
              as="p"
              path="pages.resources.note"
              value={data.note}
              className="max-w-3xl text-sm leading-7 text-muted"
            />
          </Reveal>
        </div>
      </section>
    </main>
  );
}
