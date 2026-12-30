export const BWS_CHANNEL_ID = "UCHKDlM4UOmtEBhwDTg8lqJQ";
// YouTube's native Longform-Only uploads playlist (UC... -> UULF...) excludes all Shorts automatically
const LONGFORM_PLAYLIST_ID = `UULF${BWS_CHANNEL_ID.slice(2)}`;
const RSS_URL = `https://www.youtube.com/feeds/videos.xml?playlist_id=${LONGFORM_PLAYLIST_ID}`;

export interface BwsVideoItem {
  youtubeId: string;
  title: string;
  description: string;
  publishedAt: string;
  date: string;
  viewsRaw: number;
  viewsKo: string;
  viewsEn: string;
  durationSec: number;
  duration: string;
  format: "main" | "podcast" | "clip";
  thumbnail: string;
}

const VERIFIED_FALLBACK_VIDEOS: BwsVideoItem[] = [
  {
    youtubeId: "FTc8PGROh1I",
    title: "미 빅테크의 AI 규제 요구와 딥시크 추격 — 글로벌 AI 패권의 모순",
    description: "최첨단 AI 기업들이 정부 라이선스 규제를 요구하면서 동시에 천문학적 자금을 조달하는 이중 전략을 해부합니다.",
    publishedAt: "2026-11-23T09:00:00Z",
    date: "2026.11.23",
    viewsRaw: 115000,
    viewsKo: "11.5만회",
    viewsEn: "115K Views",
    durationSec: 834,
    duration: "13:54",
    format: "main",
    thumbnail: "https://i.ytimg.com/vi/FTc8PGROh1I/hqdefault.jpg",
  },
  {
    youtubeId: "HVZI09C3OBM",
    title: "캐나다 앨버타 독립 주민투표와 프랑스 시위의 구조적 배경",
    description: "서구 선진국 내부의 지역 분리주의와 재정·사회 양극화가 국제 통상 환경에 미치는 파장을 짚어봅니다.",
    publishedAt: "2026-11-19T09:00:00Z",
    date: "2026.11.19",
    viewsRaw: 137000,
    viewsKo: "13.7만회",
    viewsEn: "137K Views",
    durationSec: 2837,
    duration: "47:17",
    format: "podcast",
    thumbnail: "https://i.ytimg.com/vi/HVZI09C3OBM/hqdefault.jpg",
  },
  {
    youtubeId: "dUWffWSGPwQ",
    title: "미중 해양 패권 재편과 두만강 항로 — 부산항·한국 조선 MRO의 전략적 전환",
    description: "두만강 하구 동해 출구권과 미 해군 군수지원함 정비(MRO)의 한국 조선소 확장 배경을 분석합니다.",
    publishedAt: "2026-11-02T09:00:00Z",
    date: "2026.11.02",
    viewsRaw: 452000,
    viewsKo: "45.2만회",
    viewsEn: "452K Views",
    durationSec: 871,
    duration: "14:31",
    format: "main",
    thumbnail: "https://i.ytimg.com/vi/dUWffWSGPwQ/hqdefault.jpg",
  },
  {
    youtubeId: "5QMDw0BuE-w",
    title: "중동 1,500억 달러 자본 이동 — UAE의 이집트 라스 알히크마 매입과 오일머니 헤징",
    description: "아랍어 1차 공시와 EU 방산 보고서를 교차 검증해 중동 국부펀드와 유럽 안보 지형 변화를 추적합니다.",
    publishedAt: "2026-10-26T09:00:00Z",
    date: "2026.10.26",
    viewsRaw: 210000,
    viewsKo: "21만회",
    viewsEn: "210K Views",
    durationSec: 912,
    duration: "15:12",
    format: "main",
    thumbnail: "https://i.ytimg.com/vi/5QMDw0BuE-w/hqdefault.jpg",
  },
];

function formatKoViews(views: number): string {
  if (views >= 10000) {
    const man = (views / 10000).toFixed(1).replace(/\.0$/, "");
    return `${man}만회`;
  }
  if (views >= 1000) {
    const cheon = (views / 1000).toFixed(1).replace(/\.0$/, "");
    return `${cheon}천회`;
  }
  return `${views.toLocaleString("ko-KR")}회`;
}

function formatEnViews(views: number): string {
  if (views >= 1000000) return `${(views / 1000000).toFixed(2).replace(/\.00$/, "")}M Views`;
  if (views >= 1000) return `${(views / 1000).toFixed(1).replace(/\.0$/, "")}K Views`;
  return `${views.toLocaleString("en-US")} Views`;
}

function formatDuration(sec: number): string {
  if (!sec || sec <= 0) return "";
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const rem = sec % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function decodeXml(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

async function fetchDurationSeconds(videoId: string): Promise<number> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
      },
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timer);
    if (!res.ok) return 0;
    const html = await res.text();
    const m = html.match(/"lengthSeconds":"(\d+)"/);
    return m ? Number(m[1]) : 0;
  } catch {
    return 0;
  }
}

function classifyFormat(durationSec: number, title: string, desc: string): "main" | "podcast" | "clip" {
  if (durationSec > 0 && durationSec <= 185) return "clip";
  if (durationSec >= 1800) return "podcast";
  const combined = `${title} ${desc}`.toLowerCase();
  if (durationSec === 0 && (combined.includes("#shorts") || combined.includes("1분") || combined.includes("50초"))) {
    return "clip";
  }
  if (combined.includes("라운지") || (durationSec >= 1500 && combined.includes("팟캐스트"))) {
    return "podcast";
  }
  return "main";
}

export async function fetchLatestBwsVideos(
  limit = 12,
  options?: { allowFallback?: boolean }
): Promise<BwsVideoItem[]> {
  const allowFallback = options?.allowFallback ?? false;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(RSS_URL, {
      headers: { "User-Agent": "Mozilla/5.0" },
      next: { revalidate: 600 },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      throw new Error(`YouTube RSS returned ${res.status}`);
    }
    const xml = await res.text();
    const entryMatches = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];

    const parsed = entryMatches
      .slice(0, 15)
      .map((entry) => {
        const vid = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1]?.trim() || "";
        const title = decodeXml(entry.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() || "");
        const publishedAt = entry.match(/<published>([^<]+)<\/published>/)?.[1]?.trim() || "";
        const desc = decodeXml(entry.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1]?.trim() || "");
        const viewsRaw = Number(entry.match(/<media:statistics\s+views="(\d+)"/)?.[1] || 0);
        return { vid, title, publishedAt, desc, viewsRaw };
      })
      .filter((x) => x.vid);

    if (parsed.length === 0) {
      if (allowFallback) return VERIFIED_FALLBACK_VIDEOS.slice(0, limit);
      return [];
    }

    const sliceCount = Math.min(parsed.length, Math.max(limit + 4, 8), 15);
    const durations = await Promise.all(
      parsed.slice(0, sliceCount).map((item) => fetchDurationSeconds(item.vid))
    );

    const items: BwsVideoItem[] = parsed
      .slice(0, sliceCount)
      .map((item, idx) => {
        const durationSec = durations[idx] || 0;
        const format = classifyFormat(durationSec, item.title, item.desc);
        return {
          youtubeId: item.vid,
          title: item.title,
          description: item.desc,
          publishedAt: item.publishedAt,
          date: item.publishedAt.slice(0, 10).replace(/-/g, "."),
          viewsRaw: item.viewsRaw,
          viewsKo: formatKoViews(item.viewsRaw),
          viewsEn: formatEnViews(item.viewsRaw),
          durationSec,
          duration: formatDuration(durationSec) || "15:00",
          format,
          thumbnail: `https://i.ytimg.com/vi/${item.vid}/hqdefault.jpg`,
        };
      })
      .filter((item) => item.format !== "clip");

    items.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    const sliced = items.slice(0, limit);
    if (sliced.length === 0 && allowFallback) {
      return VERIFIED_FALLBACK_VIDEOS.slice(0, limit);
    }
    return sliced;
  } catch (err) {
    clearTimeout(timer);
    if (allowFallback) {
      return VERIFIED_FALLBACK_VIDEOS.slice(0, limit);
    }
    throw err;
  }
}
