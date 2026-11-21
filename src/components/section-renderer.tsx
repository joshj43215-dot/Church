import { EventsSection } from "@/components/sections/events-section";
import { HeroSection } from "@/components/sections/hero-section";
import { SermonsSection } from "@/components/sections/sermons-section";
import { ServicesSection } from "@/components/sections/services-section";
import { StorySection } from "@/components/sections/story-section";
import { VisitSection } from "@/components/sections/visit-section";
import type { SiteSection } from "@/content/types";

export function SectionRenderer({
  section,
  sectionPath,
}: {
  section: SiteSection;
  sectionPath: string;
}) {
  switch (section.type) {
    case "hero":
      return <HeroSection section={section} sectionPath={sectionPath} />;
    case "services":
      return <ServicesSection section={section} sectionPath={sectionPath} />;
    case "story":
      return <StorySection section={section} sectionPath={sectionPath} />;
    case "events":
      return <EventsSection section={section} sectionPath={sectionPath} />;
    case "sermons":
      return <SermonsSection section={section} sectionPath={sectionPath} />;
    case "visit":
      return <VisitSection section={section} sectionPath={sectionPath} />;
  }
}
