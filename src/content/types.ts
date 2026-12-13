export type IconName =
  | "calendar"
  | "users"
  | "heart"
  | "book"
  | "map"
  | "clock"
  | "check"
  | "arrow"
  | "play";

export interface ThemeConfig {
  colors: {
    paper: string;
    white: string;
    ink: string;
    muted: string;
    line: string;
    accent: string;
    accentDark: string;
    forest: string;
    forestSoft: string;
    cream: string;
    overlay: string;
  };
  fonts: {
    pairing: string;
    sans: string;
    serif: string;
  };
  typography: {
    baseSize: number;
    headingScale: number;
  };
  buttons: {
    style: "fill" | "outline";
    radius: string;
  };
  mobile: {
    headingScale: number;
    buttonAlign: "left" | "center" | "stretch";
    paddingScale: number;
  };
  radii: {
    button: string;
    card: string;
  };
  spacing: {
    sectionY: string;
  };
}

export interface NavItem {
  label: string;
  href: string;
}

export interface SiteSettings {
  name: string;
  shortName: string;
  description: string;
  email: string;
  phone: string;
  location: string;
  copyrightYear: number;
  navigation: NavItem[];
  brandSuffix: string;
  visitCtaLabel: string;
  footerVisitCtaLabel: string;
  exploreLabel: string;
  connectLabel: string;
  rightsLabel: string;
  photoCredit: string;
}

export interface Cta {
  label: string;
  href: string;
}

export interface ImageAsset {
  src: string;
  alt: string;
}

export type SectionType =
  | "hero"
  | "services"
  | "story"
  | "events"
  | "sermons"
  | "visit";

export type ColorThemeName = "paper" | "cream" | "white" | "forest" | "accent";

export interface SectionStyles {
  colorTheme: ColorThemeName;
  overlayOpacity: number;
  backgroundImageSrc: string;
}

interface BaseSection<T extends SectionType, D> {
  id: string;
  type: T;
  enabled: boolean;
  styles: SectionStyles;
  data: D;
}

export interface HeroData {
  eyebrow: string;
  titleLines: string[];
  description: string;
  image: ImageAsset;
  videoSrc?: string;
  primaryCta: Cta;
  secondaryCta?: Cta;
  meta: { label: string; value: string }[];
}

export interface ServicesData {
  eyebrow: string;
  title: string;
  description: string;
  services: { id: string; day: string; time: string; note: string }[];
  location: {
    name: string;
    addressLines: string[];
    mapUrl: string;
    mapLabel: string;
    locationLabel: string;
    accessibilityLabel: string;
    accessibility: string[];
  };
}

export interface StoryData {
  eyebrow: string;
  title: string;
  mission: string;
  missionLabel: string;
  leadershipLabel: string;
  leadershipTitle: string;
  body: string[];
  image: ImageAsset;
  verse: { text: string; reference: string };
  values: { id: string; title: string; description: string; icon: IconName }[];
  leaders: { id: string; name: string; role: string; bio: string; message?: string; image: ImageAsset }[];
}

export interface EventsData {
  eyebrow: string;
  title: string;
  description: string;
  connectLabel: string;
  events: {
    id: string;
    category: string;
    title: string;
    date: string;
    time: string;
    description: string;
    learnMoreLabel: string;
    image: ImageAsset;
  }[];
}

export interface SermonsData {
  eyebrow: string;
  title: string;
  description: string;
  liveNote: string;
  featuredLabel: string;
  watchLabel: string;
  seriesLabel: string;
  seriesTitle: string;
  featured: {
    videoId: string;
    title: string;
    series: string;
    speaker: string;
    date: string;
    scripture: string;
    description: string;
    hideNotesLabel: string;
    readNotesLabel: string;
    notesLabel: string;
    notes: string[];
  };
  series: {
    id: string;
    title: string;
    scripture: string;
    messageCount: string;
    description: string;
  }[];
}

export interface VisitData {
  eyebrow: string;
  title: string;
  description: string;
  image: ImageAsset;
  visitLabel: string;
  visitTitle: string;
  contact: {
    addressLines: string[];
    serviceTimes: string;
    email: string;
    phone: string;
  };
  form: {
    tabs: { id: "visit" | "prayer"; label: string }[];
    serviceOptions: string[];
    submitLabel: string;
    successTitle: string;
    successMessage: string;
    privacyNote: string;
    sendAnotherLabel: string;
    nameLabel: string;
    emailLabel: string;
    dateLabel: string;
    serviceLabel: string;
    messageLabel: string;
    prayerLabel: string;
  };
}

export type HeroSection = BaseSection<"hero", HeroData>;
export type ServicesSection = BaseSection<"services", ServicesData>;
export type StorySection = BaseSection<"story", StoryData>;
export type EventsSection = BaseSection<"events", EventsData>;
export type SermonsSection = BaseSection<"sermons", SermonsData>;
export type VisitSection = BaseSection<"visit", VisitData>;

export type SiteSection =
  | HeroSection
  | ServicesSection
  | StorySection
  | EventsSection
  | SermonsSection
  | VisitSection;

export interface ResourceItem {
  id: string;
  title: string;
  category: string;
  description: string;
  updatedLabel: string;
  fileName: string;
  viewLabel: string;
  downloadLabel: string;
  body: string[];
}

export interface ResourcesPageData {
  eyebrow: string;
  title: string;
  description: string;
  items: ResourceItem[];
  note: string;
}

export interface LinkItem {
  id: string;
  title: string;
  description: string;
  href: string;
  label: string;
}

export interface SafeguardingContact {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
}

export interface SafeguardingExtraSection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets: string[];
}

export interface SafeguardingPageData {
  eyebrow: string;
  title: string;
  intro: string;
  commitmentTitle: string;
  commitment: string[];
  reportTitle: string;
  reportSteps: string[];
  representativeTitle: string;
  representatives: SafeguardingContact[];
  supportTitle: string;
  supportIntro: string;
  supportPoints: string[];
  extraSections: SafeguardingExtraSection[];
  helplineTitle: string;
  helplines: LinkItem[];
  policyTitle: string;
  policies: LinkItem[];
  emergencyNote: string;
}

export interface ContactFormData {
  tabs: { id: "contact" | "prayer" | "visit"; label: string }[];
  nameLabel: string;
  emailLabel: string;
  phoneLabel: string;
  subjectLabel: string;
  dateLabel: string;
  serviceLabel: string;
  messageLabel: string;
  prayerLabel: string;
  submitLabel: string;
  successTitle: string;
  successMessage: string;
  privacyNote: string;
  sendAnotherLabel: string;
  serviceOptions: string[];
}

export interface ContactPageData {
  eyebrow: string;
  title: string;
  description: string;
  addressTitle: string;
  addressLines: string[];
  mapEmbedSrc: string;
  mapUrl: string;
  mapLabel: string;
  directorTitle: string;
  director: {
    name: string;
    role: string;
    email: string;
    phone: string;
    mobile: string;
    fax: string;
  };
  socials: LinkItem[];
  practicalInfo: string;
  privacyTitle: string;
  privacy: string[];
  formTitle: string;
  form: ContactFormData;
}

export interface AdministrationRole {
  id: string;
  name: string;
  role: string;
}

export interface AdministrationHistory {
  id: string;
  period: string;
  detail: string;
}

export interface AdministrationPageData {
  eyebrow: string;
  title: string;
  description: string;
  director: { name: string; role: string; image: ImageAsset };
  currentTitle: string;
  current: AdministrationRole[];
  historyTitle: string;
  history: AdministrationHistory[];
  note: string;
}

export interface NewsletterIssue {
  id: string;
  label: string;
  href: string;
}

export interface NewsletterYear {
  id: string;
  year: string;
  issues: NewsletterIssue[];
}

export interface NewsletterPageData {
  eyebrow: string;
  title: string;
  description: string;
  years: NewsletterYear[];
  note: string;
}

export interface DownloadPageData {
  eyebrow: string;
  title: string;
  description: string;
  formsTitle: string;
  forms: LinkItem[];
  linksTitle: string;
  links: LinkItem[];
  note: string;
}

export interface GalleryAlbum {
  id: string;
  title: string;
  href: string;
  image: ImageAsset;
}

export interface GalleryPageData {
  eyebrow: string;
  title: string;
  description: string;
  albums: GalleryAlbum[];
  note: string;
}

export interface ChurchGroupImage {
  src: string;
  alt: string;
}

export interface ChurchGroupRole {
  id: string;
  role: string;
  name: string;
}

export interface ChurchGroupQuote {
  text: string;
  reference: string;
}

export interface ChurchGroup {
  id: string;
  slug: string;
  title: string;
  summary: string;
  intro: string;
  paragraphs: string[];
  quotes: ChurchGroupQuote[];
  coordinatorLabel: string;
  coordinator: string;
  roles: ChurchGroupRole[];
  history: string;
  images: ChurchGroupImage[];
}

export interface GroupsPageData {
  eyebrow: string;
  title: string;
  description: string;
  groups: ChurchGroup[];
}

export interface EventsPageData {
  eyebrow: string;
  title: string;
  description: string;
  emptyTitle: string;
  emptyMessage: string;
  ctaLabel: string;
  ctaHref: string;
  calendarLabel: string;
  calendarHref: string;
  calendarDescription: string;
}

export interface HistorySyroSection {
  id: string;
  title: string;
  body: string[];
}

export interface HistoryPageData {
  eyebrow: string;
  title: string;
  description: string;
  localEyebrow: string;
  localTitle: string;
  localParagraphs: string[];
  syroEyebrow: string;
  syroTitle: string;
  syroIntro: string[];
  syroSections: HistorySyroSection[];
  malayalamEyebrow: string;
  malayalamTitle: string;
  malayalamParagraphs: string[];
}

export interface SitePages {
  resources: ResourcesPageData;
  safeguarding: SafeguardingPageData;
  contact: ContactPageData;
  administration: AdministrationPageData;
  newsletter: NewsletterPageData;
  downloads: DownloadPageData;
  gallery: GalleryPageData;
  groups: GroupsPageData;
  events: EventsPageData;
  history: HistoryPageData;
}

export interface SiteContent {
  theme: ThemeConfig;
  site: SiteSettings;
  sections: SiteSection[];
  pages: SitePages;
  translations?: Record<string, string>;
}

export type FormMode = "visit" | "prayer";
