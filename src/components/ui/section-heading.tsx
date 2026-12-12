import { Reveal } from "@/components/ui/reveal";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "ink",
  className = "",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "ink" | "light";
  className?: string;
}) {
  const light = tone === "light";

  return (
    <Reveal
      className={`${align === "center" ? "mx-auto text-center" : ""} ${className}`.trim()}
    >
      <p
        className={`eyebrow flex items-center gap-3 ${align === "center" ? "justify-center" : ""} ${light ? "text-gold/80" : "text-accent-dark"}`}
      >
        <span className={`h-px w-8 ${light ? "bg-gold/60" : "bg-gradient-to-r from-accent to-gold"}`} />
        {eyebrow}
      </p>
      <h2
        className={`mt-6 font-serif text-[clamp(2.1rem,6.5vw,5rem)] font-light leading-[0.95] tracking-[-0.02em] ${light ? "text-white" : "text-ink"}`}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`mt-6 max-w-2xl text-[1.05rem] leading-8 ${align === "center" ? "mx-auto" : ""} ${light ? "text-white/70" : "text-muted"}`}
        >
          {description}
        </p>
      ) : null}
    </Reveal>
  );
}
