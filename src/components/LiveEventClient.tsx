"use client";

import React, { useEffect, useRef, useState } from "react";
import { LIVE_EVENT_PANELS, type LiveEventConfig } from "@/config/liveEvent";
import type { BwsVideoItem } from "@/lib/bwsVideos";

const YOUTUBE_1BWS_URL = "https://www.youtube.com/@1bigworldshow";
const YOUTUBE_1BWS_SUB_URL = "https://www.youtube.com/@1bigworldshow?sub_confirmation=1";
const YOUTUBE_REALLY_TYLER_URL = "https://www.youtube.com/@reallytylerofficial";
const INSTAGRAM_1BWS_URL = "https://www.instagram.com/onebigworldshow";
const CANONICAL_LIVE_URL = "https://www.onebigworldshow.com/live";

const GOOGLE_CALENDAR_URL =
  "https://calendar.google.com/calendar/render?action=TEMPLATE" +
  "&text=" +
  encodeURIComponent("1BWS DIALOG 2027 — 원빅월드쇼 라이브") +
  "&dates=20270115T103000Z/20270115T120000Z" +
  "&details=" +
  encodeURIComponent(
    "2027년 1월 15일(금) 19:30 KST, 타일러 라쉬와 함께하는 원빅월드쇼 1BWS DIALOG 2027 (1부 메인 라이브 토크·팟캐스트 동시 생중계).\n\n시청 링크: https://www.onebigworldshow.com/live\n현장 티켓: https://event-us.kr/ud7zc2ay/event/142000"
  ) +
  "&location=" +
  encodeURIComponent("송해아트홀 (서울 구로구 경인로 611-17 지하 1층) / https://www.onebigworldshow.com/live");

const ASSETS = {
  posterKey: "/1BWS-6/assets/dialog-2027/poster-dialog-key.jpg",
  posterOrbital: "/1BWS-6/assets/dialog-2027/poster-orbital-grain.jpg",
  portraitCloseup: "/1BWS-6/assets/dialog-2027/portrait-closeup.jpg",
  comingBook: "/1BWS-6/assets/dialog-2027/coming-book.png",
  comingApp: "/1BWS-6/assets/dialog-2027/coming-app.png",
  comingGoods: "/1BWS-6/assets/dialog-2027/coming-goods.png",
  tylerArms: "/1BWS-6/assets/dialog-2027/tyler-arms-cutout.png",
  tylerPoint: "/1BWS-6/assets/dialog-2027/tyler-point-cutout.png",
  tylerLaugh: "/1BWS-6/assets/dialog-2027/tyler-laugh-cutout.png",
};

type Lang = "ko" | "en";

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function computeCountdown(targetIso: string): CountdownState {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (!Number.isFinite(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    isPast: false,
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function downloadEventIcs() {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//One Big World Show//1BWS DIALOG 2027//KO",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:1bws-dialog-2027@onebigworldshow.com",
    "DTSTAMP:20261229T000000Z",
    "DTSTART:20270115T103000Z",
    "DTEND:20270115T120000Z",
    "SUMMARY:1BWS DIALOG 2027 — 원빅월드쇼 라이브",
    "DESCRIPTION:1부 메인 라이브 토크·팟캐스트 동시 생중계 (19:30 KST 시작). 시청 링크: https://www.onebigworldshow.com/live",
    "LOCATION:송해아트홀 (서울 구로구 경인로 611-17 지하 1층) / https://www.onebigworldshow.com/live",
    "URL:https://www.onebigworldshow.com/live",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "1BWS-DIALOG-2027.ics";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function copyShareLink(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback for older mobile WebViews (KakaoTalk, etc.)
    }
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function LiveEventClient({
  config,
  episodes,
}: {
  config: LiveEventConfig;
  episodes: BwsVideoItem[];
}) {
  const [lang, setLang] = useState<Lang>("ko");
  const [mounted, setMounted] = useState(false);
  const [countdown, setCountdown] = useState<CountdownState>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPast: false,
  });
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Mailing list inline form state (Goal #3)
  const [email, setEmail] = useState("");
  const [consentPrivacy, setConsentPrivacy] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState(false);

  // Sticky mobile conversion bar visibility
  const heroRef = useRef<HTMLElement | null>(null);
  const updatesRef = useRef<HTMLElement | null>(null);
  const [heroVisible, setHeroVisible] = useState(true);
  const [updatesVisible, setUpdatesVisible] = useState(false);

  const isEn = lang === "en";
  const hasVideoId = Boolean(config.youtubeVideoId);
  const isPlayerMode = config.status !== "coming_soon";
  const watchUrl = hasVideoId
    ? `https://www.youtube.com/watch?v=${config.youtubeVideoId}`
    : YOUTUBE_1BWS_URL;
  const embedUrl = hasVideoId
    ? `https://www.youtube.com/embed/${config.youtubeVideoId}?${
        config.status === "live" ? "autoplay=1&" : ""
      }rel=0&modestbranding=1`
    : "";

  useEffect(() => {
    setMounted(true);
    setCountdown(computeCountdown(config.startTimeISO));
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(config.startTimeISO));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [config.startTimeISO]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === heroRef.current) setHeroVisible(entry.isIntersecting);
          if (entry.target === updatesRef.current) setUpdatesVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.12 }
    );
    if (heroRef.current) io.observe(heroRef.current);
    if (updatesRef.current) io.observe(updatesRef.current);
    return () => io.disconnect();
  }, []);

  const handleCopy = async () => {
    const targetUrl =
      typeof window !== "undefined" && window.location.hostname.includes("onebigworldshow")
        ? window.location.href.split("#")[0]
        : CANONICAL_LIVE_URL;
    const ok = await copyShareLink(targetUrl);
    setToastMsg(
      ok
        ? isEn
          ? "Event page link copied."
          : "이벤트 페이지 링크가 복사되었습니다."
        : isEn
          ? "Please copy the URL from your browser bar."
          : "주소창에서 링크를 직접 복사해 주세요."
    );
  };

  const handleIcsDownload = () => {
    downloadEventIcs();
    setToastMsg(
      isEn
        ? "Calendar invite (.ics) downloaded."
        : "캘린더 일정 파일이 저장되었습니다."
    );
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setFormError(
        isEn
          ? "Please enter a valid email address."
          : "올바른 이메일 주소를 입력해 주세요."
      );
      return;
    }
    if (!consentPrivacy) {
      setFormError(
        isEn
          ? "Please agree to email collection to receive updates."
          : "소식 수신을 위해 개인정보(이메일) 수집·이용에 동의해 주세요."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/1bws-inbound", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          desk: "newsletter",
          data: {
            email: trimmed,
            lang,
            consentPrivacy: true,
            consentMarketing: true,
            source: "live-dialog-2027",
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || "Subscription failed");
      }
      setSubscribed(true);
      setEmail("");
    } catch {
      setFormError(
        isEn
          ? "Something went wrong. Please try again in a moment."
          : "잠시 후 다시 시도해 주세요. 문제가 계속되면 request@tylerrasch.com으로 연락 부탁드립니다."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const showStickyMobile = !heroVisible && !updatesVisible;

  return (
    <>
      <a href="#live-main" className="bws-live-skip">
        {isEn ? "Skip to main content" : "본문으로 바로가기"}
      </a>

      {/* =====================================================================
          MINIMAL DISTRACTION-FREE CONVERSION HEADER
          ===================================================================== */}
      <header className="bws-live-header">
        <div className="bws-live-header-inner">
          <a href="/" className="bws-live-brand" aria-label="One Big World Show Home">
            <img
              src="/1BWS-6/assets/logo-1bws-transparent.png"
              alt="One Big World Show 1BWS Logo"
              width="52"
              height="40"
            />
            <span className="bws-live-brand-text">
              <span className="bws-live-wordmark">One Big World Show</span>
              <span className="bws-live-submark">
                {isEn ? "DIALOG 2027 · LIVE" : "원빅월드쇼 · 1BWS"}
              </span>
            </span>
          </a>

          <div className="bws-live-header-actions">
            <div className="bws-live-lang-toggle" role="group" aria-label="Language switcher">
              <button
                type="button"
                className={`bws-live-lang-btn ${lang === "ko" ? "is-active" : ""}`}
                aria-pressed={lang === "ko"}
                onClick={() => setLang("ko")}
              >
                KR
              </button>
              <span className="bws-live-lang-sep" aria-hidden="true">/</span>
              <button
                type="button"
                className={`bws-live-lang-btn ${lang === "en" ? "is-active" : ""}`}
                aria-pressed={lang === "en"}
                onClick={() => setLang("en")}
              >
                EN
              </button>
            </div>

            {config.ticketsAvailable ? (
              <a
                href={config.ticketUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bws-live-header-cta"
              >
                {isEn ? "Get Tickets" : "티켓 예매"}
              </a>
            ) : (
              <a
                href={GOOGLE_CALENDAR_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="bws-live-header-cta"
              >
                {isEn ? "Save Date" : "일정 저장"}
              </a>
            )}
          </div>
        </div>
      </header>

      <main id="live-main" className="bws-live-main">
        {/* =================================================================
            SECTION 1 — COLD-CALL CONVERSION HERO (GOALS #1 & #2 ABOVE FOLD)
            ================================================================= */}
        <section className="bws-live-hero" ref={heroRef}>
          <img
            src={ASSETS.posterOrbital}
            alt=""
            aria-hidden="true"
            className="bws-live-hero-bg"
          />
          <div className="bws-live-hero-scrim" aria-hidden="true" />

          <div className="bws-live-container bws-live-hero-inner">
            {!isPlayerMode ? (
              /* ---- PRE-EVENT CONVERSION HERO (coming_soon) ---- */
              <div className="bws-live-hero-split">
                <div className="bws-live-hero-copy">
                  <div className="bws-live-eyebrow-row">
                    <span className="bws-live-eyebrow-pill">
                      {isEn
                        ? "One Big World Show · Live in Seoul & Online"
                        : "원빅월드쇼 첫 오프라인 · 온라인 동시 라이브"}
                    </span>
                    <span className="bws-live-urgency-pill">
                      <span className="bws-live-pulse-dot" aria-hidden="true" />
                      <span>
                        {mounted && !countdown.isPast
                          ? `D-${countdown.days}`
                          : "JAN 15"}
                      </span>
                    </span>
                  </div>

                  {/* Mobile Instant Human Recognition Strip */}
                  <div className="bws-live-mobile-tyler-strip">
                    <img
                      src={ASSETS.tylerArms}
                      alt="Tyler Rasch"
                      className="bws-live-mobile-tyler-thumb"
                    />
                    <div className="bws-live-mobile-tyler-text">
                      <span className="bws-live-mobile-tyler-name">
                        {isEn ? "With Tyler Rasch · Main Panel" : "타일러 라쉬와 함께하는 현장 토크"}
                      </span>
                      <span className="bws-live-mobile-tyler-sub">
                        {isEn
                          ? "Songhae Art Hall, Seoul · Fri Jan 15, 7:30 PM KST"
                          : "서울 송해아트홀 · 1월 15일(금) 저녁 7시 30분"}
                      </span>
                    </div>
                  </div>

                  <h1 className="bws-live-hero-title">{config.eventTitle}</h1>

                  <p className="bws-live-hero-subtitle">
                    {isEn
                      ? "Live talk & podcast with Tyler Rasch — Fri, Jan 15, 2027 · 7:30 PM KST at Songhae Art Hall, Seoul."
                      : "타일러 라쉬와 직접 만나는 라이브 토크 — 2027년 1월 15일(금) 저녁 7시 30분, 서울 송해아트홀."}
                  </p>

                  <div className="bws-live-hero-facts">
                    <span>
                      <strong>{isEn ? "ON-SITE" : "현장 관람"}</strong>
                      {isEn
                        ? "Part 1 Live Talk + Exclusive Part 2 Q&A & Lucky Draw"
                        : "1부 라이브 토크 + 현장 단독 2부 Q&A·럭키드로우·관객 소통"}
                    </span>
                    <span>
                      <strong>{isEn ? "ONLINE" : "온라인"}</strong>
                      {isEn
                        ? "Part 1 Free Simulcast on this page"
                        : "1부 메인 라이브 이 페이지에서 무료 생중계"}
                    </span>
                  </div>

                  {/* Crisp Live Countdown */}
                  <div
                    className="bws-live-countdown-strip"
                    aria-label={isEn ? "Time remaining until event" : "행사 시작까지 남은 시간"}
                  >
                    <div className="bws-live-cd-unit">
                      <span className="bws-live-cd-num">
                        {mounted ? pad2(countdown.days) : "--"}
                      </span>
                      <span className="bws-live-cd-lbl">{isEn ? "DAYS" : "일"}</span>
                    </div>
                    <div className="bws-live-cd-unit">
                      <span className="bws-live-cd-num">
                        {mounted ? pad2(countdown.hours) : "--"}
                      </span>
                      <span className="bws-live-cd-lbl">{isEn ? "HRS" : "시간"}</span>
                    </div>
                    <div className="bws-live-cd-unit">
                      <span className="bws-live-cd-num">
                        {mounted ? pad2(countdown.minutes) : "--"}
                      </span>
                      <span className="bws-live-cd-lbl">{isEn ? "MIN" : "분"}</span>
                    </div>
                    <div className="bws-live-cd-unit">
                      <span className="bws-live-cd-num">
                        {mounted ? pad2(countdown.seconds) : "--"}
                      </span>
                      <span className="bws-live-cd-lbl">{isEn ? "SEC" : "초"}</span>
                    </div>
                  </div>

                  {/* GOAL #1 PRIMARY CTA + GOAL #2 ZERO-FRICTION CALENDAR */}
                  <div className="bws-live-hero-cta-block">
                    <div className="bws-live-primary-row">
                      {config.ticketsAvailable ? (
                        <a
                          href={config.ticketUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bws-btn bws-btn-primary"
                        >
                          {isEn ? "Get Tickets →" : "현장 티켓 예매 →"}
                        </a>
                      ) : (
                        <a
                          href={GOOGLE_CALENDAR_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bws-btn bws-btn-primary"
                        >
                          {isEn ? "Add to Calendar →" : "생중계 일정 추가 →"}
                        </a>
                      )}
                    </div>

                    <div className="bws-live-calendar-box">
                      <span className="bws-live-calendar-label">
                        {config.ticketsAvailable
                          ? isEn
                            ? "Can’t attend in person? Add the Jan 15 online live stream to your calendar:"
                            : "현장 참석이 어렵다면? 1월 15일 생중계 일정부터 캘린더에 추가해 두세요:"
                          : isEn
                            ? "Save the 7:30 PM KST broadcast reminder or share this link:"
                            : "1월 15일 저녁 7시 30분 생중계 알림을 저장하거나 링크를 공유하세요:"}
                      </span>
                      <div className="bws-live-calendar-actions">
                        <a
                          href={GOOGLE_CALENDAR_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bws-btn bws-btn-forest bws-btn-sm"
                        >
                          {isEn ? "Google Calendar ↗" : "구글 캘린더 ↗"}
                        </a>
                        <button
                          type="button"
                          className="bws-btn bws-btn-outline bws-btn-sm"
                          onClick={handleIcsDownload}
                        >
                          {isEn ? "Apple Calendar" : "애플 · 기본 캘린더"}
                        </button>
                        <button
                          type="button"
                          className="bws-btn bws-btn-outline bws-btn-sm bws-btn-copy-span"
                          onClick={handleCopy}
                        >
                          {isEn ? "Copy Link" : "링크 복사"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Desktop Key Poster Visual */}
                <div className="bws-live-hero-poster-col">
                  <div className="bws-live-hero-poster-frame">
                    <img
                      src={ASSETS.posterKey}
                      alt="1BWS DIALOG 2027 Key Visual Poster featuring Tyler Rasch"
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* ---- SCHEDULED / LIVE / ENDED 16:9 PLAYER MODE (JAN 15 FAILOVER) ---- */
              <div className="bws-live-theater-wrap">
                <div className="bws-live-theater-header">
                  <div>
                    <div className="bws-live-eyebrow-row" style={{ marginBottom: 10 }}>
                      <span className="bws-live-urgency-pill">
                        {config.status !== "ended" && (
                          <span className="bws-live-pulse-dot" aria-hidden="true" />
                        )}
                        <span>
                          {config.status === "live"
                            ? "LIVE NOW"
                            : config.status === "scheduled"
                              ? isEn
                                ? "SCHEDULED LIVE"
                                : "생중계 예정"
                              : isEn
                                ? "BROADCAST ENDED"
                                : "생중계 종료"}
                        </span>
                      </span>
                      <span className="bws-live-eyebrow-pill">
                        2027.01.15 (금) 19:30 KST · 송해아트홀
                      </span>
                    </div>
                    <h1 className="bws-live-hero-title">{config.eventTitle}</h1>
                  </div>

                  {config.ticketsAvailable && config.status !== "ended" && (
                    <a
                      href={config.ticketUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bws-btn bws-btn-primary"
                    >
                      {isEn ? "Get Tickets →" : "현장 티켓 예매 →"}
                    </a>
                  )}
                </div>

                <div className="bws-live-stage-shell">
                  <div className="bws-live-player-frame">
                    {hasVideoId ? (
                      <iframe
                        src={embedUrl}
                        title={`${config.eventTitle} — One Big World Show Live`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                    ) : (
                      <div className="bws-live-ended-slate">
                        <span className="bws-live-eyebrow-pill">
                          {isEn ? "BROADCAST ENDED" : "생중계 종료"}
                        </span>
                        <h2 className="bws-live-section-h2">
                          {isEn
                            ? "Thank you for joining 1BWS DIALOG 2027."
                            : "함께해 주셔서 감사합니다."}
                        </h2>
                        <p className="bws-live-utility-note">
                          {isEn
                            ? "Highlights and the full edit will be published soon on @1bigworldshow."
                            : "하이라이트 본편이 곧 원빅월드쇼 공식 유튜브 채널에 공개됩니다."}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Mobile / KakaoTalk In-App Browser Utility Bar */}
                  <div className="bws-live-utility-bar">
                    <p className="bws-live-utility-note">
                      {config.status === "scheduled"
                        ? isEn
                          ? "In KakaoTalk or mobile in-app browsers, open directly in the YouTube app to enable reminders."
                          : "카카오톡 인앱 브라우저에서는 로그인이 제한될 수 있습니다. 유튜브 앱으로 열거나 캘린더에 일정을 추가해 주세요."
                        : config.status === "live"
                          ? isEn
                            ? "Join live chat in the YouTube app or share this page."
                            : "유튜브 앱에서 실시간 채팅에 참여하거나 아래 버튼으로 링크를 공유하세요."
                          : isEn
                            ? "Watch replays and recent episodes on @1bigworldshow."
                            : "원빅월드쇼 공식 유튜브 채널에서 다시보기와 최신 에피소드를 확인하세요."}
                    </p>
                    <div className="bws-live-utility-actions">
                      {config.status === "scheduled" && (
                        <>
                          <a
                            href={watchUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`bws-btn ${
                              config.ticketsAvailable ? "bws-btn-forest" : "bws-btn-primary"
                            } bws-btn-sm`}
                          >
                            {isEn
                              ? "YouTube App Alerts ↗"
                              : "유튜브 알림 설정 ↗"}
                          </a>
                          <a
                            href={GOOGLE_CALENDAR_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bws-btn bws-btn-outline bws-btn-sm"
                          >
                            {isEn ? "Google Calendar ↗" : "구글 캘린더 ↗"}
                          </a>
                        </>
                      )}
                      {config.status === "live" && (
                        <a
                          href={watchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bws-btn bws-btn-primary bws-btn-sm"
                        >
                          {isEn
                            ? "Live Chat ↗"
                            : "실시간 채팅 ↗"}
                        </a>
                      )}
                      {config.status === "ended" && (
                        <a
                          href={hasVideoId ? watchUrl : YOUTUBE_1BWS_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bws-btn bws-btn-forest bws-btn-sm"
                        >
                          {hasVideoId
                            ? isEn
                              ? "Watch Replay on YouTube ↗"
                              : "유튜브에서 다시보기 ↗"
                            : isEn
                              ? "Open @1bigworldshow ↗"
                              : "@1bigworldshow 바로가기 ↗"}
                        </a>
                      )}
                      <button
                        type="button"
                        className="bws-btn bws-btn-outline bws-btn-sm"
                        onClick={handleCopy}
                      >
                        {isEn ? "Copy Link" : "링크 복사"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* =================================================================
            SECTION 2 — WHY ATTEND IN PERSON (WARM ARCHIVAL BONE #E3DFD6)
            ================================================================= */}
        <section className="bws-live-bone-spread">
          <div className="bws-live-container">
            <div className="bws-live-bone-grid">
              <div className="bws-live-bone-portrait-col">
                <img
                  src={ASSETS.portraitCloseup}
                  alt="Tyler Rasch — One Big World Show DIALOG 2027"
                  className="bws-live-bone-portrait"
                />
              </div>

              <div className="bws-live-bone-copy">
                <span className="bws-live-bone-kicker">
                  <span className="bws-live-bone-kicker-rule" aria-hidden="true" />
                  <span>
                    {config.ticketsAvailable
                      ? isEn
                        ? "IN-PERSON VS. ONLINE · SONGHAE ART HALL"
                        : "현장 관람 vs 온라인 생중계 안내"
                      : isEn
                        ? "IN-PERSON SOLD OUT · ONLINE OPEN"
                        : "현장 티켓 매진 · 온라인 생중계 오픈"}
                  </span>
                </span>

                <h2 className="bws-live-bone-h2">
                  {config.ticketsAvailable
                    ? isEn
                      ? "Why be in the room at Songhae Art Hall?"
                      : "현장에서만 만나는 2부 단독 소통 시간."
                    : isEn
                      ? "On-site seats are sold out — watch Part 1 live here."
                      : "현장 티켓 매진 · 1부 라이브 생중계로 함께해 주세요."}
                </h2>

                <div className="bws-live-compare-grid">
                  <div className="bws-live-compare-card is-featured">
                    <span className="bws-live-compare-tag">
                      {isEn ? "IN-PERSON · SONGHAE ART HALL" : "현장 티켓 · 송해아트홀"}
                    </span>
                    <h3 className="bws-live-compare-title">
                      {isEn ? "Full Experience (Part 1 + Part 2)" : "1부 라이브 + 현장 단독 2부"}
                    </h3>
                    <p className="bws-live-compare-desc">
                      {isEn
                        ? "Experience Part 1 live in the hall, plus on-site-only Part 2 Q&A, lucky draw, and direct audience conversation."
                        : "1부 메인 라이브 토크·팟캐스트 현장 관람은 물론, 온라인에 송출되지 않는 2부 Q&A·럭키드로우·관객 소통 코너까지 함께합니다."}
                    </p>
                  </div>

                  <div className="bws-live-compare-card">
                    <span className="bws-live-compare-tag">
                      {isEn ? "ONLINE · FREE SIMULCAST" : "온라인 생중계 · 무료 시청"}
                    </span>
                    <h3 className="bws-live-compare-title">
                      {isEn ? "Part 1 Main Live Talk & Podcast" : "1부 메인 라이브 동시 생중계"}
                    </h3>
                    <p className="bws-live-compare-desc">
                      {isEn
                        ? "Starting at 7:30 PM KST on Jan 15, watch Part 1 live right on this page or via @1bigworldshow YouTube."
                        : "1월 15일 저녁 7시 30분부터 이 페이지와 @1bigworldshow 유튜브 채널에서 1부 메인 라이브를 무료로 시청하실 수 있습니다."}
                    </p>
                  </div>
                </div>

                <div className="bws-live-venue-ledger">
                  <div className="bws-live-ledger-row">
                    <span className="bws-live-ledger-key">
                      {isEn ? "DATE" : "일시"}
                    </span>
                    <span className="bws-live-ledger-val">
                      {isEn
                        ? "Fri, Jan 15, 2027 · 7:30 PM KST"
                        : "2027년 1월 15일 (금) 19:30 KST"}
                    </span>
                  </div>
                  <div className="bws-live-ledger-row">
                    <span className="bws-live-ledger-key">
                      {isEn ? "VENUE" : "현장 장소"}
                    </span>
                    <span className="bws-live-ledger-val">
                      {isEn
                        ? "Songhae Art Hall (B1, 611-17 Gyeongin-ro, Guro-gu, Seoul)"
                        : "송해아트홀 (서울 구로구 경인로 611-17 지하 1층)"}
                    </span>
                  </div>
                </div>

                <div className="bws-live-bone-actions">
                  {config.ticketsAvailable ? (
                    <a
                      href={config.ticketUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bws-btn bws-btn-primary"
                    >
                      {isEn ? "Get Tickets →" : "현장 티켓 예매 →"}
                    </a>
                  ) : (
                    <a
                      href={GOOGLE_CALENDAR_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bws-btn bws-btn-primary"
                    >
                      {isEn ? "Add to Calendar →" : "생중계 일정 추가 →"}
                    </a>
                  )}
                  <a
                    href={YOUTUBE_1BWS_SUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bws-btn bws-btn-paper-outline"
                  >
                    {isEn ? "YouTube Alerts ↗" : "유튜브 알림 설정 ↗"}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            SECTION 2.5 — LIVE PANELS LINEUP (POSTER-READY 1414x2000 SLOTS)
            Sujan Shakya · Sammy Rashad · Dr. Irina Korgun
            ================================================================= */}
        <section className="bws-live-panels-section" aria-label="Live Panels">
          <div className="bws-live-container">
            <div className="bws-live-panels-head">
              <div>
                <span className="bws-live-section-eyebrow">
                  {isEn
                    ? "LIVE PANELS · JOINING TYLER RASCH ON STAGE"
                    : "LIVE PANELS · 타일러 라쉬와 함께하는 라이브 패널"}
                </span>
                <h2 className="bws-live-panels-h2">
                  {isEn
                    ? "Meet the global panels live at DIALOG 2027."
                    : "현장 무대에 함께 오르는 글로벌 패널."}
                </h2>
              </div>
              <p className="bws-live-panels-note">
                {isEn
                  ? "Main Panel Tyler Rasch & three regional panels live at Songhae Art Hall."
                  : "메인 패널 타일러 라쉬와 각 지역 전문 패널 3인이 송해아트홀 무대에서 함께합니다."}
              </p>
            </div>

            <div className="bws-live-panels-grid">
              {LIVE_EVENT_PANELS.map((panel) => (
                <article
                  key={panel.id}
                  className={`bws-live-panel-card ${
                    panel.isFinishedPoster ? "is-finished-poster" : ""
                  }`}
                >
                  <div className="bws-live-panel-poster-frame">
                    <img
                      src={panel.image}
                      alt={
                        isEn
                          ? `${panel.nameEn} — One Big World Show DIALOG 2027 Panel`
                          : `${panel.nameKo} — 원빅월드쇼 DIALOG 2027 패널`
                      }
                      className="bws-live-panel-img"
                      style={
                        panel.imagePosition
                          ? { objectPosition: panel.imagePosition }
                          : undefined
                      }
                    />
                    {!panel.isFinishedPoster && (
                      <>
                        <div className="bws-live-panel-scrim" aria-hidden="true" />
                        <div className="bws-live-panel-top-stamp" aria-hidden="true">
                          <span>2027 JAN 15</span>
                          <span>1BWS DIALOG</span>
                        </div>
                        <div className="bws-live-panel-overlay">
                          <span className="bws-live-panel-role">
                            {isEn ? panel.roleEn : panel.roleKo}
                          </span>
                          <h3 className="bws-live-panel-name">
                            {isEn ? panel.nameEn : panel.nameKo}
                          </h3>
                          <p className="bws-live-panel-domain">
                            {isEn ? panel.domainEn : panel.domainKo}
                          </p>
                        </div>
                      </>
                    )}
                  </div>

                  {panel.isFinishedPoster && (
                    <div className="bws-live-panel-caption-bar">
                      <span className="bws-live-panel-role">
                        {isEn ? panel.roleEn : panel.roleKo}
                      </span>
                      <h3 className="bws-live-panel-caption-name">
                        {isEn ? panel.nameEn : panel.nameKo}
                      </h3>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* =================================================================
            SECTION 3 — GOAL #3 FRONT-AND-CENTER: WHAT'S COMING NEXT SIGN-UP
            Books · App · Goods + Tyler Pointing Cue -> Laughing on Success
            ================================================================= */}
        <section className="bws-live-updates-section" id="updates-signup" ref={updatesRef}>
          <div className="bws-live-container">
            <div className="bws-live-updates-grid">
              <div className="bws-live-updates-left">
                <span className="bws-live-section-eyebrow">
                  <span className="bws-live-pulse-dot" aria-hidden="true" />
                  <span>
                    {isEn
                      ? "COMING NEXT FROM 1BWS · BOOKS · APP · GOODS · EVENTS"
                      : "COMING NEXT · 원빅월드쇼 다음 프로젝트 알림 신청"}
                  </span>
                </span>

                <h2 className="bws-live-updates-h2">
                  {isEn
                    ? "DIALOG 2027 is just the beginning. Get early access to what’s next."
                    : "다이얼로그는 시작일 뿐입니다. 책 · 굿즈 · 앱 · 다음 현장 소식을 가장 먼저 받아보세요."}
                </h2>

                <p className="bws-live-updates-sub">
                  {isEn
                    ? "One Big World Show is preparing books, limited-edition goods, a dedicated app, and future live events. Leave your email below and be the first to hear when doors open."
                    : "원빅월드쇼 단행본, 공식 에디션 굿즈, 전용 앱, 그리고 다음 오프라인 행사까지 — 새로운 프로젝트가 열릴 때 가장 먼저 이메일로 안내해 드립니다."}
                </p>

                {/* 3 Upcoming Products Showcase (Transparent PNG Cutouts) */}
                <div className="bws-live-products-row">
                  <div className="bws-live-product-tile">
                    <div className="bws-live-product-img-box">
                      <img
                        src={ASSETS.comingBook}
                        alt="One Big World Show Upcoming Book"
                      />
                    </div>
                    <div className="bws-live-product-meta">
                      <span className="bws-live-product-kicker">BOOK</span>
                      <span className="bws-live-product-name">
                        {isEn ? "1BWS Book" : "원빅월드쇼 단행본"}
                      </span>
                    </div>
                  </div>

                  <div className="bws-live-product-tile">
                    <div className="bws-live-product-img-box">
                      <img
                        src={ASSETS.comingApp}
                        alt="One Big World Show Upcoming App"
                      />
                    </div>
                    <div className="bws-live-product-meta">
                      <span className="bws-live-product-kicker">APP</span>
                      <span className="bws-live-product-name">
                        {isEn ? "1BWS App" : "1BWS 전용 앱"}
                      </span>
                    </div>
                  </div>

                  <div className="bws-live-product-tile">
                    <div className="bws-live-product-img-box">
                      <img
                        src={ASSETS.comingGoods}
                        alt="One Big World Show Official Goods Edition"
                      />
                    </div>
                    <div className="bws-live-product-meta">
                      <span className="bws-live-product-kicker">GOODS</span>
                      <span className="bws-live-product-name">
                        {isEn ? "Official Goods" : "공식 에디션 굿즈"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Frictionless Inline Mailing List Sign-Up Form */}
                <div className="bws-live-form-panel">
                  {subscribed ? (
                    <div className="bws-live-form-success" role="status" aria-live="polite">
                      <p className="bws-live-form-success-title">
                        {isEn
                          ? "You’re on the list!"
                          : "소식 알림 등록이 완료되었습니다!"}
                      </p>
                      <p className="bws-live-form-success-desc">
                        {isEn
                          ? "Thank you. You’ll be the first to receive updates on 1BWS books, goods, app launches, and upcoming live events."
                          : "감사합니다. 원빅월드쇼의 출간·굿즈·앱 출시와 다음 오프라인 행사 소식을 가장 먼저 전해드릴게요."}
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleSubscribe} noValidate>
                      <div className="bws-live-form-row">
                        <label htmlFor="liveMailingEmail" className="bws-live-skip">
                          {isEn ? "Email address" : "이메일 주소"}
                        </label>
                        <input
                          id="liveMailingEmail"
                          type="email"
                          autoComplete="email"
                          required
                          className="bws-live-email-input"
                          placeholder={
                            isEn
                              ? "Enter your email (name@email.com)"
                              : "이메일 입력 (name@email.com)"
                          }
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                        <button
                          type="submit"
                          className="bws-btn bws-btn-primary"
                          disabled={submitting}
                        >
                          {submitting
                            ? isEn
                              ? "Saving..."
                              : "등록 중..."
                            : isEn
                              ? "Notify Me →"
                              : "알림 신청 →"}
                        </button>
                      </div>

                      <label className="bws-live-consent-row">
                        <input
                          type="checkbox"
                          checked={consentPrivacy}
                          onChange={(e) => setConsentPrivacy(e.target.checked)}
                          required
                        />
                        <span>
                          {isEn
                            ? "[Required] I consent to KNMIR INC. (One Big World Show) collecting my email to send updates on future events, books, goods, and app releases."
                            : "[필수] 원빅월드쇼(주식회사 큰미르)의 신규 행사·출간·굿즈·앱 출시 소식 및 뉴스레터 발송을 위한 이메일 수집·이용에 동의합니다."}
                        </span>
                      </label>

                      {formError && (
                        <p className="bws-live-form-error" role="alert">
                          {formError}
                        </p>
                      )}

                      <p className="bws-live-form-trust">
                        {isEn
                          ? "Zero spam · Priority notice for upcoming events & drops · 1-click unsubscribe anytime."
                          : "스팸 없음 · 신규 행사 및 출간/굿즈 오픈 시 우선 안내 · 언제든 1클릭 수신거부"}
                      </p>
                    </form>
                  )}

                  {config.audienceCtaUrl && (
                    <div className="bws-live-audience-alt">
                      <span>
                        {isEn
                          ? "Have a question for DIALOG 2027?"
                          : "DIALOG 2027 사전 질문이나 참여 신청을 남기시겠어요?"}
                      </span>
                      <a
                        href={config.audienceCtaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {isEn ? "Submit Pre-Event Question ↗" : "사전 질문 남기기 ↗"}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Directional Gaze & Gesture Cutout: Points straight at the products & form -> Laughs on success */}
              <div className="bws-live-tyler-cutout-col">
                <img
                  src={subscribed ? ASSETS.tylerLaugh : ASSETS.tylerPoint}
                  alt={
                    subscribed
                      ? "Tyler Rasch smiling warmly"
                      : "Tyler Rasch gesturing toward upcoming One Big World Show releases"
                  }
                  className="bws-live-tyler-cutout"
                />
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            SECTION 4 — COMPACT SOCIAL PROOF (RECENT EPISODES + CHANNELS)
            ================================================================= */}
        {episodes.length > 0 && (
          <section className="bws-live-episodes-section">
            <div className="bws-live-container">
              <div className="bws-live-section-head">
                <div>
                  <span className="bws-live-section-eyebrow">
                    {isEn ? "RECENT EPISODES · 1BWS" : "최근 원빅월드쇼 본편"}
                  </span>
                  <h2 className="bws-live-section-h2">
                    {isEn
                      ? "New to One Big World Show? Watch our latest briefings."
                      : "원빅월드쇼가 처음이신가요? 최근 본편 미리보기"}
                  </h2>
                </div>
                <a href="/#media-hub" className="bws-btn bws-btn-outline bws-btn-sm">
                  {isEn ? "All Episodes →" : "전체 영상 보기 →"}
                </a>
              </div>

              <div className="bws-live-ep-grid">
                {episodes.map((ep) => {
                  const fmtLabel =
                    ep.format === "podcast"
                      ? isEn
                        ? "LOUNGE PODCAST"
                        : "라운지 팟캐스트"
                      : isEn
                        ? "MAIN BROADCAST"
                        : "심층 본편";
                  return (
                    <a
                      key={ep.youtubeId}
                      href={`https://www.youtube.com/watch?v=${ep.youtubeId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bws-live-ep-card"
                    >
                      <div className="bws-live-ep-meta-strip">
                        <span className="bws-live-ep-format">{fmtLabel}</span>
                        <span className="bws-live-ep-duration">{ep.duration}</span>
                      </div>
                      <div className="bws-live-ep-thumb-wrap">
                        <img
                          src={ep.thumbnail}
                          alt={ep.title}
                          className="bws-live-ep-thumb"
                        />
                      </div>
                      <div className="bws-live-ep-body">
                        <h3 className="bws-live-ep-title">{ep.title}</h3>
                        <div className="bws-live-ep-footer">
                          <span>{ep.date}</span>
                          <span>{isEn ? ep.viewsEn : ep.viewsKo}</span>
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Slim Official Channel Network */}
        <section className="bws-live-channels-bar" aria-label="Official Channels">
          <div className="bws-live-container">
            <div className="bws-live-channel-grid">
              <a
                href={YOUTUBE_1BWS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="bws-live-channel-card"
              >
                <span className="bws-live-channel-copy">
                  <span className="bws-live-channel-kicker">YOUTUBE · MAIN</span>
                  <span className="bws-live-channel-name">
                    {isEn ? "1BWS YouTube" : "원빅월드쇼 YouTube"}
                  </span>
                  <span className="bws-live-channel-handle">@1bigworldshow</span>
                </span>
                <span className="bws-live-channel-arrow" aria-hidden="true">↗</span>
              </a>

              <a
                href={YOUTUBE_REALLY_TYLER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="bws-live-channel-card"
              >
                <span className="bws-live-channel-copy">
                  <span className="bws-live-channel-kicker">YOUTUBE · PERSONAL</span>
                  <span className="bws-live-channel-name">
                    {isEn ? "Really Tyler YouTube" : "리얼리타일러 YouTube"}
                  </span>
                  <span className="bws-live-channel-handle">@reallytylerofficial</span>
                </span>
                <span className="bws-live-channel-arrow" aria-hidden="true">↗</span>
              </a>

              <a
                href={INSTAGRAM_1BWS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="bws-live-channel-card"
              >
                <span className="bws-live-channel-copy">
                  <span className="bws-live-channel-kicker">INSTAGRAM</span>
                  <span className="bws-live-channel-name">
                    {isEn ? "1BWS Instagram" : "원빅월드쇼 Instagram"}
                  </span>
                  <span className="bws-live-channel-handle">@onebigworldshow</span>
                </span>
                <span className="bws-live-channel-arrow" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* =====================================================================
          COLOPHON FOOTER
          ===================================================================== */}
      <footer className="bws-live-footer">
        <div className="bws-live-container bws-live-footer-inner">
          <span className="bws-live-mono">
            © 2026–2027 TYLER MEDIA · ONE BIG WORLD SHOW (1BWS). ALL RIGHTS RESERVED.
          </span>
          <div className="bws-live-footer-links">
            <a href="/">{isEn ? "Main Portal" : "메인 홈페이지"}</a>
            <a href={config.ticketUrl} target="_blank" rel="noopener noreferrer">
              {isEn ? "Event-us Tickets ↗" : "현장 티켓 (이벤터스) ↗"}
            </a>
            <a href="mailto:request@tylerrasch.com">request@tylerrasch.com</a>
          </div>
        </div>
      </footer>

      {/* =====================================================================
          STICKY MOBILE BOTTOM CONVERSION BAR (<= 640px)
          ===================================================================== */}
      <div
        className={`bws-live-sticky-mobile ${showStickyMobile ? "" : "is-hidden"}`}
        aria-hidden={!showStickyMobile}
      >
        {config.ticketsAvailable ? (
          <a
            href={config.ticketUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bws-btn bws-btn-primary"
          >
            {isEn ? "Get Tickets →" : "티켓 예매 →"}
          </a>
        ) : (
          <a
            href={GOOGLE_CALENDAR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="bws-btn bws-btn-primary"
          >
            {isEn ? "Save Date →" : "일정 추가 →"}
          </a>
        )}
        <a href="#updates-signup" className="bws-btn bws-btn-forest">
          {isEn ? "Updates" : "소식 받기"}
        </a>
      </div>

      {toastMsg && (
        <div className="bws-live-toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </>
  );
}
