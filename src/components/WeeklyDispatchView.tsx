import React from "react";
import Link from "next/link";
import type { WeeklyDispatchDoc } from "@/lib/weeklyDispatchTemplate";

export type { WeeklyDispatchDoc };

function categoryBadgeClass(cat?: string): string {
  const c = String(cat || "");
  if (c.includes("지정학") || c.includes("안보")) {
    return "border-[#FF7F23]/40 bg-[#FFF1EB] text-[#C84B0F]";
  }
  if (c.includes("테크") || c.includes("AI") || c.includes("인프라")) {
    return "border-[#00C361]/40 bg-[#EAFBF2] text-[#007A3D]";
  }
  if (c.includes("경제") || c.includes("자본")) {
    return "border-[#E5A910]/40 bg-[#FFF9E6] text-[#8F6500]";
  }
  return "border-blue-400/40 bg-[#EEF4FF] text-[#1D4ED8]";
}

function categoryIcon(cat?: string): string {
  const c = String(cat || "");
  if (c.includes("지정학") || c.includes("안보")) return "🌍";
  if (c.includes("테크") || c.includes("AI") || c.includes("인프라")) return "⚡";
  if (c.includes("경제") || c.includes("자본")) return "💵";
  return "🇰🇷";
}

export function WeeklyDispatchView({
  doc,
  isPreview,
}: {
  doc: WeeklyDispatchDoc;
  isPreview: boolean;
}) {
  const isEn = doc.lang === "en";
  const stats = Array.isArray(doc.tierAStats) ? doc.tierAStats.slice(0, 3) : [];
  const signals = Array.isArray(doc.big4Signals) ? doc.big4Signals.filter((s) => s && s.headline) : [];
  const watchlist = Array.isArray(doc.watchlist) ? doc.watchlist.filter((w) => w && w.event) : [];
  const sponsor = doc.containsSponsor && doc.sponsorBlock && doc.sponsorBlock.headline ? doc.sponsorBlock : null;
  const receipt = doc.receiptCard && doc.receiptCard.bigNumber ? doc.receiptCard : null;
  const readMins = Number(doc.readTimeMinutes) > 0 ? Number(doc.readTimeMinutes) : 4;
  const dateStr = (doc.publishedAt || doc.scheduledFor || "").slice(0, 10).replace(/-/g, ".");

  return (
    <main className="min-h-screen bg-[#F2F3F5] px-4 py-8 text-[#111827] md:py-12">
      <article className="mx-auto max-w-[700px] overflow-hidden rounded-2xl border border-[#E2E5EA] bg-white shadow-[0_12px_40px_rgba(0,0,0,0.06)]">
        {isPreview && (
          <div className="border-b border-[#FF7F23]/40 bg-[#FFF4EC] px-6 py-3 text-sm text-[#9A3412]">
            <strong className="font-mono uppercase tracking-wider text-[#C84B0F]">
              {doc.status === "scheduled" ? "SCHEDULED PREVIEW" : "INTERNAL 3-MIN REVIEW DRAFT"}
            </strong>{" "}
            —{" "}
            {isEn
              ? "This Weekly Brief is not publicly indexed (noindex)."
              : "이 위클리 브리프는 검수·예약 상태이며 검색엔진에 노출되지 않습니다 (noindex)."}
          </div>
        )}

        {/* SECTION 0: PITCH BLACK BRAND MASTHEAD (Official Drive 261130 Assets) */}
        <header className="relative overflow-hidden border-b-[3px] border-[#FF7F23] bg-black px-6 py-7 text-white md:px-9 md:py-9">
          <img
            src="/brand/newsletter/1bws-globe.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 opacity-[0.12]"
          />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <Link href="/" className="inline-block">
              <img
                src="/brand/newsletter/1bws-logo-dark-email.png"
                alt="One Big World Show (1BWS)"
                className="h-auto w-[116px] md:w-[132px]"
              />
            </Link>
            <div className="text-right font-mono text-[11px] uppercase leading-relaxed text-white/65">
              <div className="font-bold tracking-[0.14em] text-[#00C361]">WEEKLY BRIEF v2.0</div>
              <div>
                {doc.issueNo || doc.episodeCode || "ISSUE"} {dateStr ? `· ${dateStr}` : ""}
              </div>
              <div className="text-[#FF7F23]">
                {isEn ? `FRI 07:00 KST · ${readMins} MIN READ` : `매주 금 07:00 KST · ${readMins}분 컷`}
              </div>
            </div>
          </div>

          <h1 className="relative mt-6 text-2xl font-extrabold leading-snug tracking-tight text-white md:text-[30px]">
            {doc.subject}
          </h1>
          {doc.previewText && (
            <p className="relative mt-2.5 text-[15px] leading-relaxed text-white/75">
              {doc.previewText}
            </p>
          )}
        </header>

        {/* SECTION 0: EDITOR'S NOTE / TYLER'S LENS */}
        <section className="px-6 py-7 md:px-9">
          <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF7F23]">
            {isEn ? "SECTION 00 // EDITOR'S LENS" : "SECTION 00 // 이번 주 한 줄 시선"}
          </div>
          <p className="mt-3 whitespace-pre-line text-[16px] leading-[1.78] text-[#111827]">
            {doc.timelyHook}
          </p>
        </section>

        {/* SECTION 1: THIS WEEK ON 1BWS (Mon Podcast Build-up + Thu Talking-Head Pairing) */}
        <section className="border-t border-[#E5E7EB] px-6 py-7 md:px-9">
          <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-black">
            SECTION 01 // THIS WEEK ON 1BWS
          </div>
          <h2 className="mt-1.5 text-xl font-extrabold text-black">
            {isEn
              ? "This Week's Full Briefing: Build-up to Deep Dive"
              : "이번 주 원빅월드쇼 풀코스: 빌드업에서 핵심 해부까지"}
          </h2>

          {(doc.podcastTitle || doc.podcastUrl) && (
            <div className="mt-4 rounded-xl border border-[#E5E7EB] border-l-4 border-l-[#00C361] bg-[#F9FAFB] p-4">
              <div className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#007A3D]">
                STEP 1 · 월요일 18:00 팟캐스트 빌드업
              </div>
              <div className="mt-1 text-base font-bold text-[#111827]">
                {doc.podcastTitle || "이번 주 1BWS 팟캐스트 빌드업"}
              </div>
              {doc.podcastSummary && (
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#4B5563]">
                  {doc.podcastSummary}
                </p>
              )}
              {doc.podcastUrl && (
                <a
                  href={doc.podcastUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-block text-sm font-bold text-[#007A3D] hover:underline"
                >
                  팟캐스트 빌드업 먼저 듣기 →
                </a>
              )}
            </div>
          )}

          <div className="mt-3 rounded-xl border border-[#262A33] border-l-4 border-l-[#FF7F23] bg-[#111318] p-5 text-white">
            <div className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#FF7F23]">
              {doc.podcastTitle || doc.podcastUrl
                ? "STEP 2 · 목요일 18:00 토킹헤드 본편 해부"
                : "THIS WEEK'S FEATURED EPISODE"}
            </div>
            <div className="mt-1.5 text-lg font-extrabold leading-snug text-white">
              {doc.featuredEpisodeTitle || doc.subject}
            </div>
            {doc.featuredEpisodeSummary && (
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#D1D5DB]">
                {doc.featuredEpisodeSummary}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2.5">
              {doc.youtubeUrl && (
                <a
                  href={doc.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-lg bg-[#FF7F23] px-4 py-2.5 text-sm font-extrabold text-black transition hover:opacity-90"
                >
                  {isEn ? "Watch on YouTube ↗" : "YouTube 본편 시청 ↗"}
                </a>
              )}
              {doc.dossierUrl && (
                <a
                  href={doc.dossierUrl}
                  className="inline-flex items-center justify-center rounded-lg border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/10"
                >
                  {isEn ? "Read Primary-Source Dossier →" : "심층 리포트(Dossier) 읽기 →"}
                </a>
              )}
            </div>
          </div>

          {stats.length > 0 && (
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {stats.map((st, idx) => (
                <div
                  key={st._key || idx}
                  className="rounded-xl border border-[#E5E7EB] border-t-[3px] border-t-[#00C361] bg-[#F7F8FA] p-4"
                >
                  <div className="font-mono text-xl font-extrabold text-black">
                    {st.value || "-"}
                  </div>
                  <p className="mt-1.5 text-[13px] leading-snug text-[#374151]">
                    {st.label || ""}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SECTION 2: THE BIG 4 SIGNALS */}
        {signals.length > 0 && (
          <section className="border-t border-[#E5E7EB] px-6 py-7 md:px-9">
            <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#007A3D]">
              SECTION 02 // THE BIG 4 SIGNALS
            </div>
            <h2 className="mt-1.5 text-xl font-extrabold text-black">
              이번 주 세계를 움직인 {signals.length}가지 시그널
            </h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              글로벌 1차 매체와 한국 시장을 매일 스캔해 25~65세 직장인·투자자·의사결정자 관점으로 엄선했습니다.
            </p>

            <div className="mt-5 space-y-4">
              {signals.map((sig, idx) => (
                <div
                  key={sig._key || idx}
                  className="rounded-xl border border-[#E5E7EB] bg-white p-5 transition hover:border-[#D1D5DB]"
                >
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${categoryBadgeClass(
                      sig.category
                    )}`}
                  >
                    {categoryIcon(sig.category)} {sig.category || "글로벌 시그널"}
                  </span>
                  <h3 className="mt-2.5 text-[17px] font-extrabold leading-snug text-[#111827]">
                    {sig.headline}
                  </h3>
                  {sig.fact && (
                    <p className="mt-2.5 text-[15px] leading-[1.7] text-[#1F2937]">
                      <strong className="text-black">핵심 팩트:</strong> {sig.fact}
                    </p>
                  )}
                  {sig.mechanism && (
                    <p className="mt-2 text-[15px] leading-[1.7] text-[#374151]">
                      <strong className="text-[#111827]">이면의 구조:</strong> {sig.mechanism}
                    </p>
                  )}
                  {sig.koreaImpact && (
                    <div className="mt-3 rounded-r-lg border-l-[3px] border-[#FF7F23] bg-[#F7F8FA] px-3.5 py-2.5 text-[14px] leading-relaxed text-[#111827]">
                      <strong className="text-[#C84B0F]">한국 · 비즈니스 시사점:</strong>{" "}
                      {sig.koreaImpact}
                    </div>
                  )}
                  {sig.sourceUrl && (
                    <div className="mt-3 text-xs text-[#6B7280]">
                      1차 출처:{" "}
                      <a
                        href={sig.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#374151] underline hover:text-black"
                      >
                        {sig.sourceName || "원문 보기"} ↗
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SECTION 3: OPTIONAL PARTNER BRIEF */}
        {sponsor && (
          <section className="px-6 py-4 md:px-9">
            <div className="rounded-xl border border-[#FDBA74] bg-[#FFF8F2] p-5">
              <div className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#C84B0F]">
                PARTNER BRIEF (광고) · {sponsor.partnerName || "1BWS PARTNER"}
              </div>
              <h3 className="mt-1.5 text-[17px] font-extrabold text-[#111827]">
                {sponsor.headline}
              </h3>
              {sponsor.body && (
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#374151]">
                  {sponsor.body}
                </p>
              )}
              {sponsor.ctaUrl && (
                <a
                  href={sponsor.ctaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center rounded-lg bg-black px-4 py-2 text-xs font-bold text-white hover:opacity-90"
                >
                  {sponsor.ctaLabel || "자세히 보기"} →
                </a>
              )}
            </div>
          </section>
        )}

        {/* SECTION 4: THE RECEIPT (Single-Number Impact Card) */}
        {receipt && (
          <section className="px-6 py-5 md:px-9">
            <div className="rounded-2xl border border-[#22262E] bg-black p-6 text-white md:p-7">
              <div className="flex items-center justify-between gap-3">
                <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#00C361]">
                  SECTION 04 // THE RECEIPT · 금주의 숫자 영수증
                </div>
                <img
                  src="/brand/newsletter/1bws-seal-email.png"
                  alt="1BWS Seal"
                  className="h-9 w-9 rounded-full"
                />
              </div>
              <div className="mt-3 font-mono text-4xl font-black tracking-tight text-[#FF7F23] md:text-5xl">
                {receipt.bigNumber}
              </div>
              <div className="mt-2 text-lg font-bold text-white">{receipt.label}</div>
              {receipt.explanation && (
                <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-[#D1D5DB]">
                  {receipt.explanation}
                </p>
              )}
              {receipt.source && (
                <div className="mt-4 border-t border-dashed border-[#374151] pt-3 font-mono text-[11px] text-[#9CA3AF]">
                  SOURCE // {receipt.source}
                </div>
              )}
            </div>
          </section>
        )}

        {/* SECTION 5: NEXT WEEK'S WATCHLIST */}
        {watchlist.length > 0 && (
          <section className="px-6 py-6 md:px-9">
            <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#6B7280]">
              SECTION 05 // NEXT WEEK&apos;S WATCHLIST
            </div>
            <h2 className="mt-1.5 text-lg font-extrabold text-black">
              다음 주 미리 챙겨야 할 글로벌 일정
            </h2>
            <div className="mt-3.5 divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-[#F9FAFB]">
              {watchlist.map((w, i) => (
                <div key={w._key || i} className="px-4 py-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-black px-2 py-0.5 font-mono text-[11px] font-bold text-[#FF7F23]">
                      {w.dateLabel || "차주"}
                    </span>
                    <strong className="text-[15px] text-[#111827]">{w.event}</strong>
                  </div>
                  {w.watchPoint && (
                    <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
                      {w.watchPoint}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SECTION 6: READER LOOP & BRAND FOOTER */}
        <footer className="border-t-[3px] border-[#00C361] bg-[#111318] px-6 py-7 text-white md:px-9">
          <div className="flex items-center gap-3.5">
            <img
              src="/brand/newsletter/1bws-seal-email.png"
              alt="1BWS"
              className="h-11 w-11 rounded-full"
            />
            <div>
              <div className="text-sm font-extrabold text-white">
                원빅월드쇼 위클리 브리프 (One Big World Show)
              </div>
              <div className="text-xs text-[#9CA3AF]">
                매주 금요일 오전 07:00 KST 발행 · Tyler Media
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#262A33] pt-4 text-xs font-semibold">
            <Link href="/#newsletter-capture" className="text-[#00C361] hover:underline">
              금요일 아침 7시 위클리 브리프 구독 →
            </Link>
            <Link href="/#inbound-desks" className="text-[#FF7F23] hover:underline">
              다음 주 주제 제보
            </Link>
            <Link href="/#b2b-desk" className="text-white/85 hover:underline">
              B2B 협업 · 스폰서 문의
            </Link>
          </div>
        </footer>
      </article>
    </main>
  );
}
