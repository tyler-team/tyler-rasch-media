export const BWS_CHANNEL_ID = "UCHKDlM4UOmtEBhwDTg8lqJQ";
// YouTube's native Longform-Only uploads playlist (UC... -> UULF...) excludes all Shorts automatically
const LONGFORM_PLAYLIST_ID = `UULF${BWS_CHANNEL_ID.slice(2)}`;
const PODCAST_PLAYLIST_ID = "PLf7Af_S5RAJI"; // Podcast : 세계는 지금 어떻게 돌아가는가?
const MAIN_PLAYLIST_ID = "PL8CrtqlwA9Qod3onLFEjx0Of7i9na8DAO"; // 세상과 이슈: 타일러의 글로벌 브리핑
const RSS_URL = `https://www.youtube.com/feeds/videos.xml?playlist_id=${LONGFORM_PLAYLIST_ID}`;
const PODCAST_RSS_URL = `https://www.youtube.com/feeds/videos.xml?playlist_id=${PODCAST_PLAYLIST_ID}`;
const MAIN_RSS_URL = `https://www.youtube.com/feeds/videos.xml?playlist_id=${MAIN_PLAYLIST_ID}`;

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

function parseDurationString(text: string): number {
  const parts = String(text || "").trim().split(":").map(Number);
  if (parts.length < 2 || parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return parts[0] * 60 + parts[1];
}

interface RawRssEntry {
  vid: string;
  title: string;
  publishedAt: string;
  desc: string;
  viewsRaw: number;
}

function parseRssXml(xml: string): RawRssEntry[] {
  const entryMatches = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
  return entryMatches
    .map((entry) => {
      const vid = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1]?.trim() || "";
      const title = decodeXml(entry.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() || "");
      const publishedAt = entry.match(/<published>([^<]+)<\/published>/)?.[1]?.trim() || "";
      const desc = decodeXml(entry.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1]?.trim() || "");
      const viewsRaw = Number(entry.match(/<media:statistics\s+views="(\d+)"/)?.[1] || 0);
      return { vid, title, publishedAt, desc, viewsRaw };
    })
    .filter((x) => Boolean(x.vid));
}

async function fetchRssSafe(url: string): Promise<RawRssEntry[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
      next: { revalidate: 600 },
      signal: controller.signal,
    });
    if (!res.ok) return [];
    return parseRssXml(await res.text());
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function fetchPlaylistDurationsMap(): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch("https://www.youtube.com/youtubei/v1/browse", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      },
      body: JSON.stringify({
        browseId: `VL${LONGFORM_PLAYLIST_ID}`,
        context: {
          client: {
            clientName: "WEB",
            clientVersion: "2.20261201.00.00",
            hl: "ko",
            gl: "KR",
          },
        },
      }),
      next: { revalidate: 600 },
      signal: controller.signal,
    });
    if (!res.ok) return map;
    const text = await res.text();
    const re = /"text":"(\d+:\d+(?::\d+)?)","badgeStyle":"THUMBNAIL_OVERLAY_BADGE_STYLE_DEFAULT","animationActivationTargetId":"([A-Za-z0-9_-]{11})"/g;
    for (const m of text.matchAll(re)) {
      const sec = parseDurationString(m[1]);
      if (sec > 0 && !map.has(m[2])) map.set(m[2], sec);
    }
  } catch {
    // Graceful fallback to playlist/Notion/description classification
  } finally {
    clearTimeout(timer);
  }
  return map;
}

async function fetchNotionOpsFormatMap(): Promise<Map<string, "main" | "podcast">> {
  const map = new Map<string, "main" | "podcast">();
  const secret = (process.env.N8N_OPS_HMAC_SECRET || "").trim();
  if (!secret) return map;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const res = await fetch("https://n8n.tylerrasch.com/webhook/1bws-ops-summary", {
      headers: { "x-ops-secret": secret, "User-Agent": "1BWS-Web/1.0" },
      next: { revalidate: 600 },
      signal: controller.signal,
    });
    if (!res.ok) return map;
    const data = await res.json();
    const episodes = Array.isArray(data?.episodes) ? data.episodes : [];
    for (const ep of episodes) {
      const yt = String(ep?.youtubeVideoId || "").trim();
      if (!yt) continue;
      if (ep?.isPodcast) map.set(yt, "podcast");
      else if (ep?.isMainEpisode && !map.has(yt)) map.set(yt, "main");
    }
  } catch {
    // Optional enrichment — never fail the endpoint
  } finally {
    clearTimeout(timer);
  }
  return map;
}

function classifyFormat(
  vid: string,
  durationSec: number,
  title: string,
  desc: string,
  sets: {
    opsMap: Map<string, "main" | "podcast">;
    podcastIds: Set<string>;
    mainIds: Set<string>;
  }
): "main" | "podcast" | "clip" {
  if (durationSec > 0 && durationSec <= 185) return "clip";
  const opsTruth = sets.opsMap.get(vid);
  if (opsTruth) return opsTruth;
  if (sets.podcastIds.has(vid)) return "podcast";
  if (sets.mainIds.has(vid)) return "main";
  if (durationSec >= 1800) return "podcast";
  const combined = `${title} ${desc}`.toLowerCase();
  if (durationSec === 0 && (combined.includes("#shorts") || combined.includes("1분") || combined.includes("50초"))) {
    return "clip";
  }
  if (
    combined.includes("라운지") ||
    combined.includes("팟캐스트") ||
    combined.includes("podcast") ||
    combined.includes("candid couch")
  ) {
    return "podcast";
  }
  return "main";
}

export async function fetchLatestBwsVideos(
  limit = 45,
  options?: { allowFallback?: boolean }
): Promise<BwsVideoItem[]> {
  const allowFallback = options?.allowFallback ?? false;

  try {
    const [uulfEntries, podcastEntries, mainEntries, durMap, opsMap] = await Promise.all([
      fetchRssSafe(RSS_URL),
      fetchRssSafe(PODCAST_RSS_URL),
      fetchRssSafe(MAIN_RSS_URL),
      fetchPlaylistDurationsMap(),
      fetchNotionOpsFormatMap(),
    ]);

    const podcastIds = new Set(podcastEntries.map((x) => x.vid));
    const mainIds = new Set(mainEntries.map((x) => x.vid));

    const merged = new Map<string, RawRssEntry>();
    for (const list of [uulfEntries, mainEntries, podcastEntries]) {
      for (const item of list) {
        if (!merged.has(item.vid)) merged.set(item.vid, item);
      }
    }

    const parsed = Array.from(merged.values());
    if (parsed.length === 0) {
      if (allowFallback) return VERIFIED_FALLBACK_VIDEOS.slice(0, limit);
      return [];
    }

    const items: BwsVideoItem[] = parsed
      .map((item) => {
        const durationSec = durMap.get(item.vid) || 0;
        const format = classifyFormat(item.vid, durationSec, item.title, item.desc, {
          opsMap,
          podcastIds,
          mainIds,
        });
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
          duration: formatDuration(durationSec),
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
    if (allowFallback) {
      return VERIFIED_FALLBACK_VIDEOS.slice(0, limit);
    }
    throw err;
  }
}
