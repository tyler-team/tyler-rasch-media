import { NextResponse } from "next/server";

export const revalidate = 600; // Auto-refresh every 10 minutes on Vercel CDN

const CHANNEL_ID = "UCHKDlM4UOmtEBhwDTg8lqJQ";
// YouTube's native Longform-Only uploads playlist (UC... -> UULF...) excludes all Shorts automatically
const LONGFORM_PLAYLIST_ID = `UULF${CHANNEL_ID.slice(2)}`;
const RSS_URL = `https://www.youtube.com/feeds/videos.xml?playlist_id=${LONGFORM_PLAYLIST_ID}`;

interface VideoItem {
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

export async function GET() {
  try {
    const res = await fetch(RSS_URL, {
      headers: { "User-Agent": "Mozilla/5.0" },
      next: { revalidate: 600 },
    });
    if (!res.ok) {
      throw new Error(`YouTube RSS returned ${res.status}`);
    }
    const xml = await res.text();
    const entryMatches = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];

    const parsed = entryMatches.slice(0, 15).map((entry) => {
      const vid = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1]?.trim() || "";
      const title = decodeXml(entry.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() || "");
      const publishedAt = entry.match(/<published>([^<]+)<\/published>/)?.[1]?.trim() || "";
      const desc = decodeXml(entry.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1]?.trim() || "");
      const viewsRaw = Number(entry.match(/<media:statistics\s+views="(\d+)"/)?.[1] || 0);
      return { vid, title, publishedAt, desc, viewsRaw };
    }).filter((x) => x.vid);

    // Enrich durations in parallel for the latest 12 uploads (fast, cached 10m)
    const durations = await Promise.all(
      parsed.slice(0, 12).map((item) => fetchDurationSeconds(item.vid))
    );

    const items: VideoItem[] = parsed
      .slice(0, 12)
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

    // Strict newest-first sort by publishedAt ISO timestamp
    items.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

    return NextResponse.json(
      {
        ok: true,
        channelId: CHANNEL_ID,
        count: items.length,
        fetchedAt: new Date().toISOString(),
        items,
      },
      {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "public, s-maxage=600, stale-while-revalidate=1800",
          "X-Robots-Tag": "noindex, nofollow",
        },
      }
    );
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || "Failed to fetch YouTube RSS", items: [] },
      { status: 500 }
    );
  }
}
