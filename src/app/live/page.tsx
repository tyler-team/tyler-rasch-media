import type { Metadata } from "next";
import { getResolvedLiveEventConfig } from "@/config/liveEvent";
import { fetchLatestBwsVideos } from "@/lib/bwsVideos";
import { LiveEventClient } from "@/components/LiveEventClient";

export const revalidate = 30;

const OG_IMAGE_URL = "https://www.onebigworldshow.com/1BWS-6/assets/live-dialog-2027-og.png?v=2";
const PAGE_URL = "https://www.onebigworldshow.com/live";

export const metadata: Metadata = {
  title: {
    absolute: "1BWS DIALOG 2027 — 라이브 생중계 | One Big World Show (1BWS)",
  },
  description:
    "2027년 1월 15일(금) 19:30 KST, 원빅월드쇼 1BWS DIALOG 2027 1부 메인 라이브 토크·팟캐스트 온라인 동시 생중계 공식 허브. 송해아트홀 현장 티켓 안내 및 최신 에피소드.",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    alternateLocale: ["en_US"],
    siteName: "One Big World Show (1BWS)",
    url: PAGE_URL,
    title: "1BWS DIALOG 2027 — 1월 15일(금) 19:30 온라인 라이브 생중계",
    description:
      "2027년 1월 15일(금) 19:30 KST, 원빅월드쇼 1BWS DIALOG 2027 1부 메인 라이브 토크·팟캐스트 온라인 동시 생중계. 유튜브 알림 설정 및 송해아트홀 현장 티켓 안내.",
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: "1BWS DIALOG 2027 — One Big World Show Live Broadcast",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "1BWS DIALOG 2027 — 1월 15일(금) 19:30 온라인 라이브 생중계",
    description:
      "2027년 1월 15일(금) 19:30 KST, 원빅월드쇼 1BWS DIALOG 2027 1부 메인 라이브 토크·팟캐스트 온라인 동시 생중계 공식 허브.",
    images: [OG_IMAGE_URL],
  },
  icons: {
    icon: "/1BWS-6/assets/logo-orbital-seal.png",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function LivePage() {
  const config = getResolvedLiveEventConfig();
  const episodes = await fetchLatestBwsVideos(4, { allowFallback: true });

  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: config.eventTitle,
    description:
      "2027년 1월 15일(금) 19:30 KST, 원빅월드쇼(1BWS) 1부 메인 라이브 토크·팟캐스트 동시 생중계 및 송해아트홀 오프라인 행사.",
    startDate: config.startTimeISO,
    eventAttendanceMode: "https://schema.org/MixedEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    image: [OG_IMAGE_URL],
    location: [
      {
        "@type": "Place",
        name: "송해아트홀",
        address: {
          "@type": "PostalAddress",
          streetAddress: "경인로 611-17 지하 1층",
          addressLocality: "구로구",
          addressRegion: "서울",
          addressCountry: "KR",
        },
      },
      {
        "@type": "VirtualLocation",
        url: PAGE_URL,
      },
    ],
    organizer: {
      "@type": "Organization",
      name: "One Big World Show (1BWS)",
      url: "https://www.onebigworldshow.com/",
    },
    offers: {
      "@type": "Offer",
      url: config.ticketUrl,
      availability: config.ticketsAvailable
        ? "https://schema.org/InStock"
        : "https://schema.org/SoldOut",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd) }}
      />
      <LiveEventClient config={config} episodes={episodes} />
    </>
  );
}
