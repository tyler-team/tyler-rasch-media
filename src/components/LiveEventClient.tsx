"use client";

import React, { useEffect, useState } from "react";
import type { LiveEventConfig } from "@/config/liveEvent";
import type { BwsVideoItem } from "@/lib/bwsVideos";

const YOUTUBE_1BWS_URL = "https://www.youtube.com/@1bigworldshow";
const YOUTUBE_1BWS_SUB_URL = "https://www.youtube.com/@1bigworldshow?sub_confirmation=1";
const YOUTUBE_REALLY_TYLER_URL = "https://www.youtube.com/@reallytylerofficial";
const INSTAGRAM_1BWS_URL = "https://www.instagram.com/onebigworldshow";
const CANONICAL_LIVE_URL = "https://www.onebigworldshow.com/live";

const CAMPAIGN_ASSETS = {
  posterKey: "/1BWS-6/assets/dialog-2027/poster-dialog-key.jpg",
  posterOrbital: "/1BWS-6/assets/dialog-2027/poster-orbital-grain.jpg",
  posterMinimal: "/1BWS-6/assets/dialog-2027/poster-grain-minimal.jpg",
  portraitCloseup: "/1BWS-6/assets/dialog-2027/portrait-closeup.jpg",
  portraitProfile: "/1BWS-6/assets/dialog-2027/portrait-profile.jpg",
  portraitArms: "/1BWS-6/assets/dialog-2027/portrait-arms.jpg",
  studioBeanbag: "/1BWS-6/assets/dialog-2027/studio-beanbag.jpg",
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
    "SUMMARY:1BWS DIALOG 2027 — One Big World Show 라이브 생중계",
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
      // Fallback for older in-app WebViews (KakaoTalk, etc.)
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [countdown, setCountdown] = useState<CountdownState>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPast: false,
  });
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const isEn = lang === "en";
  const hasVideoId = Boolean(config.youtubeVideoId);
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

  const handleCopy = async () => {
    const targetUrl =
      typeof window !== "undefined" && window.location.hostname.includes("onebigworldshow")
        ? window.location.href.split("#")[0]
        : CANONICAL_LIVE_URL;
    const ok = await copyShareLink(targetUrl);
    setToastMsg(
      ok
        ? isEn
          ? "Live page link copied."
          : "라이브 페이지 링크가 복사되었습니다."
        : isEn
          ? "Copy failed — please copy the address bar URL."
          : "복사에 실패했습니다. 주소창 링크를 직접 복사해 주세요."
    );
  };

  const statusBadgeLabel = (() => {
    if (config.status === "live") return "LIVE NOW";
    if (config.status === "scheduled") return isEn ? "SCHEDULED LIVE" : "생중계 예정";
    if (config.status === "ended") return isEn ? "BROADCAST ENDED" : "생중계 종료";
    return "COMING SOON";
  })();

  const navItems = [
    { href: "/#media-hub", ko: "영상", en: "Broadcast" },
    { href: "/#intelligence-dossier", ko: "심층 리포트", en: "Dossiers" },
    { href: "/#the-cast", ko: "패널", en: "Panels" },
    { href: "/#press-room", ko: "보도자료", en: "Press" },
    { href: "/#partnerships-b2b", ko: "협업", en: "Partnerships" },
    { href: "/live", ko: "LIVE", en: "LIVE", isLive: true },
  ];

  const isSlateMode =
    config.status === "coming_soon" || (config.status === "ended" && !hasVideoId);

  const galleryPlates = [
    {
      src: CAMPAIGN_ASSETS.posterKey,
      alt: "1BWS DIALOG 2027 Key Visual Poster with Tyler Rasch",
      fig: "FIG. 01",
      labelKo: "KEY POSTER · DIALOG",
      labelEn: "KEY POSTER · DIALOG",
    },
    {
      src: CAMPAIGN_ASSETS.portraitProfile,
      alt: "Tyler Rasch One Big World Show Editorial Profile Portrait",
      fig: "FIG. 02",
      labelKo: "PORTRAIT I · TYLER RASCH",
      labelEn: "PORTRAIT I · TYLER RASCH",
    },
    {
      src: CAMPAIGN_ASSETS.posterMinimal,
      alt: "One Big World Show Dialog 2027 Seoul Exhibition Print",
      fig: "FIG. 03",
      labelKo: "EXHIBITION · SEOUL",
      labelEn: "EXHIBITION · SEOUL",
    },
    {
      src: CAMPAIGN_ASSETS.portraitArms,
      alt: "Tyler Rasch One Big World Show Editorial Studio Portrait",
      fig: "FIG. 04",
      labelKo: "PORTRAIT II · 1BWS",
      labelEn: "PORTRAIT II · 1BWS",
    },
  ];

  return (
    <>
      <a href="#live-main" className="bws-live-skip">
        {isEn ? "Skip to live broadcast" : "라이브 본문으로 바로가기"}
      </a>

      {/* =====================================================================
          1BWS MASTHEAD HEADER
          ===================================================================== */}
      <header className="bws-live-header">
        <div className="bws-live-header-inner">
          <a href="/" className="bws-live-brand" aria-label="One Big World Show Home">
            <img
              src="/1BWS-6/assets/logo-1bws-transparent.png"
              alt="One Big World Show 1BWS Logo"
              width="58"
              height="44"
            />
            <span className="bws-live-brand-text">
              <span className="bws-live-wordmark">One Big World Show</span>
              <span className="bws-live-submark">
                {isEn ? "GLOBAL BRIEFING · 1BWS" : "원빅월드쇼 · 1BWS"}
              </span>
            </span>
          </a>

          <nav className="bws-live-nav" aria-label="Primary sections">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`bws-live-nav-link ${item.isLive ? "is-live-nav" : ""}`}
                aria-current={item.isLive ? "page" : undefined}
              >
                {item.isLive && <span className="bws-live-nav-dot" aria-hidden="true" />}
                <span>{isEn ? item.en : item.ko}</span>
              </a>
            ))}
          </nav>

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

            <a href="/#newsletter-capture" className="bws-live-header-sub">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="1.5" y="3" width="13" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.35" />
                <path d="M2.2 4.2L8 8.6L13.8 4.2" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{isEn ? "Subscribe" : "뉴스레터 구독"}</span>
            </a>

            <button
              type="button"
              className="bws-live-mobile-menu-btn"
              aria-label={isEn ? "Open menu" : "메뉴 열기"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              <span>{isEn ? "INDEX" : "메뉴"}</span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
              </svg>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="bws-live-mobile-drawer">
            <nav className="bws-live-mobile-list" aria-label="Mobile navigation">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={`bws-live-mobile-link ${item.isLive ? "is-active" : ""}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {isEn ? item.en : item.ko}
                </a>
              ))}
              <a
                href="/#newsletter-capture"
                className="bws-live-mobile-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                {isEn ? "Subscribe" : "뉴스레터 구독"}
              </a>
              <a
                href="/"
                className="bws-live-mobile-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                {isEn ? "Home" : "홈으로"}
              </a>
            </nav>
          </div>
        )}
      </header>

      <main id="live-main" className="bws-live-main">
        {/* =================================================================
            ACT I — CINEMA BROADCAST STAGE (ABOVE THE FOLD)
            ================================================================= */}
        <section className="bws-live-hero">
          <div className="bws-live-container">
            <div className="bws-live-dateline">
              <div className="bws-live-dateline-left">
                <span className="bws-live-dateline-tag">
                  ONE BIG WORLD SHOW · LIVE BROADCAST
                </span>
                <span
                  className={`bws-live-status-chip ${config.status === "ended" ? "is-ended" : ""}`}
                >
                  {config.status !== "ended" && (
                    <span className="bws-live-pulse-dot" aria-hidden="true" />
                  )}
                  <span>{statusBadgeLabel}</span>
                </span>
              </div>
              <span className="bws-live-dateline-right">
                2027.01.15 · 19:30 KST · SONGHAE ART HALL
              </span>
            </div>

            <div className="bws-live-hero-bar">
              <h1 className="bws-live-title">{config.eventTitle}</h1>
              <div className="bws-live-hero-deck">
                <div className="bws-live-meta-date">
                  {isEn
                    ? "Fri, Jan 15, 2027 · 7:30 PM KST"
                    : "2027년 1월 15일 (금) 19:30 KST"}
                  <span aria-hidden="true">·</span>
                  {isEn ? "Online Simulcast" : "온라인 동시 생중계"}
                </div>
                <p className="bws-live-scope">
                  {isEn
                    ? "Part 1 main live talk & podcast streams online at 7:30 PM KST. Part 2 (Q&A, lucky draw, audience session) is on-site exclusive at Songhae Art Hall."
                    : "1부 메인 라이브 토크·팟캐스트 동시 생중계(19:30 KST 시작). 2부 현장 전용 Q&A·럭키드로우·관객 소통 코너는 송해아트홀 현장 단독 진행."}
                </p>
              </div>
            </div>

            {/* 16:9 Cinema Player Stage */}
            <div className="bws-live-stage-shell">
              <div
                className={`bws-live-player-frame ${isSlateMode ? "is-slate-mode" : ""}`}
              >
                {config.status === "coming_soon" && (
                  <div className="bws-live-cinema-slate">
                    <img
                      src={CAMPAIGN_ASSETS.posterOrbital}
                      alt=""
                      aria-hidden="true"
                      className="bws-live-slate-bg"
                    />
                    <div className="bws-live-slate-scrim" aria-hidden="true" />

                    <div className="bws-live-slate-grid">
                      <div className="bws-live-slate-copy">
                        <span className="bws-live-slate-badge">
                          <span className="bws-live-pulse-dot" aria-hidden="true" />
                          <span>COMING SOON · LIVE STANDBY</span>
                        </span>

                        <h2 className="bws-live-slate-headline">
                          {isEn
                            ? "Live broadcast opens January 15 at 19:30 KST."
                            : "1월 15일 저녁 7시 30분,\n생중계가 시작됩니다."}
                        </h2>

                        <p className="bws-live-slate-sub">
                          {isEn
                            ? "Enable YouTube notifications on @1bigworldshow or save this page to your calendar for instant access when Part 1 goes live."
                            : "@1bigworldshow 유튜브 알림을 설정하거나 일정을 저장해 두시면 1부 라이브 시작과 동시에 바로 시청하실 수 있습니다."}
                        </p>

                        <div
                          className="bws-live-countdown-strip"
                          aria-label={isEn ? "Countdown to broadcast" : "생중계 시작까지 남은 시간"}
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

                        <div className="bws-live-slate-actions">
                          <a
                            href={YOUTUBE_1BWS_SUB_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bws-btn bws-btn-orange"
                          >
                            {isEn
                              ? "Notify Me on @1bigworldshow ↗"
                              : "@1bigworldshow 유튜브 알림 설정하기 ↗"}
                          </a>
                          <button
                            type="button"
                            className="bws-btn bws-btn-outline"
                            onClick={downloadEventIcs}
                          >
                            {isEn ? "Save to Calendar (.ics)" : "캘린더 저장 (.ics)"}
                          </button>
                        </div>
                      </div>

                      <div className="bws-live-stage-poster-wrap">
                        <div className="bws-live-stage-poster-frame">
                          <img
                            src={CAMPAIGN_ASSETS.posterKey}
                            alt="1BWS DIALOG 2027 Official Campaign Poster featuring Tyler Rasch"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {(config.status === "scheduled" || config.status === "live") && hasVideoId && (
                  <iframe
                    src={embedUrl}
                    title={`${config.eventTitle} — One Big World Show Live`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                )}

                {config.status === "ended" && hasVideoId && (
                  <iframe
                    src={embedUrl}
                    title={`${config.eventTitle} — Replay`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                )}

                {config.status === "ended" && !hasVideoId && (
                  <div className="bws-live-cinema-slate">
                    <img
                      src={CAMPAIGN_ASSETS.posterMinimal}
                      alt=""
                      aria-hidden="true"
                      className="bws-live-slate-bg"
                    />
                    <div className="bws-live-slate-scrim" aria-hidden="true" />
                    <div className="bws-live-slate-grid">
                      <div className="bws-live-slate-copy">
                        <span className="bws-live-slate-badge is-ended">
                          <span>{isEn ? "BROADCAST ENDED" : "생중계 종료"}</span>
                        </span>
                        <h2 className="bws-live-slate-headline">
                          {isEn
                            ? "Thank you for joining 1BWS DIALOG 2027."
                            : "함께해 주셔서 감사합니다."}
                        </h2>
                        <p className="bws-live-slate-sub">
                          {isEn
                            ? "Highlights and the full broadcast edit will be released soon on our official YouTube channel."
                            : "하이라이트 본편이 곧 원빅월드쇼 공식 유튜브 채널에 공개됩니다."}
                        </p>
                        <div className="bws-live-slate-actions">
                          <a
                            href={YOUTUBE_1BWS_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bws-btn bws-btn-forest"
                          >
                            {isEn
                              ? "Visit @1bigworldshow YouTube ↗"
                              : "@1bigworldshow 채널 바로가기 ↗"}
                          </a>
                        </div>
                      </div>
                      <div className="bws-live-stage-poster-wrap">
                        <div className="bws-live-stage-poster-frame">
                          <img
                            src={CAMPAIGN_ASSETS.posterKey}
                            alt="1BWS DIALOG 2027 Official Campaign Poster"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile / KakaoTalk In-App Browser Utility Bar */}
              <div className="bws-live-utility-bar">
                <p className="bws-live-utility-note">
                  {config.status === "scheduled"
                    ? isEn
                      ? "In-app browsers (e.g., KakaoTalk) may block YouTube sign-in inside the player. Open directly in the YouTube app to turn on reminders."
                      : "카카오톡 등 인앱 브라우저에서는 플레이어 내 로그인이 제한될 수 있습니다. 아래 버튼으로 유튜브 앱에서 알림을 설정해 주세요."
                    : config.status === "live"
                      ? isEn
                        ? "Join live chat directly in the YouTube app or share this page link."
                        : "유튜브 앱에서 실시간 채팅에 참여하거나 아래 버튼으로 링크를 공유하세요."
                      : config.status === "ended"
                        ? isEn
                          ? "Watch replays and recent episodes on the official 1BWS YouTube channel."
                          : "원빅월드쇼 공식 유튜브 채널에서 다시보기와 최신 에피소드를 확인하세요."
                        : isEn
                          ? "The scheduled YouTube live player activates automatically here. Share or bookmark this official URL."
                          : "유튜브 예약 링크가 생성되면 이 화면에 플레이어가 즉시 열립니다. 공식 라이브 주소를 저장하거나 공유해 주세요."}
                </p>

                <div className="bws-live-utility-actions">
                  {config.status === "scheduled" && (
                    <a
                      href={watchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bws-btn bws-btn-orange"
                    >
                      {isEn
                        ? "Set Reminder in YouTube App ↗"
                        : "유튜브 앱에서 알림 설정하기 ↗"}
                    </a>
                  )}
                  {config.status === "live" && (
                    <a
                      href={watchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bws-btn bws-btn-orange"
                    >
                      {isEn
                        ? "Join Live Chat on YouTube ↗"
                        : "유튜브 앱에서 실시간 채팅 참여하기 ↗"}
                    </a>
                  )}
                  {config.status === "ended" && (
                    <a
                      href={hasVideoId ? watchUrl : YOUTUBE_1BWS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bws-btn bws-btn-forest"
                    >
                      {hasVideoId
                        ? isEn
                          ? "Watch Replay on YouTube ↗"
                          : "유튜브에서 다시보기 ↗"
                        : isEn
                          ? "Go to @1bigworldshow ↗"
                          : "@1bigworldshow 채널 바로가기 ↗"}
                    </a>
                  )}
                  {config.status === "coming_soon" && (
                    <a
                      href={YOUTUBE_1BWS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bws-btn bws-btn-forest"
                    >
                      {isEn ? "Open @1bigworldshow ↗" : "@1bigworldshow 채널 열기 ↗"}
                    </a>
                  )}
                  <button
                    type="button"
                    className="bws-btn bws-btn-outline"
                    onClick={handleCopy}
                  >
                    {isEn ? "Copy Link" : "링크 복사"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            ACT II — WARM ARCHIVAL BONE (#E3DFD6) MAGAZINE SPREAD (OFFLINE)
            ================================================================= */}
        <section className="bws-live-bone-spread">
          <div className="bws-live-container">
            <div className="bws-live-bone-grid">
              <div className="bws-live-bone-portrait-col">
                <img
                  src={CAMPAIGN_ASSETS.portraitCloseup}
                  alt="Tyler Rasch — One Big World Show Dialog 2027"
                  className="bws-live-bone-portrait"
                />
              </div>

              <div className="bws-live-bone-copy">
                <span className="bws-live-bone-kicker">
                  <span className="bws-live-bone-kicker-rule" aria-hidden="true" />
                  <span>
                    {config.ticketsAvailable
                      ? isEn
                        ? "OFFLINE EXPERIENCE · SONGHAE ART HALL"
                        : "OFFLINE TICKETS · 현장 좌석 안내"
                      : isEn
                        ? "OFFLINE SEATS · SOLD OUT"
                        : "OFFLINE TICKETS · 현장 티켓 매진"}
                  </span>
                </span>

                <h2 className="bws-live-bone-h2">
                  {config.ticketsAvailable
                    ? isEn
                      ? "Want to be in the room with Tyler in Seoul?"
                      : "현장에서 타일러와 직접 만나고 싶다면."
                    : isEn
                      ? "In-person seats are sold out — join the Part 1 livestream."
                      : "현장 티켓 매진 · 1부 라이브 생중계로 함께해 주세요."}
                </h2>

                <p className="bws-live-bone-desc">
                  {config.ticketsAvailable
                    ? isEn
                      ? "Songhae Art Hall offline tickets include the Part 1 live talk and podcast plus the on-site-only Part 2 Q&A, lucky draw, and direct audience conversation."
                      : "송해아트홀 현장 티켓 예매 시 1부 메인 라이브 토크·팟캐스트 관람은 물론, 온라인에 송출되지 않는 현장 단독 2부 Q&A·럭키드로우·관객 소통 코너까지 모두 함께하실 수 있습니다."
                    : isEn
                      ? "Thank you for the overwhelming response. Offline seats at Songhae Art Hall are fully booked, and the Part 1 main live talk and podcast remains open to everyone online at 7:30 PM KST."
                      : "뜨거운 성원에 감사드립니다. 송해아트홀 현장 좌석은 모두 마감되었으며, 2027년 1월 15일(금) 19:30 KST부터 본 페이지에서 1부 메인 라이브 토크·팟캐스트를 무료로 시청하실 수 있습니다."}
                </p>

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
                      {isEn ? "VENUE" : "장소"}
                    </span>
                    <span className="bws-live-ledger-val">
                      {isEn
                        ? "Songhae Art Hall (B1, 611-17 Gyeongin-ro, Guro-gu, Seoul)"
                        : "송해아트홀 (서울 구로구 경인로 611-17 지하 1층)"}
                    </span>
                  </div>
                  <div className="bws-live-ledger-row">
                    <span className="bws-live-ledger-key">
                      {isEn ? "PROGRAM" : "구성"}
                    </span>
                    <span className="bws-live-ledger-val">
                      {isEn
                        ? "Part 1 Live Talk & Podcast (Simulcast) · Part 2 On-Site Exclusive Q&A & Lucky Draw"
                        : "1부 메인 라이브 토크·팟캐스트 (동시 생중계) · 2부 현장 단독 Q&A·럭키드로우·관객 소통"}
                    </span>
                  </div>
                </div>

                <div className="bws-live-bone-actions">
                  {config.ticketsAvailable ? (
                    <a
                      href={config.ticketUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bws-btn bws-btn-orange"
                    >
                      {isEn
                        ? "Reserve Offline Tickets (Event-us) ↗"
                        : "송해아트홀 현장 티켓 예매 (이벤터스) ↗"}
                    </a>
                  ) : (
                    <>
                      <span className="bws-live-soldout-note">
                        {isEn ? "OFFLINE SOLD OUT" : "현장 좌석 매진"}
                      </span>
                      <a
                        href={YOUTUBE_1BWS_SUB_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bws-btn bws-btn-obsidian-on-bone"
                      >
                        {isEn
                          ? "Set YouTube Live Reminder ↗"
                          : "유튜브 라이브 알림 설정하기 ↗"}
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            ACT III — STUDIO LOUNGE ATMOSPHERE & EXHIBITION CAMPAIGN GALLERY
            ================================================================= */}
        <section className="bws-live-atmosphere-section">
          <div className="bws-live-container">
            <div className="bws-live-studio-feature">
              <div className="bws-live-studio-photo-col">
                <div className="bws-live-studio-photo-frame">
                  <img
                    src={CAMPAIGN_ASSETS.studioBeanbag}
                    alt="Tyler Rasch candid monochrome studio session with microphone"
                  />
                </div>
                <div className="bws-live-photo-caption">
                  <span>DIALOG 2027 · STUDIO SESSION</span>
                  <span>SEOUL · LIVE TALK</span>
                </div>
              </div>

              <div className="bws-live-studio-copy">
                {config.audienceCtaUrl ? (
                  <>
                    <span className="bws-live-section-eyebrow">
                      {isEn
                        ? "AUDIENCE PARTICIPATION · PRE-EVENT"
                        : "PRE-EVENT · 사전 질문 & 참여"}
                    </span>
                    <h2 className="bws-live-section-h2">
                      {isEn
                        ? "Add your question to the DIALOG 2027 conversation."
                        : "1BWS DIALOG 2027 사전 질문에 참여해 주세요."}
                    </h2>
                    <p className="bws-live-studio-desc">
                      {isEn
                        ? "Submit topics and questions ahead of the live broadcast and stay in the loop for official event updates leading up to January 15."
                        : "현장과 생중계에서 함께 나누고 싶은 질문이나 사전 참여 양식을 지금 접수하실 수 있습니다."}
                    </p>
                    <div className="bws-live-studio-actions">
                      <a
                        href={config.audienceCtaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bws-btn bws-btn-orange"
                      >
                        {isEn ? "Open Participation Form ↗" : "사전 질문 · 참여하기 ↗"}
                      </a>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="bws-live-section-eyebrow">
                      {isEn
                        ? "LIVE ALERTS & BEHIND THE SCENES"
                        : "LIVE ALERTS · 방송 알림 & 사전 공지"}
                    </span>
                    <h2 className="bws-live-section-h2">
                      {isEn
                        ? "Never miss the moment the live desk opens."
                        : "라이브 시작 알림과 현장 소식을 가장 먼저 받아보세요."}
                    </h2>
                    <p className="bws-live-studio-desc">
                      {isEn
                        ? "Subscribe with notifications on @1bigworldshow for an instant alert when Part 1 goes live, and follow @onebigworldshow on Instagram for rehearsal notes and day-of announcements."
                        : "유튜브 @1bigworldshow 구독·알림 설정으로 1월 15일 1부 생중계 시작 소식을 즉시 받고, 인스타그램 @onebigworldshow에서 사전 공지와 현장 비하인드를 확인하세요."}
                    </p>
                    <div className="bws-live-studio-actions">
                      <a
                        href={YOUTUBE_1BWS_SUB_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bws-btn bws-btn-forest"
                      >
                        {isEn ? "YouTube Alerts ↗" : "유튜브 알림 설정 ↗"}
                      </a>
                      <a
                        href={INSTAGRAM_1BWS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bws-btn bws-btn-outline"
                      >
                        {isEn ? "Follow @onebigworldshow ↗" : "인스타그램 팔로우 ↗"}
                      </a>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Curated Campaign Poster & Portrait Exhibition Strip */}
            <div className="bws-live-gallery-block">
              <div className="bws-live-gallery-head">
                <div>
                  <span className="bws-live-section-eyebrow">
                    CAMPAIGN ARCHIVE · 1BWS DIALOG 2027
                  </span>
                  <h2 className="bws-live-section-h2" style={{ marginTop: 6 }}>
                    {isEn ? "Official Visual Series" : "공식 캠페인 비주얼 시리즈"}
                  </h2>
                </div>
                <p className="bws-live-gallery-sub">
                  SEOUL · SONGHAE ART HALL · JAN 15, 2027
                </p>
              </div>

              <div className="bws-live-gallery-grid">
                {galleryPlates.map((plate) => (
                  <figure key={plate.fig} className="bws-live-gallery-plate">
                    <div className="bws-live-gallery-img-wrap">
                      <img src={plate.src} alt={plate.alt} />
                    </div>
                    <figcaption className="bws-live-gallery-cap">
                      <strong>{plate.fig}</strong>
                      <span>{isEn ? plate.labelEn : plate.labelKo}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            ACT IV — RECENT <원빅월드쇼> EPISODES RAIL
            ================================================================= */}
        {episodes.length > 0 && (
          <section className="bws-live-episodes-section">
            <div className="bws-live-container">
              <div className="bws-live-section-head">
                <div>
                  <span className="bws-live-section-eyebrow">
                    {isEn ? "RECENT BROADCASTS · 1BWS" : "RECENT EPISODES · 원빅월드쇼"}
                  </span>
                  <h2 className="bws-live-section-h2" style={{ marginTop: 6 }}>
                    {isEn
                      ? "Catch up on recent One Big World Show episodes"
                      : "라이브 전, 최근 원빅월드쇼 본편 미리보기"}
                  </h2>
                </div>
                <a href="/#media-hub" className="bws-btn bws-btn-outline">
                  {isEn ? "View Full Archive →" : "전체 영상 아카이브 →"}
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

        {/* =================================================================
            CHANNEL ECOSYSTEM BAND (SUBTLE FILM-GRAIN FOREST TEXTURE)
            ================================================================= */}
        <section className="bws-live-channels-section">
          <img
            src={CAMPAIGN_ASSETS.posterMinimal}
            alt=""
            aria-hidden="true"
            className="bws-live-channels-bg"
          />
          <div className="bws-live-channels-scrim" aria-hidden="true" />
          <div className="bws-live-container bws-live-channels-inner">
            <span className="bws-live-section-eyebrow">
              {isEn ? "OFFICIAL CHANNEL ECOSYSTEM" : "OFFICIAL CHANNELS · 공식 채널"}
            </span>
            <h2 className="bws-live-section-h2" style={{ marginTop: 6 }}>
              {isEn
                ? "Stay connected across the 1BWS ecosystem"
                : "원빅월드쇼 공식 채널 네트워크"}
            </h2>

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

      {toastMsg && (
        <div className="bws-live-toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </>
  );
}
