"use client";

import React, { useState } from "react";
import type { PressRelease } from "@/data/pressData";
import { urlFor } from "@/lib/sanity";

function extractYoutubeId(url?: string): string | null {
  if (!url) return null;
  const m = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

function getCategoryLabel(category: string | undefined, lang: "ko" | "en"): string {
  const c = String(category || "episode").toLowerCase();
  if (lang === "en") {
    if (c === "episode") return "1BWS EPISODE";
    if (c === "partnership") return "PARTNERSHIP";
    if (c === "event") return "EVENT & KEYNOTE";
    return "PRESS RELEASE";
  }
  if (c === "episode") return "1BWS 에피소드";
  if (c === "partnership") return "파트너십 · 협업";
  if (c === "event") return "행사 · 강연";
  return "보도자료";
}

export function BwsPressArticleView({
  release,
  relatedReleases,
  lang,
  isPreview,
}: {
  release: PressRelease & { status?: string; episodeCode?: string; heroImageUrl?: string };
  relatedReleases: PressRelease[];
  lang: "ko" | "en";
  isPreview: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const isKo = lang === "ko";
  const ytId = extractYoutubeId(release.youtubeUrl);

  let heroUrl = release.heroImageUrl || "";
  if (!heroUrl && (release as any).heroImage?.asset) {
    try {
      heroUrl = urlFor((release as any).heroImage).width(1400).auto("format").url();
    } catch {
      heroUrl = "";
    }
  }
  const heroCaption = (release as any).heroImage?.caption || "";
  const heroAlt = (release as any).heroImage?.alt || release.title;

  const translatedSlug = (release as any).translatedSlug || (release as any).translationSlug || "";
  const altLang = isKo ? "en" : "ko";
  const altHref =
    (release as any).translatedHref ||
    (translatedSlug
      ? `/${altLang}/press/${encodeURIComponent(translatedSlug)}`
      : `https://www.onebigworldshow.com/?lang=${altLang}#press-room`);

  const handleCopyLink = async () => {
    try {
      const shareUrl = `https://www.onebigworldshow.com/${lang}/press/${encodeURIComponent(release.slug)}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const related = (relatedReleases || [])
    .filter((r) => r.slug !== release.slug && r.lang === lang)
    .slice(0, 3);

  const formattedDate = String(release.date || "").slice(0, 10).replace(/-/g, ".");

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#06090F] text-[#F4F4F4] selection:bg-[#00C361]/30 selection:text-white">
      {isPreview && (
        <div className="sticky top-0 z-50 border-b border-black/20 bg-[#FF7F24] px-3 py-2.5 text-center font-mono text-[11px] font-bold leading-snug text-black shadow-lg sm:px-4 sm:text-xs">
          {isKo
            ? "[1BWS 내부 검수 프리뷰 · noindex] 아직 onebigworldshow.com 공개 뉴스룸에 발행되지 않은 보도자료 초안입니다. Ops Dashboard 또는 Notion 검수함에서 승인·발행하세요."
            : "[1BWS INTERNAL PREVIEW · noindex] Draft press release not yet published to onebigworldshow.com. Approve & publish from Ops Dashboard or Notion Content Review Hub."}
        </div>
      )}

      {/* 1BWS Broadsheet Masthead */}
      <header className={`${isPreview ? "relative" : "sticky top-0"} z-40 border-b border-white/10 bg-[#06090F]/92 backdrop-blur-md`}>
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-6 sm:py-3.5">
          <a href="https://www.onebigworldshow.com/" className="flex min-w-0 items-center gap-2.5 transition hover:opacity-90 sm:gap-3">
            <img
              src="/1BWS-6/assets/logo-1bws-transparent.png"
              alt="One Big World Show (1BWS)"
              className="h-8 w-auto shrink-0 sm:h-9"
            />
            <div className="min-w-0 leading-tight">
              <div className="truncate font-serif text-sm font-bold tracking-tight text-white sm:text-lg">
                One Big World Show
              </div>
              <div className="truncate font-mono text-[9px] uppercase tracking-[0.12em] text-[#00C361] sm:text-[10px] sm:tracking-[0.16em]">
                {isKo ? "원빅월드쇼 · 공식 보도자료" : "1BWS · OFFICIAL PRESS ROOM"}
              </div>
            </div>
          </a>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <a
              href="https://www.onebigworldshow.com/#press-room"
              className="hidden rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 font-mono text-xs text-white/80 transition hover:border-white/30 hover:text-white sm:inline-flex"
            >
              {isKo ? "← 보도자료 목록" : "← All Press Releases"}
            </a>
            <a
              href={altHref}
              className="rounded-lg border border-white/15 bg-white/[0.04] px-2 py-1.5 font-mono text-[11px] font-semibold text-white/80 transition hover:border-[#00C361]/50 hover:text-[#00C361] sm:px-2.5 sm:text-xs"
            >
              {isKo ? "EN" : "KR"}
            </a>
            <a
              href="https://www.onebigworldshow.com/#newsletter-capture"
              className="whitespace-nowrap rounded-lg bg-[#00C361] px-2.5 py-1.5 font-mono text-[11px] font-bold text-black transition hover:brightness-110 sm:px-3 sm:text-xs"
            >
              <span className="sm:hidden">{isKo ? "구독" : "Join"}</span>
              <span className="hidden sm:inline">{isKo ? "뉴스레터 구독" : "Subscribe"}</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Press Release Body */}
      <main className="mx-auto max-w-3xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <a
            href="https://www.onebigworldshow.com/#press-room"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-white/55 transition hover:text-[#00C361]"
          >
            <span>←</span>
            <span>{isKo ? "원빅월드쇼 보도자료 목록으로 돌아가기" : "Back to 1BWS Press Room"}</span>
          </a>
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-white/75 transition hover:border-[#00C361]/40 hover:text-white"
          >
            <span>{copied ? (isKo ? "✓ 링크 복사됨" : "✓ Link Copied") : isKo ? "기사 링크 복사" : "Copy Press URL"}</span>
          </button>
        </div>

        {/* Meta Badges */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="rounded-full border border-[#00C361]/40 bg-[#00C361]/15 px-2.5 py-0.5 font-semibold text-[#00C361]">
            {getCategoryLabel(release.category, lang)}
          </span>
          {release.episodeCode && (
            <span className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 text-white/80">
              {release.episodeCode}
            </span>
          )}
          <span className="text-white/50">
            {isKo ? `배포일시 ${formattedDate}` : `FOR IMMEDIATE RELEASE · ${formattedDate}`}
          </span>
        </div>

        {/* Headline & Subtitle */}
        <h1 className="mt-4 break-words text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl sm:leading-[1.22]">
          {release.title}
        </h1>
        {release.subtitle && (
          <p className="mt-4 break-words text-base leading-relaxed text-white/75 sm:text-lg">{release.subtitle}</p>
        )}

        {/* Executive Highlights */}
        {Array.isArray(release.highlights) && release.highlights.length > 0 && (
          <section className="mt-7 rounded-xl border border-[#00C361]/25 bg-[#0B121B] p-5 sm:p-6">
            <div className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#00C361]">
              {isKo ? "핵심 요약 (EXECUTIVE HIGHLIGHTS)" : "EXECUTIVE HIGHLIGHTS"}
            </div>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#E5E7EB] sm:text-[15px]">
              {release.highlights.map((h, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00C361]" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Byline */}
        {release.byline && (
          <div className="mt-5 font-mono text-xs italic text-white/50">{release.byline}</div>
        )}

        {/* Hero Photo */}
        {heroUrl && (
          <figure className="mt-7 overflow-hidden rounded-xl border border-white/10 bg-[#0B1018]">
            <img src={heroUrl} alt={heroAlt} className="w-full object-cover" />
            {heroCaption && (
              <figcaption className="border-t border-white/10 px-4 py-2.5 text-xs text-white/55">
                {heroCaption}
              </figcaption>
            )}
          </figure>
        )}

        {/* 5W1H Lead Paragraph */}
        {release.intro5W1H && (
          <div className="mt-8 border-l-2 border-[#00C361] bg-white/[0.02] py-1 pl-5 text-base font-medium leading-[1.8] text-white sm:text-[17px]">
            {release.intro5W1H}
          </div>
        )}

        {/* Body Blocks */}
        <article className="mt-7 space-y-5 text-[15.5px] leading-[1.85] text-[#D8DEE9] sm:text-base">
          {Array.isArray(release.body) &&
            release.body.map((block: any, idx: number) => {
              if (typeof block === "string" && block.trim()) {
                return <p key={idx}>{block.trim()}</p>;
              }
              if (block?._type === "textBlock" && block.text) {
                return <p key={block._key || idx}>{block.text}</p>;
              }
              if (block?._type === "image" && block.asset) {
                let imgUrl = "";
                try {
                  imgUrl = urlFor(block).width(1200).auto("format").url();
                } catch {
                  return null;
                }
                return (
                  <figure key={block._key || idx} className="my-6 overflow-hidden rounded-xl border border-white/10 bg-[#0B1018]">
                    <img src={imgUrl} alt={block.alt || block.caption || release.title} className="w-full object-cover" />
                    {block.caption && (
                      <figcaption className="border-t border-white/10 px-4 py-2.5 text-xs text-white/55">
                        {block.caption}
                      </figcaption>
                    )}
                  </figure>
                );
              }
              return null;
            })}
        </article>

        {/* Embedded YouTube Video */}
        {ytId && (
          <section className="mt-9 overflow-hidden rounded-xl border border-white/10 bg-[#0B1018]">
            <div className="aspect-video w-full">
              <iframe
                src={`https://www.youtube.com/embed/${ytId}`}
                title={release.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            {(release as any).youtubeCaption && (
              <div className="border-t border-white/10 px-4 py-2.5 text-xs text-white/60">
                {(release as any).youtubeCaption}
              </div>
            )}
          </section>
        )}

        {/* Boilerplate & Press Contact */}
        <section className="mt-12 rounded-xl border border-white/10 bg-[#0B1018] p-6">
          <div className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#FF7F24]">
            {isKo ? "보도 문의 및 프로그램 소개 (ABOUT 1BWS)" : "ABOUT ONE BIG WORLD SHOW & MEDIA CONTACT"}
          </div>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-white/75">
            {release.boilerplate ||
              (isKo
                ? "원빅월드쇼(One Big World Show · 1BWS)는 타일러 라쉬(Tyler Rasch) 메인 호스트와 글로벌 지역 패널이 1차 사료 교차 검증을 바탕으로 지정학·거시경제·에너지·기술 패권을 해독하는 글로벌 설명 저널리즘 IP입니다.\n\n보도자료 및 미디어 문의: press@tylerrasch.com | https://www.onebigworldshow.com/#press-room"
                : "One Big World Show (1BWS) is Tyler Media's flagship global explanatory journalism IP hosted by Tyler Rasch, decoding geopolitics, macroeconomics, energy, and supply chains through primary-source verification.\n\nMedia Contact: press@tylerrasch.com | https://www.onebigworldshow.com/#press-room")}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4 font-mono text-xs">
            <a
              href="mailto:press@tylerrasch.com"
              className="text-[#00C361] transition hover:underline"
            >
              press@tylerrasch.com
            </a>
            <span className="text-white/25">·</span>
            <a
              href="https://www.onebigworldshow.com/#press-room"
              className="text-white/70 transition hover:text-white hover:underline"
            >
              onebigworldshow.com/#press-room ↗
            </a>
          </div>
        </section>

        {/* Related 1BWS Press Releases */}
        {related.length > 0 && (
          <section className="mt-12 border-t border-white/10 pt-8">
            <div className="font-mono text-xs uppercase tracking-[0.15em] text-white/50">
              {isKo ? "최근 원빅월드쇼 보도자료" : "MORE FROM 1BWS PRESS ROOM"}
            </div>
            <div className="mt-4 grid gap-3">
              {related.map((item) => (
                <a
                  key={item.slug}
                  href={`/${lang}/press/${encodeURIComponent(item.slug)}`}
                  className="group rounded-xl border border-white/10 bg-white/[0.02] p-4 transition hover:border-[#00C361]/40 hover:bg-white/[0.04]"
                >
                  <div className="font-mono text-[11px] text-white/45">
                    {String(item.date || "").slice(0, 10).replace(/-/g, ".")}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-white transition group-hover:text-[#00C361]">
                    {item.title}
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
