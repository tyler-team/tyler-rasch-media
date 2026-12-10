"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  renderWeeklyDispatchEmailHtml,
  type ReceiptCard,
  type SignalBrief,
  type SponsorBlock,
  type WatchlistItem,
  type WeeklyDispatchDoc,
} from "@/lib/weeklyDispatchTemplate";

export type DrawerTarget = {
  type: "outbox" | "dossier" | "dispatch" | "press";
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
  actorEmail?: string;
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

const SIGNAL_CATEGORIES = [
  "지정학·안보",
  "테크·AI·인프라",
  "글로벌 경제·자본",
  "코리아 링크",
];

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
  if (["published", "sent", "발송 완료", "발행 완료"].some((k) => s.includes(k))) {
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
  actorEmail,
  onClose,
  onExecuteAction,
  onRefresh,
}: OpsDraftDrawerProps) {
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  // Dispatch preview mode
  const [dispatchTab, setDispatchTab] = useState<"edit" | "email">("edit");
  const [emailViewport, setEmailViewport] = useState<"desktop" | "mobile">("desktop");

  // Common meta
  const [meta, setMeta] = useState<Record<string, any>>({});
  const [reviewNote, setReviewNote] = useState("");

  // Outbox state
  const [subject, setSubject] = useState("");
  const [toEmail, setToEmail] = useState("");
  const [fromEmail, setFromEmail] = useState("partner@tylerrasch.com");
  const [bodyText, setBodyText] = useState("");

  // Report (dossier) state
  const [title, setTitle] = useState("");
  const [thesis, setThesis] = useState("");
  const [summary, setSummary] = useState("");
  const [bodySections, setBodySections] = useState<BodySection[]>([]);
  const [mlaText, setMlaText] = useState("");

  // Press Release state
  const [prSubtitle, setPrSubtitle] = useState("");
  const [prDate, setPrDate] = useState("");
  const [prByline, setPrByline] = useState("");
  const [prIntro5W1H, setPrIntro5W1H] = useState("");
  const [prHighlights, setPrHighlights] = useState<string[]>(["", "", ""]);
  const [prParagraphs, setPrParagraphs] = useState<string[]>([""]);
  const [prBoilerplate, setPrBoilerplate] = useState("");
  const [prYoutubeUrl, setPrYoutubeUrl] = useState("");

  // Dispatch v2.0 state
  const [previewText, setPreviewText] = useState("");
  const [timelyHook, setTimelyHook] = useState("");
  const [readTimeMinutes, setReadTimeMinutes] = useState<number>(4);
  const [podcastTitle, setPodcastTitle] = useState("");
  const [podcastSummary, setPodcastSummary] = useState("");
  const [podcastUrl, setPodcastUrl] = useState("");
  const [featuredEpisodeTitle, setFeaturedEpisodeTitle] = useState("");
  const [featuredEpisodeSummary, setFeaturedEpisodeSummary] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [reportUrl, setReportUrl] = useState("");
  const [tierAStats, setTierAStats] = useState<StatAnchor[]>([]);
  const [big4Signals, setBig4Signals] = useState<SignalBrief[]>([]);
  const [containsSponsor, setContainsSponsor] = useState(false);
  const [sponsorBlock, setSponsorBlock] = useState<SponsorBlock>({
    partnerName: "",
    headline: "",
    body: "",
    ctaLabel: "",
    ctaUrl: "",
  });
  const [receiptCard, setReceiptCard] = useState<ReceiptCard>({
    bigNumber: "",
    label: "",
    explanation: "",
    source: "",
  });
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [scheduledLocal, setScheduledLocal] = useState("");

  const fetchDraft = useCallback(async (t: DrawerTarget) => {
    setLoading(true);
    setLoadError(null);
    setDirty(false);
    setDispatchTab("edit");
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
      } else if (t.type === "press") {
        const p = j.draft || {};
        setMeta(p);
        setTitle(p.title || "");
        setPrSubtitle(p.subtitle || "");
        setPrDate((p.date || "").slice(0, 10));
        setPrByline(p.byline || "");
        setPrIntro5W1H(p.intro5W1H || "");
        const hi = Array.isArray(p.highlights) ? p.highlights : [];
        setPrHighlights([hi[0] || "", hi[1] || "", hi[2] || ""]);
        const rawBody = Array.isArray(p.body) ? p.body : [];
        const paras = rawBody
          .map((b: any) => (typeof b === "string" ? b : b?._type === "textBlock" ? b.text : ""))
          .map((x: string) => String(x || "").trim())
          .filter(Boolean);
        setPrParagraphs(paras.length > 0 ? paras : [""]);
        setPrBoilerplate(p.boilerplate || "");
        setPrYoutubeUrl(p.youtubeUrl || "");
        setReviewNote(p.reviewNote || "");
      } else {
        const w = j.draft || {};
        setMeta(w);
        setSubject(w.subject || "");
        setPreviewText(w.previewText || "");
        setTimelyHook(w.timelyHook || "");
        setReadTimeMinutes(Number(w.readTimeMinutes) > 0 ? Number(w.readTimeMinutes) : 4);
        setPodcastTitle(w.podcastTitle || "");
        setPodcastSummary(w.podcastSummary || "");
        setPodcastUrl(w.podcastUrl || "");
        setFeaturedEpisodeTitle(w.featuredEpisodeTitle || "");
        setFeaturedEpisodeSummary(w.featuredEpisodeSummary || "");
        setYoutubeUrl(w.youtubeUrl || "");
        setReportUrl(w.dossierUrl || "");
        setScheduledLocal(isoToKstDatetimeLocal(w.scheduledFor));
        const stats = Array.isArray(w.tierAStats) ? w.tierAStats : [];
        const padded: StatAnchor[] = [0, 1, 2].map((i) => ({
          _key: stats[i]?._key,
          value: stats[i]?.value || "",
          label: stats[i]?.label || "",
        }));
        setTierAStats(padded);
        setBig4Signals(
          Array.isArray(w.big4Signals)
            ? w.big4Signals.map((s: any) => ({
                _key: s._key,
                category: s.category || "글로벌 경제·자본",
                headline: s.headline || "",
                fact: s.fact || "",
                mechanism: s.mechanism || "",
                koreaImpact: s.koreaImpact || "",
                sourceName: s.sourceName || "",
                sourceUrl: s.sourceUrl || "",
                radarPageId: s.radarPageId || "",
              }))
            : []
        );
        setContainsSponsor(Boolean(w.containsSponsor));
        setSponsorBlock({
          partnerName: w.sponsorBlock?.partnerName || "",
          headline: w.sponsorBlock?.headline || "",
          body: w.sponsorBlock?.body || "",
          ctaLabel: w.sponsorBlock?.ctaLabel || "",
          ctaUrl: w.sponsorBlock?.ctaUrl || "",
        });
        setReceiptCard({
          bigNumber: w.receiptCard?.bigNumber || "",
          label: w.receiptCard?.label || "",
          explanation: w.receiptCard?.explanation || "",
          source: w.receiptCard?.source || "",
        });
        setWatchlist(
          Array.isArray(w.watchlist)
            ? w.watchlist.map((wl: any) => ({
                _key: wl._key,
                dateLabel: wl.dateLabel || "",
                event: wl.event || "",
                watchPoint: wl.watchPoint || "",
              }))
            : []
        );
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

  const liveDispatchDoc: WeeklyDispatchDoc | null = useMemo(() => {
    if (!target || target.type !== "dispatch") return null;
    return {
      _id: target.id,
      issueNo: meta.issueNo,
      episodeCode: meta.episodeCode,
      lang: meta.lang === "en" ? "en" : "ko",
      status: (meta.status || "draft") as WeeklyDispatchDoc["status"],
      slug: meta.slug,
      readTimeMinutes,
      subject,
      previewText,
      timelyHook,
      podcastTitle,
      podcastSummary,
      podcastUrl,
      featuredEpisodeTitle,
      featuredEpisodeSummary,
      youtubeUrl,
      dossierUrl: reportUrl,
      tierAStats,
      big4Signals,
      containsSponsor,
      sponsorBlock,
      receiptCard,
      watchlist,
      scheduledFor: kstDatetimeLocalToIso(scheduledLocal) || meta.scheduledFor,
      publishedAt: meta.publishedAt,
      reviewNote,
    };
  }, [
    target,
    meta,
    readTimeMinutes,
    subject,
    previewText,
    timelyHook,
    podcastTitle,
    podcastSummary,
    podcastUrl,
    featuredEpisodeTitle,
    featuredEpisodeSummary,
    youtubeUrl,
    reportUrl,
    tierAStats,
    big4Signals,
    containsSponsor,
    sponsorBlock,
    receiptCard,
    watchlist,
    scheduledLocal,
    reviewNote,
  ]);

  const liveEmailHtml = useMemo(() => {
    if (!liveDispatchDoc || dispatchTab !== "email") return "";
    return renderWeeklyDispatchEmailHtml(liveDispatchDoc, {
      isTest: false,
      webArchiveUrl: target?.previewUrl,
    });
  }, [liveDispatchDoc, dispatchTab, target?.previewUrl]);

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
  const isReadOnlyContent =
    (target.type === "dispatch" || target.type === "press") && isContentPublished;
  const canDeleteDraft =
    (target.type === "dossier" || target.type === "dispatch" || target.type === "press") &&
    (contentStatus === "draft" || contentStatus === "cancelled");

  function buildDispatchPayload() {
    return {
      subject: subject.trim(),
      previewText: previewText.trim(),
      timelyHook: timelyHook.trim(),
      readTimeMinutes,
      podcastTitle: podcastTitle.trim(),
      podcastSummary: podcastSummary.trim(),
      podcastUrl: podcastUrl.trim(),
      featuredEpisodeTitle: featuredEpisodeTitle.trim(),
      featuredEpisodeSummary: featuredEpisodeSummary.trim(),
      youtubeUrl: youtubeUrl.trim(),
      dossierUrl: reportUrl.trim(),
      scheduledFor: kstDatetimeLocalToIso(scheduledLocal),
      tierAStats: tierAStats.filter((st) => st.value.trim() || st.label.trim()),
      big4Signals: big4Signals.filter((s) => (s.headline || "").trim() || (s.fact || "").trim()),
      containsSponsor,
      sponsorBlock,
      receiptCard,
      watchlist: watchlist.filter((w) => (w.event || "").trim() || (w.dateLabel || "").trim()),
      reviewNote: reviewNote.trim(),
      mdbPageId: target?.mdbPageId || "",
    };
  }

  function buildPressPayload() {
    return {
      title: title.trim(),
      subtitle: prSubtitle.trim(),
      date: prDate.trim(),
      byline: prByline.trim(),
      intro5W1H: prIntro5W1H.trim(),
      highlights: prHighlights.map((h) => h.trim()).filter(Boolean),
      bodyParagraphs: prParagraphs.map((p) => p.trim()).filter(Boolean),
      boilerplate: prBoilerplate.trim(),
      youtubeUrl: prYoutubeUrl.trim(),
      reviewNote: reviewNote.trim(),
      lang: meta.lang || "ko",
      mdbPageId: target?.mdbPageId || meta.notionPageId || "",
    };
  }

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
        res = await onExecuteAction("update_dossier_draft", target.id, `${meta.episodeCode || ""} 심층 리포트 수정 저장`, {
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
      } else if (target.type === "press") {
        res = await onExecuteAction("update_press_draft", target.id, `${meta.episodeCode || ""} 보도자료 수정 저장`, {
          episodeCode: meta.episodeCode,
          payload: buildPressPayload(),
          silentSuccess,
        });
      } else {
        res = await onExecuteAction("update_dispatch_draft", target.id, `${meta.episodeCode || ""} 뉴스레터 수정 저장`, {
          episodeCode: meta.episodeCode,
          payload: buildDispatchPayload(),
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

  async function handleTestSendDispatch() {
    if (!target || target.type !== "dispatch") return;
    const defaultTo = actorEmail && actorEmail.includes("@") ? actorEmail : "team@tylerrasch.com";
    const to = window.prompt(
      "실제 렌더링된 이메일을 테스트 수신할 팀 이메일 주소를 입력하세요:",
      defaultTo
    );
    if (!to || !to.trim()) return;
    setSaving(true);
    try {
      await onExecuteAction("send_dispatch_test", target.id, `뉴스레터 내부 테스트 발송 (${to.trim()})`, {
        episodeCode: meta.episodeCode,
        payload: {
          toEmail: to.trim(),
          previewDraft: liveDispatchDoc,
        },
      });
    } finally {
      setSaving(false);
    }
  }

  async function handlePressAiRevise() {
    if (!target || target.type !== "press") return;
    const feedback = window.prompt(
      "AI에게 요청할 보도자료 수정 지시사항을 입력하세요 (예: 타일러 인용구를 더 간결하게 다듬고 한국 산업 영향 강조):",
      ""
    );
    if (!feedback || !feedback.trim()) return;
    setSaving(true);
    try {
      const res = await onExecuteAction("trigger_press_ai_revise", target.id, "보도자료 AI 수정 요청", {
        episodeCode: meta.episodeCode,
        payload: { feedback: feedback.trim() },
      });
      if (res.ok) onClose();
    } finally {
      setSaving(false);
    }
  }

  async function handleRegenerateNeonHigh() {
    if (!target) return;
    const epTarget = target.mdbPageId || meta.notionPageId || "auto";
    if (target.type === "dispatch") {
      const okConfirm = window.confirm(
        `[Gemini 4 Neon High 뉴스레터 다시 생성]\n대상: ${meta.episodeCode || target.id}\n\n최신 시그널 레이더 + 월·목 에피소드 기준으로 v2.0 7섹션 초안을 새로 생성해 덮어쓸까요? (약 30~50초 소요)`
      );
      if (!okConfirm) return;
      setSaving(true);
      try {
        const res = await onExecuteAction(
          "trigger_dispatch_assemble",
          epTarget,
          `${meta.episodeCode || "이번 주"} 뉴스레터 Neon High 재생성`,
          { episodeCode: meta.episodeCode }
        );
        if (res.ok) {
          setDirty(false);
          onClose();
        }
      } finally {
        setSaving(false);
      }
      return;
    }

    if (target.type === "press") {
      const lang = String(meta.lang || "ko").toLowerCase();
      const actionName = lang === "en" ? "trigger_press_gen_en" : "trigger_press_gen_ko";
      const okConfirm = window.confirm(
        `[Gemini 4 Neon High 보도자료 다시 생성]\n대상: ${meta.episodeCode || target.id} (${lang.toUpperCase()})\n\n대본 기반으로 보도자료 초안을 새로 생성해 덮어쓸까요? (약 30~50초 소요)`
      );
      if (!okConfirm) return;
      setSaving(true);
      try {
        const res = await onExecuteAction(actionName, epTarget, `${meta.episodeCode || ""} 보도자료(${lang.toUpperCase()}) 재생성`, {
          episodeCode: meta.episodeCode,
        });
        if (res.ok) {
          setDirty(false);
          onClose();
        }
      } finally {
        setSaving(false);
      }
    }
  }

  async function handleDeleteDraft() {
    if (!target || !canDeleteDraft) return;
    const typeLabel =
      target.type === "press" ? "보도자료" : target.type === "dossier" ? "심층 리포트" : "위클리 뉴스레터";
    const ok1 = window.confirm(
      `[미발행 ${typeLabel} 영구 삭제 확인]\n대상: ${target.type === "dispatch" ? subject : title || target.id}\n\nSanity 초안 문서를 삭제하고 Notion 검수함 카드도 아카이브할까요? (복구 불가)`
    );
    if (!ok1) return;
    setSaving(true);
    try {
      const res = await onExecuteAction("delete_content_draft", target.id, `${typeLabel} 초안 삭제`, {
        episodeCode: meta.episodeCode,
        payload: {
          contentType: target.type,
          lang: meta.lang || "ko",
          mdbPageId: target.mdbPageId || meta.notionPageId || "",
        },
      });
      if (res.ok) {
        setDirty(false);
        onClose();
      }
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
        `[심층 리포트 Unlisted 승인]\n제목: ${title.trim()}\n\n${
          dirty ? "수정본을 Sanity와 Notion 검수함에 저장한 뒤 " : ""
        }Unlisted 비공개 링크로 전환하고 Track A 협업 제안 초안 생성을 시작할까요?`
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
          `${meta.episodeCode || ""} (${String(meta.lang || "ko").toUpperCase()}) 리포트 Unlisted 승인`,
          { episodeCode: meta.episodeCode, token: meta.reviewToken }
        );
        if (res.ok) onClose();
      } finally {
        setSaving(false);
      }
      return;
    }

    if (target.type === "press") {
      const lang = String(meta.lang || "ko").toLowerCase() === "en" ? "en" : "ko";
      const slug = meta.slug?.current || target.id;
      const okConfirm = window.confirm(
        `[1BWS 보도자료 뉴스룸 공개 발행 최종 확인]\n제목: ${title.trim()}\n공개 URL: https://www.onebigworldshow.com/${lang}/press/${slug}\n\n${
          dirty ? "수정본을 Sanity와 Notion 검수함에 저장한 뒤 " : ""
        }원빅월드쇼(onebigworldshow.com) 공식 뉴스룸에 공개 발행할까요?`
      );
      if (!okConfirm) return;
      if (dirty) {
        const saved = await saveDraftOnly(true);
        if (!saved) return;
      }
      setSaving(true);
      try {
        const res = await onExecuteAction(
          "publish_press_release",
          target.id,
          `${meta.episodeCode || ""} (${lang.toUpperCase()}) 보도자료 공개 발행`,
          {
            episodeCode: meta.episodeCode,
            payload: {
              lang,
              slug,
              reviewNote: reviewNote.trim(),
              mdbPageId: target.mdbPageId || meta.notionPageId || "",
            },
          }
        );
        if (res.ok) onClose();
      } finally {
        setSaving(false);
      }
      return;
    }

    const okConfirm = window.confirm(
      `[위클리 뉴스레터 예약 확정]\n제목: ${subject.trim()}\n예약 시각: ${scheduledLocal ? `${scheduledLocal.replace("T", " ")} KST` : "다음 금요일 07:00 KST"}\n\n${
        dirty ? "수정본을 Sanity와 Notion 검수함에 저장한 뒤 " : ""
      }금요일 07:00 KST 자동 게시·배포를 예약할까요?`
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
        `${meta.episodeCode || ""} (${String(meta.lang || "ko").toUpperCase()}) 금 07:00 예약 확정`,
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
          `${meta.episodeCode || ""} 심층 리포트 ${nextStatus === "cancelled" ? "반려·취소" : "초안 복귀"}`,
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
      } else if (target.type === "press") {
        res = await onExecuteAction(
          "reject_or_revert_press",
          target.id,
          `${meta.episodeCode || ""} 보도자료 ${nextStatus === "cancelled" ? "반려·취소" : "초안 복귀"}`,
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
          `${meta.episodeCode || ""} 뉴스레터 ${nextStatus === "cancelled" ? "반려·취소" : "예약 취소 / 초안 복귀"}`,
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

  function moveSignal(idx: number, dir: -1 | 1) {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= big4Signals.length) return;
    const copy = [...big4Signals];
    const tmp = copy[idx];
    copy[idx] = copy[nextIdx];
    copy[nextIdx] = tmp;
    setBig4Signals(copy);
    setDirty(true);
  }

  const sanityStudioUrl =
    target.type === "dossier"
      ? `https://www.tylerrasch.com/admin/structure/dossier;${encodeURIComponent(target.id)}`
      : target.type === "dispatch"
      ? `https://www.tylerrasch.com/admin/structure/weeklyDispatch;${encodeURIComponent(target.id)}`
      : target.type === "press"
      ? `https://www.tylerrasch.com/admin/structure/pressRelease;${encodeURIComponent(target.id)}`
      : "";

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-[2px]" onClick={attemptClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="초안 검수 및 편집"
        className={`flex h-full w-full flex-col border-l border-white/15 bg-[#090E17] text-[#F4F4F4] shadow-2xl ${
          target.type === "dispatch" ? "max-w-3xl" : "max-w-2xl"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#00C361]">
                {target.type === "outbox"
                  ? "EMAIL OUTBOX // 초안 검수"
                  : target.type === "dossier"
                  ? "심층 리포트 // 검수 · 편집"
                  : target.type === "press"
                  ? "보도자료 · PR // 검수 · 편집"
                  : "위클리 뉴스레터 v2.0 // 검수 · 편집"}
              </span>
              {meta.lang && (
                <span className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] uppercase text-white/75">
                  {String(meta.lang).toUpperCase()}
                </span>
              )}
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
              {loading
                ? "초안 불러오는 중..."
                : target.type === "dossier" || target.type === "press"
                ? title || target.id
                : subject || target.id}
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
                  {isContentPublished ? "공개 페이지 ↗" : "웹 프리뷰 ↗"}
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
              {target.type === "dispatch" && !loading && !loadError && (
                <>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleTestSendDispatch}
                    className="rounded border border-[#FF7F24]/45 bg-[#FF7F24]/15 px-2 py-0.5 text-[#FFB076] transition hover:bg-[#FF7F24]/25 disabled:opacity-40"
                  >
                    📨 내부 테스트 발송
                  </button>
                  {!isContentPublished && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleRegenerateNeonHigh}
                      className="rounded border border-purple-400/40 bg-purple-500/15 px-2 py-0.5 text-purple-200 transition hover:bg-purple-500/25 disabled:opacity-40"
                    >
                      ✨ Neon High 다시 생성
                    </button>
                  )}
                </>
              )}
              {target.type === "press" && !loading && !loadError && !isContentPublished && (
                <>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handlePressAiRevise}
                    className="rounded border border-[#FF7F24]/45 bg-[#FF7F24]/15 px-2 py-0.5 text-[#FFB076] transition hover:bg-[#FF7F24]/25 disabled:opacity-40"
                  >
                    🤖 AI 부분 수정 요청
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleRegenerateNeonHigh}
                    className="rounded border border-purple-400/40 bg-purple-500/15 px-2 py-0.5 text-purple-200 transition hover:bg-purple-500/25 disabled:opacity-40"
                  >
                    ✨ Neon High 다시 생성
                  </button>
                </>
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

        {/* Dispatch Edit vs Live Email HTML Preview Mode Bar */}
        {target.type === "dispatch" && !loading && !loadError && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0C121D] px-5 py-2">
            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-black/30 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setDispatchTab("edit")}
                className={`rounded-md px-3 py-1 font-semibold transition ${
                  dispatchTab === "edit" ? "bg-[#00C361] text-black" : "text-white/65 hover:text-white"
                }`}
              >
                ✏️ v2.0 7섹션 편집
              </button>
              <button
                type="button"
                onClick={() => setDispatchTab("email")}
                className={`rounded-md px-3 py-1 font-semibold transition ${
                  dispatchTab === "email" ? "bg-[#FF7F24] text-black" : "text-white/65 hover:text-white"
                }`}
              >
                📧 이메일 HTML 프리뷰
              </button>
            </div>
            {dispatchTab === "email" && (
              <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-black/30 p-0.5 font-mono text-[11px]">
                <button
                  type="button"
                  onClick={() => setEmailViewport("desktop")}
                  className={`rounded px-2.5 py-1 transition ${
                    emailViewport === "desktop" ? "bg-white/15 text-white" : "text-white/50 hover:text-white/80"
                  }`}
                >
                  🖥 데스크톱 (640px)
                </button>
                <button
                  type="button"
                  onClick={() => setEmailViewport("mobile")}
                  className={`rounded px-2.5 py-1 transition ${
                    emailViewport === "mobile" ? "bg-white/15 text-white" : "text-white/50 hover:text-white/80"
                  }`}
                >
                  📱 모바일 (375px)
                </button>
              </div>
            )}
          </div>
        )}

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
                  <span className="font-mono text-[11px] text-white/55">첨부 Unlisted 리포트 링크: </span>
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
                  <div key={sec._key || idx} className="space-y-2 rounded-lg border border-white/10 bg-white/[0.02] p-3">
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
          ) : target.type === "press" ? (
            /* PRESS RELEASE (KO/EN) INLINE EDITOR */
            <>
              {isReadOnlyContent && (
                <div className="rounded-lg border border-[#00C361]/35 bg-[#00C361]/10 px-3.5 py-2.5 text-xs text-[#A7F3D0]">
                  이미 공식 뉴스룸에 발행 완료(published)된 보도자료입니다. 감사 무결성 보호를 위해 읽기 전용으로 잠겨 있습니다 (HTTP 409).
                </div>
              )}

              <div>
                <label className="mb-1 block font-mono text-[11px] text-white/55">보도자료 헤드라인 (Headline)</label>
                <input
                  type="text"
                  disabled={isReadOnlyContent}
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setDirty(true);
                  }}
                  className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 text-sm font-semibold text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-white/55">부제목 (Subtitle)</label>
                <input
                  type="text"
                  disabled={isReadOnlyContent}
                  value={prSubtitle}
                  onChange={(e) => {
                    setPrSubtitle(e.target.value);
                    setDirty(true);
                  }}
                  className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 text-xs text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-white/55">배포 일자 (Date)</label>
                  <input
                    type="date"
                    disabled={isReadOnlyContent}
                    value={prDate}
                    onChange={(e) => {
                      setPrDate(e.target.value);
                      setDirty(true);
                    }}
                    className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 font-mono text-xs text-white [color-scheme:dark] focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-mono text-[11px] text-white/55">바이라인 · 배포처 (Byline)</label>
                  <input
                    type="text"
                    disabled={isReadOnlyContent}
                    value={prByline}
                    onChange={(e) => {
                      setPrByline(e.target.value);
                      setDirty(true);
                    }}
                    className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 text-xs text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block font-mono text-[11px] text-white/55">핵심 요약 3줄 (Key Highlights)</label>
                {prHighlights.map((hl, idx) => (
                  <input
                    key={idx}
                    type="text"
                    disabled={isReadOnlyContent}
                    value={hl}
                    onChange={(e) => {
                      const next = [...prHighlights];
                      next[idx] = e.target.value;
                      setPrHighlights(next);
                      setDirty(true);
                    }}
                    placeholder={`핵심 요약 ${idx + 1}`}
                    className="w-full rounded-md border border-white/15 bg-[#0D1420] px-3 py-1.5 text-xs text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                  />
                ))}
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-white/55">5W1H 핵심 리드문 (Lead Paragraph)</label>
                <textarea
                  rows={4}
                  disabled={isReadOnlyContent}
                  value={prIntro5W1H}
                  onChange={(e) => {
                    setPrIntro5W1H(e.target.value);
                    setDirty(true);
                  }}
                  className="w-full resize-y rounded-lg border border-white/15 bg-[#0D1420] p-3 text-sm leading-relaxed text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-mono text-[11px] text-white/55">본문 문단 ({prParagraphs.length}) · 인용구 포함</label>
                  {!isReadOnlyContent && (
                    <button
                      type="button"
                      onClick={() => {
                        setPrParagraphs([...prParagraphs, ""]);
                        setDirty(true);
                      }}
                      className="rounded border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-white/80 hover:bg-white/15"
                    >
                      + 문단 추가
                    </button>
                  )}
                </div>
                {prParagraphs.map((para, idx) => (
                  <div key={idx} className="space-y-1.5 rounded-lg border border-white/10 bg-white/[0.02] p-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-[#00C361]">문단 {idx + 1}</span>
                      {!isReadOnlyContent && prParagraphs.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            setPrParagraphs(prParagraphs.filter((_, i) => i !== idx));
                            setDirty(true);
                          }}
                          className="font-mono text-[10px] text-red-400/80 hover:text-red-300"
                        >
                          삭제
                        </button>
                      )}
                    </div>
                    <textarea
                      rows={4}
                      disabled={isReadOnlyContent}
                      value={para}
                      onChange={(e) => {
                        const next = [...prParagraphs];
                        next[idx] = e.target.value;
                        setPrParagraphs(next);
                        setDirty(true);
                      }}
                      className="w-full resize-y rounded-md border border-white/15 bg-[#0D1420] p-2.5 text-xs leading-relaxed text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-white/55">연결 YouTube 영상 URL</label>
                <input
                  type="url"
                  disabled={isReadOnlyContent}
                  value={prYoutubeUrl}
                  onChange={(e) => {
                    setPrYoutubeUrl(e.target.value);
                    setDirty(true);
                  }}
                  className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 font-mono text-xs text-white/85 focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-white/55">기업 소개 · 보도 문의처 (Boilerplate)</label>
                <textarea
                  rows={4}
                  disabled={isReadOnlyContent}
                  value={prBoilerplate}
                  onChange={(e) => {
                    setPrBoilerplate(e.target.value);
                    setDirty(true);
                  }}
                  className="w-full resize-y rounded-lg border border-white/15 bg-[#0D1420] p-3 text-xs leading-relaxed text-white/90 focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-white/55">검수 / 반려 메모 (Review Note)</label>
                <input
                  type="text"
                  disabled={isReadOnlyContent}
                  value={reviewNote}
                  onChange={(e) => {
                    setReviewNote(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="수정·반려 사유 메모 (Sanity + Notion 검수함 동시 저장)"
                  className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 text-xs text-white placeholder:text-white/30 focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                />
              </div>
            </>
          ) : dispatchTab === "email" ? (
            /* LIVE EMAIL HTML PREVIEW (Exact Single-Source-of-Truth Resend HTML) */
            <div className="flex flex-col items-center">
              <div className="mb-2.5 w-full rounded-lg border border-white/10 bg-[#0D1420] px-3.5 py-2 text-xs text-white/75">
                <div className="truncate">
                  <span className="font-mono text-white/45">Subject: </span>
                  <strong className="text-white">
                    {containsSponsor && !subject.startsWith("(광고)") ? `(광고) ${subject}` : subject || "(제목 없음)"}
                  </strong>
                </div>
                {previewText && (
                  <div className="mt-0.5 truncate text-[11px] text-white/55">
                    <span className="font-mono text-white/40">Preheader: </span>
                    {previewText}
                  </div>
                )}
              </div>
              <div
                className="w-full overflow-hidden rounded-xl border border-white/15 bg-[#F2F3F5] shadow-xl transition-all"
                style={{ maxWidth: emailViewport === "mobile" ? "390px" : "680px" }}
              >
                <iframe
                  title="1BWS Weekly Brief Email HTML Preview"
                  srcDoc={liveEmailHtml}
                  sandbox="allow-popups allow-popups-to-escape-sandbox"
                  className="h-[68vh] w-full border-0 bg-[#F2F3F5]"
                />
              </div>
            </div>
          ) : (
            /* FULL v2.0 7-SECTION WEEKLY BRIEF INLINE EDITOR */
            <>
              {isReadOnlyContent && (
                <div className="rounded-lg border border-[#00C361]/35 bg-[#00C361]/10 px-3.5 py-2.5 text-xs text-[#A7F3D0]">
                  이미 발행 완료(published)된 호수입니다. 감사 무결성 보호를 위해 읽기 전용으로 잠겨 있습니다 (HTTP 409).
                </div>
              )}

              {/* Section 0: Header & Schedule */}
              <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#FF7F24]">
                  SECTION 00 // 마스트헤드 & 이번 주 한 줄 시선
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-white/55">뉴스레터 제목 (Email Subject)</label>
                  <input
                    type="text"
                    disabled={isReadOnlyContent}
                    value={subject}
                    onChange={(e) => {
                      setSubject(e.target.value);
                      setDirty(true);
                    }}
                    className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 text-sm font-semibold text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block font-mono text-[11px] text-white/55">인박스 프리뷰 문구 (Preview Text)</label>
                    <input
                      type="text"
                      disabled={isReadOnlyContent}
                      value={previewText}
                      onChange={(e) => {
                        setPreviewText(e.target.value);
                        setDirty(true);
                      }}
                      className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 text-xs text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] text-white/55">예상 읽기 (분)</label>
                    <input
                      type="number"
                      min={1}
                      max={15}
                      disabled={isReadOnlyContent}
                      value={readTimeMinutes}
                      onChange={(e) => {
                        setReadTimeMinutes(Math.max(1, Number(e.target.value) || 4));
                        setDirty(true);
                      }}
                      className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 font-mono text-xs text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-white/55">예약 발송 시각 (KST · 매주 금요일 07:00 권장)</label>
                  <input
                    type="datetime-local"
                    disabled={isReadOnlyContent}
                    value={scheduledLocal}
                    onChange={(e) => {
                      setScheduledLocal(e.target.value);
                      setDirty(true);
                    }}
                    className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 font-mono text-xs text-white [color-scheme:dark] focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-white/55">이번 주 한 줄 시선 (Editor&apos;s Note · 3~4문장)</label>
                  <textarea
                    rows={5}
                    disabled={isReadOnlyContent}
                    value={timelyHook}
                    onChange={(e) => {
                      setTimelyHook(e.target.value);
                      setDirty(true);
                    }}
                    className="w-full resize-y rounded-lg border border-white/15 bg-[#0D1420] p-3 text-sm leading-relaxed text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Section 1: Mon Podcast + Thu Talking-Head + Tier A Stats */}
              <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#00C361]">
                  SECTION 01 // THIS WEEK ON 1BWS (월 18:00 팟캐스트 + 목 18:00 토킹헤드)
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2 rounded-lg border border-white/10 bg-[#0B1018] p-3">
                    <div className="font-mono text-[10px] text-[#00C361]">STEP 1 · 월 18:00 팟캐스트 빌드업</div>
                    <input
                      type="text"
                      disabled={isReadOnlyContent}
                      value={podcastTitle}
                      onChange={(e) => {
                        setPodcastTitle(e.target.value);
                        setDirty(true);
                      }}
                      placeholder="월요일 팟캐스트 제목"
                      className="w-full rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 text-xs font-semibold text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                    />
                    <textarea
                      rows={3}
                      disabled={isReadOnlyContent}
                      value={podcastSummary}
                      onChange={(e) => {
                        setPodcastSummary(e.target.value);
                        setDirty(true);
                      }}
                      placeholder="팟캐스트 빌드업 핵심 요약 1~2문장"
                      className="w-full resize-y rounded-md border border-white/15 bg-[#0D1420] p-2 text-xs leading-relaxed text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                    />
                    <input
                      type="url"
                      disabled={isReadOnlyContent}
                      value={podcastUrl}
                      onChange={(e) => {
                        setPodcastUrl(e.target.value);
                        setDirty(true);
                      }}
                      placeholder="https://www.youtube.com/..."
                      className="w-full rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 font-mono text-[11px] text-white/80 focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                    />
                  </div>

                  <div className="space-y-2 rounded-lg border border-white/10 bg-[#0B1018] p-3">
                    <div className="font-mono text-[10px] text-[#FF7F24]">STEP 2 · 목 18:00 토킹헤드 본편</div>
                    <input
                      type="text"
                      disabled={isReadOnlyContent}
                      value={featuredEpisodeTitle}
                      onChange={(e) => {
                        setFeaturedEpisodeTitle(e.target.value);
                        setDirty(true);
                      }}
                      placeholder="목요일 토킹헤드 본편 제목"
                      className="w-full rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 text-xs font-semibold text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                    />
                    <textarea
                      rows={3}
                      disabled={isReadOnlyContent}
                      value={featuredEpisodeSummary}
                      onChange={(e) => {
                        setFeaturedEpisodeSummary(e.target.value);
                        setDirty(true);
                      }}
                      placeholder="본편 핵심 해부 요약 1~2문장"
                      className="w-full resize-y rounded-md border border-white/15 bg-[#0D1420] p-2 text-xs leading-relaxed text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                    />
                    <input
                      type="url"
                      disabled={isReadOnlyContent}
                      value={youtubeUrl}
                      onChange={(e) => {
                        setYoutubeUrl(e.target.value);
                        setDirty(true);
                      }}
                      placeholder="YouTube 본편 URL"
                      className="w-full rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 font-mono text-[11px] text-white/80 focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                    />
                    <input
                      type="url"
                      disabled={isReadOnlyContent}
                      value={reportUrl}
                      onChange={(e) => {
                        setReportUrl(e.target.value);
                        setDirty(true);
                      }}
                      placeholder="심층 리포트 URL"
                      className="w-full rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 font-mono text-[11px] text-white/80 focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block font-mono text-[11px] text-white/55">핵심 지표 3개 (Tier A Anchor Metrics)</label>
                  {tierAStats.map((st, idx) => (
                    <div key={st._key || idx} className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        disabled={isReadOnlyContent}
                        value={st.value}
                        onChange={(e) => {
                          const next = [...tierAStats];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setTierAStats(next);
                          setDirty(true);
                        }}
                        placeholder={`수치 ${idx + 1} (예: 140주)`}
                        className="rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 font-mono text-xs text-[#00C361] focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                      />
                      <input
                        type="text"
                        disabled={isReadOnlyContent}
                        value={st.label}
                        onChange={(e) => {
                          const next = [...tierAStats];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setTierAStats(next);
                          setDirty(true);
                        }}
                        placeholder="지표 한 줄 설명"
                        className="col-span-2 rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 text-xs text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 2: THE BIG 4 SIGNALS */}
              <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#60A5FA]">
                    SECTION 02 // THE BIG 4 SIGNALS ({big4Signals.length})
                  </div>
                  {!isReadOnlyContent && big4Signals.length < 6 && (
                    <button
                      type="button"
                      onClick={() => {
                        setBig4Signals([
                          ...big4Signals,
                          {
                            category: SIGNAL_CATEGORIES[big4Signals.length % SIGNAL_CATEGORIES.length],
                            headline: "",
                            fact: "",
                            mechanism: "",
                            koreaImpact: "",
                            sourceName: "",
                            sourceUrl: "",
                          },
                        ]);
                        setDirty(true);
                      }}
                      className="rounded border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-white/80 hover:bg-white/15"
                    >
                      + 시그널 추가
                    </button>
                  )}
                </div>

                {big4Signals.length === 0 ? (
                  <p className="text-xs text-white/45">
                    아직 시그널 카드가 없습니다. 상단 &apos;✨ Neon High 다시 생성&apos;을 누르거나 &apos;+ 시그널 추가&apos;로 직접 작성하세요.
                  </p>
                ) : (
                  big4Signals.map((sig, idx) => (
                    <div key={sig._key || idx} className="space-y-2 rounded-lg border border-white/10 bg-[#0B1018] p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-bold text-[#FF7F24]">SIGNAL {idx + 1}</span>
                          <select
                            disabled={isReadOnlyContent}
                            value={sig.category || "글로벌 경제·자본"}
                            onChange={(e) => {
                              const next = [...big4Signals];
                              next[idx] = { ...next[idx], category: e.target.value };
                              setBig4Signals(next);
                              setDirty(true);
                            }}
                            className="rounded border border-white/15 bg-[#0D1420] px-2 py-0.5 text-[11px] text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                          >
                            {SIGNAL_CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                        {!isReadOnlyContent && (
                          <div className="flex items-center gap-1.5 font-mono text-[10px]">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveSignal(idx, -1)}
                              className="rounded border border-white/10 px-1.5 py-0.5 text-white/60 hover:text-white disabled:opacity-30"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={idx === big4Signals.length - 1}
                              onClick={() => moveSignal(idx, 1)}
                              className="rounded border border-white/10 px-1.5 py-0.5 text-white/60 hover:text-white disabled:opacity-30"
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setBig4Signals(big4Signals.filter((_, i) => i !== idx));
                                setDirty(true);
                              }}
                              className="rounded border border-red-500/30 px-1.5 py-0.5 text-red-400/80 hover:text-red-300"
                            >
                              삭제
                            </button>
                          </div>
                        )}
                      </div>
                      <input
                        type="text"
                        disabled={isReadOnlyContent}
                        value={sig.headline || ""}
                        onChange={(e) => {
                          const next = [...big4Signals];
                          next[idx] = { ...next[idx], headline: e.target.value };
                          setBig4Signals(next);
                          setDirty(true);
                        }}
                        placeholder="시그널 헤드라인"
                        className="w-full rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 text-xs font-semibold text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                      />
                      <textarea
                        rows={2}
                        disabled={isReadOnlyContent}
                        value={sig.fact || ""}
                        onChange={(e) => {
                          const next = [...big4Signals];
                          next[idx] = { ...next[idx], fact: e.target.value };
                          setBig4Signals(next);
                          setDirty(true);
                        }}
                        placeholder="핵심 팩트 1문장 (+검증 수치)"
                        className="w-full resize-y rounded-md border border-white/15 bg-[#0D1420] p-2 text-xs leading-relaxed text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                      />
                      <textarea
                        rows={2}
                        disabled={isReadOnlyContent}
                        value={sig.mechanism || ""}
                        onChange={(e) => {
                          const next = [...big4Signals];
                          next[idx] = { ...next[idx], mechanism: e.target.value };
                          setBig4Signals(next);
                          setDirty(true);
                        }}
                        placeholder="이면의 구조 (Hidden Mechanism)"
                        className="w-full resize-y rounded-md border border-white/15 bg-[#0D1420] p-2 text-xs leading-relaxed text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                      />
                      <textarea
                        rows={2}
                        disabled={isReadOnlyContent}
                        value={sig.koreaImpact || ""}
                        onChange={(e) => {
                          const next = [...big4Signals];
                          next[idx] = { ...next[idx], koreaImpact: e.target.value };
                          setBig4Signals(next);
                          setDirty(true);
                        }}
                        placeholder="한국 · 비즈니스 시사점 (Korean Link)"
                        className="w-full resize-y rounded-md border border-white/15 bg-[#0D1420] p-2 text-xs leading-relaxed text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                      />
                      <div className="grid gap-2 sm:grid-cols-3">
                        <input
                          type="text"
                          disabled={isReadOnlyContent}
                          value={sig.sourceName || ""}
                          onChange={(e) => {
                            const next = [...big4Signals];
                            next[idx] = { ...next[idx], sourceName: e.target.value };
                            setBig4Signals(next);
                            setDirty(true);
                          }}
                          placeholder="1차 출처명 (예: Reuters)"
                          className="rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 text-xs text-white/85 focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                        />
                        <input
                          type="url"
                          disabled={isReadOnlyContent}
                          value={sig.sourceUrl || ""}
                          onChange={(e) => {
                            const next = [...big4Signals];
                            next[idx] = { ...next[idx], sourceUrl: e.target.value };
                            setBig4Signals(next);
                            setDirty(true);
                          }}
                          placeholder="https://..."
                          className="sm:col-span-2 rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 font-mono text-[11px] text-white/80 focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Section 3: Optional Sponsor / Partner Brief */}
              <div className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#F4C542]">
                    SECTION 03 // PARTNER BRIEF (B2B 스폰서 슬롯 · 선택)
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-white/80">
                    <input
                      type="checkbox"
                      disabled={isReadOnlyContent}
                      checked={containsSponsor}
                      onChange={(e) => {
                        setContainsSponsor(e.target.checked);
                        setDirty(true);
                      }}
                      className="rounded border-white/25 bg-[#0D1420] accent-[#FF7F24]"
                    />
                    <span>스폰서 포함 (제목 `(광고)` 자동 부착)</span>
                  </label>
                </div>
                {containsSponsor && (
                  <div className="space-y-2 pt-1">
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        disabled={isReadOnlyContent}
                        value={sponsorBlock.partnerName || ""}
                        onChange={(e) => {
                          setSponsorBlock({ ...sponsorBlock, partnerName: e.target.value });
                          setDirty(true);
                        }}
                        placeholder="파트너 브랜드명"
                        className="rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 text-xs text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                      />
                      <input
                        type="text"
                        disabled={isReadOnlyContent}
                        value={sponsorBlock.headline || ""}
                        onChange={(e) => {
                          setSponsorBlock({ ...sponsorBlock, headline: e.target.value });
                          setDirty(true);
                        }}
                        placeholder="파트너 브리프 헤드라인"
                        className="rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 text-xs text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                      />
                    </div>
                    <textarea
                      rows={3}
                      disabled={isReadOnlyContent}
                      value={sponsorBlock.body || ""}
                      onChange={(e) => {
                        setSponsorBlock({ ...sponsorBlock, body: e.target.value });
                        setDirty(true);
                      }}
                      placeholder="파트너 인사이트 카피"
                      className="w-full resize-y rounded-md border border-white/15 bg-[#0D1420] p-2 text-xs leading-relaxed text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                    />
                    <div className="grid gap-2 sm:grid-cols-3">
                      <input
                        type="text"
                        disabled={isReadOnlyContent}
                        value={sponsorBlock.ctaLabel || ""}
                        onChange={(e) => {
                          setSponsorBlock({ ...sponsorBlock, ctaLabel: e.target.value });
                          setDirty(true);
                        }}
                        placeholder="CTA 버튼명"
                        className="rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 text-xs text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                      />
                      <input
                        type="url"
                        disabled={isReadOnlyContent}
                        value={sponsorBlock.ctaUrl || ""}
                        onChange={(e) => {
                          setSponsorBlock({ ...sponsorBlock, ctaUrl: e.target.value });
                          setDirty(true);
                        }}
                        placeholder="https://partner-landing..."
                        className="sm:col-span-2 rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 font-mono text-[11px] text-white/80 focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Section 4: THE RECEIPT */}
              <div className="space-y-2.5 rounded-xl border border-white/10 bg-black/50 p-3.5">
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#FF7F24]">
                  SECTION 04 // THE RECEIPT (금주의 숫자 영수증)
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    disabled={isReadOnlyContent}
                    value={receiptCard.bigNumber || ""}
                    onChange={(e) => {
                      setReceiptCard({ ...receiptCard, bigNumber: e.target.value });
                      setDirty(true);
                    }}
                    placeholder="압도적 숫자 (예: $1.16조)"
                    className="rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 font-mono text-sm font-bold text-[#FF7F24] focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                  />
                  <input
                    type="text"
                    disabled={isReadOnlyContent}
                    value={receiptCard.label || ""}
                    onChange={(e) => {
                      setReceiptCard({ ...receiptCard, label: e.target.value });
                      setDirty(true);
                    }}
                    placeholder="숫자 한 줄 라벨"
                    className="sm:col-span-2 rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 text-xs font-semibold text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                  />
                </div>
                <textarea
                  rows={3}
                  disabled={isReadOnlyContent}
                  value={receiptCard.explanation || ""}
                  onChange={(e) => {
                    setReceiptCard({ ...receiptCard, explanation: e.target.value });
                    setDirty(true);
                  }}
                  placeholder="2줄 해설 (캡처·공유하고 싶어지는 인사이트)"
                  className="w-full resize-y rounded-md border border-white/15 bg-[#0D1420] p-2 text-xs leading-relaxed text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                />
                <input
                  type="text"
                  disabled={isReadOnlyContent}
                  value={receiptCard.source || ""}
                  onChange={(e) => {
                    setReceiptCard({ ...receiptCard, source: e.target.value });
                    setDirty(true);
                  }}
                  placeholder="1차 데이터 출처 (예: Reuters · 중국 해관총서)"
                  className="w-full rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 font-mono text-[11px] text-white/80 focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                />
              </div>

              {/* Section 5: NEXT WEEK'S WATCHLIST */}
              <div className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-white/75">
                    SECTION 05 // NEXT WEEK&apos;S WATCHLIST ({watchlist.length})
                  </div>
                  {!isReadOnlyContent && watchlist.length < 5 && (
                    <button
                      type="button"
                      onClick={() => {
                        setWatchlist([...watchlist, { dateLabel: "", event: "", watchPoint: "" }]);
                        setDirty(true);
                      }}
                      className="rounded border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-white/80 hover:bg-white/15"
                    >
                      + 일정 추가
                    </button>
                  )}
                </div>
                {watchlist.map((wl, idx) => (
                  <div key={wl._key || idx} className="space-y-1.5 rounded-lg border border-white/10 bg-[#0B1018] p-2.5">
                    <div className="grid gap-2 sm:grid-cols-4">
                      <input
                        type="text"
                        disabled={isReadOnlyContent}
                        value={wl.dateLabel || ""}
                        onChange={(e) => {
                          const next = [...watchlist];
                          next[idx] = { ...next[idx], dateLabel: e.target.value };
                          setWatchlist(next);
                          setDirty(true);
                        }}
                        placeholder="12/15 (월)"
                        className="rounded-md border border-white/15 bg-[#0D1420] px-2 py-1 font-mono text-xs text-[#FF7F24] focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                      />
                      <input
                        type="text"
                        disabled={isReadOnlyContent}
                        value={wl.event || ""}
                        onChange={(e) => {
                          const next = [...watchlist];
                          next[idx] = { ...next[idx], event: e.target.value };
                          setWatchlist(next);
                          setDirty(true);
                        }}
                        placeholder="이벤트명 (예: 미 연준 FOMC 금리 결정)"
                        className="sm:col-span-2 rounded-md border border-white/15 bg-[#0D1420] px-2 py-1 text-xs font-semibold text-white focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                      />
                      {!isReadOnlyContent && (
                        <button
                          type="button"
                          onClick={() => {
                            setWatchlist(watchlist.filter((_, i) => i !== idx));
                            setDirty(true);
                          }}
                          className="rounded-md border border-red-500/30 bg-red-500/10 px-2 py-1 font-mono text-[10px] text-red-300 hover:bg-red-500/20"
                        >
                          삭제
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      disabled={isReadOnlyContent}
                      value={wl.watchPoint || ""}
                      onChange={(e) => {
                        const next = [...watchlist];
                        next[idx] = { ...next[idx], watchPoint: e.target.value };
                        setWatchlist(next);
                        setDirty(true);
                      }}
                      placeholder="1줄 관전 포인트"
                      className="w-full rounded-md border border-white/15 bg-[#0D1420] px-2.5 py-1.5 text-xs text-white/85 focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                    />
                  </div>
                ))}
              </div>

              {/* Review Note */}
              <div>
                <label className="mb-1 block font-mono text-[11px] text-white/55">검수 / 반려 메모 (Review Note)</label>
                <input
                  type="text"
                  disabled={isReadOnlyContent}
                  value={reviewNote}
                  onChange={(e) => {
                    setReviewNote(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="수정·반려 사유 메모 (Sanity + Notion 검수함 동시 저장)"
                  className="w-full rounded-lg border border-white/15 bg-[#0D1420] px-3 py-2 text-xs text-white placeholder:text-white/30 focus:border-[#00C361] focus:outline-none disabled:opacity-50"
                />
              </div>
            </>
          )}
        </div>

        {/* Sticky Footer Actions */}
        {!loading && !loadError && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 bg-[#0B111C] px-5 py-3.5">
            {/* Left: Reject / Cancel / Revert / Delete */}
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

              {(target.type === "dossier" || target.type === "dispatch" || target.type === "press") && !isContentPublished && (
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
                        ? "예약 취소 (초안 복귀)"
                        : contentStatus === "unlisted"
                        ? "Unlisted 철회 (초안 복귀)"
                        : "초안으로 복구"}
                    </button>
                  )}
                  {canDeleteDraft && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleDeleteDraft}
                      className="rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs text-white/60 transition hover:border-red-500/40 hover:bg-red-500/15 hover:text-red-300 disabled:opacity-40"
                    >
                      삭제
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Right: Save & Execute */}
            <div className="flex flex-wrap items-center gap-2">
              {!(target.type === "outbox" && isOutboxSent) && !isReadOnlyContent && (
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

              {target.type === "press" && contentStatus === "draft" && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveAndExecute}
                  className="rounded-lg bg-[#00C361] px-3.5 py-1.5 text-xs font-bold text-black transition hover:brightness-110 disabled:opacity-40"
                >
                  {saving ? "처리 중..." : dirty ? "저장 후 뉴스룸 발행" : "그대로 뉴스룸 발행"}
                </button>
              )}

              {target.type === "dispatch" && contentStatus === "draft" && Boolean(meta.reviewToken) && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveAndExecute}
                  className="rounded-lg bg-[#00C361] px-3.5 py-1.5 text-xs font-bold text-black transition hover:brightness-110 disabled:opacity-40"
                >
                  {saving ? "처리 중..." : dirty ? "저장 후 금 07:00 예약" : "그대로 금 07:00 예약"}
                </button>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
