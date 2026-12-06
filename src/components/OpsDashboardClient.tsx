"use client";

import React, { useCallback, useEffect, useState } from "react";

type EpisodeRow = {
  id: string;
  episodeCode: string;
  title: string;
  stage25Locked: boolean;
  expertOutreach: string;
  dossierStatusKo: string;
  dossierStatusEn: string;
  dossierUrlKo: string;
  dossierUrlEn: string;
  partnerDraft: string;
  canvaCardNewsUrl: string;
  youtubeVideoId: string;
  phase2Url: string;
  phase7Url: string;
  driveUrl: string;
  notionUrl: string;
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
};

type SummaryResponse = {
  ok: boolean;
  actorEmail: string;
  fetchedAt: string;
  n8n: {
    ok: boolean;
    counts?: {
      episodes: number;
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
    dossiers?: Array<{ _id: string; episodeCode?: string; dossierNo?: string; lang?: string; status?: string; title?: string }>;
    dispatches?: Array<{ _id: string; episodeCode?: string; lang?: string; status?: string; subject?: string; slug?: { current?: string }; scheduledFor?: string }>;
    pressCount?: number;
  };
};

function badgeClass(status: string) {
  const s = (status || "").toLowerCase();
  if (["published", "sent", "booked", "발송 완료", "완료 (done)"].some((k) => s.includes(k))) {
    return "border-[#00C361]/40 bg-[#00C361]/15 text-[#00C361]";
  }
  if (["unlisted", "scheduled", "drafts ready", "draft 승인 대기", "승인 대기"].some((k) => s.includes(k))) {
    return "border-[#F4C542]/40 bg-[#F4C542]/15 text-[#F4C542]";
  }
  if (["draft", "리서치 중", "진행 중"].some((k) => s.includes(k))) {
    return "border-[#FF7F24]/40 bg-[#FF7F24]/15 text-[#FF7F24]";
  }
  return "border-white/15 bg-white/5 text-white/50";
}

export function OpsDashboardClient({ actorEmail }: { actorEmail: string }) {
  const [tab, setTab] = useState<"queue" | "outbox" | "episodes" | "dispatch">("queue");
  const [ownerFilter, setOwnerFilter] = useState<string>("전체");
  const [data, setData] = useState<SummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string>("");

  const loadSummary = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/ops/summary", { cache: "no-store" });
      const j = await r.json();
      setData(j);
    } catch (e: any) {
      setToast(`요약 불러오기 실패: ${e?.message || e}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  async function runAction(action: string, targetId: string, episodeCode: string) {
    const key = `${action}:${targetId}`;
    setBusyKey(key);
    setToast("");
    try {
      const r = await fetch("/api/ops/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, targetId, episodeCode }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setToast(`차단/오류 (${r.status}): ${j.error || j.message || "실행 실패"}`);
      } else {
        setToast(`✅ ${episodeCode || targetId} · ${action} 실행 완료 (#z_automation-logs 감사 로그 기록됨)`);
        setTimeout(loadSummary, 1500);
      }
    } catch (e: any) {
      setToast(`요청 오류: ${e?.message || e}`);
    } finally {
      setBusyKey(null);
    }
  }

  const counts = data?.n8n?.counts;
  const episodes = data?.n8n?.episodes || [];
  const tasks = data?.n8n?.tasks || [];
  const outbox = data?.n8n?.outbox || [];
  const filteredTasks = ownerFilter === "전체" ? tasks : tasks.filter((t) => t.assignee === ownerFilter);
  const filteredOutbox = ownerFilter === "전체" ? outbox : outbox.filter((o) => o.owner === ownerFilter);
  const dossiers = data?.sanity?.dossiers || [];
  const dispatches = data?.sanity?.dispatches || [];

  return (
    <div className="min-h-screen bg-[#06090F] text-[#F4F4F4] px-4 py-8 md:px-8">
      <div className="mx-auto max-w-[1280px]">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="font-mono text-xs uppercase tracking-[0.16em] text-[#00C361]">
              ONE BIG WORLD SHOW // INTERNAL OPS COMMAND CENTER
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white md:text-3xl">
              1BWS 중앙 운영 관제탑 <span className="font-mono text-sm font-normal text-white/45">ops.onebigworldshow.com</span>
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-[#00C361]/40 bg-[#00C361]/10 px-3 py-1 font-mono text-xs text-[#00C361]">
              SSO: {data?.actorEmail || actorEmail}
            </span>
            <button
              onClick={loadSummary}
              disabled={loading}
              className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/10 disabled:opacity-50"
            >
              {loading ? "동기화 중..." : "↻ 실시간 새로고침"}
            </button>
          </div>
        </header>

        {toast && (
          <div className="mt-5 rounded-lg border border-[#F4C542]/40 bg-[#F4C542]/10 px-4 py-2.5 text-sm text-[#FDE68A]">
            {toast}
          </div>
        )}

        {/* KPI Row */}
        <section className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">
          {[
            { label: "활성 에피소드 (MDB)", value: counts?.episodes ?? "-", accent: "text-white" },
            { label: "미완료 팀 태스크", value: counts?.openTasks ?? "-", accent: "text-[#FF7F24]" },
            { label: "대기 Email Outbox (Notion)", value: counts?.pendingOutbox ?? counts?.pendingGmailDrafts ?? "-", accent: "text-[#F4C542]" },
            { label: "Sanity 심층 리포트", value: dossiers.length, accent: "text-[#00C361]" },
            { label: "Sanity 위클리 디스패치", value: dispatches.length, accent: "text-[#60A5FA]" },
          ].map((k) => (
            <div key={k.label} className="rounded-xl border border-white/10 bg-[#0C121C] p-4">
              <div className="font-mono text-[11px] text-white/55">{k.label}</div>
              <div className={`mt-1.5 font-mono text-2xl font-bold ${k.accent}`}>{k.value}</div>
            </div>
          ))}
        </section>

        {/* 4-Tab Switcher */}
        <nav className="mt-6 flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {[
            { id: "queue", label: "📊 파이프라인 · 승인 큐" },
            { id: "outbox", label: `📨 Email Outbox (${counts?.pendingOutbox ?? outbox.length})` },
            { id: "episodes", label: "🔍 에피소드 상세 맵" },
            { id: "dispatch", label: "📬 뉴스레터 · Dossier 아카이브" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as any)}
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

        {/* TAB 1: Pipeline & Approval Queue */}
        {tab === "queue" && (
          <section className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {["전체", "서영욱", "허인하", "김재만"].map((o) => (
                  <button
                    key={o}
                    onClick={() => setOwnerFilter(o)}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      ownerFilter === o
                        ? "bg-white text-black"
                        : "border border-white/15 bg-white/5 text-white/75"
                    }`}
                  >
                    {o === "전체" ? `전체 (${tasks.length})` : `@${o} (${counts?.tasksByOwner?.[o] ?? 0})`}
                  </button>
                ))}
              </div>
              <a
                href="https://app.notion.com/p/42e7f3e9fea781cb873fe001776ddc5b"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-[#00C361] hover:underline"
              >
                📨 Notion Email Outbox 열기 ↗
              </a>
            </div>

            <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0B1018]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 font-mono text-xs uppercase text-white/50">
                  <tr>
                    <th className="px-4 py-3">담당자</th>
                    <th className="px-4 py-3">태스크</th>
                    <th className="px-4 py-3">트랙 / 유형</th>
                    <th className="px-4 py-3">상태</th>
                    <th className="px-4 py-3">바로가기</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredTasks.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-white/45">
                        열려 있는 승인·검수 태스크가 없습니다.
                      </td>
                    </tr>
                  ) : (
                    filteredTasks.map((t) => (
                      <tr key={t.id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-3 font-medium text-white">@{t.assignee || "-"}</td>
                        <td className="px-4 py-3 text-white/90">
                          <div>{t.title}</div>
                          {t.idempotencyKey && (
                            <span className="font-mono text-[11px] text-white/40">{t.idempotencyKey}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-white/65">
                          <div>{t.stage || "-"}</div>
                          <div className="text-white/40">{t.actionType}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs ${badgeClass(t.status)}`}>
                            {t.status || "-"}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs">
                          <div className="flex gap-2">
                            {t.outputLink && (
                              <a href={t.outputLink} target="_blank" rel="noopener noreferrer" className="text-[#60A5FA] hover:underline">
                                결과물 ↗
                              </a>
                            )}
                            {t.notionUrl && (
                              <a href={t.notionUrl} target="_blank" rel="noopener noreferrer" className="text-white/60 hover:underline">
                                Notion ↗
                              </a>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 2: Episode Detail Map & 1-Click Safe Actions */}
        {tab === "episodes" && (
          <section className="mt-6 overflow-x-auto rounded-xl border border-white/10 bg-[#0B1018]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 font-mono text-xs uppercase text-white/50">
                <tr>
                  <th className="px-4 py-3">에피소드</th>
                  <th className="px-4 py-3">Stage 2.5</th>
                  <th className="px-4 py-3">3-B-1 Dossier (KO/EN)</th>
                  <th className="px-4 py-3">Track A / 전문가</th>
                  <th className="px-4 py-3">원클릭 관제 (HMAC 서명)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {episodes.map((ep) => (
                  <tr key={ep.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white">{ep.title}</div>
                      <div className="mt-1 flex gap-3 font-mono text-[11px] text-white/45">
                        {ep.notionUrl && (
                          <a href={ep.notionUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                            Notion ↗
                          </a>
                        )}
                        {ep.driveUrl && (
                          <a href={ep.driveUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                            Drive ↗
                          </a>
                        )}
                        {ep.youtubeVideoId && <span>YT: {ep.youtubeVideoId}</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {ep.stage25Locked ? (
                        <span className="text-[#00C361]">🔒 LOCKED</span>
                      ) : (
                        <span className="text-white/35">대기</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <span className={`rounded-full border px-2 py-0.5 text-xs ${badgeClass(ep.dossierStatusKo)}`}>
                          KO: {ep.dossierStatusKo || "-"}
                        </span>
                        <span className={`rounded-full border px-2 py-0.5 text-xs ${badgeClass(ep.dossierStatusEn)}`}>
                          EN: {ep.dossierStatusEn || "-"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <span className={`rounded-full border px-2 py-0.5 text-xs ${badgeClass(ep.partnerDraft)}`}>
                          B2B: {ep.partnerDraft || "-"}
                        </span>
                        <span className={`rounded-full border px-2 py-0.5 text-xs ${badgeClass(ep.expertOutreach)}`}>
                          전문가: {ep.expertOutreach || "-"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { action: "trigger_dossier_gen", label: "3-B-1 생성" },
                          { action: "trigger_tracka_pitch", label: "Track A" },
                          { action: "trigger_dispatch_assemble", label: "뉴스레터" },
                        ].map((btn) => (
                          <button
                            key={btn.action}
                            disabled={!ep.phase7Url || busyKey === `${btn.action}:${ep.id}`}
                            onClick={() => runAction(btn.action, ep.id, ep.episodeCode)}
                            className="rounded border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-white hover:bg-white/15 disabled:opacity-30"
                          >
                            {busyKey === `${btn.action}:${ep.id}` ? "실행 중..." : btn.label}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* TAB 3: Sanity Dossiers & Weekly Dispatches */}
        {/* TAB 2: Email Outbox (Notion Mode A) */}
        {tab === "outbox" && (
          <section className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {["전체", "허인하", "서영욱", "김재만"].map((o) => (
                  <button
                    key={o}
                    onClick={() => setOwnerFilter(o)}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      ownerFilter === o
                        ? "bg-white text-black"
                        : "border border-white/15 bg-white/5 text-white/75"
                    }`}
                  >
                    {o === "전체" ? `전체 (${outbox.length})` : `@${o} (${outbox.filter((x) => x.owner === o).length})`}
                  </button>
                ))}
              </div>
              <a
                href="https://app.notion.com/p/42e7f3e9fea781cb873fe001776ddc5b"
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
                    <th className="px-4 py-3">담당 / 유형</th>
                    <th className="px-4 py-3">제목 & 수신자</th>
                    <th className="px-4 py-3">상태</th>
                    <th className="px-4 py-3">액션 (Mode A · 일 25통 상한)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredOutbox.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-white/45">
                        등록된 Email Outbox 항목이 없습니다.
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
                        <tr key={o.id} className="hover:bg-white/[0.02]">
                          <td className="px-4 py-3 align-top">
                            <div className="font-mono text-xs font-semibold text-white">@{o.owner || "-"} · {o.language || "KO"}</div>
                            <div className="mt-0.5 text-xs text-white/50">{o.category || "-"}</div>
                            <div className="font-mono text-[11px] text-[#00C361]">{o.episode || "-"}</div>
                          </td>
                          <td className="px-4 py-3 align-top">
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
                          <td className="px-4 py-3 align-top">
                            <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs ${badgeClass(o.status)}`}>
                              {o.status || "초안 대기"}
                            </span>
                            {o.sentAt && (
                              <div className="mt-1 font-mono text-[11px] text-white/40">{o.sentAt.slice(0, 16).replace("T", " ")}</div>
                            )}
                          </td>
                          <td className="px-4 py-3 align-top">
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
                              {canSend && (
                                <button
                                  disabled={busyKey === `send_outbox_email:${o.id}`}
                                  onClick={() => {
                                    if (window.confirm(`[Mode A 실제 발송 확인]\n수신자: ${o.toEmail}\n제목: ${o.subject}\n\nNotion의 최신 본문으로 지금 즉시 발송할까요?`)) {
                                      runAction("send_outbox_email", o.id, o.episode || o.recipientName);
                                    }
                                  }}
                                  className="rounded-md border border-[#00C361]/40 bg-[#00C361]/15 px-2.5 py-1 text-xs font-semibold text-[#00C361] hover:bg-[#00C361]/25 disabled:opacity-40"
                                >
                                  {busyKey === `send_outbox_email:${o.id}` ? "발송 중..." : "📨 승인 & 발송"}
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

        {tab === "dispatch" && (
          <section className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-[#0B1018] p-5">
              <h2 className="font-mono text-xs uppercase tracking-wider text-[#00C361]">
                3-B-1 Stock Intelligence Dossiers ({dossiers.length})
              </h2>
              <ul className="mt-4 space-y-3">
                {dossiers.map((d) => (
                  <li key={d._id} className="flex items-start justify-between gap-3 border-b border-white/5 pb-3">
                    <div>
                      <div className="text-sm font-medium text-white">{d.title || d._id}</div>
                      <div className="font-mono text-xs text-white/45">
                        {d.episodeCode || "-"} · {String(d.lang || "ko").toUpperCase()} · NO. {d.dossierNo || "-"}
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-full border px-2 py-0.5 text-xs ${badgeClass(d.status || "")}`}>
                      {d.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0B1018] p-5">
              <h2 className="font-mono text-xs uppercase tracking-wider text-[#60A5FA]">
                3-B-2 Weekly Intelligence Dispatches ({dispatches.length})
              </h2>
              <ul className="mt-4 space-y-3">
                {dispatches.map((w) => (
                  <li key={w._id} className="flex items-start justify-between gap-3 border-b border-white/5 pb-3">
                    <div>
                      <div className="text-sm font-medium text-white">{w.subject || w._id}</div>
                      <div className="font-mono text-xs text-white/45">
                        {w.episodeCode || "-"} · {String(w.lang || "ko").toUpperCase()} · {w.scheduledFor || "-"}
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-full border px-2 py-0.5 text-xs ${badgeClass(w.status || "")}`}>
                      {w.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
