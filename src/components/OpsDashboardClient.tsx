"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";

type EpisodeRow = {
  id: string;
  episodeCode: string;
  epNum?: number;
  isMainEpisode?: boolean;
  isPodcast?: boolean;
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
  partnerDraft: string;
  canvaCardNewsUrl: string;
  youtubeVideoId: string;
  publishedVideoUrl?: string;
  phase2Url: string;
  phase7Url: string;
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
  notionUrl: string;
  createdAt?: string;
};

type SanityDossierRow = {
  _id: string;
  episodeCode?: string;
  dossierNo?: string;
  lang?: string;
  status?: string;
  title?: string;
  slug?: { current?: string };
  reviewToken?: string;
  previewToken?: string;
  linkedYoutubeId?: string;
  publishedAt?: string;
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
  dossierUrl?: string;
  _updatedAt?: string;
};

type SummaryResponse = {
  ok: boolean;
  actorEmail: string;
  fetchedAt: string;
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
    error?: string;
  };
  sanity: {
    dossiers?: SanityDossierRow[];
    dispatches?: SanityDispatchRow[];
    pressCount?: number;
    error?: string;
  };
};

type ToastState = {
  kind: "success" | "warn" | "error";
  text: string;
} | null;

const NOTION_OUTBOX_DB_URL = "https://app.notion.com/p/42e7f3e9fea781cb873fe001776ddc5b";
const NOTION_TASKS_DB_URL = "https://app.notion.com/p/4257f3e9fea7816a91fbe2bbef42ed9f";
const NOTION_MDB_URL = "https://app.notion.com/p/5f27f3e9fea7839f9816814aaea2f9ca";

function badgeClass(status: string) {
  const s = (status || "").toLowerCase();
  if (["published", "sent", "booked", "발송 완료", "완료 (done)", "게시 완료", "예약완료"].some((k) => s.includes(k))) {
    return "border-[#00C361]/40 bg-[#00C361]/15 text-[#00C361]";
  }
  if (["unlisted", "scheduled", "drafts ready", "draft 승인 대기", "승인 대기", "촬영완료", "편집중"].some((k) => s.includes(k))) {
    return "border-[#F4C542]/40 bg-[#F4C542]/15 text-[#F4C542]";
  }
  if (["draft", "리서치 중", "진행 중", "검토 중", "초안 대기", "촬영 예정", "이번 촬영"].some((k) => s.includes(k))) {
    return "border-[#FF7F24]/40 bg-[#FF7F24]/15 text-[#FF7F24]";
  }
  if (["실패", "error", "무산"].some((k) => s.includes(k))) {
    return "border-red-500/40 bg-red-500/15 text-red-400";
  }
  return "border-white/15 bg-white/5 text-white/55";
}

function normalizeTaskOutputLink(url: string): { href: string; label: string } | null {
  const clean = (url || "").trim();
  if (!clean) return null;
  if (clean.includes("mail.google.com/mail/u/0/#drafts")) {
    return {
      href: "https://mail.google.com/mail/?authuser=intern@tylerrasch.com#drafts",
      label: "Gmail(intern@) ↗",
    };
  }
  if (clean.includes("notion.com") || clean.includes("notion.so")) {
    return { href: clean, label: "Outbox 초안 ↗" };
  }
  return { href: clean, label: "결과물 ↗" };
}

function buildDossierUrl(d: SanityDossierRow): string {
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
    already_sent_idempotent: "이미 발송 완료된 이메일입니다 (중복 발송 차단).",
    missing_valid_to_email: "수신자 이메일(To Email)이 비어 있거나 형식이 올바르지 않습니다. Notion에서 입력 후 다시 시도해 주세요.",
    daily_cap_25_reached: "오늘 일일 발송 상한(25통)에 도달해 발송이 보류되었습니다.",
    empty_body: "Notion 이메일 본문이 비어 있습니다.",
    page_not_found: "해당 Notion Outbox 페이지를 찾을 수 없습니다.",
  };
  return map[reason] || `실행이 건너뛰어졌습니다 (${reason}).`;
}

function formatShortTime(iso?: string): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString("ko-KR", {
      timeZone: "Asia/Seoul",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return "";
  }
}

export function OpsDashboardClient({ actorEmail }: { actorEmail: string }) {
  const [tab, setTab] = useState<"queue" | "outbox" | "episodes" | "dispatch">("queue");
  const [taskOwnerFilter, setTaskOwnerFilter] = useState<string>("전체");
  const [outboxOwnerFilter, setOutboxOwnerFilter] = useState<string>("전체");
  const [epScope, setEpScope] = useState<"main" | "podcast" | "all">("main");
  const [epSearch, setEpSearch] = useState<string>("");
  const [data, setData] = useState<SummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState>(null);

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

  async function runAction(
    action: string,
    targetId: string,
    label: string,
    extra?: { episodeCode?: string; token?: string; confirmMessage?: string }
  ) {
    if (extra?.confirmMessage && !window.confirm(extra.confirmMessage)) {
      return;
    }
    const key = `${action}:${targetId}`;
    setBusyKey(key);
    setToast(null);
    try {
      const r = await fetch("/api/ops/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          targetId,
          episodeCode: extra?.episodeCode || "",
          token: extra?.token || "",
        }),
      });
      const j = await r.json().catch(() => ({ ok: r.ok }));
      if (!r.ok || !j.ok) {
        setToast({
          kind: "error",
          text: `실행 실패 (HTTP ${r.status}): ${j.error || j.message || "요청이 거부되었습니다."}`,
        });
      } else if (j.skipped) {
        setToast({
          kind: "warn",
          text: `⚠️ ${label}: ${humanizeSkipReason(String(j.reason || "skipped"))}`,
        });
      } else {
        setToast({
          kind: "success",
          text: `✅ ${label} 실행 완료 (#z_automation-logs에 감사 로그 기록됨)`,
        });
        setTimeout(loadSummary, 1600);
      }
    } catch (e: any) {
      setToast({ kind: "error", text: `요청 오류: ${e?.message || e}` });
    } finally {
      setBusyKey(null);
    }
  }

  const counts = data?.n8n?.counts;
  const episodes = data?.n8n?.episodes || [];
  const tasks = data?.n8n?.tasks || [];
  const outbox = data?.n8n?.outbox || [];
  const dossiers = data?.sanity?.dossiers || [];
  const dispatches = data?.sanity?.dispatches || [];

  const filteredTasks = useMemo(
    () => (taskOwnerFilter === "전체" ? tasks : tasks.filter((t) => t.assignee === taskOwnerFilter)),
    [tasks, taskOwnerFilter]
  );

  const filteredOutbox = useMemo(
    () => (outboxOwnerFilter === "전체" ? outbox : outbox.filter((o) => o.owner === outboxOwnerFilter)),
    [outbox, outboxOwnerFilter]
  );

  const mainEpisodes = useMemo(() => episodes.filter((e) => e.isMainEpisode), [episodes]);
  const podcastEpisodes = useMemo(() => episodes.filter((e) => e.isPodcast), [episodes]);

  const filteredEpisodes = useMemo(() => {
    const base =
      epScope === "main" ? mainEpisodes : epScope === "podcast" ? podcastEpisodes : episodes;
    const q = epSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (ep) =>
        ep.title.toLowerCase().includes(q) ||
        ep.episodeCode.toLowerCase().includes(q) ||
        (ep.mdbStatus || "").toLowerCase().includes(q)
    );
  }, [episodes, mainEpisodes, podcastEpisodes, epScope, epSearch]);

  const backendWarnings: string[] = [];
  if (data && !data.n8n?.ok) {
    backendWarnings.push(`n8n 데이터 연동 오류: ${data.n8n?.error || "응답 없음"}`);
  }
  if (data?.sanity?.error) {
    backendWarnings.push(`Sanity 연동 오류: ${data.sanity.error}`);
  }

  return (
    <div className="min-h-screen bg-[#06090F] text-[#F4F4F4] px-4 py-7 md:px-8">
      <div className="mx-auto max-w-[1360px]">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#00C361]">
              ONE BIG WORLD SHOW // OPS DASHBOARD
            </div>
            <h1 className="mt-1 flex flex-wrap items-baseline gap-2.5 text-2xl font-bold tracking-tight text-white md:text-3xl">
              <span>1BWS Ops Dashboard</span>
              <span className="font-mono text-xs font-normal text-white/45 md:text-sm">ops.onebigworldshow.com</span>
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="https://www.onebigworldshow.com"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-white/70 hover:bg-white/10 hover:text-white"
            >
              웹사이트 ↗
            </a>
            <a
              href={NOTION_MDB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-white/70 hover:bg-white/10 hover:text-white"
            >
              Notion MDB ↗
            </a>
            <span className="rounded-full border border-[#00C361]/40 bg-[#00C361]/10 px-3 py-1 font-mono text-xs text-[#00C361]">
              {data?.actorEmail || actorEmail}
            </span>
            <button
              onClick={loadSummary}
              disabled={loading}
              className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/10 disabled:opacity-50"
            >
              {loading ? "동기화 중..." : `↻ 새로고침${data?.fetchedAt ? ` (${formatShortTime(data.fetchedAt)})` : ""}`}
            </button>
          </div>
        </header>

        {/* Backend Error Banner */}
        {backendWarnings.length > 0 && (
          <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {backendWarnings.map((w) => (
              <div key={w}>🚨 {w}</div>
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
            <button onClick={() => setToast(null)} className="text-xs opacity-60 hover:opacity-100">
              닫기 ✕
            </button>
          </div>
        )}

        {/* Interactive KPI Row */}
        <section className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">
          {[
            { label: "본편 에피소드 (MDB)", value: counts?.episodes ?? mainEpisodes.length, accent: "text-white", target: "episodes" as const },
            { label: "미완료 팀 태스크", value: counts?.openTasks ?? tasks.length, accent: "text-[#FF7F24]", target: "queue" as const },
            { label: "대기 Email Outbox", value: counts?.pendingOutbox ?? outbox.length, accent: "text-[#F4C542]", target: "outbox" as const },
            { label: "심층 리포트 (Dossier)", value: dossiers.length, accent: "text-[#00C361]", target: "dispatch" as const },
            { label: "위클리 뉴스레터", value: dispatches.length, accent: "text-[#60A5FA]", target: "dispatch" as const },
          ].map((k) => (
            <button
              key={k.label}
              type="button"
              onClick={() => setTab(k.target)}
              className={`rounded-xl border p-4 text-left transition ${
                tab === k.target
                  ? "border-[#00C361]/45 bg-[#0F1724]"
                  : "border-white/10 bg-[#0C121C] hover:border-white/25"
              }`}
            >
              <div className="font-mono text-[11px] text-white/55">{k.label}</div>
              <div className={`mt-1.5 font-mono text-2xl font-bold ${k.accent}`}>{loading && !data ? "…" : k.value}</div>
            </button>
          ))}
        </section>

        {/* 4-Tab Switcher */}
        <nav className="mt-6 flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {[
            { id: "queue", label: `📊 승인 · 태스크 큐 (${tasks.length})` },
            { id: "outbox", label: `📨 Email Outbox (${counts?.pendingOutbox ?? outbox.length})` },
            { id: "episodes", label: `🎬 에피소드 상세 맵 (${mainEpisodes.length})` },
            { id: "dispatch", label: `📬 Dossier · 뉴스레터 (${dossiers.length + dispatches.length})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                tab === t.id
                  ? "bg-[#00C361] text-black"
                  : "border border-white/10 bg-white/5 text-white/75 hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {/* TAB 1: Approval & Task Queue */}
        {tab === "queue" && (
          <section className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {["전체", "서영욱", "허인하", "김재만"].map((o) => (
                  <button
                    key={o}
                    onClick={() => setTaskOwnerFilter(o)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      taskOwnerFilter === o
                        ? "bg-white text-black"
                        : "border border-white/15 bg-white/5 text-white/75 hover:bg-white/10"
                    }`}
                  >
                    {o === "전체" ? `전체 (${tasks.length})` : `@${o} (${counts?.tasksByOwner?.[o] ?? tasks.filter((x) => x.assignee === o).length})`}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
                <a
                  href={NOTION_TASKS_DB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/65 hover:text-white hover:underline"
                >
                  Notion Team Tasks DB ↗
                </a>
                <a
                  href={NOTION_OUTBOX_DB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#00C361] hover:underline"
                >
                  📨 Notion Email Outbox ↗
                </a>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0B1018]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 font-mono text-xs uppercase text-white/50">
                  <tr>
                    <th className="w-[140px] min-w-[140px] whitespace-nowrap px-4 py-3">담당자</th>
                    <th className="min-w-[320px] px-4 py-3">태스크</th>
                    <th className="w-[210px] min-w-[190px] whitespace-nowrap px-4 py-3">트랙 / 유형</th>
                    <th className="w-[185px] min-w-[175px] whitespace-nowrap px-4 py-3">상태</th>
                    <th className="w-[200px] min-w-[190px] whitespace-nowrap px-4 py-3">바로가기</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredTasks.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-white/45">
                        {loading ? "Notion 태스크 불러오는 중..." : "열려 있는 승인·검수 태스크가 없습니다."}
                      </td>
                    </tr>
                  ) : (
                    filteredTasks.map((t) => {
                      const outLink = normalizeTaskOutputLink(t.outputLink);
                      return (
                        <tr key={t.id} className="hover:bg-white/[0.025]">
                          <td className="w-[140px] min-w-[140px] whitespace-nowrap px-4 py-3.5 align-top font-semibold text-white">
                            <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs">
                              @{t.assignee || "미배정"}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 align-top text-white/90">
                            <div className="font-medium leading-snug">{t.title}</div>
                            {t.idempotencyKey && (
                              <span className="mt-1 inline-block font-mono text-[11px] text-white/35">
                                {t.idempotencyKey}
                              </span>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-top text-xs text-white/70">
                            <div>{t.stage || "-"}</div>
                            <div className="mt-0.5 text-white/40">{t.actionType || "-"}</div>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-top">
                            <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs ${badgeClass(t.status)}`}>
                              {t.status || "-"}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-top font-mono text-xs">
                            <div className="flex flex-wrap items-center gap-2">
                              {outLink && (
                                <a
                                  href={outLink.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded border border-[#60A5FA]/35 bg-[#60A5FA]/10 px-2 py-1 text-[#93C5FD] hover:bg-[#60A5FA]/20"
                                >
                                  {outLink.label}
                                </a>
                              )}
                              {t.notionUrl && (
                                <a
                                  href={t.notionUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded border border-white/15 bg-white/5 px-2 py-1 text-white/75 hover:bg-white/15 hover:text-white"
                                >
                                  Notion ↗
                                </a>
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

        {/* TAB 2: Email Outbox (Notion Mode A) */}
        {tab === "outbox" && (
          <section className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {["전체", "허인하", "서영욱"].map((o) => (
                  <button
                    key={o}
                    onClick={() => setOutboxOwnerFilter(o)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      outboxOwnerFilter === o
                        ? "bg-white text-black"
                        : "border border-white/15 bg-white/5 text-white/75 hover:bg-white/10"
                    }`}
                  >
                    {o === "전체" ? `전체 (${outbox.length})` : `@${o} (${outbox.filter((x) => x.owner === o).length})`}
                  </button>
                ))}
              </div>
              <a
                href={NOTION_OUTBOX_DB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-[#00C361] hover:underline"
              >
                Notion 📨 Email Outbox DB 전체 열기 ↗
              </a>
            </div>

            <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0B1018]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 font-mono text-xs uppercase text-white/50">
                  <tr>
                    <th className="w-[155px] min-w-[155px] whitespace-nowrap px-4 py-3">담당 / 유형</th>
                    <th className="min-w-[320px] px-4 py-3">제목 & 수신자</th>
                    <th className="w-[175px] min-w-[165px] whitespace-nowrap px-4 py-3">상태</th>
                    <th className="w-[240px] min-w-[230px] whitespace-nowrap px-4 py-3">액션 (Mode A · 일 25통 상한)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredOutbox.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-10 text-center text-white/50">
                        <div className="font-medium text-white/75">대기 중인 Email Outbox 항목이 없습니다.</div>
                        <div className="mt-1.5 text-xs text-white/45">
                          Track A 협업 제안 또는 Outbox 초안이 생성되면 여기와 Notion Email Outbox DB에 자동 표시됩니다.
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredOutbox.map((o) => {
                      const canSend =
                        Boolean(o.toEmail) &&
                        !o.gmailMessageId &&
                        o.status !== "발송 완료 (Sent)" &&
                        o.status !== "보류 (Hold)";
                      return (
                        <tr key={o.id} className="hover:bg-white/[0.025]">
                          <td className="w-[155px] min-w-[155px] whitespace-nowrap px-4 py-3.5 align-top">
                            <div className="font-mono text-xs font-semibold text-white">
                              @{o.owner || "미배정"} · {o.language || "KO"}
                            </div>
                            <div className="mt-1 text-xs text-white/50">{o.category || "-"}</div>
                            {o.episode && <div className="mt-0.5 font-mono text-[11px] text-[#00C361]">{o.episode}</div>}
                          </td>
                          <td className="px-4 py-3.5 align-top">
                            <div className="font-medium text-white">{o.subject}</div>
                            <div className="mt-1 font-mono text-xs text-white/55">
                              To: {o.toEmail || "(이메일 미입력 — Notion에서 입력 필요)"} · From: {o.fromEmail}
                            </div>
                            {o.attachedUrl && (
                              <a
                                href={o.attachedUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-block font-mono text-[11px] text-[#60A5FA] hover:underline"
                              >
                                첨부 Unlisted 링크 확인 ↗
                              </a>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-top">
                            <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs ${badgeClass(o.status)}`}>
                              {o.status || "초안 대기"}
                            </span>
                            {o.sentAt && (
                              <div className="mt-1 font-mono text-[11px] text-white/40">
                                {o.sentAt.slice(0, 16).replace("T", " ")}
                              </div>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-top">
                            <div className="flex flex-wrap gap-2">
                              {o.notionUrl && (
                                <a
                                  href={o.notionUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-white/85 hover:bg-white/10"
                                >
                                  Notion 본문 수정 ↗
                                </a>
                              )}
                              <button
                                disabled={!canSend || busyKey === `send_outbox_email:${o.id}`}
                                title={!o.toEmail ? "Notion에서 To Email을 먼저 입력해 주세요" : "Notion 최신 본문으로 즉시 발송"}
                                onClick={() =>
                                  runAction("send_outbox_email", o.id, `${o.episode || o.recipientName} 이메일 발송`, {
                                    episodeCode: o.episode || o.recipientName,
                                    confirmMessage: `[Mode A 실제 발송 확인]\n수신자: ${o.toEmail}\n발신자: ${o.fromEmail}\n제목: ${o.subject}\n\nNotion의 최신 본문으로 지금 즉시 발송할까요?`,
                                  })
                                }
                                className="rounded-md border border-[#00C361]/40 bg-[#00C361]/15 px-2.5 py-1 text-xs font-semibold text-[#00C361] hover:bg-[#00C361]/25 disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                {busyKey === `send_outbox_email:${o.id}` ? "발송 중..." : "📨 승인 & 발송"}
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

        {/* TAB 3: Episode Detail Map & 1-Click Safe Actions */}
        {tab === "episodes" && (
          <section className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: "main" as const, label: `본편만 (${mainEpisodes.length})` },
                  { id: "podcast" as const, label: `팟캐스트 POD (${podcastEpisodes.length})` },
                  { id: "all" as const, label: `전체 MDB (${episodes.length})` },
                ].map((s) => (
                  <button
                    key={s.id}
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
              </div>
              <input
                type="search"
                value={epSearch}
                onChange={(e) => setEpSearch(e.target.value)}
                placeholder="EP 번호 · 제목 · 상태 검색..."
                className="w-full rounded-lg border border-white/15 bg-[#0C121C] px-3 py-1.5 text-xs text-white placeholder:text-white/35 focus:border-[#00C361] focus:outline-none sm:w-64"
              />
            </div>

            <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0B1018]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 font-mono text-xs uppercase text-white/50">
                  <tr>
                    <th className="min-w-[330px] px-4 py-3">에피소드 & 문서 링크</th>
                    <th className="w-[155px] min-w-[145px] whitespace-nowrap px-4 py-3">진행 상태</th>
                    <th className="w-[195px] min-w-[185px] whitespace-nowrap px-4 py-3">3-B-1 Dossier (클릭 열람)</th>
                    <th className="w-[145px] min-w-[135px] whitespace-nowrap px-4 py-3">Track A B2B</th>
                    <th className="w-[260px] min-w-[250px] whitespace-nowrap px-4 py-3">원클릭 파이프라인</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredEpisodes.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-white/45">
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
                      const ytHref = ep.publishedVideoUrl
                        ? ep.publishedVideoUrl
                        : ep.youtubeVideoId
                        ? `https://www.youtube.com/watch?v=${encodeURIComponent(ep.youtubeVideoId)}`
                        : "";
                      const deckHref =
                        ep.isMainEpisode && ep.episodeCode
                          ? `https://www.onebigworldshow.com/1BWS_${ep.episodeCode}`
                          : "";
                      return (
                        <tr key={ep.id} className="hover:bg-white/[0.025]">
                          <td className="px-4 py-3.5 align-top">
                            <div className="font-semibold leading-snug text-white">{ep.title}</div>
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px]">
                              {ep.notionUrl && (
                                <a href={ep.notionUrl} target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-white hover:underline">
                                  Notion ↗
                                </a>
                              )}
                              {ep.driveUrl && (
                                <a href={ep.driveUrl} target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-white hover:underline">
                                  Drive ↗
                                </a>
                              )}
                              {ep.phase7Url && (
                                <a href={ep.phase7Url} target="_blank" rel="noopener noreferrer" className="text-[#00C361] hover:underline">
                                  Phase 7 ↗
                                </a>
                              )}
                              {ep.phase2Url && (
                                <a href={ep.phase2Url} target="_blank" rel="noopener noreferrer" className="text-white/55 hover:text-white hover:underline">
                                  Phase 2 ↗
                                </a>
                              )}
                              {deckHref && (
                                <a href={deckHref} target="_blank" rel="noopener noreferrer" className="text-[#60A5FA] hover:underline">
                                  Deck ↗
                                </a>
                              )}
                              {ep.canvaCardNewsUrl && (
                                <a href={ep.canvaCardNewsUrl} target="_blank" rel="noopener noreferrer" className="text-[#F4C542] hover:underline">
                                  Canva ↗
                                </a>
                              )}
                              {ytHref && (
                                <a href={ytHref} target="_blank" rel="noopener noreferrer" className="text-red-400 hover:underline">
                                  YouTube ↗
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-top text-xs">
                            <span className={`inline-block rounded-full border px-2.5 py-0.5 ${badgeClass(ep.mdbStatus || "")}`}>
                              {ep.mdbStatus || "미정"}
                            </span>
                            <div className="mt-1.5 font-mono text-[11px] text-white/45">
                              {ep.onAirDate ? `On Air: ${ep.onAirDate}` : ep.stage25Locked ? "🔒 대본 확정" : "일정 미정"}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-top">
                            <div className="flex flex-wrap gap-1.5">
                              {ep.dossierUrlKo ? (
                                <a
                                  href={ep.dossierUrlKo}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`rounded-full border px-2.5 py-0.5 text-xs hover:brightness-125 ${badgeClass(ep.dossierStatusKo)}`}
                                >
                                  KO: {ep.dossierStatusKo || "열기"} ↗
                                </a>
                              ) : (
                                <span className={`rounded-full border px-2.5 py-0.5 text-xs ${badgeClass(ep.dossierStatusKo)}`}>
                                  KO: {ep.dossierStatusKo || "-"}
                                </span>
                              )}
                              {ep.dossierUrlEn ? (
                                <a
                                  href={ep.dossierUrlEn}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`rounded-full border px-2.5 py-0.5 text-xs hover:brightness-125 ${badgeClass(ep.dossierStatusEn)}`}
                                >
                                  EN: {ep.dossierStatusEn || "열기"} ↗
                                </a>
                              ) : (
                                <span className={`rounded-full border px-2.5 py-0.5 text-xs ${badgeClass(ep.dossierStatusEn)}`}>
                                  EN: {ep.dossierStatusEn || "-"}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-top">
                            <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs ${badgeClass(ep.partnerDraft)}`}>
                              {ep.partnerDraft || "대기"}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-top">
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                disabled={!ep.phase7Url || busyKey === `trigger_dossier_gen:${ep.id}`}
                                title={!ep.phase7Url ? "Phase 7 대본 링크가 MDB에 먼저 등록되어야 합니다" : "KO·EN 심층 리포트(Dossier) 초안 생성"}
                                onClick={() =>
                                  runAction("trigger_dossier_gen", ep.id, `${ep.episodeCode || ep.title} 3-B-1 심층 리포트 생성`, {
                                    episodeCode: ep.episodeCode,
                                    confirmMessage: `[3-B-1 심층 리포트 생성]\n${ep.title}\n\nKO·EN 심층 리포트(Tier 1 Gemini 4 Neon High) 초안을 생성할까요?`,
                                  })
                                }
                                className="rounded border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-30"
                              >
                                {busyKey === `trigger_dossier_gen:${ep.id}` ? "실행 중..." : "Dossier 생성"}
                              </button>
                              <button
                                disabled={!ep.phase7Url || !canRunTrackA || busyKey === `trigger_tracka_pitch:${ep.id}`}
                                title={
                                  !canRunTrackA
                                    ? "Dossier가 Unlisted 이상 승인된 뒤에 실행할 수 있습니다"
                                    : "Track A B2B 협업 제안 Outbox 초안 생성"
                                }
                                onClick={() =>
                                  runAction("trigger_tracka_pitch", ep.id, `${ep.episodeCode || ep.title} Track A 협업 제안`, {
                                    episodeCode: ep.episodeCode,
                                    confirmMessage: `[Track A B2B 협업 제안]\n${ep.title}\n\nUnlisted Dossier를 첨부한 KO·EN 협업 제안 초안을 Notion Email Outbox에 생성할까요?`,
                                  })
                                }
                                className="rounded border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-30"
                              >
                                {busyKey === `trigger_tracka_pitch:${ep.id}` ? "실행 중..." : "Track A"}
                              </button>
                              <button
                                disabled={!ep.phase7Url || busyKey === `trigger_dispatch_assemble:${ep.id}`}
                                title={!ep.phase7Url ? "Phase 7 대본 링크가 필요합니다" : "3-B-2 위클리 뉴스레터 초안 생성"}
                                onClick={() =>
                                  runAction("trigger_dispatch_assemble", ep.id, `${ep.episodeCode || ep.title} 위클리 뉴스레터 생성`, {
                                    episodeCode: ep.episodeCode,
                                    confirmMessage: `[3-B-2 위클리 뉴스레터 생성]\n${ep.title}\n\nKO·EN 위클리 디스패치 초안을 생성할까요?`,
                                  })
                                }
                                className="rounded border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-30"
                              >
                                {busyKey === `trigger_dispatch_assemble:${ep.id}` ? "실행 중..." : "뉴스레터"}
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

        {/* TAB 4: Sanity Dossiers & Weekly Dispatches Archive */}
        {tab === "dispatch" && (
          <section className="mt-6 grid gap-6 lg:grid-cols-2">
            {/* Dossiers Card */}
            <div className="rounded-xl border border-white/10 bg-[#0B1018] p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-mono text-xs uppercase tracking-wider text-[#00C361]">
                  3-B-1 Stock Intelligence Dossiers ({dossiers.length})
                </h2>
                <a
                  href="https://www.tylerrasch.com/admin/structure/dossier"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[11px] text-white/50 hover:text-white hover:underline"
                >
                  Sanity Studio ↗
                </a>
              </div>
              <ul className="mt-4 space-y-3">
                {dossiers.length === 0 ? (
                  <li className="py-6 text-center text-sm text-white/45">생성된 심층 리포트가 없습니다.</li>
                ) : (
                  dossiers.map((d) => {
                    const previewHref = buildDossierUrl(d);
                    const sanityHref = `https://www.tylerrasch.com/admin/structure/dossier;${encodeURIComponent(d._id)}`;
                    const canApproveUnlisted = d.status === "draft" && Boolean(d.reviewToken);
                    return (
                      <li key={d._id} className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            {previewHref ? (
                              <a
                                href={previewHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block text-sm font-semibold text-white hover:text-[#00C361] hover:underline"
                              >
                                {d.title || d._id}
                              </a>
                            ) : (
                              <div className="text-sm font-semibold text-white">{d.title || d._id}</div>
                            )}
                            <div className="mt-1 font-mono text-xs text-white/45">
                              {d.episodeCode || "-"} · {String(d.lang || "ko").toUpperCase()} · NO. {d.dossierNo || "-"}
                            </div>
                          </div>
                          <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs ${badgeClass(d.status || "")}`}>
                            {d.status || "draft"}
                          </span>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-xs">
                          {previewHref && (
                            <a
                              href={previewHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded border border-[#60A5FA]/35 bg-[#60A5FA]/10 px-2.5 py-1 text-[#93C5FD] hover:bg-[#60A5FA]/20"
                            >
                              {d.status === "published" ? "🌐 공개 페이지 ↗" : "👁️ 프리뷰 열기 ↗"}
                            </a>
                          )}
                          <a
                            href={sanityHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded border border-white/15 bg-white/5 px-2.5 py-1 text-white/75 hover:bg-white/15 hover:text-white"
                          >
                            ✏️ Sanity 수정 ↗
                          </a>
                          {canApproveUnlisted && (
                            <button
                              disabled={busyKey === `approve_dossier_unlisted:${d._id}`}
                              onClick={() =>
                                runAction("approve_dossier_unlisted", d._id, `${d.episodeCode} (${String(d.lang).toUpperCase()}) Dossier Unlisted 승인`, {
                                  episodeCode: d.episodeCode,
                                  token: d.reviewToken,
                                  confirmMessage: `[Unlisted 전환 승인]\n${d.title}\n\nUnlisted 비공개 링크로 전환하고 Track A B2B 협업 제안 초안 생성을 시작할까요?`,
                                })
                              }
                              className="rounded border border-[#00C361]/40 bg-[#00C361]/15 px-2.5 py-1 font-semibold text-[#00C361] hover:bg-[#00C361]/25 disabled:opacity-40"
                            >
                              {busyKey === `approve_dossier_unlisted:${d._id}` ? "승인 중..." : "✅ Unlisted 승인"}
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })
                )}
              </ul>
            </div>

            {/* Weekly Dispatches Card */}
            <div className="rounded-xl border border-white/10 bg-[#0B1018] p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-mono text-xs uppercase tracking-wider text-[#60A5FA]">
                  3-B-2 Weekly Intelligence Dispatches ({dispatches.length})
                </h2>
                <a
                  href="https://www.tylerrasch.com/admin/structure/weeklyDispatch"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[11px] text-white/50 hover:text-white hover:underline"
                >
                  Sanity Studio ↗
                </a>
              </div>
              <ul className="mt-4 space-y-3">
                {dispatches.length === 0 ? (
                  <li className="py-6 text-center text-sm text-white/45">생성된 위클리 뉴스레터가 없습니다.</li>
                ) : (
                  dispatches.map((w) => {
                    const previewHref = buildDispatchUrl(w);
                    const sanityHref = `https://www.tylerrasch.com/admin/structure/weeklyDispatch;${encodeURIComponent(w._id)}`;
                    const canSchedule = w.status === "draft" && Boolean(w.reviewToken);
                    return (
                      <li key={w._id} className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            {previewHref ? (
                              <a
                                href={previewHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block text-sm font-semibold text-white hover:text-[#60A5FA] hover:underline"
                              >
                                {w.subject || w._id}
                              </a>
                            ) : (
                              <div className="text-sm font-semibold text-white">{w.subject || w._id}</div>
                            )}
                            <div className="mt-1 font-mono text-xs text-white/45">
                              {w.episodeCode || "-"} · {String(w.lang || "ko").toUpperCase()} · {w.scheduledFor || "-"}
                            </div>
                          </div>
                          <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs ${badgeClass(w.status || "")}`}>
                            {w.status || "draft"}
                          </span>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-xs">
                          {previewHref && (
                            <a
                              href={previewHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded border border-[#60A5FA]/35 bg-[#60A5FA]/10 px-2.5 py-1 text-[#93C5FD] hover:bg-[#60A5FA]/20"
                            >
                              {w.status === "published" ? "🌐 공개 페이지 ↗" : "👁️ 프리뷰 열기 ↗"}
                            </a>
                          )}
                          <a
                            href={sanityHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded border border-white/15 bg-white/5 px-2.5 py-1 text-white/75 hover:bg-white/15 hover:text-white"
                          >
                            ✏️ Sanity 수정 ↗
                          </a>
                          {canSchedule && (
                            <button
                              disabled={busyKey === `approve_dispatch_schedule:${w._id}`}
                              onClick={() =>
                                runAction("approve_dispatch_schedule", w._id, `${w.episodeCode} (${String(w.lang).toUpperCase()}) 화 07:00 예약 확정`, {
                                  episodeCode: w.episodeCode,
                                  token: w.reviewToken,
                                  confirmMessage: `[위클리 뉴스레터 예약 확정]\n${w.subject}\n예약 시각: ${w.scheduledFor || "다음 화요일 07:00 KST"}\n\n예약을 확정할까요?`,
                                })
                              }
                              className="rounded border border-[#00C361]/40 bg-[#00C361]/15 px-2.5 py-1 font-semibold text-[#00C361] hover:bg-[#00C361]/25 disabled:opacity-40"
                            >
                              {busyKey === `approve_dispatch_schedule:${w._id}` ? "예약 중..." : "📅 화 07:00 예약"}
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })
                )}
              </ul>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
