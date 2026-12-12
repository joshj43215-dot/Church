import type {
  EventsSection,
  HeroSection,
  SectionStyles,
  ServicesSection,
  SiteSection,
  SermonsSection,
  StorySection,
  VisitSection,
} from "@/content/types";

const defaultStyles: SectionStyles = {
  colorTheme: "paper",
  overlayOpacity: 0.45,
  backgroundImageSrc: "",
};

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createSection(type: SiteSection["type"]): SiteSection {
  switch (type) {
    case "hero": {
      const section: HeroSection = {
        id: uid("hero"),
        type: "hero",
        enabled: true,
        styles: { ...defaultStyles, colorTheme: "forest", overlayOpacity: 0.58 },
        data: {
          eyebrow: "New section",
          titleLines: ["Your headline", "goes here"],
          description: "Click this text to edit it, or use the AI Assistant to rewrite it.",
          image: { src: "/images/hero-church.jpg", alt: "Church building" },
          primaryCta: { label: "Get started", href: "#visit" },
          meta: [
            { label: "When", value: "Sunday · 11:00 am" },
            { label: "Where", value: "141 Parkfield Road, Saltley, Birmingham B8 3BB" },
          ],
        },
      };
      return section;
    }
    case "services": {
      const section: ServicesSection = {
        id: uid("services"),
        type: "services",
        enabled: true,
        styles: { ...defaultStyles },
        data: {
          eyebrow: "Gather with us",
          title: "Services & times",
          description: "A simple rhythm for encountering God together.",
          services: [
            {
              id: uid("service"),
              day: "Sunday",
              time: "Sunday · 11:00 am",
              note: "Main gathering",
            },
          ],
          location: {
            name: "St. Benedict Mission",
            addressLines: ["141 Parkfield Road, Saltley, Birmingham B8 3BB"],
            mapUrl:
              "https://www.google.com/maps/search/?api=1&query=141%20Parkfield%20Road%2C%20Saltley%2C%20Birmingham%20B8%203BB",
            mapLabel: "Get directions",
            locationLabel: "Our location",
            accessibilityLabel: "Accessibility",
            accessibility: ["Accessible parking", "Welcome team available"],
          },
        },
      };
      return section;
    }
    case "story": {
      const section: StorySection = {
        id: uid("story"),
        type: "story",
        enabled: true,
        styles: { ...defaultStyles, colorTheme: "white" },
        data: {
          eyebrow: "Our story",
          title: "A family, not an institution.",
          mission: "We exist to help people find and follow Jesus together.",
          missionLabel: "Our mission",
          leadershipLabel: "Leadership",
          leadershipTitle: "The people who serve you.",
          body: ["Write your church's story here."],
          image: { src: "/images/church-interior.jpg", alt: "Church interior" },
          verse: { text: "Your word is a lamp to my feet.", reference: "Psalm 119:105" },
          values: [
            { id: uid("value"), title: "Grace", description: "We grow in grace.", icon: "heart" },
          ],
          leaders: [
            {
              id: uid("leader"),
              name: "Leader name",
              role: "Pastor",
              bio: "Add a short bio here.",
              image: { src: "/images/leader-1.jpg", alt: "Church leader" },
            },
          ],
        },
      };
      return section;
    }
    case "events": {
      const section: EventsSection = {
        id: uid("events"),
        type: "events",
        enabled: true,
        styles: { ...defaultStyles, colorTheme: "cream" },
        data: {
          eyebrow: "What's on",
          title: "Upcoming events",
          description: "There is always a next step.",
          connectLabel: "Get connected",
          events: [
            {
              id: uid("event"),
              category: "Community",
              title: "New event",
              date: "TBD",
              time: "10:00 AM",
              description: "Add a short description for this event.",
              learnMoreLabel: "Learn more",
              image: { src: "/images/community.jpg", alt: "Community event" },
            },
          ],
        },
      };
      return section;
    }
    case "sermons": {
      const section: SermonsSection = {
        id: uid("sermons"),
        type: "sermons",
        enabled: true,
        styles: { ...defaultStyles, colorTheme: "forest" },
        data: {
          eyebrow: "Messages",
          title: "Recent teaching",
          description: "Watch and revisit the latest messages.",
          liveNote: "New messages every Sunday",
          featuredLabel: "Featured message",
          watchLabel: "Watch",
          seriesLabel: "Series",
          seriesTitle: "Keep going.",
          featured: {
            videoId: "dQw4w9WgXcQ",
            title: "Featured message",
            series: "New series",
            speaker: "St. Benedict Mission",
            date: "Sunday",
            scripture: "Add a scripture reference",
            description: "Add a short summary of the message.",
            hideNotesLabel: "Hide notes",
            readNotesLabel: "Read notes",
            notesLabel: "Sermon notes",
            notes: ["Add the first note here."],
          },
          series: [
            {
              id: uid("series"),
              title: "Series title",
              scripture: "Scripture reference",
              messageCount: "4 messages",
              description: "Add a short series description.",
            },
          ],
        },
      };
      return section;
    }
    case "visit": {
      const section: VisitSection = {
        id: uid("visit"),
        type: "visit",
        enabled: true,
        styles: { ...defaultStyles },
        data: {
          eyebrow: "Plan your visit",
          title: "We would love to meet you.",
          description: "Your first visit should feel simple and warm.",
          image: { src: "/images/prayer.jpg", alt: "Prayer gathering" },
          visitLabel: "Visit us",
          visitTitle: "We saved you a seat.",
          contact: {
            addressLines: ["141 Parkfield Road, Saltley, Birmingham B8 3BB"],
            serviceTimes: "Sunday · 11:00 am",
            email: "fanzwap@csmegb.net",
            phone: "0121 327 0585",
          },
          form: {
            tabs: [
              { id: "visit", label: "Plan a visit" },
              { id: "prayer", label: "Request prayer" },
            ],
            serviceOptions: ["Sunday · 11:00 am", "Not sure yet"],
            submitLabel: "Send request",
            successTitle: "Message received.",
            successMessage: "Thank you. We will be in touch soon.",
            privacyNote: "We only use these details to follow up on your request.",
            sendAnotherLabel: "Send another",
            nameLabel: "Your name",
            emailLabel: "Email address",
            dateLabel: "Preferred date",
            serviceLabel: "Service",
            messageLabel: "Anything we should know?",
            prayerLabel: "Your prayer request",
          },
        },
      };
      return section;
    }
  }
}
