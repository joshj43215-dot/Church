"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Mail, MapPin, Menu, Phone, X } from "lucide-react";
import { EditableText, EditableZone } from "@/components/editor/editable";
import { useSiteContent } from "@/content";

export function SiteHeader() {
  const { content } = useSiteContent();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-paper/95 py-3 shadow-[0_1px_0_var(--line)] backdrop-blur-md"
            : "bg-transparent py-5"
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 md:px-10">
          <a
            href="#home"
            className={`group flex items-baseline gap-2 transition-colors duration-300 ${
              scrolled ? "text-ink" : "text-white"
            }`}
          >
            <EditableText
              as="span"
              path="site.shortName"
              value={content.site.shortName}
              className="font-serif text-[1.7rem] leading-none tracking-[-0.01em]"
            />
            <EditableText
              as="span"
              path="site.brandSuffix"
              value={content.site.brandSuffix}
              className={`hidden text-[0.62rem] font-medium uppercase tracking-[0.32em] sm:block ${
                scrolled ? "text-muted" : "text-white/65"
              }`}
            />
          </a>

          <nav className="hidden items-center gap-9 lg:flex" aria-label="Primary navigation">
            {content.site.navigation.map((item, index) => (
              <a
                key={item.href}
                href={item.href}
                className={`relative text-[0.78rem] font-medium uppercase tracking-[0.16em] transition-colors duration-300 after:absolute after:-bottom-2 after:left-0 after:h-px after:w-0 after:bg-accent after:transition-all after:duration-300 hover:after:w-full ${
                  scrolled ? "text-ink/80 hover:text-ink" : "text-white/80 hover:text-white"
                }`}
              >
                <EditableText path={`site.navigation.${index}.label`} value={item.label} />
              </a>
            ))}
          </nav>

          <div className="site-button-row flex items-center gap-3">
            <EditableZone
              as="a"
              type="button"
              href="#visit"
              path="site.visitCtaLabel"
              className={`site-button hidden items-center gap-2 rounded-full px-6 py-3 text-[0.74rem] font-semibold uppercase tracking-[0.16em] transition-all duration-300 sm:inline-flex ${
                scrolled
                  ? "bg-forest text-white hover:bg-accent-dark"
                  : "border border-white/70 bg-white/10 text-white backdrop-blur-sm hover:bg-white hover:text-forest"
              }`}
            >
              {content.site.visitCtaLabel}
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
            </EditableZone>

            <button
              type="button"
              aria-label="Open navigation menu"
              aria-controls="mobile-navigation"
              aria-expanded={open}
              onClick={() => setOpen(true)}
              className={`grid h-11 w-11 place-items-center rounded-full border transition-colors duration-300 lg:hidden ${
                scrolled
                  ? "border-line text-ink hover:bg-forest hover:text-white"
                  : "border-white/50 text-white hover:bg-white hover:text-forest"
              }`}
            >
              <Menu className="h-5 w-5" strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-navigation"
        className={`fixed inset-0 z-[60] lg:hidden ${open ? "pointer-events-auto" : "pointer-events-none"}`}
        aria-hidden={!open}
      >
        <button
          type="button"
          aria-label="Close navigation menu"
          tabIndex={open ? 0 : -1}
          onClick={() => setOpen(false)}
          className={`absolute inset-0 h-full w-full bg-forest/55 backdrop-blur-sm transition-opacity duration-500 ${
            open ? "opacity-100" : "opacity-0"
          }`}
        />

        <aside
          className={`absolute right-0 top-0 flex h-full w-[min(88vw,400px)] flex-col bg-paper px-8 py-7 shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between">
            <EditableText
              as="span"
              path="site.shortName"
              value={content.site.shortName}
              className="font-serif text-2xl text-ink"
            />
            <button
              type="button"
              aria-label="Close navigation menu"
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              className="grid h-10 w-10 place-items-center rounded-full border border-line text-ink transition-colors hover:bg-ink hover:text-white"
            >
              <X className="h-5 w-5" strokeWidth={1.7} />
            </button>
          </div>

          <nav className="mt-14 flex flex-col" aria-label="Mobile navigation">
            {content.site.navigation.map((item, index) => (
              <a
                key={item.href}
                href={item.href}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className="group flex items-baseline gap-4 border-b border-line/80 py-4 transition-colors hover:text-accent-dark"
              >
                <span className="w-6 text-[0.68rem] font-medium tracking-widest text-accent-dark">
                  0{index + 1}
                </span>
                <EditableText
                  path={`site.navigation.${index}.label`}
                  value={item.label}
                  className="font-serif text-[2rem] leading-none"
                />
              </a>
            ))}
          </nav>

          <div className="site-button-row mt-auto space-y-4 pt-10">
            <div className="space-y-3 text-sm text-muted">
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-accent-dark" strokeWidth={1.6} />
                <EditableText path="site.location" value={content.site.location} />
              </p>
              <p className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-accent-dark" strokeWidth={1.6} />
                <EditableText path="site.email" value={content.site.email} />
              </p>
              <p className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-accent-dark" strokeWidth={1.6} />
                <EditableText path="site.phone" value={content.site.phone} />
              </p>
            </div>

            <EditableZone
              as="a"
              type="button"
              href="#visit"
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              path="site.visitCtaLabel"
              className="site-button flex w-full items-center justify-center gap-2 rounded-full bg-forest px-6 py-4 text-[0.74rem] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-accent-dark"
            >
              {content.site.visitCtaLabel}
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
            </EditableZone>
          </div>
        </aside>
      </div>
    </>
  );
}
