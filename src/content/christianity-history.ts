export type Tradition =
  | "latin"
  | "byzantine"
  | "east-syriac"
  | "west-syriac"
  | "alexandrian"
  | "armenian"
  | "modern-hub";

export type HistoryNode = {
  id: string;
  title: string;
  era: string;
  year: number;
  lat: number;
  lng: number;
  tradition: Tradition;
  summary: string;
  connections: string[];
};

export const traditionLabels: Record<Tradition, string> = {
  latin: "Latin",
  byzantine: "Byzantine",
  "east-syriac": "East Syriac",
  "west-syriac": "West Syriac",
  alexandrian: "Alexandrian",
  armenian: "Armenian",
  "modern-hub": "Modern hub",
};

export const traditionColors: Record<Tradition, string> = {
  latin: "#c9a45c",        // warm gold
  byzantine: "#7ea6c9",    // muted blue
  "east-syriac": "#d08c5a", // terracotta
  "west-syriac": "#8b7aa8", // muted plum
  alexandrian: "#7fa07a",  // sage
  armenian: "#b06a5a",     // clay red
  "modern-hub": "#d8b46a", // highlight gold
};

export const christianityHistory: HistoryNode[] = [
  {
    id: "jerusalem",
    title: "Jerusalem",
    era: "30 AD",
    year: 30,
    lat: 31.7683,
    lng: 35.2137,
    tradition: "east-syriac",
    summary:
      "Birthplace of Christianity. Christians believe the Church began with Jesus Christ, Pentecost, and the apostolic mission that spread outward from Jerusalem.",
    connections: ["antioch", "alexandria", "rome", "kerala"],
  },
  {
    id: "antioch",
    title: "Antioch",
    era: "c. 40 AD",
    year: 40,
    lat: 36.2021,
    lng: 36.1601,
    tradition: "west-syriac",
    summary:
      "An early Christian hub where followers of Jesus were first called Christians. Antioch became a source of the West Syriac tradition (including Maronite and Syriac Catholic heritage).",
    connections: ["constantinople"],
  },
  {
    id: "alexandria",
    title: "Alexandria",
    era: "c. 43 AD",
    year: 43,
    lat: 31.2001,
    lng: 29.9187,
    tradition: "alexandrian",
    summary:
      "Founded in Christian tradition by St. Mark, Alexandria became a major centre of the Alexandrian tradition (Coptic, Ethiopian, and Eritrean).",
    connections: ["constantinople"],
  },
  {
    id: "kerala",
    title: "Kerala, India",
    era: "52 AD",
    year: 52,
    lat: 9.9312,
    lng: 76.2673,
    tradition: "east-syriac",
    summary:
      "St. Thomas the Apostle is held to have brought the faith to India. This is the root of the St. Thomas Christians, including the Syro-Malabar and Syro-Malankara traditions.",
    connections: ["mesopotamia", "birmingham"],
  },
  {
    id: "rome",
    title: "Rome",
    era: "1st century–380 AD",
    year: 100,
    lat: 41.9028,
    lng: 12.4964,
    tradition: "latin",
    summary:
      "Rome became the centre of the Western Latin Church and the Papacy, one of the most important sees of early Christianity.",
    connections: ["constantinople", "armenia"],
  },
  {
    id: "armenia",
    title: "Armenia",
    era: "301 AD",
    year: 301,
    lat: 40.0691,
    lng: 45.0382,
    tradition: "armenian",
    summary:
      "Armenia became the first nation to adopt Christianity as a state religion, giving rise to a distinct Armenian Christian tradition (including the Armenian Catholic Church).",
    connections: ["constantinople"],
  },
  {
    id: "constantinople",
    title: "Constantinople",
    era: "330 AD & 1054 AD",
    year: 330,
    lat: 41.0082,
    lng: 28.9784,
    tradition: "byzantine",
    summary:
      "Capital of the Eastern Roman Empire and a hub of Byzantine Christianity. Growing theological, cultural, and leadership differences led to the Great Schism of 1054 between East and West.",
    connections: ["brest"],
  },
  {
    id: "mesopotamia",
    title: "Mesopotamia / Baghdad",
    era: "431 AD & 1552 AD",
    year: 431,
    lat: 33.3152,
    lng: 44.3661,
    tradition: "east-syriac",
    summary:
      "Home of the Church of the East in the Persian world. After historic splits, a reunion with Rome in 1552 helped form what became the Chaldean Catholic Church.",
    connections: ["birmingham"],
  },
  {
    id: "brest",
    title: "Brest / Ukraine",
    era: "1595 AD",
    year: 1595,
    lat: 52.0976,
    lng: 23.7341,
    tradition: "byzantine",
    summary:
      "The Union of Brest brought Eastern Orthodox bishops into communion with Rome, forming Greek Catholic Churches (including Ukrainian and Belarusian) that kept Eastern liturgy and traditions.",
    connections: ["birmingham"],
  },
  {
    id: "birmingham",
    title: "Birmingham, UK",
    era: "1940s–present",
    year: 1945,
    lat: 52.4862,
    lng: -1.8904,
    tradition: "modern-hub",
    summary:
      "A modern diaspora hub in the West Midlands. Post-WWII migration and later healthcare migration from Kerala brought Eastern Catholic communities here, including the Syro-Malabar presence that serves families at St. Benedict Mission.",
    connections: [],
  },
];

export type TimelineFilter = "all" | "1st-century" | "5th-century-splits" | "1054-schism" | "reunions" | "modern";

export const timelineFilters: { id: TimelineFilter; label: string; from: number; to: number }[] = [
  { id: "all", label: "All", from: 0, to: 3000 },
  { id: "1st-century", label: "1st century", from: 0, to: 100 },
  { id: "5th-century-splits", label: "5th century splits", from: 301, to: 500 },
  { id: "1054-schism", label: "1054 Schism", from: 501, to: 1200 },
  { id: "reunions", label: "12th–20th c. reunions", from: 1201, to: 1900 },
  { id: "modern", label: "Modern Birmingham", from: 1901, to: 3000 },
];
