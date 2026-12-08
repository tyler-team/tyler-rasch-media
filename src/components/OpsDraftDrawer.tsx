"use client";

import React, { useCallback, useEffect, useState } from "react";

export type DrawerTarget = {
  type: "outbox" | "dossier" | "dispatch";
  id: string;
  notionReviewUrl?: string;
  mdbPageId?: string;
  previewUrl?: string;
};

type BodySection = { _key?: string; heading: string; paragraph: string };
type StatAnchor = { _key?: string; value: string; label: string };

type ActionResult = { ok: boolean; skipped?: boolean; reason?: string; error?: string };

export type OpsDraftDrawerProps = {
  target: DrawerTarget | null;
  onClose: () => void;
  onExecuteAction: (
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
  ) => Promise<ActionResult>;
  onRefresh: () => void;
};

function isoToKstDatetimeLocal(iso?: string): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const kst = new Date(d.getTime() + 9 * 3600 * 1000);
    return kst.toISOString().slice(0, 16);
  } catch {
    return "";
  }
}

function kstDatetimeLocalToIso(localVal: string): string {
  const clean = (localVal || "").trim();
  if (!clean) return "";
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(clean)) {
    return `${clean}:00+09:00`;
  }
  return clean;
}

function statusPillClass(status: string): string {
  const s = (status || "").toLowerCase();
  if (["published", "sent", "발송 완료"].some((k) => s.includes(k))) {
    return "border-[#00C361]/40 bg-[#00C361]/15 text-[#00C361]";
  }
  if (["unlisted", "scheduled", "예약"].some((k) => s.includes(k))) {
    return "border-[#F4C542]/40 bg-[#F4C542]/15 text-[#F4C542]";
  }
  if (["cancelled", "rejected", "반려", "취소", "실패", "error"].some((k) => s.includes(k))) {
    return "border-red-500/40 bg-red-500/15 text-red-400";
  }
  if (["draft", "초안", "검토", "보류", "hold"].some((k) => s.includes(k))) {
    return "border-[#FF7F24]/40 bg-[#FF7F24]/15 text-[#FF7F24]";
  }
  return "border-white/15 bg-white/5 text-white/60";
}

export function OpsDraftDrawer({
  target,
  onClose,
  onExecuteAction,
  onRefresh,
}: OpsDraftDrawerProps) {
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  // Common meta
  const [meta, setMeta] = useState<Record<string, any>>({});
  const [reviewNote, setReviewNote] = useState("");

  // Outbox state
  const [subject, setSubject] = useState("");
  const [toEmail, setToEmail] = useState("");
  const [fromEmail, setFromEmail] = useState("partner@tylerrasch.com");
  const [bodyText, setBodyText] = useState("");

  // Dossier state
  const [title, setTitle] = useState("");
  const [thesis, setThesis] = useState("");
  const [summary, setSummary] = useState("");
  const [bodySections, setBodySections] = useState<BodySection[]>([]);
  const [mlaText, setMlaText] = useState("");

  // Dispatch state
  const [previewText, setPreviewText] = useState("");
  const [timelyHook, setTimelyHook] = useState("");
  const [tierAStats, setTierAStats] = useState<StatAnchor[]>([]);
  const [scheduledLocal, setScheduledLocal] = useState("");

  const fetchDraft = useCallback(async (t: DrawerTarget) => {
    setLoading(true);
    setLoadError(null);
    setDirty(false);
    try {
      const r = await fetch(`/api/ops/draft?type=${encodeURIComponent(t.type)}&id=${encodeURIComponent(t.id)}`, {
        cache: "no-store",
      });
      const j = await r.json().catch(() => ({ ok: false, error: `HTTP ${r.status}` }));
      if (!r.ok || !j.ok) {
        setLoadError(j.error || `초안 불러오기 실패 (HTTP ${r.status})`);
        return;
      }
      if (t.type === "outbox") {
        setMeta(j);
        setSubject(j.subject || "");
        setToEmail(j.toEmail || "");
        setFromEmail(j.fromEmail || "partner@tylerrasch.com");
        setBodyText(j.bodyText || "");
        setReviewNote(j.reviewNote || "");
      } else if (t.type === "dossier") {
        const d = j.draft || {};
        setMeta(d);
        setTitle(d.title || "");
        setThesis(d.thesis || "");
        setSummary(d.summary || "");
        setBodySections(
          Array.isArray(d.bodySections) && d.bodySections.length > 0
            ? d.bodySections.map((s: any) => ({
                _key: s._key,
                heading: s.heading || "",
                paragraph: s.paragraph || "",
              }))
            : [{ heading: "", paragraph: "" }]
        );
        setMlaText(Array.isArray(d.mlaCitations) ? d.mlaCitations.join("\n") : "");
        setReviewNote(d.reviewNote || "");
      } else {
        const w = j.draft || {};
        setMeta(w);
        setSubject(w.subject || "");
        setPreviewText(w.previewText || "");
        setTimelyHook(w.timelyHook || "");
        setScheduledLocal(isoToKstDatetimeLocal(w.scheduledFor));
        const stats = Array.isArray(w.tierAStats) ? w.tierAStats : [];
        const padded: StatAnchor[] = [0, 1, 2].map((i) => ({
          _key: stats[i]?._key,
          value: stats[i]?.value || "",
          label: stats[i]?.label || "",
        }));
        setTierAStats(padded);
        setReviewNote(w.reviewNote || "");
      }
    } catch (e: any) {
      setLoadError(e?.message || "네트워크 오류로 초안을 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (target) {
      fetchDraft(target);
    }
  }, [target, fetchDraft]);

  const attemptClose = useCallback(() => {
    if (dirty && !window.confirm("저장하지 않은 수정 내용이 있습니다. 창을 닫을까요?")) {
      return;
    }
    onClose();
  }, [dirty, onClose]);

  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") attemptClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [target, attemptClose]);

  if (!target) return null;

  const isOutboxSent =
    target.type === "outbox" &&
    (meta.status === "발송 완료 (Sent)" || Boolean(meta.gmailMessageId));
  const isOutboxRejected = target.type === "outbox" && meta.status === "반려/취소 (Rejected)";
  const isOutboxHold = target.type === "outbox" && meta.status === "보류 (Hold)";
  const isEmailValid = Boolean(toEmail.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(toEmail.trim()));

  const contentStatus = String(meta.status || "draft").toLowerCase();
  const isContentPublished = contentStatus === "published";
  const isContentCancelled = contentStatus === "cancelled";

  async function saveDraftOnly(silentSuccess = false): Promise<boolean> {
    if (!target) return false;
    setSaving(true);
    try {
      let res: ActionResult;
      if (target.type === "outbox") {
        res = await onExecuteAction("update_outbox_draft", target.id, "이메일 초안 수정 저장", {
          payload: {
            subject: subject.trim(),
            toEmail: toEmail.trim(),
            fromEmail,
            bodyText,
            reviewNote: reviewNote.trim(),
          },
          silentSuccess,
        });
      } else if (target.type === "dossier") {
        res = await onExecuteAction("update_dossier_draft", target.id, `${meta.episodeCode || ""} Dossier 수정 저장`, {
          episodeCode: meta.episodeCode,
          payload: {
            title: title.trim(),
            thesis: thesis.trim(),
            summary: summary.trim(),
            bodySections: bodySections.filter((s) => s.heading.trim() || s.paragraph.trim()),
            mlaCitations: mlaText
              .split("\n")
              .map((l) => l.trim())
              .filter(Boolean),
            reviewNote: reviewNote.trim(),
          },
          silentSuccess,
        });
      } else {
        res = await onExecuteAction("update_dispatch_draft", target.id, `${meta.episodeCode || ""} 뉴스레터 수정 저장`, {
          episodeCode: meta.episodeCode,
          payload: {
            subject: subject.trim(),
            previewText: previewText.trim(),
            timelyHook: timelyHook.trim(),
            scheduledFor: kstDatetimeLocalToIso(scheduledLocal),
            tierAStats: tierAStats.filter((st) => st.value.trim() || st.label.trim()),
            reviewNote: reviewNote.trim(),
          },
          silentSuccess,
        });
      }
      if (res.ok) {
        setDirty(false);
        return true;
      }
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveAndExecute() {
    if (!target) return;
    if (target.type === "outbox") {
      if (!isEmailValid) {
        window.alert("올바른 수신자 이메일(To Email)을 먼저 입력해 주세요.");
        return;
      }
      if (!bodyText.trim()) {
        window.alert("이메일 본문이 비어 있습니다.");
        return;
      }
      const okConfirm = window.confirm(
        `[Mode A 실제 발송 최종 확인]\n수신자: ${toEmail.trim()}\n발신자: ${fromEmail}\n제목: ${subject.trim()}\n\n${
          dirty ? "수정된 본문을 Notion에 저장한 뒤 " : ""
        }지금 즉시 발송할까요?`
      );
      if (!okConfirm) return;
      if (dirty) {
        const saved = await saveDraftOnly(true);
        if (!saved) return;
      }
      setSaving(true);
      try {
        const res = await onExecuteAction("send_outbox_email", target.id, `${meta.episode || meta.recipientName || "Outbox"} 이메일 발송`, {
          episodeCode: meta.episode || meta.recipientName,
        });
        if (res.ok && !res.skipped) {
          onClose();
        } else {
          onRefresh();
        }
      } finally {
        setSaving(false);
      }
      return;
    }

    if (target.type === "dossier") {
      const okConfirm = window.confirm(
        `[Dossier Unlisted 승인]\n제목: ${title.trim()}\n\n${
          dirty ? "수정본을 Sanity와 Notion 검수함에 저장한 뒤 " : ""
        }Unlisted 비공개 링크로 전환하고 Track A 초안 생성을 시작할까요?`
      );
      if (!okConfirm) return;
      if (dirty) {
        const saved = await saveDraftOnly(true);
        if (!saved) return;
      }
      setSaving(true);
      try {
        const res = await onExecuteAction(
          "approve_dossier_unlisted",
          target.id,
          `${meta.episodeCode || ""} (${String(meta.lang || "ko").toUpperCase()}) Dossier Unlisted 승인`,
          { episodeCode: meta.episodeCode, token: meta.reviewToken }
        );
        if (res.ok) onClose();
      } finally {
        setSaving(false);
      }
      return;
    }

    const okConfirm = window.confirm(
      `[위클리 뉴스레터 예약 확정]\n제목: ${subject.trim()}\n예약 시각: ${scheduledLocal ? `${scheduledLocal.replace("T", " ")} KST` : "다음 화요일 07:00 KST"}\n\n${
        dirty ? "수정본을 Sanity와 Notion 검수함에 저장한 뒤 " : ""
      }예약을 확정할까요?`
    );
    if (!okConfirm) return;
    if (dirty) {
      const saved = await saveDraftOnly(true);
      if (!saved) return;
    }
    setSaving(true);
    try {
      const res = await onExecuteAction(
        "approve_dispatch_schedule",
        target.id,
        `${meta.episodeCode || ""} (${String(meta.lang || "ko").toUpperCase()}) 화 07:00 예약 확정`,
        { episodeCode: meta.episodeCode, token: meta.reviewToken }
      );
      if (res.ok) onClose();
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusTransition(nextStatus: "cancelled" | "draft" | "rejected" | "hold") {
    if (!target) return;
    const isReject = nextStatus === "cancelled" || nextStatus === "rejected";
    let note = reviewNote.trim();
    if (isReject && !note) {
      const prompted = window.prompt("반려/취소 사유를 간단히 입력해 주세요 (생략 가능):", "");
      if (prompted === null) return;
      note = prompted.trim();
      setReviewNote(note);
    } else {
      const msg =
        nextStatus === "draft"
          ? "이 항목을 초안(Draft) 상태로 되돌릴까요? (기존 Unlisted/예약 상태는 해제됩니다)"
          : nextStatus === "hold"
          ? "이 이메일 초안을 보류(Hold) 상태로 변경할까요?"
          : "이 초안을 반려·취소 처리할까요? (발송·자동 발행에서 완전히 제외됩니다)";
      if (!window.confirm(msg)) return;
    }

    setSaving(true);
    try {
      let res: ActionResult;
      if (target.type === "outbox") {
        const notionStatus =
          nextStatus === "rejected"
            ? "반려/취소 (Rejected)"
            : nextStatus === "hold"
            ? "보류 (Hold)"
            : "초안 대기 (Draft)";
        res = await onExecuteAction("reject_outbox_draft", target.id, `이메일 초안 ${notionStatus}`, {
          payload: { targetStatus: notionStatus, reviewNote: note },
        });
      } else if (target.type === "dossier") {
        res = await onExecuteAction(
          "reject_or_revert_dossier",
          target.id,
          `${meta.episodeCode || ""} Dossier ${nextStatus === "cancelled" ? "반려·취소" : "Draft 복귀"}`,
          {
            episodeCode: meta.episodeCode,
            payload: {
              targetStatus: nextStatus === "draft" ? "draft" : "cancelled",
              reviewNote: note,
              lang: meta.lang || "ko",
              mdbPageId: target.mdbPageId || meta.notionPageId || "",
            },
          }
        );
      } else {
        res = await onExecuteAction(
          "reject_or_revert_dispatch",
          target.id,
          `${meta.episodeCode || ""} 뉴스레터 ${nextStatus === "cancelled" ? "반려·취소" : "예약 취소 / Draft 복귀"}`,
          {
            episodeCode: meta.episodeCode,
            payload: {
              targetStatus: nextStatus === "draft" ? "draft" : "cancelled",
              reviewNote: note,
              mdbPageId: target.mdbPageId || "",
            },
          }
        );
      }
      if (res.ok) {
        setDirty(false);
        onClose();
      }
    } finally {
      setSaving(false);
    }
  }

  const sanityStudioUrl =
    target.type === "dossier"
      ? `https://www.tylerrasch.com/admin/structure/dossier;${encodeURIComponent(target.id)}`
      : target.type === "dispatch"
      ? `https://www.tylerrasch.com/admin/structure/weeklyDispatch;${encodeURIComponent(target.id)}`
      : "";

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-[2px]" onClick={attemptClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="초안 검수 및 편집"
        className="flex h-full w-full max-w-2xl flex-col border-l border-white/15 bg-[#090E17] text-[#F4F4F4] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#00C361]">
                {target.type === "outbox"
                  ? "EMAIL OUTBOX // DRAFT REVIEW"
                  : target.type === "dossier"
                  ? "3-B-1 STOCK DOSSIER // REVIEW"
                  : "3-B-2 WEEKLY DISPATCH // REVIEW"}
              </span>
              {meta.status && (
                <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase ${statusPillClass(String(meta.status))}`}>
                  {meta.status}
                </span>
              )}
              {dirty && (
                <span className="rounded-full border border-[#F4C542]/40 bg-[#F4C542]/15 px-2 py-0.5 font-mono text-[10px] text-[#F4C542]">
                  수정됨 · 저장 필요
                </span>
              )}
            </div>
            <h2 className="mt-1 truncate text-base font-bold text-white">
              {loading ? "초안 불러오는 중..." : target.type === "dossier" ? title || target.id : subject || target.id}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[11px]">
              {target.type === "outbox" && meta.notionUrl && (
                <a
                  href={meta.notionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-white/75 hover:bg-white/10 hover:text-white"
                >
                  Notion 원본 ↗
                </a>
              )}
              {target.notionReviewUrl && (
                <a
                  href={target.notionReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded border border-[#00C361]/35 bg-[#00C361]/10 px-2 py-0.5 text-[#00C361] hover:bg-[#00C361]/20"
                >
                  Notion 검수함 ↗
                </a>
              )}
              {target.previewUrl && !isContentCancelled && (
                <a
                  href={target.previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded border border-[#60A5FA]/35 bg-[#60A5FA]/10 px-2 py-0.5 text-[#93C5FD] hover:bg-[#60A5FA]/20"
                >
                  웹 프리뷰 ↗
                </a>
              )}
              {sanityStudioUrl && (
                <a
                  href={sanityStudioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-white/70 hover:bg-white/10 hover:text-white"
                >
                  Sanity Studio ↗
                </a>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={attemptClose}
            className="shrink-0 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-white/70 hover:bg-white/15 hover:text-white"
          >
            닫기 ✕
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {loading ? (
            <div className="space-y-3 py-8">
              <div className="h-9 animate-pulse rounded-lg bg-white/5" />
              <div className="h-9 animate-pulse rounded-lg bg-white/5" />
              <div className="h-56 animate-pulse rounded-lg bg-white/5" />
            </div>
          ) : loadError ? (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
              <div>{loadError}</div>
              <button
                type="button"
                onClick={() => fetchDraft(target)}
                className="mt-3 rounded-md border border-red-400/40 bg-red-500/20 px-3 py-1 text-xs font-semibold text-white hover:bg-red-500/30"
              >
                다시 불러오기
              </button>
            </div>
          ) : target.type === "outbox" ? (
            <>
              {isOutboxSent && (
                <div className="rounded-lg border border-[#00C361]/35 bg-[#00C361]/10 px-3.5 py-2.5 text-xs text-[#A7F3D0]">
                  이미 발송 완료(Sent)된 이메일입니다. 중복 발송 방지를 위해 읽기 전용으로 잠겨 있습니다.
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-white/55">
                    수신자 이메일 (To Email)
                  </label>
                  <input
                    type="email"
                    disabled={isOutboxSent}
                    value={toEmail}
                    onChange={(e) => {
                      setToEmail(e.target.value);
                      setDirty(true);
                    }}
                    placeholder="contact@company.com"
                    className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 font-mono text-xs text-white placeholder:text-white/30 focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                  />
                  {!isOutboxSent && !isEmailValid && (
                    <p className="mt-1 text-[11px] text-[#FF7F24]">발송 전 유효한 수신자 이메일을 입력해야 합니다.</p>
                  )}
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-white/55">
                    발신자 (From Email)
                  </label>
                  <select
                    disabled={isOutboxSent}
                    value={fromEmail}
                    onChange={(e) => {
                      setFromEmail(e.target.value);
                      setDirty(true);
                    }}
                    className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 font-mono text-xs text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                  >
                    <option value="partner@tylerrasch.com">partner@tylerrasch.com</option>
                    <option value="press@tylerrasch.com">press@tylerrasch.com</option>
                    <option value="intern@tylerrasch.com">intern@tylerrasch.com</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-white/55">이메일 제목 (Subject)</label>
                <input
                  type="text"
                  disabled={isOutboxSent}
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    setDirty(true);
                  }}
                  className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 text-sm text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                />
              </div>

              {meta.attachedUrl && (
                <div className="rounded-lg border border-[#60A5FA]/25 bg-[#60A5FA]/[0.06] px-3 py-2 text-xs">
                  <span className="font-mono text-[11px] text-white/55">첨부 Unlisted 링크: </span>
                  <a
                    href={meta.attachedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all font-mono text-[#93C5FD] hover:underline"
                  >
                    {meta.attachedUrl} ↗
                  </a>
                </div>
              )}

              <div>
                <div className="mb-1 flex items-center justify-between font-mono text-[11px] text-white/55">
                  <span>이메일 본문 전문 (Notion 동기화)</span>
                  <span className="tabular-nums text-white/35">{bodyText.length.toLocaleString()}자</span>
                </div>
                <textarea
                  rows={14}
                  disabled={isOutboxSent}
                  value={bodyText}
                  onChange={(e) => {
                    setBodyText(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="이메일 본문을 확인하고 필요 시 직접 수정하세요..."
                  className="w-full rounded-lg border border-white/15 bg-[#0D1420] p-3 text-sm leading-relaxed text-white placeholder:text-white/30 focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-white/55">검수 / 반려 메모 (Review Note)</label>
                <input
                  type="text"
                  disabled={isOutboxSent}
                  value={reviewNote}
                  onChange={(e) => {
                    setReviewNote(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="팀원 공유용 수정·반려 사유 메모 (선택)"
                  className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 text-xs text-white placeholder:text-white/30 focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                />
              </div>
            </>
          ) : target.type === "dossier" ? (
            <>
              <div>
                <label className="mb-1 block font-mono text-[11px] text-white/55">심층 리포트 제목 (Title)</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setDirty(true);
                  }}
                  className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 text-sm font-semibold text-white focus:border-[#00C361] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-white/55">핵심 테제 (Core Thesis)</label>
                <textarea
                  rows={5}
                  value={thesis}
                  onChange={(e) => {
                    setThesis(e.target.value);
                    setDirty(true);
                  }}
                  className="w-full resize-y rounded-lg border border-white/15 bg-[#0D1420] p-3 text-sm leading-relaxed text-white focus:border-[#00C361] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-white/55">요약 문단 (Executive Summary)</label>
                <textarea
                  rows={5}
                  value={summary}
                  onChange={(e) => {
                    setSummary(e.target.value);
                    setDirty(true);
                  }}
                  className="w-full resize-y rounded-lg border border-white/15 bg-[#0D1420] p-3 text-sm leading-relaxed text-white focus:border-[#00C361] focus:outline-none"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-mono text-[11px] text-white/55">본문 섹션 ({bodySections.length})</label>
                  <button
                    type="button"
                    onClick={() => {
                      setBodySections([...bodySections, { heading: "", paragraph: "" }]);
                      setDirty(true);
                    }}
                    className="rounded border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-white/80 hover:bg-white/15"
                  >
                    + 섹션 추가
                  </button>
                </div>
                {bodySections.map((sec, idx) => (
                  <div key={sec._key || idx} className="rounded-lg border border-white/10 bg-white/[0.02] p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] text-[#00C361]">SECTION {idx + 1}</span>
                      {bodySections.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            setBodySections(bodySections.filter((_, i) => i !== idx));
                            setDirty(true);
                          }}
                          className="font-mono text-[10px] text-red-400/80 hover:text-red-300"
                        >
                          삭제
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={sec.heading}
                      onChange={(e) => {
                        const next = [...bodySections];
                        next[idx] = { ...next[idx], heading: e.target.value };
                        setBodySections(next);
                        setDirty(true);
                      }}
                      placeholder="소제목"
                      className="w-full rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 text-xs font-semibold text-white focus:border-[#00C361] focus:outline-none"
                    />
                    <textarea
                      rows={6}
                      value={sec.paragraph}
                      onChange={(e) => {
                        const next = [...bodySections];
                        next[idx] = { ...next[idx], paragraph: e.target.value };
                        setBodySections(next);
                        setDirty(true);
                      }}
                      placeholder="섹션 본문"
                      className="w-full resize-y rounded-md border border-white/15 bg-[#0D1420] p-2.5 text-xs leading-relaxed text-white focus:border-[#00C361] focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-white/55">1차 사료 서지 목록 (MLA 9th · 줄바꿈 구분)</label>
                <textarea
                  rows={4}
                  value={mlaText}
                  onChange={(e) => {
                    setMlaText(e.target.value);
                    setDirty(true);
                  }}
                  className="w-full rounded-lg border border-white/15 bg-[#0D1420] p-3 font-mono text-xs leading-relaxed text-white/85 focus:border-[#00C361] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-white/55">검수 / 반려 메모 (Review Note)</label>
                <input
                  type="text"
                  value={reviewNote}
                  onChange={(e) => {
                    setReviewNote(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="수정·반려 사유 메모 (Sanity + Notion 검수함 동시 저장)"
                  className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 text-xs text-white placeholder:text-white/30 focus:border-[#00C361] focus:outline-none"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="mb-1 block font-mono text-[11px] text-white/55">뉴스레터 제목 (Email Subject)</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    setDirty(true);
                  }}
                  className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 text-sm font-semibold text-white focus:border-[#00C361] focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-white/55">인박스 프리뷰 문구 (Preview Text)</label>
                  <input
                    type="text"
                    value={previewText}
                    onChange={(e) => {
                      setPreviewText(e.target.value);
                      setDirty(true);
                    }}
                    className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 text-xs text-white focus:border-[#00C361] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-white/55">예약 시각 (KST · 화 07:00 권장)</label>
                  <input
                    type="datetime-local"
                    value={scheduledLocal}
                    onChange={(e) => {
                      setScheduledLocal(e.target.value);
                      setDirty(true);
                    }}
                    className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 font-mono text-xs text-white [color-scheme:dark] focus:border-[#00C361] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-white/55">도입 훅 (Timely Hook · 3~4줄)</label>
                <textarea
                  rows={6}
                  value={timelyHook}
                  onChange={(e) => {
                    setTimelyHook(e.target.value);
                    setDirty(true);
                  }}
                  className="w-full resize-y rounded-lg border border-white/15 bg-[#0D1420] p-3 text-sm leading-relaxed text-white focus:border-[#00C361] focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block font-mono text-[11px] text-white/55">핵심 지표 3개 (Tier A Anchor Metrics)</label>
                {tierAStats.map((st, idx) => (
                  <div key={st._key || idx} className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={st.value}
                      onChange={(e) => {
                        const next = [...tierAStats];
                        next[idx] = { ...next[idx], value: e.target.value };
                        setTierAStats(next);
                        setDirty(true);
                      }}
                      placeholder={`수치 ${idx + 1} (예: 140주)`}
                      className="rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 font-mono text-xs text-[#00C361] focus:border-[#00C361] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={st.label}
                      onChange={(e) => {
                        const next = [...tierAStats];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setTierAStats(next);
                        setDirty(true);
                      }}
                      placeholder="지표 한 줄 설명"
                      className="col-span-2 rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 text-xs text-white focus:border-[#00C361] focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-white/55">검수 / 반려 메모 (Review Note)</label>
                <input
                  type="text"
                  value={reviewNote}
                  onChange={(e) => {
                    setReviewNote(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="수정·반려 사유 메모 (Sanity + Notion 검수함 동시 저장)"
                  className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 text-xs text-white placeholder:text-white/30 focus:border-[#00C361] focus:outline-none"
                />
              </div>
            </>
          )}
        </div>

        {/* Sticky Footer Actions */}
        {!loading && !loadError && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 bg-[#0B111C] px-5 py-3.5">
            {/* Left: Reject / Cancel / Revert */}
            <div className="flex flex-wrap items-center gap-2">
              {target.type === "outbox" && !isOutboxSent && (
                <>
                  {!isOutboxRejected ? (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleStatusTransition("rejected")}
                      className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/20 disabled:opacity-40"
                    >
                      반려 · 취소
                    </button>
                  ) : null}
                  {isOutboxRejected || isOutboxHold ? (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleStatusTransition("draft")}
                      className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-400/20 disabled:opacity-40"
                    >
                      초안으로 복구
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleStatusTransition("hold")}
                      className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/75 transition hover:bg-white/10 disabled:opacity-40"
                    >
                      보류
                    </button>
                  )}
                </>
              )}

              {(target.type === "dossier" || target.type === "dispatch") && !isContentPublished && (
                <>
                  {!isContentCancelled && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleStatusTransition("cancelled")}
                      className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/20 disabled:opacity-40"
                    >
                      반려 · 취소
                    </button>
                  )}
                  {(contentStatus === "unlisted" || contentStatus === "scheduled" || isContentCancelled) && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleStatusTransition("draft")}
                      className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-400/20 disabled:opacity-40"
                    >
                      {contentStatus === "scheduled"
                        ? "예약 취소 (Draft 복귀)"
                        : contentStatus === "unlisted"
                        ? "Unlisted 철회 (Draft 복귀)"
                        : "Draft로 복구"}
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Right: Save & Execute */}
            <div className="flex flex-wrap items-center gap-2">
              {!(target.type === "outbox" && isOutboxSent) && (
                <button
                  type="button"
                  disabled={saving || !dirty}
                  onClick={() => saveDraftOnly(false)}
                  className="rounded-lg border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  {saving ? "저장 중..." : "수정 저장"}
                </button>
              )}

              {target.type === "outbox" && !isOutboxSent && !isOutboxRejected && !isOutboxHold && (
                <button
                  type="button"
                  disabled={saving || !isEmailValid || !bodyText.trim()}
                  title={!isEmailValid ? "유효한 To Email을 입력해 주세요" : "Notion 최신 본문으로 즉시 발송"}
                  onClick={handleSaveAndExecute}
                  className="rounded-lg bg-[#00C361] px-3.5 py-1.5 text-xs font-bold text-black transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  {saving ? "처리 중..." : dirty ? "저장 후 즉시 발송" : "그대로 즉시 발송"}
                </button>
              )}

              {target.type === "dossier" && contentStatus === "draft" && Boolean(meta.reviewToken) && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveAndExecute}
                  className="rounded-lg bg-[#00C361] px-3.5 py-1.5 text-xs font-bold text-black transition hover:brightness-110 disabled:opacity-40"
                >
                  {saving ? "처리 중..." : dirty ? "저장 후 Unlisted 승인" : "그대로 Unlisted 승인"}
                </button>
              )}

              {target.type === "dispatch" && contentStatus === "draft" && Boolean(meta.reviewToken) && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveAndExecute}
                  className="rounded-lg bg-[#00C361] px-3.5 py-1.5 text-xs font-bold text-black transition hover:brightness-110 disabled:opacity-40"
                >
                  {saving ? "처리 중..." : dirty ? "저장 후 화 07:00 예약" : "그대로 화 07:00 예약"}
                </button>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
