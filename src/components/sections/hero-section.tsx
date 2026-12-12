import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Clock3, MapPin } from "lucide-react";
import { EditableText, EditableZone } from "@/components/editor/editable";
import {
  SectionBackdrop,
  sectionOverlayStyle,
  sectionSurfaceClass,
} from "@/components/editor/section-styles";
import { NextService } from "@/components/ui/next-service";
import { Reveal } from "@/components/ui/reveal";
import { SeasonBadge } from "@/components/ui/season-badge";
import type { HeroSection } from "@/content/types";
import { useLanguage } from "@/lib/i18n";

interface YouTubeInfo {
  id: string;
  start: number;
  end: number;
}

/** Parses a YouTube URL into its video id + optional start/end seconds. */
function getYouTubeInfo(src: string): YouTubeInfo | null {
  try {
    const url = new URL(src);
    const host = url.hostname.replace(/^www\./, "");
    let id = "";
    if (host === "youtu.be") id = url.pathname.slice(1);
    else if (host === "youtube.com" && url.pathname === "/watch")
      id = url.searchParams.get("v") || "";
    else if (host === "youtube.com" && url.pathname.startsWith("/embed/"))
      id = url.pathname.split("/")[2] || "";
    else if (host === "youtube.com" && url.pathname.startsWith("/shorts/"))
      id = url.pathname.split("/")[2] || "";
    if (!id) return null;
    const seconds = (value: string | null) => {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : 0;
    };
    return {
      id,
      start: seconds(url.searchParams.get("start") ?? url.searchParams.get("t")),
      end: seconds(url.searchParams.get("end")),
    };
  } catch {
    return null;
  }
}

export function HeroSection({
  section,
  sectionPath,
}: {
  section: HeroSection;
  sectionPath: string;
}) {
  const { data } = section;
  const { language, t } = useLanguage();
  const youtubeInfo = data.videoSrc ? getYouTubeInfo(data.videoSrc) : null;
  const [videoReady, setVideoReady] = useState(false);
  const ytMountRef = useRef<HTMLDivElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ytPlayerRef = useRef<any>(null);

  // Play only the start-end section on loop: YouTube's own loop repeats the
  // whole video, so poll while playing and seek back at the end point.
  useEffect(() => {
    if (!youtubeInfo || !ytMountRef.current) return;
    const { id, start, end } = youtubeInfo;
    let cancelled = false;
    let interval: number | undefined;

    const enforceSegment = () => {
      const player = ytPlayerRef.current;
      if (!player?.getCurrentTime) return;
      try {
        const current = player.getCurrentTime();
        if (
          typeof current === "number" &&
          end > start &&
          (current < start || current >= end - 0.35)
        ) {
          player.seekTo(start, true);
        }
      } catch {
        // Player not ready yet; the interval will retry.
      }
    };

    const createPlayer = () => {
      if (cancelled || !ytMountRef.current) return;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const YT = (window as any).YT;
      if (!YT?.Player) return;
      ytPlayerRef.current = new YT.Player(ytMountRef.current, {
        width: "100%",
        height: "100%",
        videoId: id,
        playerVars: {
          autoplay: 1,
          mute: 1,
          controls: 0,
          fs: 0,
          disablekb: 1,
          iv_load_policy: 3,
          cc_load_policy: 0,
          loop: 1,
          playlist: id,
          start,
          end,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          vq: "hd2160",
        },
        events: {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          onReady: (event: any) => {
            try {
              event.target.mute();
              event.target.playVideo();
            } catch {
              // Autoplay may be blocked until interaction; controls stay hidden.
            }
          },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          onStateChange: (event: any) => {
            if (event.data === YT.PlayerState.PLAYING) {
              enforceSegment();
              if (!interval) interval = window.setInterval(enforceSegment, 250);
            } else if (interval) {
              window.clearInterval(interval);
              interval = undefined;
            }
          },
        },
      });
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const win = window as any;
    if (win.YT?.Player) {
      createPlayer();
    } else {
      const previous = win.onYouTubeIframeAPIReady;
      win.onYouTubeIframeAPIReady = () => {
        previous?.();
        createPlayer();
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        tag.async = true;
        document.head.appendChild(tag);
      }
    }

    return () => {
      cancelled = true;
      if (interval) window.clearInterval(interval);
      try {
        ytPlayerRef.current?.destroy();
      } catch {
        // Player already gone.
      }
      ytPlayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [youtubeInfo?.id, youtubeInfo?.start, youtubeInfo?.end]);

  return (
    <section
      id={section.id}
      style={sectionOverlayStyle(section.styles)}
      className={`relative isolate h-auto min-h-[100svh] overflow-hidden bg-[#1a2e22] md:min-h-[max(100svh,680px)] ${sectionSurfaceClass(section.styles)}`}
    >
      <SectionBackdrop styles={section.styles} sectionPath={sectionPath} />

      <div className="absolute inset-0">
        <EditableZone
          path={`${sectionPath}.data.image.src`}
          type="image"
          className="absolute inset-0"
        >
          <div className="relative h-full w-full">
            {youtubeInfo ? (
              <div
                aria-hidden="true"
                className="hero-image pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                style={{ width: "max(125%, 222.22vh)", height: "max(125%, 70.31vw)" }}
              >
                <div ref={ytMountRef} className="h-full w-full" />
              </div>
            ) : data.videoSrc ? (
              <>
                {/* Poster as a real image underneath: fills the screen from the
                    first paint (some browsers paint video posters small). */}
                <Image
                  src={data.image.src}
                  alt=""
                  aria-hidden="true"
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover object-center"
                  style={{ opacity: videoReady ? 0 : 1, transition: "opacity 400ms ease" }}
                />
                <video
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  onLoadedData={() => setVideoReady(true)}
                  onCanPlay={() => setVideoReady(true)}
                  onPlaying={() => setVideoReady(true)}
                  className="hero-image absolute inset-0 h-full w-full object-cover object-center saturate-[1.15]"
                  style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center", opacity: videoReady ? 1 : 0, transition: "opacity 400ms ease" }}
                >
                  <source src={data.videoSrc} />
                </video>
              </>
            ) : (
              <Image
                src={data.image.src}
                alt={data.image.alt}
                fill
                priority
                sizes="100vw"
                className="hero-image object-cover object-center saturate-[1.15]"
              />
            )}
          </div>
        </EditableZone>
        <div className="hero-overlay absolute inset-0" />
        <div
          aria-hidden
          className="font-editorial pointer-events-none absolute -right-4 top-1/2 hidden -translate-y-1/2 select-none text-[clamp(18rem,32vw,30rem)] leading-none text-white/[0.045] md:block"
        >
          SB
        </div>
        {/* No bottom fade: the video fills the first screen edge-to-edge. */}      </div>

      <div className="relative mx-auto flex h-full max-w-[1440px] flex-col justify-center px-3 pb-16 pt-28 sm:px-6 sm:pt-32 md:px-10 lg:pb-24">
        <Reveal className="max-w-6xl">
          <div className="lg:max-w-[68rem]">
          <p className="eyebrow hero-rise hero-rise-1 flex items-center gap-3 text-white/90 sm:gap-4">
            <span className="h-px w-6 shrink-0 bg-gold sm:w-10" />
            {language === "en" ? (
              <EditableText path={`${sectionPath}.data.eyebrow`} value={data.eyebrow} />
            ) : (
              t("hero.eyebrow", data.eyebrow)
            )}
          </p>

          <h1
            aria-label={
              language === "ml"
                ? data.titleLines.map((line, index) => t(`hero.title${index + 1}`, line)).join(" ")
                : data.titleLines.join(" ")
            }
            className={`font-editorial mt-5 font-light leading-[1.04] tracking-[-0.035em] text-white sm:mt-7 sm:leading-[0.9] ${
              language === "ml"
                ? "text-[clamp(2rem,10vw,5.9rem)]"
                : "text-[clamp(2.45rem,11.5vw,7.4rem)]"
            } hero-rise hero-rise-2 text-reveal`}
          >
            <span aria-hidden="true" className="block">
            {data.titleLines.map((line, index) =>
              language === "en" ? (
                <EditableText
                  key={`${line}-${index}`}
                  as="span"
                  path={`${sectionPath}.data.titleLines.${index}`}
                  value={line}
                  className={index === 1 ? "hand-underline block max-w-full break-words" : "block max-w-full break-words"}
                />
              ) : (
                <span
                  key={`${line}-${index}`}
                  className={index === 1 ? "hand-underline block max-w-full break-words" : "block max-w-full break-words"}
                >
                  {t(`hero.title${index + 1}`, line)}
                </span>
              ),
            )}
            </span>
          </h1>

          {language === "en" ? (
            <EditableText
              as="p"
              path={`${sectionPath}.data.description`}
              value={data.description}
              className="hero-rise hero-rise-3 mt-5 max-w-xl text-[0.95rem] leading-7 text-white/92 sm:mt-8 sm:text-base sm:leading-8 md:text-lg md:leading-9"
            />
          ) : (
            <p className="hero-rise hero-rise-3 mt-5 max-w-xl text-[0.95rem] leading-7 text-white/92 sm:mt-8 sm:text-base sm:leading-8 md:text-lg md:leading-9">
              {t("hero.description", data.description)}
            </p>
          )}

          <div className="hero-rise hero-rise-4 mt-6 flex flex-wrap items-center gap-2.5 sm:mt-8 sm:gap-3">
            <NextService className="badge-in max-w-full" />
            <SeasonBadge className="badge-in" />
          </div>

          <div className="hero-rise hero-rise-5 site-button-row mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center">
            <EditableZone
              as="a"
              type="button"
              path={`${sectionPath}.data.primaryCta.label`}
              href={data.primaryCta.href}
              className="site-button group inline-flex w-full items-center justify-center gap-3 rounded-full bg-gradient-to-r from-accent via-[#ff7a45] to-gold px-8 py-4 text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-white shadow-[0_14px_34px_rgba(255,90,61,0.4)] transition-all duration-300 hover:-translate-y-1 hover:brightness-105 sm:w-auto"
            >
              {language === "en"
                ? data.primaryCta.label
                : t("hero.primaryCta", data.primaryCta.label)}
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.8}
              />
            </EditableZone>

            {data.secondaryCta ? (
              <EditableZone
                as="a"
                type="button"
                path={`${sectionPath}.data.secondaryCta.label`}
                href={data.secondaryCta.href}
                className="site-button inline-flex w-full items-center justify-center gap-3 rounded-full border border-white/45 bg-white/5 px-8 py-4 text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-[16px] backdrop-saturate-[180%] transition-all duration-300 hover:border-white hover:bg-white/10 sm:w-auto"
              >
                {language === "en"
                  ? data.secondaryCta.label
                  : t("hero.secondaryCta", data.secondaryCta.label)}
              </EditableZone>
            ) : null}
          </div>

          <Link
            href="/#visit"
            className="group hero-rise hero-rise-6 mt-4 inline-flex items-center gap-2 py-2.5 text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-white/75 transition-colors hover:text-gold"
          >
            {t("hero.firstTime", "First time? Plan your visit")}
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.7}
            />
          </Link>

          <div className="hero-rise hero-rise-7 mt-5 grid gap-2.5 sm:grid-cols-2 md:hidden">
            {data.meta.map((item, index) => (
              <div key={item.label} className="flex items-center gap-3 rounded-2xl border border-white/12 bg-black/10 px-4 py-3 backdrop-blur-md">
                {index === 0 ? (
                  <Clock3 className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.6} />
                ) : (
                  <MapPin className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.6} />
                )}
                <div className="min-w-0">
                  <span className="block font-display text-[0.56rem] uppercase tracking-[0.18em] text-white/70">
                    {language === "en" ? item.label : t(`hero.meta${index + 1}label`, item.label)}
                  </span>
                  <span className="mt-0.5 block text-sm leading-6 text-white/92">
                    {language === "en" ? item.value : t(`hero.meta${index + 1}value`, item.value)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <a
            href="#services"
            className="hero-rise hero-rise-7 mt-4 inline-flex items-center gap-2 py-2.5 text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-white/75 transition-colors hover:text-white md:hidden"
          >
            {t("hero.scroll", "Scroll")}
            <ArrowDown className="h-4 w-4" strokeWidth={1.6} />
          </a>
            </div>
        </Reveal>
      </div>

      <div className="absolute inset-x-0 bottom-4 hidden md:block">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-10">
          <div className="liquid-glass-dark glass-sheen flex items-center gap-4 rounded-full px-5 py-3.5">
            {data.meta.map((item, index) => (
              <div key={item.label} className="flex items-center gap-3 px-2">
                {index === 0 ? (
                  <Clock3 className="h-4 w-4 text-gold" strokeWidth={1.6} />
                ) : (
                  <MapPin className="h-4 w-4 text-gold" strokeWidth={1.6} />
                )}
                <div>
                  {language === "en" ? (
                    <EditableText
                      path={`${sectionPath}.data.meta.${index}.label`}
                      value={item.label}
                      className="block font-display text-[0.58rem] uppercase tracking-[0.2em] text-white/55"
                    />
                  ) : (
                    <span className="block font-display text-[0.58rem] uppercase tracking-[0.2em] text-white/55">
                      {t(`hero.meta${index + 1}label`, item.label)}
                    </span>
                  )}
                  {language === "en" ? (
                    <EditableText
                      path={`${sectionPath}.data.meta.${index}.value`}
                      value={item.value}
                      className="mt-0.5 block text-sm text-white/92"
                    />
                  ) : (
                    <span className="mt-0.5 block text-sm text-white/92">
                      {t(`hero.meta${index + 1}value`, item.value)}
                    </span>
                  )}
                </div>
                {index < data.meta.length - 1 ? <span className="ml-3 h-8 w-px bg-white/15" /> : null}
              </div>
            ))}
          </div>

          <a
            href="#services"
            className="group flex items-center gap-3 text-[0.68rem] uppercase tracking-[0.2em] text-white/60 transition-colors hover:text-white"
          >
            {t("hero.scroll", "Scroll")}
            <ArrowDown
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-1"
              strokeWidth={1.6}
            />
          </a>
        </div>
      </div>
    </section>
  );
}
