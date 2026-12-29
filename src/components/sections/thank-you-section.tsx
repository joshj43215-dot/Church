"use client";

import Image from "next/image";
import { Reveal } from "@/components/ui/reveal";

export function ThankYouSection() {
  return (
    <section className="bg-paper px-4 py-10 sm:px-6 md:px-10 md:py-14">
      <div className="mx-auto max-w-[1100px]">
        <Reveal>
          <div className="grid items-center gap-8 rounded-[1.5rem] border border-line bg-white p-6 sm:p-8 lg:grid-cols-[1.1fr_0.9fr] lg:p-10">
            <div>
              <p className="eyebrow text-accent-dark">St. Benedict Mission</p>
              <h2 className="mt-5 font-serif text-[clamp(2.2rem,6vw,4.8rem)] font-medium leading-[0.95] tracking-[-0.02em] text-ink">
                Thank you for visiting our website.
              </h2>
              <p className="mt-6 max-w-2xl text-base leading-8 text-muted sm:text-[1.05rem]">
                Come and join us for Holy Qurbana and parish life at St. Benedict Mission.
              </p>
              <div className="mt-8 h-px w-16 bg-[#9E7B3E]" />
              <p className="mt-5 text-sm font-semibold uppercase tracking-[0.16em] text-accent-dark">
                You are warmly welcome
              </p>
              <p className="mt-2 text-sm text-muted">
                Sunday Malayalam Qurbana • 141 Parkfield Road, Saltley, Birmingham
              </p>
            </div>
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[420px] overflow-hidden rounded-[1.25rem] border border-line">
              <Image
                src="/images/fr-fanzwa-pathil.jpg"
                alt="Fr. Fanzwa Pathil"
                fill
                className="object-cover object-[center_20%]"
                sizes="(max-width: 640px) 98vw, (max-width: 1024px) 85vw, 420px"
                quality={100}
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
