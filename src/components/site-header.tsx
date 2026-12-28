"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Mail, MapPin, Menu, Phone, X } from "lucide-react";
import { EditableText, EditableZone } from "@/components/editor/editable";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { useSiteContent } from "@/content";
import { navKeyForHref, useLanguage } from "@/lib/i18n";

const emptySubscribe = () => () => {};

/** Less used pages, tucked under "More" on computers. The logo is the Home link. */
const MORE = ["/gallery", "/resources", "/safeguarding"];

export function SiteHeader() {
  const { content } = useSiteContent();
  const { language, t } = useLanguage();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [barHidden, setBarHidden] = useState(false);
  const lastScrollYRef = useRef(0);
  const [hash, setHash] = useState("");

  useEffect(() => {
    if (open) {
      const frame = window.requestAnimationFrame(() => setShowDrawer(true));
      return () => window.cancelAnimationFrame(frame);
    }
    const timeout = window.setTimeout(() => setShowDrawer(false), 320);
    return () => window.clearTimeout(timeout);
  }, [open]);

  const isActive = (href: string) => {
    const [path, linkHash = ""] = href.split("#");
    const route = path || "/";
    if (route !== "/") {
      return pathname === route || pathname.startsWith(`${route}/`);
    }
    if (!linkHash) return pathname === "/";
    const effectiveHash = hash || "#home";
    return pathname === "/" && effectiveHash === `#${linkHash}`;
  };

  const onHome = pathname === "/";
  const useLightHero = onHome && !scrolled;

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      // Phones only (portrait or landscape): slide the bar away while scrolling
      // down, bring it back on scroll up.
      const phoneLike =
        window.innerWidth <= 767 ||
        (window.innerWidth <= 1024 && window.innerHeight <= 540);
      if (phoneLike) {
        if (y > 160 && y > lastScrollYRef.current + 4) {
          setBarHidden(true);
        } else if (y < lastScrollYRef.current - 4 || y <= 160) {
          setBarHidden(false);
        }
      } else {
        setBarHidden(false);
      }
      lastScrollYRef.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);


  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  useEffect(() => {
    if (!open) return;

    const body = document.body;
    const html = document.documentElement;
    const prev = {
      htmlOverscroll: html.style.overscrollBehavior,
      bodyOverscroll: body.style.overscrollBehavior,
    };

    body.style.overscrollBehavior = "none";
    html.style.overscrollBehavior = "none";
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    // Block touch scroll outside the drawer (covers Android/iOS).
    const onTouchMove = (event: TouchEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest?.("[data-mobile-drawer]")) return;
      event.preventDefault();
    };

    const onWheel = (event: WheelEvent) => {
      const target = event.target as HTMLElement | null;
      const drawer = target?.closest?.("[data-mobile-drawer]") as HTMLElement | null;
      if (!drawer) {
        event.preventDefault();
        return;
      }
      // Scroll the drawer manually so it works even with page locked.
      drawer.scrollTop += event.deltaY;
      event.preventDefault();
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("touchmove", onTouchMove, { passive: false });
    document.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      body.style.overscrollBehavior = prev.bodyOverscroll;
      html.style.overscrollBehavior = prev.htmlOverscroll;
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("wheel", onWheel);
      (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis?.start();
    };
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[70] px-2.5 py-2.5 transition-transform duration-300 ease-out will-change-transform sm:px-3 sm:py-3 md:px-6 lg:py-4 xl:py-5 ${
          barHidden ? "-translate-y-[110%]" : "translate-y-0"
        }`}
      >
        <div
          className={`mx-auto max-w-[1440px] rounded-[2rem] transition-all duration-500 lg:max-w-[1600px] lg:rounded-[2.75rem] 2xl:max-w-[1760px] 2xl:rounded-[3rem] ${
            scrolled
              ? "liquid-glass shadow-[0_16px_44px_rgba(2, 40, 22, 0.45)]"
              : onHome
                ? "border border-white/15 bg-[#0F141B]/70 shadow-[0_12px_36px_rgba(0,0,0,0.28)] backdrop-blur-[16px] backdrop-saturate-[160%]"
                : "liquid-glass shadow-[0_8px_24px_rgba(24,32,44,0.08)]"
          }`}
        >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-4 py-1.5 sm:px-5 sm:py-2 md:px-8 lg:max-w-[1600px] lg:py-3 xl:px-6 xl:py-4 laptop:gap-4 2xl:max-w-[1760px] 2xl:py-5">
          <Link
            href="/"
            className={`group -my-2 flex shrink-0 items-baseline gap-[0.22em] px-1 py-2 transition-colors duration-300 ${
              useLightHero ? "text-white" : "text-ink"
            }`}
          >
            <EditableText
              as="span"
              path="site.shortName"
              value={content.site.shortName}
              className={`font-serif leading-tight tracking-[-0.01em] ${language === "ml" ? "text-[0.8rem]" : "text-[1.02rem]"} min-[480px]:text-[1.3rem] sm:text-[clamp(1.7rem,2vw,2.1rem)]`}
            />
            <EditableText
              as="span"
              path="site.brandSuffix"
              value={content.site.brandSuffix}
              className={`font-serif leading-tight tracking-[-0.01em] ${language === "ml" ? "text-[0.8rem]" : "text-[1.02rem]"} min-[480px]:text-[1.3rem] sm:text-[clamp(1.7rem,2vw,2.1rem)]`}
            />
          </Link>

          <nav className={`hidden items-center xl:flex ${language === "en" ? "gap-2 xl:gap-1 laptop:gap-3 2xl:gap-4 wide:gap-7" : "gap-1.5 laptop:gap-2 2xl:gap-3 wide:gap-5"}`} aria-label="Primary navigation">
            {content.site.navigation.map((item, index) => {
              const active = isActive(item.href);
              const link = (
                <a
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`nav-link relative whitespace-nowrap font-medium uppercase transition-colors duration-300 ${
                    language === "en"
                      ? "text-[0.72rem] tracking-[0.03em] laptop:text-[0.8rem] laptop:tracking-[0.05em] wide:text-[1rem] wide:tracking-[0.1em]"
                      : "text-[0.7rem] tracking-[0.04em] laptop:text-[0.78rem] wide:text-[0.92rem]"
                  } ${
                    active ? "is-active" : ""
                  } ${
                    useLightHero
                      ? active
                        ? "text-white"
                        : "text-white/90 hover:text-white"
                      : active
                        ? "text-accent"
                        : "text-ink/80 hover:text-ink"
                  }`}
                >
                  {language === "en" ? (
                    <EditableText path={`site.navigation.${index}.label`} value={item.label} />
                  ) : (
                    t(navKeyForHref(item.href) ?? "", item.label)
                  )}
                </a>
              );

              if (item.href === "/" || MORE.includes(item.href)) return null;

              if (item.href !== "/church-groups") {
                return (
                  <span key={item.href} className="relative">
                    {link}
                  </span>
                );
              }

              return (
                <div key={item.href} className="group relative">
                  {link}
                  <div className="pointer-events-none absolute left-1/2 top-full z-50 w-[32rem] -translate-x-1/2 translate-y-2 pt-5 opacity-0 transition-all duration-300 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100">
                    <div className="liquid-glass rounded-[1.5rem] p-4 shadow-[0_24px_60px_rgba(2, 40, 22, 0.45)]">
                      <div className="grid grid-cols-2 gap-1">
                        {content.pages.groups.groups.map((group) => (
                          <Link
                            key={group.id}
                            href={`/church-groups/${group.slug}`}
                            className="group/item rounded-xl px-3 py-2.5 transition-colors hover:bg-white/10"
                          >
                            <span className="block font-serif text-[1.2rem] leading-none text-ink">
                              {group.title}
                            </span>
                            <span className="mt-1 block line-clamp-1 text-[0.74rem] leading-5 text-muted">
                              {group.summary}
                            </span>
                          </Link>
                        ))}
                      </div>
                      <Link
                        href="/church-groups"
                        className="mt-2 flex items-center justify-between rounded-xl border-t border-line/70 px-3 pt-3 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:text-accent-dark"
                      >
                        {t("header.viewAllMinistries", "View all ministries")}
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.7} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="group relative">
              <button
                type="button"
                aria-haspopup="true"
                className={`nav-link whitespace-nowrap font-medium uppercase ${
                  language === "en" ? "text-[0.72rem] laptop:text-[0.8rem] wide:text-[1rem]" : "text-[0.7rem] laptop:text-[0.78rem]"
                } ${useLightHero ? "text-white/90" : "text-ink/80"}`}
              >
                {language === "en" ? "More" : "കൂടുതൽ"}
              </button>
              <div className="invisible absolute right-0 top-full z-50 min-w-[13rem] pt-4 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                <div className="rounded-xl border border-line bg-paper p-2 shadow-lg">
                  {content.site.navigation
                    .filter((item) => MORE.includes(item.href))
                    .map((item) => (
                      <a
                        key={item.href}
                        href={item.href}
                        aria-current={isActive(item.href) ? "page" : undefined}
                        className="block rounded-lg px-3 py-2.5 text-[0.95rem] text-ink hover:bg-cream"
                      >
                        {language === "en" ? item.label : t(navKeyForHref(item.href) ?? "", item.label)}
                      </a>
                    ))}
                </div>
              </div>
            </div>
          </nav>

          <div className="site-button-row flex items-center gap-2 laptop:gap-3">
            <div className="shrink-0">
              <LanguageSwitcher tone={useLightHero ? "dark" : "light"} />
            </div>

            <EditableZone
              as="a"
              type="button"
              href="https://www.google.com/maps/dir/?api=1&destination=St%20Benedict%20Mission%2C%20141%20Parkfield%20Road%2C%20Saltley%2C%20Birmingham%20B8%203BB" target="_blank" rel="noopener noreferrer"
              path="site.visitCtaLabel"
              className={`site-button hidden min-w-0 shrink items-center gap-2 whitespace-nowrap rounded-full font-semibold uppercase transition-all duration-300 sm:inline-flex ${
                language === "en"
                  ? "max-w-[15rem] px-5 py-3 text-[0.72rem] tracking-[0.14em] lg:py-3.5 xl:py-4 xl:tracking-[0.1em] laptop:px-6 laptop:text-[0.85rem] 2xl:max-w-[18rem] 2xl:text-[0.9rem]"
                  : "max-w-[11rem] px-4 py-2.5 text-[0.72rem] tracking-[0.06em] lg:py-3 lg:text-[0.7rem] xl:py-3.5 laptop:px-5 laptop:text-[0.78rem] 2xl:max-w-[14rem] 2xl:text-[0.84rem]"
              } ${
                useLightHero
                  ? "border border-[#9E7B3E]/40 bg-white/5 text-white backdrop-blur-[16px] backdrop-saturate-[180%] hover:bg-[#9E7B3E] hover:text-[#F7F4EE]"
                  : "bg-[linear-gradient(180deg,var(--accent-top,#6E262C)_0%,var(--accent,#6E262C)_55%,var(--accent-bottom,#4F1A1E)_100%)] text-[#F7F4EE] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_10px_24px_-8px_rgba(24,32,44,0.28)] hover:brightness-105"
              }`}
            >
              <span className="min-w-0 truncate">
                {language === "en"
                  ? content.site.visitCtaLabel
                  : t("header.planVisit", content.site.visitCtaLabel)}
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 lg:h-5 lg:w-5" strokeWidth={1.8} />
            </EditableZone>

            <button
              type="button"
              aria-label={open ? "Close navigation menu" : "Open navigation menu"}
              aria-controls="mobile-navigation"
              aria-expanded={open}
              onClick={() => { setBarHidden(false); setOpen((v) => !v); }}
              className="relative z-10 grid h-11 w-11 touch-manipulation place-items-center rounded-full border border-line bg-white/80 text-ink transition-colors duration-300 hover:bg-forest hover:text-white lg:h-12 lg:w-12 xl:hidden"
            >
              {open ? <X className="h-5 w-5" strokeWidth={1.7} /> : <Menu className="h-5 w-5" strokeWidth={1.7} />}
            </button>
          </div>
        </div>
        </div>
      </header>

      <div
        id="mobile-navigation"
        className="pointer-events-none fixed inset-0 z-[60] xl:hidden"
        aria-hidden={!open}
      >
        <button
          type="button"
          aria-label="Close navigation menu"
          tabIndex={open ? 0 : -1}
          onClick={() => setOpen(false)}
          className={`pointer-events-auto absolute inset-x-0 bottom-0 top-[4.4rem] h-auto w-full bg-forest/45 backdrop-blur-[16px] [-webkit-backdrop-filter:blur(16px)] transition-opacity sm:top-[5.2rem] lg:top-[6rem] ${open ? "" : "!pointer-events-none"} ${
            open ? "opacity-100 duration-500 ease-out" : "opacity-0 duration-300 ease-in"
          }`}
        />

        {showDrawer ? (
          <aside
            data-mobile-drawer
            className={`absolute left-3 top-[4.6rem] z-10 block w-[calc(100dvw-1.5rem)] max-h-[calc(100dvh-5.6rem)] sm:left-6 sm:w-[calc(100dvw-3rem)] lg:left-auto lg:right-6 lg:w-[400px] origin-top overflow-y-auto overscroll-contain [overscroll-behavior:contain] [-webkit-overflow-scrolling:touch] touch-pan-y border border-line bg-paper shadow-[0_20px_50px_rgba(24,32,44,0.18)] rounded-[2rem] px-5 py-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] text-ink [scrollbar-width:none] [&::-webkit-scrollbar]:hidden transition-[transform,opacity] sm:top-[5.4rem] sm:px-8 lg:top-[6.2rem] ${
              open
                ? "pointer-events-auto translate-y-0 opacity-100 duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                : "pointer-events-none -translate-y-[110%] opacity-0 duration-300 ease-[cubic-bezier(0.55,0,1,0.45)]"
            }`}
            style={{} as CSSProperties}
          >
          <nav className="mt-5 flex flex-col sm:mt-8" aria-label="Mobile navigation">
            {content.site.navigation.map((item, index) => (
              <a
                key={item.href}
                href={item.href}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`mobile-nav-link group -mx-3 flex cursor-pointer touch-manipulation items-baseline gap-3 border-b border-line/80 px-3 py-2.5 transition-colors hover:text-accent-dark sm:gap-4 sm:py-3 ${
                  isActive(item.href) ? "is-active text-accent-dark" : ""
                }`}
              >
                {language === "en" ? (
                  <EditableText
                    path={`site.navigation.${index}.label`}
                    value={item.label}
                    className="font-serif text-[1.3rem] leading-none sm:text-[1.6rem]"
                  />
                ) : (
                  <span className="font-serif text-[1.2rem] leading-none sm:text-[1.6rem]">
                    {t(navKeyForHref(item.href) ?? "", item.label)}
                  </span>
                )}
              </a>
            ))}
          </nav>

          <div className="mt-7 space-y-3 rounded-2xl border border-line bg-paper px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted">
                {t("header.language", "Language")}
              </span>
              <LanguageSwitcher tone="light" full tabIndex={open ? 0 : -1} />
            </div>
          </div>

          <div className="site-button-row mt-auto space-y-4 pt-6">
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
              href="https://www.google.com/maps/dir/?api=1&destination=St%20Benedict%20Mission%2C%20141%20Parkfield%20Road%2C%20Saltley%2C%20Birmingham%20B8%203BB" target="_blank" rel="noopener noreferrer"
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              path="site.visitCtaLabel"
              className="site-button flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-forest px-4 sm:px-6 py-4 text-[0.74rem] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#9E7B3E] hover:text-[#F7F4EE]"
            >
              {language === "en"
                ? content.site.visitCtaLabel
                : t("header.planVisit", content.site.visitCtaLabel)}
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
            </EditableZone>
          </div>
        </aside>
        ) : null}
      </div>
    </>
  );
}
