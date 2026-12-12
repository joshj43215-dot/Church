import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { GalleryAlbum } from "@/content/types";
import { useLanguage } from "@/lib/i18n";

export function GalleryMarquee({ albums }: { albums: GalleryAlbum[] }) {
  const { t } = useLanguage();
  const selection = albums.slice(0, 18);

  if (selection.length === 0) return null;

  const loop = [...selection, ...selection];

  return (
    <section className="section-pad relative overflow-hidden bg-paper">
<div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow flex items-center gap-3 text-accent-dark">
              <span className="h-px w-8 bg-accent" />
              {t("gallery.eyebrow", "Gallery")}
            </p>
            <h2 className="mt-5 font-serif text-[clamp(1.95rem,5.5vw,4rem)] font-light leading-none tracking-[-0.02em] text-ink">
              {t("gallery.title", "Life at St. Benedict.")}
            </h2>
          </div>
          <Link
            href="/gallery"
            className="liquid-glass-surface group inline-flex shrink-0 items-center gap-2.5 rounded-full px-5 py-3 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-ink transition-all duration-300 hover:-translate-y-0.5 hover:text-accent-dark"
          >
            {t("gallery.viewAll", "View all albums")}
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.6}
            />
          </Link>
        </div>
      </div>

      <div className="marquee marquee-mask gallery-strip mt-10 md:mt-12">
        <div className="marquee-track gap-4 px-4">
          {loop.map((album, index) => (
            <a
              key={`${album.id}-${index}`}
              href={album.href}
              target="_blank"
              rel="noopener noreferrer"
              className="duotone gallery-photo-bg group relative block aspect-[4/3] w-[72vw] max-w-[360px] shrink-0 overflow-hidden rounded-[1.75rem] shadow-[0_18px_40px_rgba(20,59,45,0.14)] ring-1 ring-white/40 transition-[transform,box-shadow] duration-500 hover:-translate-y-1.5 hover:shadow-[0_30px_60px_rgba(20,59,45,0.2)] focus-visible:-translate-y-1.5 md:w-[360px]"
            >
              <Image
                src={album.image.src}
                alt={album.image.alt}
                fill
                unoptimized
                sizes="(max-width: 768px) 72vw, 360px"
                quality={65}
                className="object-cover object-[center_30%]"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-forest/85 via-forest/15 to-transparent opacity-85 transition-opacity duration-300 group-hover:opacity-100" />
              <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 transition-all duration-300 md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-visible:translate-y-0 md:group-focus-visible:opacity-100">
                <span className="min-w-0 flex-1 line-clamp-2 font-serif text-xl leading-tight text-white">
                  {album.title}
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.7} />
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
