"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { OpsDraftDrawer, type DrawerTarget } from "@/components/OpsDraftDrawer";
import { OpsAudiencePanel } from "@/components/OpsAudiencePanel";
import deployedDecksManifest from "@/data/deployedDecks.json";

type EpisodeRow = {
  id: string;
  episodeCode: string;
  epNum?: number;
  isMainEpisode?: boolean;
  isPodcast?: boolean;
  isSpecial?: boolean;
  title: string;
  mdbStatus?: string;
  onAirDate?: string;
  shootDate?: string;
  contentFormat?: string;
  stage25Locked: boolean;
  dossierStatusKo: string;
  dossierStatusEn: string;
  dossierUrlKo: string;
  dossierUrlEn: string;
  newsletterStatus?: string;
  pressStatusKo?: string;
  pressStatusEn?: string;
  pressUrlKo?: string;
  pressUrlEn?: string;
  motionGraphicsStatus?: string;
  motionGraphicsUrl?: string;
  partnerDraft: string;
  canvaCardNewsUrl: string;
  youtubeVideoId: string;
  publishedVideoUrl?: string;
  phase1Url?: string;
  phase2Url: string;
  phase6Url?: string;
  phase7ExactUrl?: string;
  phase7Url: string;
  phase8Url?: string;
  driveUrl: string;
  notionUrl: string;
  lastEdited?: string;
};

type TaskRow = {
  id: string;
  title: string;
  assignee: string;
  actionType: string;
  stage: string;
  status: string;
  language: string;
  idempotencyKey: string;
  externalRefId: string;
  outputLink: string;
  notionUrl: string;
  createdAt?: string;
};

type OutboxRow = {
  id: string;
  subject: string;
  status: string;
  category: string;
  owner: string;
  language: string;
  episode: string;
  recipientName: string;
  toEmail: string;
  fromEmail: string;
  attachedUrl: string;
  sentAt: string;
  gmailMessageId: string;
  idempotencyKey?: string;
  reviewNote?: string;
  notionUrl: string;
  createdAt?: string;
};

type ReviewHubEntry = {
  notionPageId: string;
  notionUrl: string;
  status: string;
  mdbPageId?: string;
  reviewNote?: string;
  lastSynced?: string;
};

type SanityDossierRow = {
  _id: string;
  episodeCode?: string;
  notionPageId?: string;
  dossierNo?: string;
  lang?: string;
  status?: string;
  title?: string;
  slug?: { current?: string };
  reviewToken?: string;
  previewToken?: string;
  linkedYoutubeId?: string;
  publishedAt?: string;
  reviewNote?: string;
  _updatedAt?: string;
};

type SanityDispatchRow = {
  _id: string;
  episodeCode?: string;
  issueNo?: string;
  lang?: string;
  status?: string;
  subject?: string;
  slug?: { current?: string };
  reviewToken?: string;
  scheduledFor?: string;
  publishedAt?: string;
  youtubeUrl?: string;
  podcastUrl?: string;
  dossierUrl?: string;
  containsSponsor?: boolean;
  reviewNote?: string;
  resendBroadcastId?: string;
  signalsCount?: number;
  watchlistCount?: number;
  hasReceipt?: boolean;
  _updatedAt?: string;
};

type SanityPressRow = {
  _id: string;
  episodeCode?: string;
  notionPageId?: string;
  lang?: string;
  status?: string;
  category?: string;
  date?: string;
  title?: string;
  subtitle?: string;
  slug?: { current?: string };
  reviewToken?: string;
  youtubeUrl?: string;
  reviewNote?: string;
  _updatedAt?: string;
};

type SummaryResponse = {
  ok: boolean;
  actorEmail: string;
  fetchedAt: string;
  deployedDeckEps?: number[];
  n8n: {
    ok: boolean;
    counts?: {
      episodes: number;
      allMdbItems?: number;
      openTasks: number;
      pendingOutbox?: number;
      pendingGmailDrafts: number;
      tasksByOwner?: Record<string, number>;
    };
    episodes?: EpisodeRow[];
    tasks?: TaskRow[];
    outbox?: OutboxRow[];
    reviewHubMap?: Record<string, ReviewHubEntry>;
    error?: string;
  };
  sanity: {
    dossiers?: SanityDossierRow[];
    dispatches?: SanityDispatchRow[];
    pressReleases?: SanityPressRow[];
    pressCount?: number;
    error?: string;
  };
};

type TabId = "queue" | "outbox" | "episodes" | "dispatch" | "audience";
type ContentSubTab = "all" | "report" | "newsletter" | "press";
type EpSortMode = "ep_desc" | "ep_asc" | "onair_desc" | "edited_desc";

type ToastState = {
  kind: "success" | "warn" | "error";
  text: string;
} | null;

const NOTION_OUTBOX_DB_URL = "https://app.notion.com/p/42e7f3e9fea781cb873fe001776ddc5b";
const NOTION_REVIEW_HUB_DB_URL = "https://app.notion.com/p/4307f3e9fea781229d92eb3925f00c7f";
const NOTION_SIGNAL_RADAR_DB_URL = "https://app.notion.com/p/4307f3e9fea781feb0dbf00655f4a429";
const NOTION_TASKS_DB_URL = "https://app.notion.com/p/4257f3e9fea7816a91fbe2bbef42ed9f";
const NOTION_MDB_URL = "https://app.notion.com/p/5f27f3e9fea7839f9816814aaea2f9ca";
const SANITY_STUDIO_URL = "https://www.tylerrasch.com/admin";
const FALLBACK_DECK_EPS: number[] = Array.isArray(deployedDecksManifest)
  ? deployedDecksManifest.map(Number).filter((n) => Number.isInteger(n) && n > 0)
  : [];

function Icon({
  name,
  className = "h-3.5 w-3.5 shrink-0",
}: {
  name:
    | "queue"
    | "outbox"
    | "episodes"
    | "dispatch"
    | "audience"
    | "refresh"
    | "search"
    | "eye"
    | "globe"
    | "edit"
    | "check"
    | "calendar"
    | "send"
    | "x"
    | "rotate";
  className?: string;
}) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.85,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };
  switch (name) {
    case "queue":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "outbox":
      return (
        <svg {...common}>
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      );
    case "episodes":
      return (
        <svg {...common}>
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8" />
          <path d="M12 17v4" />
          <path d="m10 8 5 2.5L10 13V8Z" />
        </svg>
      );
    case "dispatch":
      return (
        <svg {...common}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6" />
          <path d="M8 13h8" />
          <path d="M8 17h5" />
        </svg>
      );
    case "audience":
      return (
        <svg {...common}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "refresh":
      return (
        <svg {...common}>
          <path d="M21 12a9 9 0 1 1-2.64-6.36" />
          <path d="M21 3v6h-6" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      );
    case "eye":
      return (
        <svg {...common}>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case "globe":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18" />
          <path d="M12 3a13.5 13.5 0 0 1 0 18" />
          <path d="M12 3a13.5 13.5 0 0 0 0 18" />
        </svg>
      );
    case "edit":
      return (
        <svg {...common}>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <path d="M20 6 9 17l-5-5" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4" />
          <path d="M8 2v4" />
          <path d="M3 10h18" />
        </svg>
      );
    case "send":
      return (
        <svg {...common}>
          <path d="m22 2-7 20-4-9-9-4Z" />
          <path d="M22 2 11 13" />
        </svg>
      );
    case "x":
      return (
        <svg {...common}>
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      );
    case "rotate":
      return (
        <svg {...common}>
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
        </svg>
      );
  }
}

function badgeClass(status: string) {
  const s = (status || "").toLowerCase();
  if (["cancelled", "rejected", "반려", "취소", "실패", "error", "무산"].some((k) => s.includes(k))) {
    return "border-red-500/40 bg-red-500/15 text-red-400";
  }
  if (["published", "sent", "booked", "발송 완료", "완료 (done)", "게시 완료", "예약완료"].some((k) => s.includes(k))) {
    return "border-[#00C361]/40 bg-[#00C361]/15 text-[#00C361]";
  }
  if (["unlisted", "scheduled", "drafts ready", "draft 승인 대기", "승인 대기", "촬영완료", "편집중"].some((k) => s.includes(k))) {
    return "border-[#F4C542]/40 bg-[#F4C542]/15 text-[#F4C542]";
  }
  if (["draft", "리서치 중", "진행 중", "검토 중", "초안 대기", "촬영 예정", "이번 촬영", "보류", "hold"].some((k) => s.includes(k))) {
    return "border-[#FF7F24]/40 bg-[#FF7F24]/15 text-[#FF7F24]";
  }
  return "border-white/15 bg-white/5 text-white/55";
}

function normalizeTaskOutputLink(url: string, taskNotionUrl?: string): { href: string; label: string } | null {
  const clean = (url || "").trim();
  if (!clean) return null;
  if (clean.includes("mail.google.com")) return null;
  if (clean.includes("notion.com") || clean.includes("notion.so")) {
    if (taskNotionUrl && clean === taskNotionUrl.trim()) return null;
    return { href: clean, label: "Outbox 초안 ↗" };
  }
  if (clean.includes("docs.google.com")) {
    return { href: clean, label: "Google Docs ↗" };
  }
  if (clean.includes("drive.google.com")) {
    return { href: clean, label: "Drive ↗" };
  }
  if (/onebigworldshow\.com\/1bws_ep\d+/i.test(clean)) {
    return { href: clean, label: "모션 덱 ↗" };
  }
  return null;
}

function buildDossierUrl(d: SanityDossierRow): string {
  if (d.status === "cancelled") return "";
  const lang = d.lang === "en" ? "en" : "ko";
  const dossierNo = d.dossierNo || d.episodeCode || "";
  if (!dossierNo) return "";
  if (d.status === "published") {
    return `https://www.onebigworldshow.com/?dossier=${encodeURIComponent(dossierNo)}&lang=${lang}`;
  }
  const tok = d.previewToken || d.reviewToken || "";
  if (!tok) return "";
  return `https://www.onebigworldshow.com/?dossier=${encodeURIComponent(dossierNo)}&preview=${encodeURIComponent(tok)}&lang=${lang}`;
}

function buildDispatchUrl(w: SanityDispatchRow): string {
  if (w.status === "cancelled") return "";
  const lang = w.lang === "en" ? "en" : "ko";
  const slug = w.slug?.current || w._id.replace(/^dispatch-/, "");
  if (!slug) return "";
  if (w.status === "published") {
    return `https://www.onebigworldshow.com/${lang}/dispatch/${encodeURIComponent(slug)}`;
  }
  if (!w.reviewToken) return "";
  return `https://www.onebigworldshow.com/${lang}/dispatch/${encodeURIComponent(slug)}?preview=${encodeURIComponent(w.reviewToken)}`;
}

function humanizeSkipReason(reason: string): string {
  const map: Record<string, string> = {
    status_not_approved: "Notion Outbox 상태가 '발송 승인'이 아닙니다.",
    status_rejected: "반려/취소(Rejected) 처리된 이메일은 발송할 수 없습니다. 필요 시 초안으로 복구 후 발송해 주세요.",
    status_on_hold: "보류(Hold) 상태인 이메일은 발송할 수 없습니다. 초안으로 복구 후 발송해 주세요.",
    already_sent_idempotent: "이미 발송 완료된 이메일입니다 (중복 발송 차단).",
    missing_valid_to_email: "수신자 이메일(To Email)이 비어 있거나 형식이 올바르지 않습니다. '초안 보기·수정'에서 입력 후 다시 시도해 주세요.",
    daily_cap_25_reached: "오늘 일일 발송 상한(25통)에 도달해 발송이 보류되었습니다.",
    empty_body: "이메일 본문이 비어 있습니다.",
    page_not_found: "해당 Notion Outbox 페이지를 찾을 수 없습니다.",
  };
  return map[reason] || `실행이 건너뛰어졌습니다 (${reason}).`;
}

function formatShortTime(iso?: string): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleTimeString("ko-KR", {
      timeZone: "Asia/Seoul",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  } catch {
    return "";
  }
}

function formatKstDateTime(iso?: string): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    const parts = new Intl.DateTimeFormat("ko-KR", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(d);
    const get = (t: string) => parts.find((p) => p.type === t)?.value || "";
    return `${get("year")}.${get("month")}.${get("day")} (${get("weekday")}) ${get("hour")}:${get("minute")} KST`;
  } catch {
    return iso;
  }
}

function formatCompactDate(iso?: string): string {
  if (!iso) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    return iso.replace(/-/g, ".");
  }
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    const parts = new Intl.DateTimeFormat("ko-KR", {
      timeZone: "Asia/Seoul",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(d);
    const get = (t: string) => parts.find((p) => p.type === t)?.value || "";
    return `${get("month")}.${get("day")} ${get("hour")}:${get("minute")}`;
  } catch {
    return "";
  }
}

function formatTaskKeyTag(key?: string): string {
  if (!key) return "";
  return key.replace(/:/g, " · ").toUpperCase();
}

export function OpsDashboardClient({ actorEmail }: { actorEmail: string }) {
  const [tab, setTab] = useState<TabId>("queue");
  const [taskOwnerFilter, setTaskOwnerFilter] = useState<string>("전체");
  const [outboxOwnerFilter, setOutboxOwnerFilter] = useState<string>("전체");
  const [showArchivedOutbox, setShowArchivedOutbox] = useState<boolean>(false);
  const [showCancelledContent, setShowCancelledContent] = useState<boolean>(false);
  const [contentSubTab, setContentSubTab] = useState<ContentSubTab>("all");
  const [selectedReportEpId, setSelectedReportEpId] = useState<string>("");
  const [selectedDispatchEpId, setSelectedDispatchEpId] = useState<string>("auto");
  const [selectedPressEpId, setSelectedPressEpId] = useState<string>("auto");
  const [selectedPressLang, setSelectedPressLang] = useState<"both" | "ko" | "en">("both");
  const [cooldowns, setCooldowns] = useState<Record<string, { until: number; label: string }>>({});
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [epScope, setEpScope] = useState<"main" | "podcast" | "special" | "all">("main");
  const [epSort, setEpSort] = useState<EpSortMode>("ep_desc");
  const [epSearch, setEpSearch] = useState<string>("");
  const [data, setData] = useState<SummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState>(null);
  const [drawerTarget, setDrawerTarget] = useState<DrawerTarget | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const selectTab = useCallback((next: TabId) => {
    setTab(next);
    if (typeof window !== "undefined") {
      const hash = next === "dispatch" ? "#content" : `#${next}`;
      if (window.location.hash !== hash) {
        window.history.replaceState(null, "", hash);
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncFromHash = () => {
      const h = window.location.hash.replace(/^#/, "").toLowerCase();
      if (h === "queue" || h === "outbox" || h === "episodes" || h === "audience") setTab(h);
      else if (h === "content" || h === "dispatch") setTab("dispatch");
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        tab === "episodes" &&
        !drawerTarget &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [tab, drawerTarget]);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/ops/summary", { cache: "no-store" });
      if (!r.ok) {
        setToast({ kind: "error", text: `대시보드 동기화 실패 (HTTP ${r.status}). 새로고침 또는 재로그인이 필요합니다.` });
        return;
      }
      const j = (await r.json()) as SummaryResponse;
      setData(j);
    } catch (e: any) {
      setToast({ kind: "error", text: `요약 불러오기 실패: ${e?.message || e}` });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  // 1-second ticker for active async generation cooldowns (prevents accidental double-clicks)
  const hasActiveCooldown = Object.keys(cooldowns).length > 0;
  useEffect(() => {
    if (!hasActiveCooldown) return;
    const id = setInterval(() => {
      const now = Date.now();
      setNowTick(now);
      setCooldowns((prev) => {
        const next: Record<string, { until: number; label: string }> = {};
        for (const [k, v] of Object.entries(prev)) {
          if (v.until > now) next[k] = v;
        }
        return Object.keys(next).length === Object.keys(prev).length ? prev : next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [hasActiveCooldown]);

  const ASYNC_GEN_ACTIONS = useMemo(
    () =>
      new Set([
        "trigger_dossier_gen",
        "trigger_dispatch_assemble",
        "trigger_press_gen",
        "trigger_press_gen_ko",
        "trigger_press_gen_en",
      ]),
    []
  );

  const getCooldownSecs = useCallback(
    (action: string, targetId: string): number => {
      const entry = cooldowns[`${action}:${targetId}`];
      if (!entry) return 0;
      return Math.max(0, Math.ceil((entry.until - nowTick) / 1000));
    },
    [cooldowns, nowTick]
  );

  const runAction = useCallback(
    async (
      action: string,
      targetId: string,
      label: string,
      extra?: {
        episodeCode?: string;
        token?: string;
        payload?: Record<string, any>;
        confirmMessage?: string;
        silentSuccess?: boolean;
      }
    ): Promise<{ ok: boolean; skipped?: boolean; reason?: string; error?: string }> => {
      const key = `${action}:${targetId}`;
      if (ASYNC_GEN_ACTIONS.has(action) && cooldowns[key] && cooldowns[key].until > Date.now()) {
        const secs = Math.ceil((cooldowns[key].until - Date.now()) / 1000);
        setToast({
          kind: "warn",
          text: `${label} 작업이 이미 진행 중입니다 (${secs}초 후 재시도 가능 · 완료 시 #1_1bws-ops-alerts 알림).`,
        });
        return { ok: false, skipped: true };
      }
      if (extra?.confirmMessage && !window.confirm(extra.confirmMessage)) {
        return { ok: false, skipped: true };
      }
      setBusyKey(key);
      if (!extra?.silentSuccess) setToast(null);
      try {
        const r = await fetch("/api/ops/action", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action,
            targetId,
            episodeCode: extra?.episodeCode || "",
            token: extra?.token || "",
            payload: extra?.payload || {},
          }),
        });
        const j = await r.json().catch(() => ({ ok: r.ok }));
        if (!r.ok || !j.ok) {
          const msg = `실행 실패 (HTTP ${r.status}): ${j.error || j.message || "요청이 거부되었습니다."}`;
          setToast({ kind: "error", text: msg });
          return { ok: false, error: msg };
        }
        if (j.skipped) {
          setToast({
            kind: "warn",
            text: `${label}: ${humanizeSkipReason(String(j.reason || "skipped"))}`,
          });
          return { ok: true, skipped: true, reason: String(j.reason || "skipped") };
        }
        if (ASYNC_GEN_ACTIONS.has(action)) {
          const now = Date.now();
          setNowTick(now);
          setCooldowns((prev) => ({ ...prev, [key]: { until: now + 55_000, label } }));
          if (!extra?.silentSuccess) {
            setToast({
              kind: "success",
              text: `${label} 시작됨 (Gemini 4 Neon High 생성 중 · 약 35~55초 소요 · 완료 시 #1_1bws-ops-alerts 알림 및 자동 새로고침)`,
            });
          }
          setTimeout(loadSummary, 30_000);
          setTimeout(loadSummary, 55_000);
        } else if (!extra?.silentSuccess) {
          setToast({
            kind: "success",
            text: `${label} 완료 (#z_automation-logs에 감사 로그 기록됨)`,
          });
          setTimeout(loadSummary, 1400);
        }
        return { ok: true };
      } catch (e: any) {
        const msg = `요청 오류: ${e?.message || e}`;
        setToast({ kind: "error", text: msg });
        return { ok: false, error: msg };
      } finally {
        setBusyKey(null);
      }
    },
    [loadSummary, ASYNC_GEN_ACTIONS, cooldowns]
  );

  const counts = data?.n8n?.counts;
  const episodes = data?.n8n?.episodes || [];
  const tasks = data?.n8n?.tasks || [];
  const outbox = data?.n8n?.outbox || [];
  const reviewHubMap = data?.n8n?.reviewHubMap || {};
  const dossiers = data?.sanity?.dossiers || [];
  const dispatches = data?.sanity?.dispatches || [];
  const pressReleases = data?.sanity?.pressReleases || [];

  const deployedDeckSet = useMemo(
    () => new Set<number>(data?.deployedDeckEps?.length ? data.deployedDeckEps : FALLBACK_DECK_EPS),
    [data?.deployedDeckEps]
  );

  const taskOwners = useMemo(() => {
    const set = new Set<string>(["서영욱", "허인하", "김재만"]);
    for (const t of tasks) if (t.assignee) set.add(t.assignee);
    return ["전체", ...Array.from(set)];
  }, [tasks]);

  const outboxOwners = useMemo(() => {
    const set = new Set<string>(["허인하", "서영욱", "김재만"]);
    for (const o of outbox) if (o.owner) set.add(o.owner);
    return ["전체", ...Array.from(set)];
  }, [outbox]);

  const filteredTasks = useMemo(
    () => (taskOwnerFilter === "전체" ? tasks : tasks.filter((t) => t.assignee === taskOwnerFilter)),
    [tasks, taskOwnerFilter]
  );

  const activeOutbox = useMemo(
    () =>
      outbox.filter(
        (o) => o.status !== "발송 완료 (Sent)" && o.status !== "반려/취소 (Rejected)" && o.status !== "보류 (Hold)"
      ),
    [outbox]
  );

  const filteredOutbox = useMemo(() => {
    const base = showArchivedOutbox ? outbox : activeOutbox;
    return outboxOwnerFilter === "전체" ? base : base.filter((o) => o.owner === outboxOwnerFilter);
  }, [outbox, activeOutbox, showArchivedOutbox, outboxOwnerFilter]);

  const activeDossiers = useMemo(() => dossiers.filter((d) => d.status !== "cancelled"), [dossiers]);
  const activeDispatches = useMemo(() => dispatches.filter((w) => w.status !== "cancelled"), [dispatches]);
  const activePress = useMemo(() => pressReleases.filter((p) => p.status !== "cancelled"), [pressReleases]);
  const visibleDossiers = showCancelledContent ? dossiers : activeDossiers;
  const visibleDispatches = showCancelledContent ? dispatches : activeDispatches;
  const visiblePress = showCancelledContent ? pressReleases : activePress;
  const cancelledContentCount =
    dossiers.length - activeDossiers.length +
    (dispatches.length - activeDispatches.length) +
    (pressReleases.length - activePress.length);

  function buildPressUrl(p: SanityPressRow): string {
    if (p.status === "cancelled") return "";
    const lang = p.lang === "en" ? "en" : "ko";
    const slug = p.slug?.current || "";
    if (!slug) return "";
    if (p.status === "published") {
      return `https://www.onebigworldshow.com/${lang}/press/${encodeURIComponent(slug)}`;
    }
    if (p.reviewToken) {
      return `https://www.onebigworldshow.com/${lang}/press/${encodeURIComponent(slug)}?preview=${encodeURIComponent(p.reviewToken)}`;
    }
    return "";
  }

  const mainEpisodes = useMemo(() => episodes.filter((e) => e.isMainEpisode), [episodes]);
  const podcastEpisodes = useMemo(() => episodes.filter((e) => e.isPodcast), [episodes]);
  const specialEpisodes = useMemo(() => episodes.filter((e) => e.isSpecial), [episodes]);

  const filteredEpisodes = useMemo(() => {
    const base =
      epScope === "main"
        ? mainEpisodes
        : epScope === "podcast"
        ? podcastEpisodes
        : epScope === "special"
        ? specialEpisodes
        : episodes;
    const q = epSearch.trim().toLowerCase();
    const matched = !q
      ? [...base]
      : base.filter(
          (ep) =>
            ep.title.toLowerCase().includes(q) ||
            ep.episodeCode.toLowerCase().includes(q) ||
            (ep.mdbStatus || "").toLowerCase().includes(q) ||
            (ep.onAirDate || "").toLowerCase().includes(q)
        );

    matched.sort((a, b) => {
      if (epSort === "ep_desc") {
        const diff = (b.epNum || 0) - (a.epNum || 0);
        if (diff !== 0) return diff;
        const db = b.onAirDate || "";
        const da = a.onAirDate || "";
        if (db !== da) return db.localeCompare(da);
        return (b.lastEdited || "").localeCompare(a.lastEdited || "");
      }
      if (epSort === "ep_asc") {
        const ae = a.epNum || 9999;
        const be = b.epNum || 9999;
        if (ae !== be) return ae - be;
        const da = a.onAirDate || "9999-99-99";
        const db = b.onAirDate || "9999-99-99";
        if (da !== db) return da.localeCompare(db);
        return a.title.localeCompare(b.title);
      }
      if (epSort === "onair_desc") {
        const da = a.onAirDate || "0000-00-00";
        const db = b.onAirDate || "0000-00-00";
        if (db !== da) return db.localeCompare(da);
        return (b.epNum || 0) - (a.epNum || 0);
      }
      return (b.lastEdited || "").localeCompare(a.lastEdited || "");
    });
    return matched;
  }, [episodes, mainEpisodes, podcastEpisodes, specialEpisodes, epScope, epSearch, epSort]);

  const backendWarnings: string[] = [];
  if (data && !data.n8n?.ok) {
    backendWarnings.push(`n8n 데이터 연동 오류: ${data.n8n?.error || "응답 없음"}`);
  }
  if (data?.sanity?.error) {
    backendWarnings.push(`Sanity 연동 오류: ${data.sanity.error}`);
  }

  return (
    <div className="min-h-screen bg-[#06090F] px-4 py-6 text-[#F4F4F4] md:px-8 md:py-7">
      <div className="mx-auto max-w-[1380px]">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
          <div className="min-w-0">
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#00C361]">
              ONE BIG WORLD SHOW // OPS DASHBOARD
            </div>
            <h1 className="mt-1 flex flex-wrap items-baseline gap-2.5 text-2xl font-bold tracking-tight text-white lg:text-[28px]">
              <span>1BWS Ops Dashboard</span>
              <span className="font-mono text-xs font-normal text-white/45">ops.onebigworldshow.com</span>
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 lg:gap-2">
            <a
              href="https://www.onebigworldshow.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 font-mono text-[11px] text-white/75 transition hover:border-white/25 hover:bg-white/10 hover:text-white"
            >
              <span>웹사이트</span>
              <span className="opacity-65">↗</span>
            </a>
            <a
              href={NOTION_MDB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 font-mono text-[11px] text-white/75 transition hover:border-white/25 hover:bg-white/10 hover:text-white"
            >
              <span>Notion MDB</span>
              <span className="opacity-65">↗</span>
            </a>
            <a
              href={SANITY_STUDIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 font-mono text-[11px] text-white/75 transition hover:border-white/25 hover:bg-white/10 hover:text-white"
            >
              <span>Sanity Studio</span>
              <span className="opacity-65">↗</span>
            </a>
            <span className="inline-flex max-w-full items-center gap-1.5 truncate rounded-full border border-[#00C361]/35 bg-[#00C361]/10 px-2.5 py-1 font-mono text-[11px] text-[#00C361]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#00C361]" />
              <span className="truncate">{data?.actorEmail || actorEmail}</span>
            </span>
            <button
              type="button"
              onClick={loadSummary}
              disabled={loading}
              title={data?.fetchedAt ? `마지막 동기화: ${formatKstDateTime(data.fetchedAt)}` : "대시보드 새로고침"}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:border-white/30 hover:bg-white/10 disabled:opacity-50"
            >
              <Icon name="refresh" className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span className="tabular-nums">
                {loading ? "동기화 중..." : `새로고침${data?.fetchedAt ? ` ${formatShortTime(data.fetchedAt)}` : ""}`}
              </span>
            </button>
          </div>
        </header>

        {/* Backend Error Banner */}
        {backendWarnings.length > 0 && (
          <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {backendWarnings.map((w) => (
              <div key={w}>{w}</div>
            ))}
          </div>
        )}

        {/* Action Toast */}
        {toast && (
          <div
            className={`mt-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-sm ${
              toast.kind === "success"
                ? "border-[#00C361]/40 bg-[#00C361]/10 text-[#A7F3D0]"
                : toast.kind === "warn"
                ? "border-[#F4C542]/40 bg-[#F4C542]/10 text-[#FDE68A]"
                : "border-red-500/40 bg-red-500/10 text-red-200"
            }`}
          >
            <span>{toast.text}</span>
            <button type="button" onClick={() => setToast(null)} className="text-xs opacity-60 hover:opacity-100">
              닫기 ✕
            </button>
          </div>
        )}

        {/* Active Async Generation Cooldown Banner */}
        {Object.keys(cooldowns).length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#00C361]/40 bg-[#00C361]/10 px-4 py-2.5 text-xs text-[#A7F3D0]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#00C361]" />
              <strong className="font-mono text-[#00C361]">NEON HIGH 생성 진행 중</strong>
              {Object.entries(cooldowns).map(([k, v]) => (
                <span key={k} className="rounded bg-black/30 px-2 py-0.5 font-mono text-[11px] tabular-nums text-white">
                  {v.label} ({Math.max(0, Math.ceil((v.until - nowTick) / 1000))}초)
                </span>
              ))}
              <span className="text-white/70">완료 시 #1_1bws-ops-alerts 알림 및 자동 새로고침됩니다.</span>
            </div>
          </div>
        )}

        {/* Interactive KPI Row */}
        <section className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "본편 에피소드 (MDB)", value: counts?.episodes ?? mainEpisodes.length, accent: "text-white", target: "episodes" as const, sub: undefined },
            { label: "미완료 팀 태스크", value: counts?.openTasks ?? tasks.length, accent: "text-[#FF7F24]", target: "queue" as const, sub: undefined },
            { label: "대기 Email Outbox", value: counts?.pendingOutbox ?? activeOutbox.length, accent: "text-[#F4C542]", target: "outbox" as const, sub: undefined },
            { label: "심층 리포트", value: activeDossiers.length, accent: "text-[#00C361]", target: "dispatch" as const, sub: "report" as const },
            { label: "위클리 뉴스레터", value: activeDispatches.length, accent: "text-[#60A5FA]", target: "dispatch" as const, sub: "newsletter" as const },
            { label: "보도자료 (PR)", value: activePress.length, accent: "text-[#C084FC]", target: "dispatch" as const, sub: "press" as const },
          ].map((k) => {
            const active = tab === k.target && (!k.sub || contentSubTab === k.sub);
            return (
              <button
                key={k.label}
                type="button"
                onClick={() => {
                  selectTab(k.target);
                  if (k.sub) setContentSubTab(k.sub);
                }}
                className={`group rounded-xl border p-4 text-left transition ${
                  active
                    ? "border-[#00C361]/45 bg-[#0F1724] shadow-[0_0_0_1px_rgba(0,195,97,0.12)]"
                    : "border-white/10 bg-[#0C121C] hover:border-white/25 hover:bg-[#0F1622]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-white/55">
                  <span>{k.label}</span>
                  <span className={`text-[10px] transition ${active ? "text-[#00C361]" : "text-white/20 group-hover:text-white/50"}`}>
                    ↗
                  </span>
                </div>
                <div className={`mt-1.5 font-mono text-2xl font-bold tabular-nums ${k.accent}`}>
                  {loading && !data ? "—" : k.value}
                </div>
              </button>
            );
          })}
        </section>

        {/* 5-Tab Switcher */}
        <nav className="mt-5 flex flex-wrap gap-2 border-b border-white/10 pb-3.5">
          {[
            { id: "queue" as const, icon: "queue" as const, label: "승인 · 태스크 큐", count: tasks.length },
            { id: "outbox" as const, icon: "outbox" as const, label: "Email Outbox", count: counts?.pendingOutbox ?? activeOutbox.length },
            { id: "episodes" as const, icon: "episodes" as const, label: "에피소드 상세 맵", count: mainEpisodes.length },
            { id: "dispatch" as const, icon: "dispatch" as const, label: "리포트 · 뉴스레터 · 보도자료", count: activeDossiers.length + activeDispatches.length + activePress.length },
            { id: "audience" as const, icon: "audience" as const, label: "오디언스 · 멤버십", count: null },
          ].map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => selectTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-[#00C361] text-black"
                    : "border border-white/10 bg-white/[0.04] text-white/75 hover:border-white/20 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon name={t.icon} className="h-4 w-4 shrink-0" />
                <span>{t.label}</span>
                {t.count !== null && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
                      active ? "bg-black/15 text-black" : "bg-white/10 text-white/65"
                    }`}
                  >
                    {t.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* TAB 1: Approval & Task Queue */}
        {tab === "queue" && (
          <section className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {taskOwners.map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => setTaskOwnerFilter(o)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      taskOwnerFilter === o
                        ? "bg-white text-black"
                        : "border border-white/15 bg-white/5 text-white/75 hover:bg-white/10"
                    }`}
                  >
                    {o === "전체"
                      ? `전체 (${tasks.length})`
                      : `@${o} (${counts?.tasksByOwner?.[o] ?? tasks.filter((x) => x.assignee === o).length})`}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
                <a
                  href={NOTION_TASKS_DB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/65 transition hover:text-white hover:underline"
                >
                  Notion Team Tasks DB ↗
                </a>
                <a
                  href={NOTION_REVIEW_HUB_DB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#60A5FA] transition hover:underline"
                >
                  Notion 콘텐츠 검수함 ↗
                </a>
                <a
                  href={NOTION_OUTBOX_DB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#00C361] transition hover:underline"
                >
                  Notion Email Outbox ↗
                </a>
              </div>
            </div>

            {/* Mobile Card List (< md) */}
            <div className="space-y-3 md:hidden">
              {filteredTasks.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-[#0B1018] px-4 py-10 text-center text-sm text-white/45">
                  {loading ? "Notion 태스크 불러오는 중..." : "열려 있는 승인·검수 태스크가 없습니다."}
                </div>
              ) : (
                filteredTasks.map((t) => {
                  const outLink = normalizeTaskOutputLink(t.outputLink, t.notionUrl);
                  const isBusy = busyKey === `update_task_status:${t.id}`;
                  return (
                    <div key={t.id} className="rounded-xl border border-white/10 bg-[#0B1018] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-semibold text-white whitespace-nowrap">
                          @{t.assignee || "미배정"}
                        </span>
                        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] whitespace-nowrap ${badgeClass(t.status)}`}>
                          {t.status || "-"}
                        </span>
                      </div>
                      {t.notionUrl ? (
                        <a
                          href={t.notionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2.5 block text-sm font-medium leading-snug text-white hover:text-[#00C361]"
                        >
                          {t.title}
                        </a>
                      ) : (
                        <div className="mt-2.5 text-sm font-medium leading-snug text-white">{t.title}</div>
                      )}
                      <div className="mt-1.5 text-xs text-white/55">
                        {t.stage || "-"} · {t.actionType || "-"}
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-1.5 font-mono text-xs">
                        {outLink && (
                          <a
                            href={outLink.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center rounded-md border border-[#60A5FA]/35 bg-[#60A5FA]/10 px-2.5 py-1 text-[#93C5FD]"
                          >
                            {outLink.label}
                          </a>
                        )}
                        {t.notionUrl && (
                          <a
                            href={t.notionUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-white/75"
                          >
                            Notion ↗
                          </a>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            runAction("update_task_status", t.id, "태스크 완료 처리", {
                              payload: { targetStatus: "완료 (Done)" },
                              confirmMessage: `다음 태스크를 '완료 (Done)' 처리할까요?\n\n${t.title}`,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-[#00C361]/40 bg-[#00C361]/15 px-2.5 py-1 text-[#00C361] disabled:opacity-40"
                        >
                          <Icon name="check" className="h-3 w-3" />
                          <span>완료</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            const note = window.prompt("태스크 취소 사유를 입력하세요 (생략 가능):", "");
                            if (note === null) return;
                            runAction("update_task_status", t.id, "태스크 취소 처리", {
                              payload: { targetStatus: "취소됨 (Cancelled)", reviewNote: note.trim() },
                            });
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-red-500/35 bg-red-500/10 px-2.5 py-1 text-red-300 disabled:opacity-40"
                        >
                          <Icon name="x" className="h-3 w-3" />
                          <span>취소</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Desktop Table (>= md) */}
            <div className="hidden overflow-x-auto rounded-xl border border-white/10 bg-[#0B1018] md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 bg-white/[0.02] font-mono text-[11px] uppercase tracking-wider text-white/50">
                  <tr>
                    <th className="w-[152px] min-w-[152px] whitespace-nowrap px-4 py-3">담당자</th>
                    <th className="min-w-[300px] px-4 py-3">태스크</th>
                    <th className="w-[210px] min-w-[195px] whitespace-nowrap px-4 py-3">트랙 / 유형</th>
                    <th className="w-[190px] min-w-[180px] whitespace-nowrap px-4 py-3">상태</th>
                    <th className="w-[265px] min-w-[265px] whitespace-nowrap px-4 py-3">바로가기 · 처리</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredTasks.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-12 text-center text-white/45">
                        {loading ? "Notion 태스크 불러오는 중..." : "열려 있는 승인·검수 태스크가 없습니다."}
                      </td>
                    </tr>
                  ) : (
                    filteredTasks.map((t) => {
                      const outLink = normalizeTaskOutputLink(t.outputLink, t.notionUrl);
                      const isBusy = busyKey === `update_task_status:${t.id}`;
                      return (
                        <tr key={t.id} className="transition hover:bg-white/[0.025]">
                          <td className="w-[152px] min-w-[152px] whitespace-nowrap px-4 py-3.5 align-middle font-semibold text-white">
                            <span className="inline-flex items-center rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs whitespace-nowrap">
                              @{t.assignee || "미배정"}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 align-middle text-white/90">
                            {t.notionUrl ? (
                              <a
                                href={t.notionUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block font-medium leading-snug text-white transition hover:text-[#00C361]"
                              >
                                {t.title}
                              </a>
                            ) : (
                              <div className="font-medium leading-snug text-white">{t.title}</div>
                            )}
                            {(t.idempotencyKey || t.createdAt) && (
                              <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[11px] text-white/40">
                                {t.idempotencyKey && (
                                  <span className="rounded bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-white/50">
                                    {formatTaskKeyTag(t.idempotencyKey)}
                                  </span>
                                )}
                                {t.createdAt && <span className="tabular-nums">등록 {formatCompactDate(t.createdAt)}</span>}
                              </div>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-middle text-xs text-white/75">
                            <div>{t.stage || "-"}</div>
                            <div className="mt-0.5 text-white/45">{t.actionType || "-"}</div>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                            <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs ${badgeClass(t.status)}`}>
                              {t.status || "-"}
                            </span>
                          </td>
                          <td className="w-[265px] min-w-[265px] whitespace-nowrap px-4 py-3.5 align-middle font-mono text-xs">
                            <div className="flex flex-nowrap items-center gap-1.5">
                              {outLink && (
                                <a
                                  href={outLink.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center rounded-md border border-[#60A5FA]/35 bg-[#60A5FA]/10 px-2 py-1 text-[#93C5FD] transition hover:bg-[#60A5FA]/20 whitespace-nowrap"
                                >
                                  {outLink.label}
                                </a>
                              )}
                              {t.notionUrl && (
                                <a
                                  href={t.notionUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center rounded-md border border-white/15 bg-white/5 px-2 py-1 text-white/75 transition hover:bg-white/15 hover:text-white whitespace-nowrap"
                                >
                                  Notion ↗
                                </a>
                              )}
                              <button
                                type="button"
                                disabled={isBusy}
                                title="이 태스크를 완료(Done) 처리하고 큐에서 정리합니다"
                                onClick={() =>
                                  runAction("update_task_status", t.id, "태스크 완료 처리", {
                                    payload: { targetStatus: "완료 (Done)" },
                                    confirmMessage: `다음 태스크를 '완료 (Done)' 처리할까요?\n\n${t.title}`,
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-md border border-[#00C361]/40 bg-[#00C361]/15 px-2 py-1 text-[#00C361] transition hover:bg-[#00C361]/25 disabled:opacity-40 whitespace-nowrap"
                              >
                                <Icon name="check" className="h-3 w-3" />
                                <span>완료</span>
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                title="이 태스크를 취소(Cancelled) 처리하고 큐에서 제거합니다"
                                onClick={() => {
                                  const note = window.prompt("태스크 취소 사유를 입력하세요 (생략 가능):", "");
                                  if (note === null) return;
                                  runAction("update_task_status", t.id, "태스크 취소 처리", {
                                    payload: { targetStatus: "취소됨 (Cancelled)", reviewNote: note.trim() },
                                  });
                                }}
                                className="inline-flex items-center gap-1 rounded-md border border-red-500/35 bg-red-500/10 px-2 py-1 text-red-300 transition hover:bg-red-500/20 disabled:opacity-40 whitespace-nowrap"
                              >
                                <Icon name="x" className="h-3 w-3" />
                                <span>취소</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 2: Email Outbox (Notion Mode A) */}
        {tab === "outbox" && (
          <section className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {outboxOwners.map((o) => {
                  const pool = showArchivedOutbox ? outbox : activeOutbox;
                  return (
                    <button
                      key={o}
                      type="button"
                      onClick={() => setOutboxOwnerFilter(o)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                        outboxOwnerFilter === o
                          ? "bg-white text-black"
                          : "border border-white/15 bg-white/5 text-white/75 hover:bg-white/10"
                      }`}
                    >
                      {o === "전체" ? `전체 (${pool.length})` : `@${o} (${pool.filter((x) => x.owner === o).length})`}
                    </button>
                  );
                })}
                <span className="mx-1 hidden h-4 w-px bg-white/15 sm:inline-block" />
                <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#0C121C] p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setShowArchivedOutbox(false)}
                    className={`rounded-md px-2 py-1 font-medium transition ${
                      !showArchivedOutbox ? "bg-white/15 text-white" : "text-white/50 hover:text-white/80"
                    }`}
                  >
                    대기·검토 ({activeOutbox.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowArchivedOutbox(true)}
                    className={`rounded-md px-2 py-1 font-medium transition ${
                      showArchivedOutbox ? "bg-white/15 text-white" : "text-white/50 hover:text-white/80"
                    }`}
                  >
                    완료·반려 포함 ({outbox.length})
                  </button>
                </div>
              </div>
              <a
                href={NOTION_OUTBOX_DB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-[#00C361] hover:underline"
              >
                Notion Email Outbox DB 전체 열기 ↗
              </a>
            </div>

            {/* Mobile Card List (< md) */}
            <div className="space-y-3 md:hidden">
              {filteredOutbox.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-[#0B1018] px-4 py-10 text-center">
                  <div className="font-medium text-white/80">대기 중인 Email Outbox 항목이 없습니다.</div>
                  <div className="mt-1.5 text-xs text-white/45">
                    Track A 협업 제안 또는 전문가 섭외 초안이 생성되면 여기에 자동 표시되며, 본문 확인·수정·발송·반려를 바로 처리할 수 있습니다.
                  </div>
                  <a
                    href={NOTION_OUTBOX_DB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#00C361]/35 bg-[#00C361]/10 px-3.5 py-1.5 font-mono text-xs text-[#00C361]"
                  >
                    <span>Notion Email Outbox 열기</span>
                    <span>↗</span>
                  </a>
                </div>
              ) : (
                filteredOutbox.map((o) => {
                  const isSent = o.status === "발송 완료 (Sent)" || Boolean(o.gmailMessageId);
                  const isBlocked = isSent || o.status === "보류 (Hold)" || o.status === "반려/취소 (Rejected)";
                  const canSend = Boolean(o.toEmail) && !isBlocked;
                  return (
                    <div key={o.id} className="rounded-xl border border-white/10 bg-[#0B1018] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-white">
                          @{o.owner || "미배정"} · {o.language || "KO"}
                        </span>
                        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] ${badgeClass(o.status)}`}>
                          {o.status || "초안 대기"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDrawerTarget({ type: "outbox", id: o.id })}
                        className="mt-2 block text-left text-sm font-medium text-white hover:text-[#00C361]"
                      >
                        {o.subject}
                      </button>
                      <div className="mt-1 break-all font-mono text-[11px] text-white/55">
                        To: {o.toEmail || "(미입력 — 초안 수정에서 입력)"}
                      </div>
                      {o.reviewNote && (
                        <div className="mt-1.5 rounded border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] text-white/65">
                          메모: {o.reviewNote}
                        </div>
                      )}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDrawerTarget({ type: "outbox", id: o.id })}
                          className="inline-flex items-center gap-1 rounded-md border border-[#60A5FA]/35 bg-[#60A5FA]/10 px-2.5 py-1 text-xs font-medium text-[#93C5FD]"
                        >
                          <Icon name="edit" className="h-3 w-3" />
                          <span>초안 보기 · 수정</span>
                        </button>
                        {!isSent && (
                          <button
                            type="button"
                            disabled={!canSend || busyKey === `send_outbox_email:${o.id}`}
                            onClick={() =>
                              runAction("send_outbox_email", o.id, `${o.episode || o.recipientName} 이메일 발송`, {
                                episodeCode: o.episode || o.recipientName,
                                confirmMessage: `[Mode A 실제 발송 확인]\n수신자: ${o.toEmail}\n발신자: ${o.fromEmail}\n제목: ${o.subject}\n\n지금 즉시 발송할까요?`,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-[#00C361]/40 bg-[#00C361]/15 px-2.5 py-1 text-xs font-semibold text-[#00C361] disabled:opacity-35"
                          >
                            <Icon name="send" className="h-3 w-3" />
                            <span>즉시 발송</span>
                          </button>
                        )}
                        {!isSent && o.status !== "반려/취소 (Rejected)" && (
                          <button
                            type="button"
                            onClick={() => {
                              const note = window.prompt("이메일 반려/취소 사유를 입력하세요 (생략 가능):", "");
                              if (note === null) return;
                              runAction("reject_outbox_draft", o.id, "이메일 초안 반려/취소", {
                                payload: { targetStatus: "반려/취소 (Rejected)", reviewNote: note.trim() },
                              });
                            }}
                            className="inline-flex items-center gap-1 rounded-md border border-red-500/35 bg-red-500/10 px-2.5 py-1 text-xs text-red-300"
                          >
                            <Icon name="x" className="h-3 w-3" />
                            <span>반려</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Desktop Table (>= md) */}
            <div className="hidden overflow-x-auto rounded-xl border border-white/10 bg-[#0B1018] md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 bg-white/[0.02] font-mono text-[11px] uppercase tracking-wider text-white/50">
                  <tr>
                    <th className="w-[160px] min-w-[160px] whitespace-nowrap px-4 py-3">담당 / 유형</th>
                    <th className="min-w-[300px] px-4 py-3">제목 & 수신자</th>
                    <th className="w-[175px] min-w-[165px] whitespace-nowrap px-4 py-3">상태</th>
                    <th className="w-[330px] min-w-[330px] whitespace-nowrap px-4 py-3">액션 (Mode A · 일 25통 상한)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredOutbox.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-12 text-center">
                        <div className="font-medium text-white/80">대기 중인 Email Outbox 항목이 없습니다.</div>
                        <div className="mt-1.5 text-xs text-white/45">
                          Track A 협업 제안 또는 전문가 섭외 초안이 생성되면 여기와 Notion Email Outbox DB에 자동 표시됩니다.
                        </div>
                        <a
                          href={NOTION_OUTBOX_DB_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#00C361]/35 bg-[#00C361]/10 px-3.5 py-1.5 font-mono text-xs text-[#00C361] transition hover:bg-[#00C361]/20"
                        >
                          <span>Notion Email Outbox 열기</span>
                          <span>↗</span>
                        </a>
                      </td>
                    </tr>
                  ) : (
                    filteredOutbox.map((o) => {
                      const isSent = o.status === "발송 완료 (Sent)" || Boolean(o.gmailMessageId);
                      const isRejected = o.status === "반려/취소 (Rejected)";
                      const isHold = o.status === "보류 (Hold)";
                      const canSend = Boolean(o.toEmail) && !isSent && !isRejected && !isHold;
                      return (
                        <tr key={o.id} className="transition hover:bg-white/[0.025]">
                          <td className="w-[160px] min-w-[160px] whitespace-nowrap px-4 py-3.5 align-middle">
                            <div className="font-mono text-xs font-semibold text-white">
                              @{o.owner || "미배정"} · {o.language || "KO"}
                            </div>
                            <div className="mt-1 text-xs text-white/50">{o.category || "-"}</div>
                            {o.episode && <div className="mt-0.5 font-mono text-[11px] text-[#00C361]">{o.episode}</div>}
                          </td>
                          <td className="px-4 py-3.5 align-middle">
                            <button
                              type="button"
                              onClick={() => setDrawerTarget({ type: "outbox", id: o.id })}
                              className="block text-left font-medium text-white transition hover:text-[#00C361]"
                            >
                              {o.subject}
                            </button>
                            <div className="mt-1 font-mono text-xs text-white/55">
                              To: {o.toEmail || "(이메일 미입력 — 초안 수정에서 입력)"} · From: {o.fromEmail}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-3 font-mono text-[11px]">
                              {o.attachedUrl && (
                                <a
                                  href={o.attachedUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#60A5FA] hover:underline"
                                >
                                  첨부 Unlisted 링크 ↗
                                </a>
                              )}
                              {o.notionUrl && (
                                <a
                                  href={o.notionUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-white/50 hover:text-white hover:underline"
                                >
                                  Notion 원본 ↗
                                </a>
                              )}
                            </div>
                            {o.reviewNote && (
                              <div className="mt-1.5 text-xs text-white/55">메모: {o.reviewNote}</div>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                            <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs ${badgeClass(o.status)}`}>
                              {o.status || "초안 대기"}
                            </span>
                            {o.sentAt && (
                              <div className="mt-1 font-mono text-[11px] text-white/40 tabular-nums">
                                {formatCompactDate(o.sentAt)}
                              </div>
                            )}
                          </td>
                          <td className="w-[330px] min-w-[330px] whitespace-nowrap px-4 py-3.5 align-middle">
                            <div className="flex flex-nowrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setDrawerTarget({ type: "outbox", id: o.id })}
                                className="inline-flex items-center gap-1 rounded-md border border-[#60A5FA]/35 bg-[#60A5FA]/10 px-2.5 py-1 text-xs font-medium text-[#93C5FD] transition hover:bg-[#60A5FA]/20"
                              >
                                <Icon name="edit" className="h-3 w-3" />
                                <span>{isSent ? "본문 보기" : "초안 보기·수정"}</span>
                              </button>
                              {!isSent && (
                                <button
                                  type="button"
                                  disabled={!canSend || busyKey === `send_outbox_email:${o.id}`}
                                  title={!o.toEmail ? "'초안 보기·수정'에서 To Email을 먼저 입력해 주세요" : "Notion 최신 본문으로 즉시 발송"}
                                  onClick={() =>
                                    runAction("send_outbox_email", o.id, `${o.episode || o.recipientName} 이메일 발송`, {
                                      episodeCode: o.episode || o.recipientName,
                                      confirmMessage: `[Mode A 실제 발송 확인]\n수신자: ${o.toEmail}\n발신자: ${o.fromEmail}\n제목: ${o.subject}\n\nNotion의 최신 본문으로 지금 즉시 발송할까요?`,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 rounded-md border border-[#00C361]/40 bg-[#00C361]/15 px-2.5 py-1 text-xs font-semibold text-[#00C361] transition hover:bg-[#00C361]/25 disabled:cursor-not-allowed disabled:opacity-35"
                                >
                                  <Icon name="send" className="h-3 w-3" />
                                  <span>{busyKey === `send_outbox_email:${o.id}` ? "발송 중..." : "발송"}</span>
                                </button>
                              )}
                              {!isSent && !isRejected && (
                                <button
                                  type="button"
                                  disabled={busyKey === `reject_outbox_draft:${o.id}`}
                                  onClick={() => {
                                    const note = window.prompt("이메일 반려/취소 사유를 입력하세요 (생략 가능):", "");
                                    if (note === null) return;
                                    runAction("reject_outbox_draft", o.id, "이메일 초안 반려/취소", {
                                      payload: { targetStatus: "반려/취소 (Rejected)", reviewNote: note.trim() },
                                    });
                                  }}
                                  className="inline-flex items-center gap-1 rounded-md border border-red-500/35 bg-red-500/10 px-2 py-1 text-xs text-red-300 transition hover:bg-red-500/20 disabled:opacity-40"
                                >
                                  <Icon name="x" className="h-3 w-3" />
                                  <span>반려</span>
                                </button>
                              )}
                              {(isRejected || isHold) && (
                                <button
                                  type="button"
                                  disabled={busyKey === `reject_outbox_draft:${o.id}`}
                                  onClick={() =>
                                    runAction("reject_outbox_draft", o.id, "이메일 초안 복구", {
                                      payload: { targetStatus: "초안 대기 (Draft)" },
                                      confirmMessage: "이 이메일을 다시 '초안 대기 (Draft)' 상태로 복구할까요?",
                                    })
                                  }
                                  className="inline-flex items-center gap-1 rounded-md border border-amber-400/35 bg-amber-400/10 px-2 py-1 text-xs text-amber-300 transition hover:bg-amber-400/20"
                                >
                                  <Icon name="rotate" className="h-3 w-3" />
                                  <span>복구</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 3: Episode Detail Map & 1-Click Safe Actions */}
        {tab === "episodes" && (
          <section className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: "main" as const, label: `본편만 (${mainEpisodes.length})` },
                  { id: "podcast" as const, label: `팟캐스트 POD (${podcastEpisodes.length})` },
                  { id: "special" as const, label: `특집 · 인터뷰 (${specialEpisodes.length})` },
                  { id: "all" as const, label: `전체 MDB (${episodes.length})` },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setEpScope(s.id)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      epScope === s.id
                        ? "bg-white text-black"
                        : "border border-white/15 bg-white/5 text-white/75 hover:bg-white/10"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
                <span className="mx-1 hidden h-4 w-px bg-white/15 sm:inline-block" />
                <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#0C121C] p-0.5 text-[11px]">
                  {[
                    { id: "ep_desc" as const, label: "EP 최신순" },
                    { id: "ep_asc" as const, label: "EP 1번부터" },
                    { id: "onair_desc" as const, label: "방영일순" },
                    { id: "edited_desc" as const, label: "최근 수정" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setEpSort(opt.id)}
                      className={`rounded-md px-2 py-1 font-medium transition ${
                        epSort === opt.id ? "bg-white/15 text-white" : "text-white/50 hover:text-white/80"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative w-full sm:w-64">
                <Icon name="search" className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/35" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={epSearch}
                  onChange={(e) => setEpSearch(e.target.value)}
                  placeholder="EP 번호 · 제목 · 상태 검색 ( / )"
                  className="w-full rounded-lg border border-white/15 bg-[#0C121C] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-white/35 focus:border-[#00C361] focus:outline-none"
                />
              </div>
            </div>

            {/* Mobile Card List (< md) */}
            <div className="space-y-3 md:hidden">
              {filteredEpisodes.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-[#0B1018] px-4 py-10 text-center text-sm text-white/45">
                  일치하는 에피소드가 없습니다.
                </div>
              ) : (
                filteredEpisodes.map((ep) => {
                  const canRunTrackA =
                    ep.dossierStatusKo === "Unlisted" ||
                    ep.dossierStatusKo === "Published" ||
                    ep.dossierStatusEn === "Unlisted" ||
                    ep.dossierStatusEn === "Published";
                  const hasExistingDossier = Boolean(ep.dossierStatusKo || ep.dossierStatusEn);
                  const needsDraftApproval = ep.partnerDraft === "Draft 승인 대기";
                  const ytHref = ep.publishedVideoUrl
                    ? ep.publishedVideoUrl
                    : ep.youtubeVideoId
                    ? `https://www.youtube.com/watch?v=${encodeURIComponent(ep.youtubeVideoId)}`
                    : "";
                  const hasDeployedDeck = Boolean(
                    ep.isMainEpisode && ep.epNum && deployedDeckSet.has(ep.epNum)
                  );
                  const deckHref =
                    ep.motionGraphicsUrl ||
                    (hasDeployedDeck
                      ? `https://www.onebigworldshow.com/1BWS_EP${String(ep.epNum).padStart(2, "0")}`
                      : "");
                  const isDeckReview = ep.motionGraphicsStatus === "제작/검수 중";
                  const isDeckLive = ep.motionGraphicsStatus === "배포 완료" || (hasDeployedDeck && !isDeckReview);
                  const scriptUrl = ep.phase7ExactUrl || ep.phase6Url || ep.phase7Url;
                  const scriptLabel = ep.phase7ExactUrl ? "Phase 7" : ep.phase6Url ? "Phase 6" : "대본";

                  return (
                    <div key={ep.id} className="rounded-xl border border-white/10 bg-[#0B1018] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {ep.episodeCode && (
                            <span className="rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white/80">
                              {ep.episodeCode}
                            </span>
                          )}
                          <span className={`rounded-full border px-2 py-0.5 text-[11px] ${badgeClass(ep.mdbStatus || "")}`}>
                            {ep.mdbStatus || "미정"}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-white/45 tabular-nums">
                          {ep.onAirDate ? `방영 ${formatCompactDate(ep.onAirDate)}` : "일정 미정"}
                        </span>
                      </div>
                      {ep.notionUrl ? (
                        <a
                          href={ep.notionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 block text-sm font-semibold leading-snug text-white hover:text-[#00C361]"
                        >
                          {ep.title}
                        </a>
                      ) : (
                        <div className="mt-2 text-sm font-semibold leading-snug text-white">{ep.title}</div>
                      )}
                      <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-[11px]">
                        {ep.notionUrl && (
                          <a href={ep.notionUrl} target="_blank" rel="noopener noreferrer" className="rounded border border-white/10 bg-white/[0.03] px-1.5 py-0.5 text-white/70">
                            Notion ↗
                          </a>
                        )}
                        {ep.driveUrl && (
                          <a href={ep.driveUrl} target="_blank" rel="noopener noreferrer" className="rounded border border-white/10 bg-white/[0.03] px-1.5 py-0.5 text-white/70">
                            Drive ↗
                          </a>
                        )}
                        {scriptUrl && (
                          <a href={scriptUrl} target="_blank" rel="noopener noreferrer" className="rounded border border-[#00C361]/30 bg-[#00C361]/10 px-1.5 py-0.5 text-[#00C361]">
                            {scriptLabel} ↗
                          </a>
                        )}
                        {ep.phase8Url && (
                          <a href={ep.phase8Url} target="_blank" rel="noopener noreferrer" className="rounded border border-violet-400/30 bg-violet-400/10 px-1.5 py-0.5 text-violet-300">
                            Phase 8 ↗
                          </a>
                        )}
                        {ep.phase2Url && (
                          <a href={ep.phase2Url} target="_blank" rel="noopener noreferrer" className="rounded border border-white/10 bg-white/[0.02] px-1.5 py-0.5 text-white/55">
                            Phase 2 ↗
                          </a>
                        )}
                        {ep.phase1Url && !ep.phase2Url && (
                          <a href={ep.phase1Url} target="_blank" rel="noopener noreferrer" className="rounded border border-white/10 bg-white/[0.02] px-1.5 py-0.5 text-white/55">
                            기획안 ↗
                          </a>
                        )}
                        {deckHref ? (
                          <a
                            href={deckHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`rounded border px-1.5 py-0.5 ${
                              isDeckReview
                                ? "border-[#F4C542]/40 bg-[#F4C542]/10 text-[#F4C542]"
                                : isDeckLive
                                ? "border-[#60A5FA]/40 bg-[#60A5FA]/15 text-[#93C5FD]"
                                : "border-[#60A5FA]/35 bg-[#60A5FA]/10 text-[#93C5FD]"
                            }`}
                          >
                            {isDeckReview ? "Deck · 검수 중 ↗" : "Deck ↗"}
                          </a>
                        ) : isDeckReview ? (
                          <span className="rounded border border-[#F4C542]/35 bg-[#F4C542]/10 px-1.5 py-0.5 text-[#F4C542]">
                            Deck · 제작 중
                          </span>
                        ) : null}
                        {ep.canvaCardNewsUrl && (
                          <a href={ep.canvaCardNewsUrl} target="_blank" rel="noopener noreferrer" className="rounded border border-[#F4C542]/35 bg-[#F4C542]/10 px-1.5 py-0.5 text-[#F4C542]">
                            Canva ↗
                          </a>
                        )}
                        {ytHref && (
                          <a href={ytHref} target="_blank" rel="noopener noreferrer" className="rounded border border-red-400/35 bg-red-400/10 px-1.5 py-0.5 text-red-300">
                            YouTube ↗
                          </a>
                        )}
                      </div>
                      {(ep.dossierUrlKo || ep.dossierUrlEn || needsDraftApproval) && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                          {ep.dossierUrlKo && (
                            <a href={ep.dossierUrlKo} target="_blank" rel="noopener noreferrer" className={`rounded-full border px-2 py-0.5 text-[11px] ${badgeClass(ep.dossierStatusKo)}`}>
                              KO: {ep.dossierStatusKo || "열기"} ↗
                            </a>
                          )}
                          {ep.dossierUrlEn && (
                            <a href={ep.dossierUrlEn} target="_blank" rel="noopener noreferrer" className={`rounded-full border px-2 py-0.5 text-[11px] ${badgeClass(ep.dossierStatusEn)}`}>
                              EN: {ep.dossierStatusEn || "열기"} ↗
                            </a>
                          )}
                          {needsDraftApproval && (
                            <button
                              type="button"
                              onClick={() => selectTab("dispatch")}
                              className={`rounded-full border px-2 py-0.5 text-[11px] ${badgeClass(ep.partnerDraft)}`}
                            >
                              {ep.partnerDraft} →
                            </button>
                          )}
                        </div>
                      )}
                      <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/[0.06] pt-2.5">
                        {(() => {
                          const repCd = getCooldownSecs("trigger_dossier_gen", ep.id);
                          const nlCd = getCooldownSecs("trigger_dispatch_assemble", ep.id);
                          const prCd = getCooldownSecs("trigger_press_gen", ep.id);
                          return (
                            <>
                              {!ep.isPodcast && (
                                <button
                                  type="button"
                                  disabled={!ep.phase7Url || busyKey === `trigger_dossier_gen:${ep.id}` || repCd > 0}
                                  onClick={() =>
                                    runAction("trigger_dossier_gen", ep.id, `${ep.episodeCode || ep.title} 심층 리포트 생성`, {
                                      episodeCode: ep.episodeCode,
                                      confirmMessage: `[심층 리포트 생성]\n${ep.title}\n\nKO·EN 심층 리포트(Gemini 4 Neon High) 초안을 생성할까요?`,
                                    })
                                  }
                                  className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-white disabled:opacity-30"
                                >
                                  {repCd > 0 ? `리포트 (${repCd}s)` : hasExistingDossier ? "리포트 재생성" : "리포트 생성"}
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={!ep.phase7Url || busyKey === `trigger_dispatch_assemble:${ep.id}` || nlCd > 0}
                                onClick={() =>
                                  runAction("trigger_dispatch_assemble", ep.id, `${ep.episodeCode || ep.title} 위클리 뉴스레터 생성`, {
                                    episodeCode: ep.episodeCode,
                                    confirmMessage: `[위클리 뉴스레터 v2.0 생성]\n${ep.title}\n\n한글 7단 위클리 뉴스레터(Gemini 4 Neon High) 초안을 생성할까요?`,
                                  })
                                }
                                className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-white disabled:opacity-30"
                              >
                                {nlCd > 0 ? `뉴스레터 (${nlCd}s)` : "뉴스레터"}
                              </button>
                              <button
                                type="button"
                                disabled={busyKey === `trigger_press_gen:${ep.id}` || prCd > 0}
                                onClick={() =>
                                  runAction("trigger_press_gen", ep.id, `${ep.episodeCode || ep.title} 보도자료(KO/EN) 생성`, {
                                    episodeCode: ep.episodeCode,
                                    confirmMessage: `[보도자료(PR) 생성 · KO/EN]\n${ep.title}\n\n국문·영문 보도자료 초안(Gemini 4 Neon High)을 생성할까요?`,
                                  })
                                }
                                className="rounded-md border border-purple-400/35 bg-purple-500/10 px-2.5 py-1 text-[11px] text-purple-200 disabled:opacity-30"
                              >
                                {prCd > 0 ? `보도자료 (${prCd}s)` : "보도자료"}
                              </button>
                              <button
                                type="button"
                                disabled={!ep.phase7Url || !canRunTrackA || busyKey === `trigger_tracka_pitch:${ep.id}`}
                                onClick={() =>
                                  runAction("trigger_tracka_pitch", ep.id, `${ep.episodeCode || ep.title} Track A 협업 제안`, {
                                    episodeCode: ep.episodeCode,
                                    confirmMessage: `[Track A B2B 협업 제안]\n${ep.title}\n\n협업 제안 초안을 Notion Email Outbox에 생성할까요?`,
                                  })
                                }
                                className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-white disabled:opacity-30"
                              >
                                Track A
                              </button>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Desktop Table (>= md) */}
            <div className="hidden overflow-x-auto rounded-xl border border-white/10 bg-[#0B1018] md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 bg-white/[0.02] font-mono text-[11px] uppercase tracking-wider text-white/50">
                  <tr>
                    <th className="min-w-[340px] px-4 py-3">에피소드 & 문서 링크</th>
                    <th className="w-[155px] min-w-[148px] whitespace-nowrap px-4 py-3">진행 상태</th>
                    <th className="w-[210px] min-w-[195px] whitespace-nowrap px-4 py-3">리포트 · 보도자료</th>
                    <th className="w-[138px] min-w-[132px] whitespace-nowrap px-4 py-3">Track A B2B</th>
                    <th className="w-[330px] min-w-[330px] whitespace-nowrap px-4 py-3">원클릭 파이프라인</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredEpisodes.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-12 text-center text-white/45">
                        일치하는 에피소드가 없습니다.
                      </td>
                    </tr>
                  ) : (
                    filteredEpisodes.map((ep) => {
                      const canRunTrackA =
                        ep.dossierStatusKo === "Unlisted" ||
                        ep.dossierStatusKo === "Published" ||
                        ep.dossierStatusEn === "Unlisted" ||
                        ep.dossierStatusEn === "Published";
                      const hasExistingDossier = Boolean(ep.dossierStatusKo || ep.dossierStatusEn);
                      const needsDraftApproval = ep.partnerDraft === "Draft 승인 대기";
                      const ytHref = ep.publishedVideoUrl
                        ? ep.publishedVideoUrl
                        : ep.youtubeVideoId
                        ? `https://www.youtube.com/watch?v=${encodeURIComponent(ep.youtubeVideoId)}`
                        : "";
                      const hasDeployedDeck = Boolean(
                        ep.isMainEpisode && ep.epNum && deployedDeckSet.has(ep.epNum)
                      );
                      const deckHref =
                        ep.motionGraphicsUrl ||
                        (hasDeployedDeck
                          ? `https://www.onebigworldshow.com/1BWS_EP${String(ep.epNum).padStart(2, "0")}`
                          : "");
                      const isDeckReview = ep.motionGraphicsStatus === "제작/검수 중";
                      const isDeckLive = ep.motionGraphicsStatus === "배포 완료" || (hasDeployedDeck && !isDeckReview);
                      const scriptUrl = ep.phase7ExactUrl || ep.phase6Url || ep.phase7Url;
                      const scriptLabel = ep.phase7ExactUrl ? "Phase 7" : ep.phase6Url ? "Phase 6" : "대본";

                      return (
                        <tr key={ep.id} className="transition hover:bg-white/[0.025]">
                          <td className="px-4 py-3.5 align-middle">
                            <div className="flex items-start gap-2">
                              {ep.episodeCode && (
                                <span className="mt-0.5 shrink-0 rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white/80 tabular-nums">
                                  {ep.episodeCode}
                                </span>
                              )}
                              {ep.notionUrl ? (
                                <a
                                  href={ep.notionUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-semibold leading-snug text-white transition hover:text-[#00C361]"
                                >
                                  {ep.title}
                                </a>
                              ) : (
                                <span className="font-semibold leading-snug text-white">{ep.title}</span>
                              )}
                            </div>
                            <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                              {ep.notionUrl && (
                                <a
                                  href={ep.notionUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded border border-white/10 bg-white/[0.03] px-1.5 py-0.5 text-white/65 transition hover:border-white/30 hover:text-white"
                                >
                                  Notion ↗
                                </a>
                              )}
                              {ep.driveUrl && (
                                <a
                                  href={ep.driveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded border border-white/10 bg-white/[0.03] px-1.5 py-0.5 text-white/65 transition hover:border-white/30 hover:text-white"
                                >
                                  Drive ↗
                                </a>
                              )}
                              {scriptUrl && (
                                <a
                                  href={scriptUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded border border-[#00C361]/30 bg-[#00C361]/10 px-1.5 py-0.5 text-[#00C361] transition hover:bg-[#00C361]/20"
                                >
                                  {scriptLabel} ↗
                                </a>
                              )}
                              {ep.phase8Url && (
                                <a
                                  href={ep.phase8Url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded border border-violet-400/30 bg-violet-400/10 px-1.5 py-0.5 text-violet-300 transition hover:bg-violet-400/20"
                                >
                                  Phase 8 ↗
                                </a>
                              )}
                              {ep.phase2Url && (
                                <a
                                  href={ep.phase2Url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded border border-white/10 bg-white/[0.02] px-1.5 py-0.5 text-white/55 transition hover:border-white/30 hover:text-white"
                                >
                                  Phase 2 ↗
                                </a>
                              )}
                              {ep.phase1Url && !ep.phase2Url && (
                                <a
                                  href={ep.phase1Url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded border border-white/10 bg-white/[0.02] px-1.5 py-0.5 text-white/55 transition hover:border-white/30 hover:text-white"
                                >
                                  기획안 ↗
                                </a>
                              )}
                              {deckHref ? (
                                <a
                                  href={deckHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`rounded border px-1.5 py-0.5 transition ${
                                    isDeckReview
                                      ? "border-[#F4C542]/40 bg-[#F4C542]/10 text-[#F4C542] hover:bg-[#F4C542]/20"
                                      : isDeckLive
                                      ? "border-[#60A5FA]/40 bg-[#60A5FA]/15 text-[#93C5FD] hover:bg-[#60A5FA]/25"
                                      : "border-[#60A5FA]/35 bg-[#60A5FA]/10 text-[#93C5FD] hover:bg-[#60A5FA]/20"
                                  }`}
                                >
                                  {isDeckReview ? "Deck · 검수 중 ↗" : "Deck ↗"}
                                </a>
                              ) : isDeckReview ? (
                                <span className="rounded border border-[#F4C542]/35 bg-[#F4C542]/10 px-1.5 py-0.5 text-[#F4C542]">
                                  Deck · 제작 중
                                </span>
                              ) : null}
                              {ep.canvaCardNewsUrl && (
                                <a
                                  href={ep.canvaCardNewsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded border border-[#F4C542]/35 bg-[#F4C542]/10 px-1.5 py-0.5 text-[#F4C542] transition hover:bg-[#F4C542]/20"
                                >
                                  Canva ↗
                                </a>
                              )}
                              {ytHref && (
                                <a
                                  href={ytHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded border border-red-400/35 bg-red-400/10 px-1.5 py-0.5 text-red-300 transition hover:bg-red-400/20"
                                >
                                  YouTube ↗
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-middle text-xs">
                            <span className={`inline-block rounded-full border px-2.5 py-0.5 ${badgeClass(ep.mdbStatus || "")}`}>
                              {ep.mdbStatus || "미정"}
                            </span>
                            <div className="mt-1.5 font-mono text-[11px] text-white/45 tabular-nums">
                              {ep.onAirDate
                                ? `방영 ${formatCompactDate(ep.onAirDate)}`
                                : ep.stage25Locked
                                ? "대본 확정"
                                : "일정 미정"}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-1">
                                <span className="font-mono text-[10px] text-white/40">리포트</span>
                                {ep.dossierUrlKo && ep.dossierStatusKo !== "Cancelled" ? (
                                  <a
                                    href={ep.dossierUrlKo}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`rounded-full border px-2 py-0.5 text-[11px] transition hover:brightness-125 ${badgeClass(ep.dossierStatusKo)}`}
                                  >
                                    KO: {ep.dossierStatusKo || "열기"} ↗
                                  </a>
                                ) : (
                                  <span className={`rounded-full border px-2 py-0.5 text-[11px] ${badgeClass(ep.dossierStatusKo)}`}>
                                    KO: {ep.dossierStatusKo || "-"}
                                  </span>
                                )}
                                {ep.dossierUrlEn && ep.dossierStatusEn !== "Cancelled" ? (
                                  <a
                                    href={ep.dossierUrlEn}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`rounded-full border px-2 py-0.5 text-[11px] transition hover:brightness-125 ${badgeClass(ep.dossierStatusEn)}`}
                                  >
                                    EN: {ep.dossierStatusEn || "열기"} ↗
                                  </a>
                                ) : (
                                  <span className={`rounded-full border px-2 py-0.5 text-[11px] ${badgeClass(ep.dossierStatusEn)}`}>
                                    EN: {ep.dossierStatusEn || "-"}
                                  </span>
                                )}
                              </div>
                              {(ep.pressStatusKo || ep.pressStatusEn || ep.pressUrlKo || ep.pressUrlEn) && (
                                <div className="flex flex-wrap items-center gap-1">
                                  <span className="font-mono text-[10px] text-purple-300/70">PR</span>
                                  {ep.pressUrlKo ? (
                                    <a
                                      href={ep.pressUrlKo}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className={`rounded-full border px-2 py-0.5 text-[11px] transition hover:brightness-125 ${badgeClass(ep.pressStatusKo || "")}`}
                                    >
                                      KO ↗
                                    </a>
                                  ) : ep.pressStatusKo ? (
                                    <span className={`rounded-full border px-2 py-0.5 text-[11px] ${badgeClass(ep.pressStatusKo)}`}>
                                      KO: {ep.pressStatusKo}
                                    </span>
                                  ) : null}
                                  {ep.pressUrlEn ? (
                                    <a
                                      href={ep.pressUrlEn}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className={`rounded-full border px-2 py-0.5 text-[11px] transition hover:brightness-125 ${badgeClass(ep.pressStatusEn || "")}`}
                                    >
                                      EN ↗
                                    </a>
                                  ) : ep.pressStatusEn ? (
                                    <span className={`rounded-full border px-2 py-0.5 text-[11px] ${badgeClass(ep.pressStatusEn)}`}>
                                      EN: {ep.pressStatusEn}
                                    </span>
                                  ) : null}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                            {needsDraftApproval ? (
                              <button
                                type="button"
                                onClick={() => {
                                  selectTab("dispatch");
                                  setContentSubTab("report");
                                }}
                                title="리포트 · 뉴스레터 · 보도자료 탭으로 이동해 검수/Unlisted 승인을 진행합니다"
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs transition hover:brightness-125 ${badgeClass(ep.partnerDraft)}`}
                              >
                                <span>{ep.partnerDraft}</span>
                                <span>→</span>
                              </button>
                            ) : (
                              <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs ${badgeClass(ep.partnerDraft)}`}>
                                {ep.partnerDraft || "대기"}
                              </span>
                            )}
                          </td>
                          <td className="w-[330px] min-w-[330px] whitespace-nowrap px-4 py-3.5 align-middle">
                            {(() => {
                              const repCd = getCooldownSecs("trigger_dossier_gen", ep.id);
                              const nlCd = getCooldownSecs("trigger_dispatch_assemble", ep.id);
                              const prCd = getCooldownSecs("trigger_press_gen", ep.id);
                              return (
                                <div className="flex flex-nowrap items-center gap-1.5">
                                  {!ep.isPodcast && (
                                    <button
                                      type="button"
                                      disabled={!ep.phase7Url || busyKey === `trigger_dossier_gen:${ep.id}` || repCd > 0}
                                      title={
                                        !ep.phase7Url
                                          ? "Phase 6/7 대본 링크가 MDB에 먼저 등록되어야 합니다"
                                          : hasExistingDossier
                                          ? "기존 KO·EN 심층 리포트 초안 재생성"
                                          : "KO·EN 심층 리포트 초안 생성"
                                      }
                                      onClick={() =>
                                        runAction("trigger_dossier_gen", ep.id, `${ep.episodeCode || ep.title} 심층 리포트 생성`, {
                                          episodeCode: ep.episodeCode,
                                          confirmMessage: `[심층 리포트 생성]\n${ep.title}\n\nKO·EN 심층 리포트(Gemini 4 Neon High) 초안을 생성할까요?`,
                                        })
                                      }
                                      className="rounded-md border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-medium text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-30"
                                    >
                                      {busyKey === `trigger_dossier_gen:${ep.id}`
                                        ? "실행 중..."
                                        : repCd > 0
                                        ? `생성 중 ${repCd}s`
                                        : hasExistingDossier
                                        ? "리포트 재생성"
                                        : "리포트"}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    disabled={!ep.phase7Url || busyKey === `trigger_dispatch_assemble:${ep.id}` || nlCd > 0}
                                    title={!ep.phase7Url ? "Phase 6/7 대본 링크가 필요합니다" : "위클리 뉴스레터 v2.0 초안 생성"}
                                    onClick={() =>
                                      runAction("trigger_dispatch_assemble", ep.id, `${ep.episodeCode || ep.title} 위클리 뉴스레터 생성`, {
                                        episodeCode: ep.episodeCode,
                                        confirmMessage: `[위클리 뉴스레터 v2.0 생성]\n${ep.title}\n\n한글 7단 위클리 뉴스레터(Gemini 4 Neon High) 초안을 생성할까요?`,
                                      })
                                    }
                                    className="rounded-md border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-medium text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-30"
                                  >
                                    {busyKey === `trigger_dispatch_assemble:${ep.id}`
                                      ? "실행 중..."
                                      : nlCd > 0
                                      ? `생성 중 ${nlCd}s`
                                      : "뉴스레터"}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busyKey === `trigger_press_gen:${ep.id}` || prCd > 0}
                                    title="국문·영문 보도자료 초안 생성 (Gemini 4 Neon High)"
                                    onClick={() =>
                                      runAction("trigger_press_gen", ep.id, `${ep.episodeCode || ep.title} 보도자료(KO/EN) 생성`, {
                                        episodeCode: ep.episodeCode,
                                        confirmMessage: `[보도자료(PR) 생성 · KO/EN]\n${ep.title}\n\n국문·영문 보도자료 초안(Gemini 4 Neon High)을 생성할까요?`,
                                      })
                                    }
                                    className="rounded-md border border-purple-400/35 bg-purple-500/10 px-2 py-1 text-[11px] font-medium text-purple-200 transition hover:bg-purple-500/20 disabled:cursor-not-allowed disabled:opacity-30"
                                  >
                                    {busyKey === `trigger_press_gen:${ep.id}`
                                      ? "실행 중..."
                                      : prCd > 0
                                      ? `생성 중 ${prCd}s`
                                      : "보도자료"}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={!ep.phase7Url || !canRunTrackA || busyKey === `trigger_tracka_pitch:${ep.id}`}
                                    title={
                                      !canRunTrackA
                                        ? "심층 리포트가 Unlisted 이상 승인된 뒤에 실행할 수 있습니다"
                                        : "Track A B2B 협업 제안 Outbox 초안 생성"
                                    }
                                    onClick={() =>
                                      runAction("trigger_tracka_pitch", ep.id, `${ep.episodeCode || ep.title} Track A 협업 제안`, {
                                        episodeCode: ep.episodeCode,
                                        confirmMessage: `[Track A B2B 협업 제안]\n${ep.title}\n\nUnlisted 심층 리포트를 첨부한 KO·EN 협업 제안 초안을 Notion Email Outbox에 생성할까요?`,
                                      })
                                    }
                                    className="rounded-md border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-medium text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-30"
                                  >
                                    {busyKey === `trigger_tracka_pitch:${ep.id}` ? "실행 중..." : "Track A"}
                                  </button>
                                </div>
                              );
                            })()}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 4: Unified 3-Pillar Content Hub (심층 리포트 · 위클리 뉴스레터 · 보도자료/PR) */}
        {tab === "dispatch" && (
          <section className="mt-5 space-y-4">
            {/* Top Sub-tabs + Filter + Utility Links */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {/* 3-Pillar Sub-tabs */}
                <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#0C121C] p-0.5 text-[11px]">
                  {(
                    [
                      {
                        id: "all" as ContentSubTab,
                        label: "전체",
                        count: visibleDossiers.length + visibleDispatches.length + visiblePress.length,
                        accent: "bg-white/15 text-white",
                      },
                      {
                        id: "report" as ContentSubTab,
                        label: "심층 리포트",
                        count: visibleDossiers.length,
                        accent: "bg-[#00C361]/20 text-[#00C361]",
                      },
                      {
                        id: "newsletter" as ContentSubTab,
                        label: "위클리 뉴스레터",
                        count: visibleDispatches.length,
                        accent: "bg-[#60A5FA]/20 text-[#93C5FD]",
                      },
                      {
                        id: "press" as ContentSubTab,
                        label: "보도자료 · PR",
                        count: visiblePress.length,
                        accent: "bg-purple-500/20 text-purple-200",
                      },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setContentSubTab(st.id)}
                      className={`rounded-md px-2.5 py-1 font-medium transition ${
                        contentSubTab === st.id ? st.accent : "text-white/50 hover:text-white/80"
                      }`}
                    >
                      {st.label} ({st.count})
                    </button>
                  ))}
                </div>

                {/* Active vs Cancelled Filter */}
                <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#0C121C] p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setShowCancelledContent(false)}
                    className={`rounded-md px-2.5 py-1 font-medium transition ${
                      !showCancelledContent ? "bg-white/15 text-white" : "text-white/50 hover:text-white/80"
                    }`}
                  >
                    진행 · 발행 ({activeDossiers.length + activeDispatches.length + activePress.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCancelledContent(true)}
                    className={`rounded-md px-2.5 py-1 font-medium transition ${
                      showCancelledContent ? "bg-white/15 text-white" : "text-white/50 hover:text-white/80"
                    }`}
                  >
                    반려 · 취소 포함 ({dossiers.length + dispatches.length + pressReleases.length}
                    {cancelledContentCount > 0 ? ` · 반려 ${cancelledContentCount}` : ""})
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                <button
                  type="button"
                  disabled={busyKey === "trigger_daily_signal_collect:daily-radar"}
                  onClick={() =>
                    runAction("trigger_daily_signal_collect", "daily-radar", "데일리 시그널 즉시 수집 (Flash-Lite)", {
                      confirmMessage:
                        "[데일리 시그널 레이더 즉시 수집]\n글로벌 1차 매체 + 네이버 뉴스를 스캔해 25–65 독자 기준 핵심 5~7건을 Notion Daily Signal Radar에 추가할까요? (Gemini 3.5 Flash-Lite 초저토큰 배치)",
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#FF7F24]/40 bg-[#FF7F24]/10 px-2.5 py-1 text-[11px] font-semibold text-[#FFB076] transition hover:bg-[#FF7F24]/20 disabled:opacity-40"
                >
                  <span>
                    {busyKey === "trigger_daily_signal_collect:daily-radar"
                      ? "수집 중..."
                      : "📡 데일리 시그널 즉시 수집"}
                  </span>
                </button>
                <a
                  href={NOTION_SIGNAL_RADAR_DB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#FF7F24] transition hover:underline"
                >
                  시그널 레이더 DB ↗
                </a>
                <a
                  href={NOTION_REVIEW_HUB_DB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#00C361] transition hover:underline"
                >
                  Notion 검수함 DB ↗
                </a>
                <a
                  href={SANITY_STUDIO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/60 transition hover:text-white hover:underline"
                >
                  Sanity Studio ↗
                </a>
              </div>
            </div>

            <div className={`grid gap-6 ${contentSubTab === "all" ? "lg:grid-cols-2 xl:grid-cols-3" : "grid-cols-1"}`}>
              {/* Pillar 1: 심층 리포트 (3-B-1) */}
              {(contentSubTab === "all" || contentSubTab === "report") && (
                <div className="rounded-xl border border-white/10 bg-[#0B1018] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
                    <div>
                      <h2 className="font-mono text-xs uppercase tracking-wider text-[#00C361]">
                        3-B-1 심층 리포트 ({visibleDossiers.length})
                      </h2>
                      <div className="mt-0.5 font-mono text-[10px] text-white/45">
                        KO · EN 투자·산업 심층 분석 · Unlisted 승인 시 Track A 연동
                      </div>
                    </div>
                    <a
                      href="https://www.tylerrasch.com/admin/structure/dossier"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 whitespace-nowrap font-mono text-[11px] text-white/55 transition hover:text-white hover:underline"
                    >
                      Sanity Studio ↗
                    </a>
                  </div>

                  {/* On-Demand 심층 리포트 Generator Bar */}
                  {(() => {
                    const eligibleEps = mainEpisodes.filter((e) => Boolean(e.phase7Url));
                    const effectiveEpId = selectedReportEpId || eligibleEps[0]?.id || "";
                    const chosenEp = eligibleEps.find((e) => e.id === effectiveEpId);
                    const repCd = effectiveEpId ? getCooldownSecs("trigger_dossier_gen", effectiveEpId) : 0;
                    return (
                      <div className="mt-3.5 flex flex-wrap items-center gap-2 rounded-lg border border-[#00C361]/25 bg-[#00C361]/[0.05] p-2.5">
                        <select
                          aria-label="심층 리포트 생성 대상 에피소드 선택"
                          value={effectiveEpId}
                          onChange={(e) => setSelectedReportEpId(e.target.value)}
                          className="min-w-0 flex-1 rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 text-xs text-white focus:border-[#00C361] focus:outline-none"
                        >
                          {eligibleEps.length === 0 ? (
                            <option value="">Phase 6/7 대본 등록 에피소드 없음</option>
                          ) : (
                            eligibleEps.map((ep) => (
                              <option key={ep.id} value={ep.id}>
                                {ep.episodeCode ? `${ep.episodeCode} · ` : ""}
                                {ep.title}
                              </option>
                            ))
                          )}
                        </select>
                        <button
                          type="button"
                          disabled={
                            !effectiveEpId ||
                            busyKey === `trigger_dossier_gen:${effectiveEpId}` ||
                            repCd > 0
                          }
                          onClick={() => {
                            if (!effectiveEpId) return;
                            runAction(
                              "trigger_dossier_gen",
                              effectiveEpId,
                              `${chosenEp?.episodeCode || "에피소드"} 심층 리포트 생성 (Neon High)`,
                              {
                                episodeCode: chosenEp?.episodeCode || "",
                                confirmMessage: `[심층 리포트 초안 생성 — Gemini 4 Neon High]\n대상: ${
                                  chosenEp ? `${chosenEp.episodeCode} ${chosenEp.title}` : effectiveEpId
                                }\n\nKO·EN 심층 리포트 초안을 생성할까요? (약 30~50초 소요, 자동 공개되지 않음)`,
                              }
                            );
                          }}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#00C361] px-3 py-1.5 text-xs font-bold text-black transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <span>
                            {busyKey === `trigger_dossier_gen:${effectiveEpId}`
                              ? "실행 중..."
                              : repCd > 0
                              ? `생성 중 ${repCd}s`
                              : "✨ 리포트 생성"}
                          </span>
                        </button>
                      </div>
                    );
                  })()}

                  <ul className="mt-4 space-y-3">
                    {visibleDossiers.length === 0 ? (
                      <li className="py-8 text-center text-sm text-white/45">표시할 심층 리포트가 없습니다.</li>
                    ) : (
                      visibleDossiers.map((d) => {
                        const previewHref = buildDossierUrl(d);
                        const hubEntry = reviewHubMap[d._id];
                        const canApproveUnlisted = d.status === "draft" && Boolean(d.reviewToken);
                        const isUnlisted = d.status === "unlisted";
                        const isCancelled = d.status === "cancelled";
                        const isPublished = d.status === "published";
                        const canDelete = d.status === "draft" || d.status === "cancelled";
                        const mdbPageId = d.notionPageId || hubEntry?.mdbPageId || "";
                        const ytHref = d.linkedYoutubeId
                          ? `https://www.youtube.com/watch?v=${encodeURIComponent(d.linkedYoutubeId)}`
                          : "";
                        return (
                          <li key={d._id} className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-4 transition hover:border-white/15">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDrawerTarget({
                                      type: "dossier",
                                      id: d._id,
                                      notionReviewUrl: hubEntry?.notionUrl,
                                      mdbPageId,
                                      previewUrl: previewHref,
                                    })
                                  }
                                  className="block text-left text-sm font-semibold leading-snug text-white transition hover:text-[#00C361]"
                                >
                                  {d.title || d._id}
                                </button>
                                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-white/45 tabular-nums">
                                  <span className="text-white/70">{d.episodeCode || "-"}</span>
                                  <span>·</span>
                                  <span>{String(d.lang || "ko").toUpperCase()}</span>
                                  <span>·</span>
                                  <span>NO. {d.dossierNo || "-"}</span>
                                  {d._updatedAt && (
                                    <>
                                      <span>·</span>
                                      <span>수정 {formatCompactDate(d._updatedAt)}</span>
                                    </>
                                  )}
                                </div>
                                {(d.reviewNote || hubEntry?.reviewNote) && (
                                  <div className="mt-2 rounded border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-white/65">
                                    메모: {d.reviewNote || hubEntry?.reviewNote}
                                  </div>
                                )}
                              </div>
                              <span className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase ${badgeClass(d.status || "")}`}>
                                {d.status || "draft"}
                              </span>
                            </div>
                            <div className="mt-3.5 flex flex-wrap items-center gap-1.5 font-mono text-xs">
                              <button
                                type="button"
                                onClick={() =>
                                  setDrawerTarget({
                                    type: "dossier",
                                    id: d._id,
                                    notionReviewUrl: hubEntry?.notionUrl,
                                    mdbPageId,
                                    previewUrl: previewHref,
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-md border border-white/20 bg-white/10 px-2.5 py-1 text-white transition hover:bg-white/15"
                              >
                                <Icon name="edit" className="h-3 w-3" />
                                <span>초안 보기 · 수정</span>
                              </button>
                              {previewHref && (
                                <a
                                  href={previewHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-md border border-[#60A5FA]/35 bg-[#60A5FA]/10 px-2.5 py-1 text-[#93C5FD] transition hover:bg-[#60A5FA]/20"
                                >
                                  <Icon name={isPublished ? "globe" : "eye"} className="h-3 w-3" />
                                  <span>{isPublished ? "공개 ↗" : "프리뷰 ↗"}</span>
                                </a>
                              )}
                              {hubEntry?.notionUrl && (
                                <a
                                  href={hubEntry.notionUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-white/75 transition hover:bg-white/15 hover:text-white"
                                >
                                  Notion ↗
                                </a>
                              )}
                              {ytHref && (
                                <a
                                  href={ytHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-md border border-red-400/35 bg-red-400/10 px-2 py-1 text-red-300 transition hover:bg-red-400/20"
                                >
                                  YouTube ↗
                                </a>
                              )}
                              {canApproveUnlisted && (
                                <button
                                  type="button"
                                  disabled={busyKey === `approve_dossier_unlisted:${d._id}`}
                                  onClick={() =>
                                    runAction(
                                      "approve_dossier_unlisted",
                                      d._id,
                                      `${d.episodeCode} (${String(d.lang).toUpperCase()}) 심층 리포트 Unlisted 승인`,
                                      {
                                        episodeCode: d.episodeCode,
                                        token: d.reviewToken,
                                        confirmMessage: `[Unlisted 전환 승인]\n${d.title}\n\nUnlisted 비공개 링크로 전환하고 Track A B2B 협업 제안 초안 생성을 시작할까요?`,
                                      }
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-md border border-[#00C361]/45 bg-[#00C361]/15 px-2.5 py-1 font-semibold text-[#00C361] transition hover:bg-[#00C361]/25 disabled:opacity-40"
                                >
                                  <Icon name="check" className="h-3 w-3" />
                                  <span>{busyKey === `approve_dossier_unlisted:${d._id}` ? "승인 중..." : "Unlisted 승인"}</span>
                                </button>
                              )}
                              {(isUnlisted || isCancelled) && (
                                <button
                                  type="button"
                                  disabled={busyKey === `reject_or_revert_dossier:${d._id}`}
                                  onClick={() =>
                                    runAction("reject_or_revert_dossier", d._id, `${d.episodeCode} 심층 리포트 초안 복구`, {
                                      episodeCode: d.episodeCode,
                                      payload: { targetStatus: "draft", lang: d.lang || "ko", mdbPageId },
                                      confirmMessage: isUnlisted
                                        ? `[Unlisted 철회]\n${d.title}\n\n초안(Draft)으로 되돌리고 기존 비공개 프리뷰 링크를 무효화할까요?`
                                        : `[초안 복구]\n${d.title}\n\n반려 상태를 해제하고 초안(Draft)으로 복구할까요?`,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 rounded-md border border-amber-400/35 bg-amber-400/10 px-2 py-1 text-amber-300 transition hover:bg-amber-400/20 disabled:opacity-40"
                                >
                                  <Icon name="rotate" className="h-3 w-3" />
                                  <span>{isUnlisted ? "철회(초안)" : "초안 복구"}</span>
                                </button>
                              )}
                              {!isPublished && !isCancelled && (
                                <button
                                  type="button"
                                  disabled={busyKey === `reject_or_revert_dossier:${d._id}`}
                                  onClick={() => {
                                    const note = window.prompt("심층 리포트 반려/취소 사유를 입력하세요 (생략 가능):", "");
                                    if (note === null) return;
                                    runAction("reject_or_revert_dossier", d._id, `${d.episodeCode} 심층 리포트 반려·취소`, {
                                      episodeCode: d.episodeCode,
                                      payload: { targetStatus: "cancelled", reviewNote: note.trim(), lang: d.lang || "ko", mdbPageId },
                                    });
                                  }}
                                  className="inline-flex items-center gap-1 rounded-md border border-red-500/35 bg-red-500/10 px-2 py-1 text-red-300 transition hover:bg-red-500/20 disabled:opacity-40"
                                >
                                  <Icon name="x" className="h-3 w-3" />
                                  <span>반려</span>
                                </button>
                              )}
                              {canDelete && (
                                <button
                                  type="button"
                                  disabled={busyKey === `delete_content_draft:${d._id}`}
                                  onClick={() =>
                                    runAction("delete_content_draft", d._id, `${d.episodeCode} 심층 리포트 초안 삭제`, {
                                      episodeCode: d.episodeCode,
                                      payload: { contentType: "dossier", lang: d.lang || "ko", mdbPageId },
                                      confirmMessage: `[미발행 초안 삭제]\n${d.title}\n\nSanity에서 이 리포트 초안을 영구 삭제하고 Notion 검수함 항목을 아카이브할까요? (되돌릴 수 없습니다)`,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/[0.03] px-2 py-1 text-white/55 transition hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-40"
                                >
                                  <span>삭제</span>
                                </button>
                              )}
                            </div>
                          </li>
                        );
                      })
                    )}
                  </ul>
                </div>
              )}

              {/* Pillar 2: 위클리 뉴스레터 (3-B-2) */}
              {(contentSubTab === "all" || contentSubTab === "newsletter") && (
                <div className="rounded-xl border border-white/10 bg-[#0B1018] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
                    <div>
                      <h2 className="font-mono text-xs uppercase tracking-wider text-[#60A5FA]">
                        3-B-2 위클리 뉴스레터 v2.0 ({visibleDispatches.length})
                      </h2>
                      <div className="mt-0.5 font-mono text-[10px] text-white/45">
                        목 14:00 자동 조립 · 금 08:05 KST 예약 발행 · Gemini 4 Neon High
                      </div>
                    </div>
                    <a
                      href="https://www.tylerrasch.com/admin/structure/weeklyDispatch"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 whitespace-nowrap font-mono text-[11px] text-white/55 transition hover:text-white hover:underline"
                    >
                      Sanity Studio ↗
                    </a>
                  </div>

                  {/* On-Demand Gemini 4 Neon High Newsletter Generator Bar */}
                  {(() => {
                    const nlCd = getCooldownSecs("trigger_dispatch_assemble", selectedDispatchEpId);
                    return (
                      <div className="mt-3.5 flex flex-wrap items-center gap-2 rounded-lg border border-[#60A5FA]/25 bg-[#60A5FA]/[0.05] p-2.5">
                        <select
                          aria-label="뉴스레터 생성 대상 에피소드 선택"
                          value={selectedDispatchEpId}
                          onChange={(e) => setSelectedDispatchEpId(e.target.value)}
                          className="min-w-0 flex-1 rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 text-xs text-white focus:border-[#60A5FA] focus:outline-none"
                        >
                          <option value="auto">이번 주 최신 에피소드 자동 감지 (권장)</option>
                          {mainEpisodes.map((ep) => (
                            <option key={ep.id} value={ep.id}>
                              {ep.episodeCode ? `${ep.episodeCode} · ` : ""}
                              {ep.title}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          disabled={busyKey === `trigger_dispatch_assemble:${selectedDispatchEpId}` || nlCd > 0}
                          onClick={() => {
                            const chosenEp = mainEpisodes.find((e) => e.id === selectedDispatchEpId);
                            const label = chosenEp
                              ? `${chosenEp.episodeCode || chosenEp.title} 뉴스레터 초안 생성 (Neon High)`
                              : "이번 주 뉴스레터 v2.0 초안 생성 (Neon High)";
                            runAction("trigger_dispatch_assemble", selectedDispatchEpId, label, {
                              episodeCode: chosenEp?.episodeCode || "",
                              confirmMessage: `[위클리 뉴스레터 v2.0 초안 생성 — Gemini 4 Neon High]\n대상: ${
                                chosenEp ? `${chosenEp.episodeCode} ${chosenEp.title}` : "이번 주 최신 에피소드 자동 감지"
                              }\n\nDaily Signal Radar 채택/상위 시그널 + 월·목 에피소드를 조합해 7단 한글 브리프 초안을 생성할까요? (약 25~45초 소요, 자동 발송되지 않음)`,
                            });
                          }}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#60A5FA] px-3 py-1.5 text-xs font-bold text-black transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <span>
                            {busyKey === `trigger_dispatch_assemble:${selectedDispatchEpId}`
                              ? "실행 중..."
                              : nlCd > 0
                              ? `생성 중 ${nlCd}s`
                              : "✨ 뉴스레터 생성"}
                          </span>
                        </button>
                      </div>
                    );
                  })()}

                  <ul className="mt-4 space-y-3">
                    {visibleDispatches.length === 0 ? (
                      <li className="py-8 text-center text-sm text-white/45">표시할 위클리 뉴스레터가 없습니다.</li>
                    ) : (
                      visibleDispatches.map((w) => {
                        const previewHref = buildDispatchUrl(w);
                        const hubEntry = reviewHubMap[w._id];
                        const canSchedule = w.status === "draft" && Boolean(w.reviewToken);
                        const isScheduled = w.status === "scheduled";
                        const isCancelled = w.status === "cancelled";
                        const isPublished = w.status === "published";
                        const canDelete = w.status === "draft" || w.status === "cancelled";
                        const mdbPageId = hubEntry?.mdbPageId || "";
                        const formattedSchedule = w.scheduledFor ? formatKstDateTime(w.scheduledFor) : "일정 미정";
                        return (
                          <li key={w._id} className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-4 transition hover:border-white/15">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDrawerTarget({
                                      type: "dispatch",
                                      id: w._id,
                                      notionReviewUrl: hubEntry?.notionUrl,
                                      mdbPageId,
                                      previewUrl: previewHref,
                                    })
                                  }
                                  className="block text-left text-sm font-semibold leading-snug text-white transition hover:text-[#60A5FA]"
                                >
                                  {w.subject || w._id}
                                </button>
                                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-white/45 tabular-nums">
                                  <span className="text-white/70">{w.episodeCode || "-"}</span>
                                  <span>·</span>
                                  <span>{String(w.lang || "ko").toUpperCase()}</span>
                                  <span>·</span>
                                  <span>예약 {formattedSchedule}</span>
                                  {(w.signalsCount || 0) > 0 && (
                                    <>
                                      <span>·</span>
                                      <span className="text-[#00C361]">
                                        v2.0 (시그널 {w.signalsCount}
                                        {w.hasReceipt ? " · 영수증" : ""}
                                        {(w.watchlistCount || 0) > 0 ? ` · 일정 ${w.watchlistCount}` : ""})
                                      </span>
                                    </>
                                  )}
                                </div>
                                {(w.reviewNote || hubEntry?.reviewNote) && (
                                  <div className="mt-2 rounded border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-white/65">
                                    메모: {w.reviewNote || hubEntry?.reviewNote}
                                  </div>
                                )}
                              </div>
                              <span className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase ${badgeClass(w.status || "")}`}>
                                {w.status || "draft"}
                              </span>
                            </div>
                            <div className="mt-3.5 flex flex-wrap items-center gap-1.5 font-mono text-xs">
                              <button
                                type="button"
                                onClick={() =>
                                  setDrawerTarget({
                                    type: "dispatch",
                                    id: w._id,
                                    notionReviewUrl: hubEntry?.notionUrl,
                                    mdbPageId,
                                    previewUrl: previewHref,
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-md border border-white/20 bg-white/10 px-2.5 py-1 text-white transition hover:bg-white/15"
                              >
                                <Icon name="edit" className="h-3 w-3" />
                                <span>초안 보기 · 수정</span>
                              </button>
                              {previewHref && (
                                <a
                                  href={previewHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-md border border-[#60A5FA]/35 bg-[#60A5FA]/10 px-2.5 py-1 text-[#93C5FD] transition hover:bg-[#60A5FA]/20"
                                >
                                  <Icon name={isPublished ? "globe" : "eye"} className="h-3 w-3" />
                                  <span>{isPublished ? "공개 ↗" : "프리뷰 ↗"}</span>
                                </a>
                              )}
                              {hubEntry?.notionUrl && (
                                <a
                                  href={hubEntry.notionUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-white/75 transition hover:bg-white/15 hover:text-white"
                                >
                                  Notion ↗
                                </a>
                              )}
                              {w.dossierUrl && (
                                <a
                                  href={w.dossierUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 text-white/65 transition hover:border-white/30 hover:text-white"
                                >
                                  리포트 ↗
                                </a>
                              )}
                              {canSchedule && (
                                <button
                                  type="button"
                                  disabled={busyKey === `approve_dispatch_schedule:${w._id}`}
                                  onClick={() =>
                                    runAction(
                                      "approve_dispatch_schedule",
                                      w._id,
                                      `${w.episodeCode} (${String(w.lang).toUpperCase()}) 금 08:05 예약 확정`,
                                      {
                                        episodeCode: w.episodeCode,
                                        token: w.reviewToken,
                                        confirmMessage: `[위클리 뉴스레터 예약 확정]\n${w.subject}\n예약 시각: ${formattedSchedule}\n\n금요일 08:05 KST 자동 게시·배포 예약을 확정할까요?`,
                                      }
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-md border border-[#00C361]/45 bg-[#00C361]/15 px-2.5 py-1 font-semibold text-[#00C361] transition hover:bg-[#00C361]/25 disabled:opacity-40"
                                >
                                  <Icon name="calendar" className="h-3 w-3" />
                                  <span>{busyKey === `approve_dispatch_schedule:${w._id}` ? "예약 중..." : "금 08:05 예약"}</span>
                                </button>
                              )}
                              {(isScheduled || isCancelled) && (
                                <button
                                  type="button"
                                  disabled={busyKey === `reject_or_revert_dispatch:${w._id}`}
                                  onClick={() =>
                                    runAction("reject_or_revert_dispatch", w._id, `${w.episodeCode} 뉴스레터 초안 복구`, {
                                      episodeCode: w.episodeCode,
                                      payload: { targetStatus: "draft", mdbPageId },
                                      confirmMessage: isScheduled
                                        ? `[예약 취소]\n${w.subject}\n\n금요일 08:05 자동 발행 예약을 취소하고 초안(Draft)으로 되돌릴까요?`
                                        : `[초안 복구]\n${w.subject}\n\n반려 상태를 해제하고 초안(Draft)으로 복구할까요?`,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 rounded-md border border-amber-400/35 bg-amber-400/10 px-2 py-1 text-amber-300 transition hover:bg-amber-400/20 disabled:opacity-40"
                                >
                                  <Icon name="rotate" className="h-3 w-3" />
                                  <span>{isScheduled ? "예약 취소" : "초안 복구"}</span>
                                </button>
                              )}
                              {!isPublished && !isCancelled && (
                                <button
                                  type="button"
                                  disabled={busyKey === `reject_or_revert_dispatch:${w._id}`}
                                  onClick={() => {
                                    const note = window.prompt("뉴스레터 반려/취소 사유를 입력하세요 (생략 가능):", "");
                                    if (note === null) return;
                                    runAction("reject_or_revert_dispatch", w._id, `${w.episodeCode} 뉴스레터 반려·취소`, {
                                      episodeCode: w.episodeCode,
                                      payload: { targetStatus: "cancelled", reviewNote: note.trim(), mdbPageId },
                                    });
                                  }}
                                  className="inline-flex items-center gap-1 rounded-md border border-red-500/35 bg-red-500/10 px-2 py-1 text-red-300 transition hover:bg-red-500/20 disabled:opacity-40"
                                >
                                  <Icon name="x" className="h-3 w-3" />
                                  <span>반려</span>
                                </button>
                              )}
                              {canDelete && (
                                <button
                                  type="button"
                                  disabled={busyKey === `delete_content_draft:${w._id}`}
                                  onClick={() =>
                                    runAction("delete_content_draft", w._id, `${w.episodeCode} 뉴스레터 초안 삭제`, {
                                      episodeCode: w.episodeCode,
                                      payload: { contentType: "dispatch", lang: w.lang || "ko", mdbPageId },
                                      confirmMessage: `[미발행 초안 삭제]\n${w.subject}\n\nSanity에서 이 뉴스레터 초안을 영구 삭제하고 Notion 검수함 항목을 아카이브할까요? (되돌릴 수 없습니다)`,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/[0.03] px-2 py-1 text-white/55 transition hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-40"
                                >
                                  <span>삭제</span>
                                </button>
                              )}
                            </div>
                          </li>
                        );
                      })
                    )}
                  </ul>
                </div>
              )}

              {/* Pillar 3: 보도자료 · PR (KO/EN) */}
              {(contentSubTab === "all" || contentSubTab === "press") && (
                <div className="rounded-xl border border-white/10 bg-[#0B1018] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
                    <div>
                      <h2 className="font-mono text-xs uppercase tracking-wider text-purple-300">
                        보도자료 · PR ({visiblePress.length})
                      </h2>
                      <div className="mt-0.5 font-mono text-[10px] text-white/45">
                        국문 · 영문 뉴스룸 배포 · Gemini 4 Neon High · AI 부분 수정
                      </div>
                    </div>
                    <a
                      href="https://www.tylerrasch.com/admin/structure/pressRelease"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 whitespace-nowrap font-mono text-[11px] text-white/55 transition hover:text-white hover:underline"
                    >
                      Sanity Studio ↗
                    </a>
                  </div>

                  {/* On-Demand Press Release (KO/EN) Generator Bar */}
                  {(() => {
                    const pressAction =
                      selectedPressLang === "ko"
                        ? "trigger_press_gen_ko"
                        : selectedPressLang === "en"
                        ? "trigger_press_gen_en"
                        : "trigger_press_gen";
                    const prCd = getCooldownSecs(pressAction, selectedPressEpId);
                    const langLabel =
                      selectedPressLang === "ko" ? "KO만" : selectedPressLang === "en" ? "EN만" : "KO+EN";
                    return (
                      <div className="mt-3.5 flex flex-wrap items-center gap-2 rounded-lg border border-purple-400/25 bg-purple-500/[0.06] p-2.5">
                        <select
                          aria-label="보도자료 생성 대상 에피소드 선택"
                          value={selectedPressEpId}
                          onChange={(e) => setSelectedPressEpId(e.target.value)}
                          className="min-w-0 flex-1 rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 text-xs text-white focus:border-purple-400 focus:outline-none"
                        >
                          <option value="auto">최신 에피소드 자동 감지</option>
                          {mainEpisodes.map((ep) => (
                            <option key={ep.id} value={ep.id}>
                              {ep.episodeCode ? `${ep.episodeCode} · ` : ""}
                              {ep.title}
                            </option>
                          ))}
                        </select>
                        <select
                          aria-label="보도자료 생성 언어 선택"
                          value={selectedPressLang}
                          onChange={(e) => setSelectedPressLang(e.target.value as "both" | "ko" | "en")}
                          className="rounded-md border border-white/15 bg-[#0D1420] px-2 py-1.5 font-mono text-xs text-white focus:border-purple-400 focus:outline-none"
                        >
                          <option value="both">KO+EN</option>
                          <option value="ko">KO만</option>
                          <option value="en">EN만</option>
                        </select>
                        <button
                          type="button"
                          disabled={busyKey === `${pressAction}:${selectedPressEpId}` || prCd > 0}
                          onClick={() => {
                            const chosenEp = mainEpisodes.find((e) => e.id === selectedPressEpId);
                            const label = chosenEp
                              ? `${chosenEp.episodeCode || chosenEp.title} 보도자료(${langLabel}) 생성`
                              : `최신 에피소드 보도자료(${langLabel}) 생성`;
                            runAction(pressAction, selectedPressEpId, label, {
                              episodeCode: chosenEp?.episodeCode || "",
                              confirmMessage: `[보도자료(PR) 초안 생성 — Gemini 4 Neon High]\n대상: ${
                                chosenEp ? `${chosenEp.episodeCode} ${chosenEp.title}` : "최신 에피소드 자동 감지"
                              }\n언어: ${langLabel}\n\nPhase 6/7 대본 기반으로 언론 배포용 보도자료 초안을 생성할까요? (약 25~45초 소요, 자동 공개·배포되지 않음)`,
                            });
                          }}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-purple-400 px-3 py-1.5 text-xs font-bold text-black transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <span>
                            {busyKey === `${pressAction}:${selectedPressEpId}`
                              ? "실행 중..."
                              : prCd > 0
                              ? `생성 중 ${prCd}s`
                              : "✨ 보도자료 생성"}
                          </span>
                        </button>
                      </div>
                    );
                  })()}

                  <ul className="mt-4 space-y-3">
                    {visiblePress.length === 0 ? (
                      <li className="py-8 text-center text-sm text-white/45">표시할 보도자료가 없습니다.</li>
                    ) : (
                      visiblePress.map((p) => {
                        const previewHref = buildPressUrl(p);
                        const hubEntry = reviewHubMap[p._id];
                        const isDraft = p.status === "draft";
                        const isCancelled = p.status === "cancelled";
                        const isPublished = p.status === "published";
                        const canDelete = isDraft || isCancelled;
                        const mdbPageId = p.notionPageId || hubEntry?.mdbPageId || "";
                        const langUpper = String(p.lang || "ko").toUpperCase();
                        return (
                          <li key={p._id} className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-4 transition hover:border-white/15">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDrawerTarget({
                                      type: "press",
                                      id: p._id,
                                      notionReviewUrl: hubEntry?.notionUrl,
                                      mdbPageId,
                                      previewUrl: previewHref,
                                    })
                                  }
                                  className="block text-left text-sm font-semibold leading-snug text-white transition hover:text-purple-300"
                                >
                                  {p.title || p._id}
                                </button>
                                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-white/45 tabular-nums">
                                  <span className="text-white/70">{p.episodeCode || "PR"}</span>
                                  <span>·</span>
                                  <span className="text-purple-300">{langUpper}</span>
                                  {p.date && (
                                    <>
                                      <span>·</span>
                                      <span>{formatCompactDate(p.date)}</span>
                                    </>
                                  )}
                                  {p._updatedAt && (
                                    <>
                                      <span>·</span>
                                      <span>수정 {formatCompactDate(p._updatedAt)}</span>
                                    </>
                                  )}
                                </div>
                                {(p.reviewNote || hubEntry?.reviewNote) && (
                                  <div className="mt-2 rounded border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-white/65">
                                    메모: {p.reviewNote || hubEntry?.reviewNote}
                                  </div>
                                )}
                              </div>
                              <span className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase ${badgeClass(p.status || "published")}`}>
                                {p.status || "published"}
                              </span>
                            </div>
                            <div className="mt-3.5 flex flex-wrap items-center gap-1.5 font-mono text-xs">
                              <button
                                type="button"
                                onClick={() =>
                                  setDrawerTarget({
                                    type: "press",
                                    id: p._id,
                                    notionReviewUrl: hubEntry?.notionUrl,
                                    mdbPageId,
                                    previewUrl: previewHref,
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-md border border-white/20 bg-white/10 px-2.5 py-1 text-white transition hover:bg-white/15"
                              >
                                <Icon name="edit" className="h-3 w-3" />
                                <span>{isPublished ? "내용 보기" : "초안 보기 · 수정"}</span>
                              </button>
                              {previewHref && (
                                <a
                                  href={previewHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-md border border-purple-400/35 bg-purple-500/10 px-2.5 py-1 text-purple-200 transition hover:bg-purple-500/20"
                                >
                                  <Icon name={isPublished ? "globe" : "eye"} className="h-3 w-3" />
                                  <span>{isPublished ? "뉴스룸 ↗" : "프리뷰 ↗"}</span>
                                </a>
                              )}
                              {hubEntry?.notionUrl && (
                                <a
                                  href={hubEntry.notionUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-white/75 transition hover:bg-white/15 hover:text-white"
                                >
                                  Notion ↗
                                </a>
                              )}
                              {p.youtubeUrl && (
                                <a
                                  href={p.youtubeUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-md border border-red-400/35 bg-red-400/10 px-2 py-1 text-red-300 transition hover:bg-red-400/20"
                                >
                                  YouTube ↗
                                </a>
                              )}
                              {isDraft && (
                                <button
                                  type="button"
                                  disabled={busyKey === `publish_press_release:${p._id}`}
                                  onClick={() =>
                                    runAction(
                                      "publish_press_release",
                                      p._id,
                                      `${p.episodeCode || "PR"} (${langUpper}) 보도자료 뉴스룸 발행`,
                                      {
                                        episodeCode: p.episodeCode,
                                        payload: { lang: p.lang || "ko", mdbPageId },
                                        confirmMessage: `[보도자료 승인 · 1BWS 뉴스룸 발행]\n${p.title}\n\n원빅월드쇼 공식 뉴스룸(onebigworldshow.com/${p.lang || "ko"}/press)에 즉시 공개 게시하고 Notion MDB/검수함을 발행 완료로 동기화할까요?`,
                                      }
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-md border border-[#00C361]/45 bg-[#00C361]/15 px-2.5 py-1 font-semibold text-[#00C361] transition hover:bg-[#00C361]/25 disabled:opacity-40"
                                >
                                  <Icon name="check" className="h-3 w-3" />
                                  <span>{busyKey === `publish_press_release:${p._id}` ? "발행 중..." : "승인 · 발행"}</span>
                                </button>
                              )}
                              {isCancelled && (
                                <button
                                  type="button"
                                  disabled={busyKey === `reject_or_revert_press:${p._id}`}
                                  onClick={() =>
                                    runAction("reject_or_revert_press", p._id, `${p.episodeCode || "PR"} 보도자료 초안 복구`, {
                                      episodeCode: p.episodeCode,
                                      payload: { targetStatus: "draft", lang: p.lang || "ko", mdbPageId },
                                      confirmMessage: `[초안 복구]\n${p.title}\n\n반려 상태를 해제하고 초안(Draft)으로 복구할까요?`,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 rounded-md border border-amber-400/35 bg-amber-400/10 px-2 py-1 text-amber-300 transition hover:bg-amber-400/20 disabled:opacity-40"
                                >
                                  <Icon name="rotate" className="h-3 w-3" />
                                  <span>초안 복구</span>
                                </button>
                              )}
                              {isDraft && (
                                <button
                                  type="button"
                                  disabled={busyKey === `reject_or_revert_press:${p._id}`}
                                  onClick={() => {
                                    const note = window.prompt("보도자료 반려/취소 사유를 입력하세요 (생략 가능):", "");
                                    if (note === null) return;
                                    runAction("reject_or_revert_press", p._id, `${p.episodeCode || "PR"} 보도자료 반려·취소`, {
                                      episodeCode: p.episodeCode,
                                      payload: { targetStatus: "cancelled", reviewNote: note.trim(), lang: p.lang || "ko", mdbPageId },
                                    });
                                  }}
                                  className="inline-flex items-center gap-1 rounded-md border border-red-500/35 bg-red-500/10 px-2 py-1 text-red-300 transition hover:bg-red-500/20 disabled:opacity-40"
                                >
                                  <Icon name="x" className="h-3 w-3" />
                                  <span>반려</span>
                                </button>
                              )}
                              {canDelete && (
                                <button
                                  type="button"
                                  disabled={busyKey === `delete_content_draft:${p._id}`}
                                  onClick={() =>
                                    runAction("delete_content_draft", p._id, `${p.episodeCode || "PR"} (${langUpper}) 보도자료 초안 삭제`, {
                                      episodeCode: p.episodeCode,
                                      payload: { contentType: "press", lang: p.lang || "ko", mdbPageId },
                                      confirmMessage: `[미발행 보도자료 초안 삭제]\n${p.title}\n\nSanity에서 이 보도자료 초안을 영구 삭제하고 Notion 검수함 항목을 아카이브할까요? (되돌릴 수 없습니다)`,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/[0.03] px-2 py-1 text-white/55 transition hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-40"
                                >
                                  <span>삭제</span>
                                </button>
                              )}
                            </div>
                          </li>
                        );
                      })
                    )}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 5: Audience & Membership Core (Anonymized Aggregates) */}
        {tab === "audience" && <OpsAudiencePanel />}
      </div>

      {/* Unified Slide-Over Review & Inline Editor Drawer */}
      <OpsDraftDrawer
        target={drawerTarget}
        actorEmail={data?.actorEmail || actorEmail}
        onClose={() => setDrawerTarget(null)}
        onExecuteAction={runAction}
        onRefresh={loadSummary}
      />
    </div>
  );
}
