export type PressCategory = "episode" | "interview" | "partnership" | "sme";

export interface PressRelease {
  _id?: string;
  _createdAt?: string;
  _updatedAt?: string;
  slug: string;
  date: string;
  lang: "ko" | "en";
  category?: PressCategory;
  title: string;
  subtitle?: string; // 소제목 (Korean domestic PR style)
  highlights?: string[]; // Key Highlights / 핵심 요약 3줄
  byline?: string;   // 기자 및 배포처 바이라인 (Korean domestic PR style)
  intro5W1H?: string; // 5W1H introduction paragraph (Korean domestic PR style)
  heroImage?: {
    _type?: string;
    asset: { _ref: string; _type: string };
    caption?: string;
    alt?: string;
  };
  heroImageUrl?: string;
  youtubeUrl?: string;
  youtubeCaption?: string;
  body: (string | any)[]; // Main content paragraphs or rich blocks
  boilerplate?: string; // 배포 기업 보도자료 꼬리말 (Boilerplate)
  translationSlug?: string; // 대응 언어 보도자료 슬러그
  translatedSlug?: string;
  translatedLang?: string;
  ogImageSource?: any;
  ogImageUrl?: string;
}

export interface EPKBios {
  short: string;
  medium: string;
  long: string;
}

export interface OperationalMetric {
  label: string;
  value: string;
  category: "reach" | "demographic" | "logistics";
}

export interface DownloadableAsset {
  name: string;
  type: string;
  url: string;
  description: string;
}

export const pressReleases: PressRelease[] = [];

export const epkBios: EPKBios = {
  short: "Tyler Rasch is a Global Macro/Geopolitical Intellectual, Author, Cross-Border Media Innovator, and Serial Entrepreneur based in Seoul. He holds a B.A. from the University of Chicago and an M.A. from Seoul National University, specializing in translating complex global intelligence into localized market capture for premium audiences.",
  medium: "Tyler Rasch is a prominent Global Macro/Geopolitical Intellectual, Author, Cross-Border Media Innovator, and Serial Entrepreneur. Armed with academic foundations from the University of Chicago (B.A. in International Studies) and Seoul National University (M.A. in International Relations / Political Science), Tyler has spent over a decade in South Korea translating complex global macroeconomic and technology security trends into localized market capture. As the founder of Tyler Media, he bridges international corporate ecosystems and premium audiences.",
  long: "Tyler Rasch is a Global Macro/Geopolitical Intellectual, Author, Cross-Border Media Innovator, and Serial Entrepreneur based in Seoul, South Korea. He received his Bachelor's degree in International Studies from the University of Chicago and his Master's degree in International Relations (Political Science) from Seoul National University. Over the past decade, Tyler has established himself as a prominent intellectual presence in South Korea's media landscape, translating complex global intelligence, macroeconomics, and technology security trends into localized market capture for premium audiences. As Chief Executive and Creative Director at Tyler Media (KNMIR Inc.), he leads cross-border enterprise initiatives and B2B strategic partnerships."
};

export const operationalMetrics: OperationalMetric[] = [
  { label: "YouTube Subscribers (1BWS / One Big World Show)", value: "880K+", category: "reach" },
  { label: "YouTube Subscribers (Really Tyler)", value: "NEW", category: "reach" },
  { label: "Monthly Unique Viewers (1BWS MAU)", value: "1.3M", category: "reach" },
  { label: "90-Day YouTube Views (1BWS)", value: "35.5M+", category: "reach" },
  { label: "90-Day Impressions (1BWS)", value: "104M+", category: "reach" },
  { label: "Cumulative Watch Time (1BWS)", value: "1.1M+ Hours", category: "reach" },
  { label: "Core Age Demographics (Ages 25–54)", value: "69.8% (Ages 25+ 93.0%)", category: "demographic" },
  { label: "Decision-Makers (Ages 25–64)", value: "85.3%", category: "demographic" },
  { label: "Gender Demographics (1BWS)", value: "Male 62% : Female 38%", category: "demographic" },
  { label: "Non-Subscriber Algorithmic Discovery", value: "73.5%", category: "demographic" },
  { label: "Returning Viewers Retention", value: "60.6%", category: "demographic" },
  { label: "Top Viewing Device", value: "Mobile 60% (TV 18%, Desktop 13%)", category: "demographic" },
  { label: "Total Social Ecosystem", value: "1.35M+", category: "reach" },
  { label: "Instagram Followers (@tyleroninsta)", value: "247K", category: "reach" },
  { label: "Operational HQ", value: "Seoul, South Korea", category: "logistics" },
  { label: "Core Topic Coverage", value: "Global Affairs, Macroeconomics, Tech Security", category: "demographic" },
  { label: "Active Partnership Scale", value: "Global Conglomerates & Growth Brands", category: "logistics" }
];

export const downloadableAssets: DownloadableAsset[] = [
  {
    name: "2026 Media Partnership Guide (EN)",
    type: "PDF (Official Deck)",
    url: "/assets/docs/TylerRasch_MediaKit_2026_EN.pdf",
    description: "Complete 2026 1BWS & Tyler Media partnership deck including verified audience analytics, 5-tier product lineup, and strategic omnichannel packages."
  },
  {
    name: "2026 미디어 파트너십 소개서 (KR)",
    type: "PDF (공식 소개서)",
    url: "/assets/docs/TylerRasch_MediaKit_2026_KR.pdf",
    description: "원빅월드쇼(1BWS) 채널 오디언스 지표, 5단계 광고 상품 라인업 및 3대 전략 옴니채널 패키지 공식 국문 소개서."
  },
  {
    name: "Standard Press Headshot",
    type: "JPG (16:9 / Landscape)",
    url: "/headshots/tyler_suit_thinking.jpg",
    description: "Official publication headshot in professional attire (high-resolution landscape orientation)."
  },
  {
    name: "Editorial Portrait Headshot",
    type: "JPG (9:16 / Portrait)",
    url: "/headshots/tyler_crossed_arms_front.jpg",
    description: "Official publication headshot optimized for portrait mobile screens, speaker profiles, and press features."
  }
];
