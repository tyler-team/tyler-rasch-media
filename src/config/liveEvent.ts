export type LiveEventStatus = 'coming_soon' | 'scheduled' | 'live' | 'ended';

export interface LivePanelSlot {
  id: string;
  image: string;
  imagePosition?: string;
  /**
   * Set to `true` once Jaeman's finished poster graphic (1414x2000) replaces the portrait photo:
   * hides the bottom editorial text scrim so finished poster typography renders unobstructed.
   */
  isFinishedPoster: boolean;
  roleKo: string;
  roleEn: string;
  nameKo: string;
  nameEn: string;
  domainKo: string;
  domainEn: string;
}

export const LIVE_EVENT_PANELS: LivePanelSlot[] = [
  {
    id: 'sujan',
    image: '/1BWS-6/assets/cast-sujan.jpg',
    imagePosition: 'center 16%',
    isFinishedPoster: false, // Swap image -> /1BWS-6/assets/dialog-2027/poster-panel-sujan.jpg & set true
    roleKo: '패널 · 남아시아',
    roleEn: 'PANEL · SOUTH ASIA',
    nameKo: '수잔 샤키아',
    nameEn: 'Sujan Shakya',
    domainKo: '남아시아 · 인도 공급망 · 글로벌 사우스',
    domainEn: 'South Asia · India Supply Chains',
  },
  {
    id: 'samy',
    image: '/1BWS-6/assets/cast-samy.jpg',
    imagePosition: 'center 16%',
    isFinishedPoster: false, // Swap image -> /1BWS-6/assets/dialog-2027/poster-panel-samy.jpg & set true
    roleKo: '패널 · MENA',
    roleEn: 'PANEL · MENA',
    nameKo: '새미 라샤드',
    nameEn: 'Sammy Rashad',
    domainKo: '중동 · 북아프리카 · 국부펀드',
    domainEn: 'Middle East · North Africa · Sovereign Capital',
  },
  {
    id: 'irina',
    image: '/1BWS-6/assets/cast-irina.jpg',
    imagePosition: 'center 10%',
    isFinishedPoster: false, // Swap image -> /1BWS-6/assets/dialog-2027/poster-panel-irina.jpg & set true
    roleKo: '패널 · 유라시아',
    roleEn: 'PANEL · EURASIA',
    nameKo: '이리나 코르군 박사',
    nameEn: 'Dr. Irina Korgun',
    domainKo: '유라시아 · 국제정치경제 · 에너지',
    domainEn: 'Eurasia · Political Economy & Energy',
  },
];

export interface LiveEventConfig {
  status: LiveEventStatus;
  youtubeVideoId: string;
  eventTitle: string;
  startTimeISO: string;
  ticketsAvailable: boolean;
  ticketUrl: string;
  audienceCtaUrl: string;
}

/**
 * Single source of truth for https://www.onebigworldshow.com/live
 *
 * 30-second failover:
 * - Option A (code): edit `status` and `youtubeVideoId` below, commit, and push.
 * - Option B (zero-commit env override on Vercel): set `LIVE_YOUTUBE_ID` (or `NEXT_PUBLIC_LIVE_YOUTUBE_ID`)
 *   and optionally `LIVE_EVENT_STATUS` (`coming_soon` | `scheduled` | `live` | `ended`),
 *   `LIVE_TICKETS_AVAILABLE` (`true` | `false`), `LIVE_AUDIENCE_CTA_URL`.
 */
export const LIVE_EVENT_CONFIG: LiveEventConfig = {
  status: 'coming_soon',
  youtubeVideoId: '', // Plug in scheduled YouTube Live ID once created in YouTube Studio
  eventTitle: '1BWS DIALOG 2027',
  startTimeISO: '2027-01-15T19:30:00+09:00',
  ticketsAvailable: true, // Easy 1-boolean flip when Event-us 90 seats sell out
  ticketUrl: 'https://event-us.kr/ud7zc2ay/event/142000',
  audienceCtaUrl: '', // Optional: pre-event Q&A / giveaway / newsletter form URL
};

const VALID_STATUSES = new Set<LiveEventStatus>(['coming_soon', 'scheduled', 'live', 'ended']);

/**
 * Accepts a bare 11-char YouTube ID OR any YouTube URL format
 * (watch?v=, /live/, youtu.be/, /embed/, /shorts/) and returns the clean ID.
 */
export function extractYouTubeId(raw: string): string {
  const input = (raw || '').trim();
  if (!input) return '';

  if (/^[A-Za-z0-9_-]{11}$/.test(input)) {
    return input;
  }

  try {
    const normalized = input.startsWith('http://') || input.startsWith('https://')
      ? input
      : `https://${input}`;
    const url = new URL(normalized);
    const hostname = url.hostname.toLowerCase();

    if (hostname === 'youtu.be' || hostname.endsWith('.youtu.be')) {
      const id = url.pathname.split('/').filter(Boolean)[0] || '';
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : '';
    }

    if (hostname.includes('youtube.com') || hostname.includes('youtube-nocookie.com')) {
      const vParam = url.searchParams.get('v') || '';
      if (/^[A-Za-z0-9_-]{11}$/.test(vParam)) return vParam;

      const segments = url.pathname.split('/').filter(Boolean);
      const markerIdx = segments.findIndex((seg) =>
        ['live', 'embed', 'shorts', 'v'].includes(seg.toLowerCase())
      );
      if (markerIdx !== -1 && segments[markerIdx + 1]) {
        const candidate = segments[markerIdx + 1];
        if (/^[A-Za-z0-9_-]{11}$/.test(candidate)) return candidate;
      }
    }
  } catch {
    // Fall through to regex check
  }

  const match = input.match(/(?:v=|\/live\/|\/embed\/|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : '';
}

function parseBooleanEnv(val: string | undefined, fallback: boolean): boolean {
  if (val === undefined || val === '') return fallback;
  const clean = val.trim().toLowerCase();
  if (clean === 'false' || clean === '0' || clean === 'no') return false;
  if (clean === 'true' || clean === '1' || clean === 'yes') return true;
  return fallback;
}

export function getResolvedLiveEventConfig(): LiveEventConfig {
  const envStatusRaw = (
    process.env.LIVE_EVENT_STATUS ||
    process.env.NEXT_PUBLIC_LIVE_STATUS ||
    ''
  ).trim().toLowerCase() as LiveEventStatus;

  const envVideoRaw =
    process.env.LIVE_YOUTUBE_ID ||
    process.env.NEXT_PUBLIC_LIVE_YOUTUBE_ID ||
    '';

  const envTicketsRaw =
    process.env.LIVE_TICKETS_AVAILABLE ??
    process.env.NEXT_PUBLIC_LIVE_TICKETS_AVAILABLE;

  const envAudienceUrlRaw =
    process.env.LIVE_AUDIENCE_CTA_URL ??
    process.env.NEXT_PUBLIC_LIVE_AUDIENCE_CTA_URL;

  const youtubeVideoId = extractYouTubeId(envVideoRaw || LIVE_EVENT_CONFIG.youtubeVideoId);

  let status: LiveEventStatus = LIVE_EVENT_CONFIG.status;
  if (VALID_STATUSES.has(envStatusRaw)) {
    status = envStatusRaw;
  } else if (youtubeVideoId && status === 'coming_soon') {
    // Convenience: setting only LIVE_YOUTUBE_ID automatically promotes coming_soon -> scheduled
    status = 'scheduled';
  }

  // Never render an empty embed if someone flips status to scheduled/live without an ID
  if ((status === 'scheduled' || status === 'live') && !youtubeVideoId) {
    status = 'coming_soon';
  }

  return {
    status,
    youtubeVideoId,
    eventTitle: LIVE_EVENT_CONFIG.eventTitle,
    startTimeISO: LIVE_EVENT_CONFIG.startTimeISO,
    ticketsAvailable: parseBooleanEnv(envTicketsRaw, LIVE_EVENT_CONFIG.ticketsAvailable),
    ticketUrl: LIVE_EVENT_CONFIG.ticketUrl,
    audienceCtaUrl: (envAudienceUrlRaw ?? LIVE_EVENT_CONFIG.audienceCtaUrl).trim(),
  };
}
