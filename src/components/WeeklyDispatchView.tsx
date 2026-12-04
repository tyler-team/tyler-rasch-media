import React from "react";
import Link from "next/link";

export type WeeklyDispatchDoc = {
  _id: string;
  issueNo?: string;
  episodeCode?: string;
  lang: "ko" | "en";
  status: "draft" | "scheduled" | "published";
  slug?: { current?: string };
  subject: string;
  previewText?: string;
  timelyHook: string;
  tierAStats?: Array<{ value?: string; label?: string }>;
  youtubeUrl?: string;
  dossierUrl?: string;
  containsSponsor?: boolean;
  scheduledFor?: string;
  publishedAt?: string;
};

export function WeeklyDispatchView({
  doc,
  isPreview,
}: {
  doc: WeeklyDispatchDoc;
  isPreview: boolean;
}) {
  const isEn = doc.lang === "en";
  const stats = Array.isArray(doc.tierAStats) ? doc.tierAStats.slice(0, 3) : [];
  const dateStr = (doc.publishedAt || doc.scheduledFor || "").slice(0, 10).replace(/-/g, ".");

  return (
    <main className="min-h-screen bg-[#06090F] text-[#F4F4F4] px-5 py-12 md:py-16">
      <article className="mx-auto max-w-[740px]">
        {isPreview && (
          <div className="mb-8 rounded-lg border border-[#FF7F24]/60 bg-[#FF7F24]/10 px-4 py-3 text-sm text-[#FFD8BC]">
            <strong className="font-mono uppercase tracking-wider text-[#FF7F24]">
              {doc.status === "scheduled" ? "SCHEDULED PREVIEW" : "INTERNAL 3-MIN REVIEW DRAFT"}
            </strong>{" "}
            —{" "}
            {isEn
              ? "This Weekly Intelligence Dispatch is not publicly indexed (noindex)."
              : "이 위클리 디스패치는 검수/예약 상태이며 검색엔진에 노출되지 않습니다 (noindex)."}
          </div>
        )}

        <header className="border-b border-white/10 pb-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#00C361]">
            <span>ONE BIG WORLD SHOW // WEEKLY DISPATCH</span>
            <span className="text-white/60">
              {doc.issueNo || doc.episodeCode || "ISSUE"} {dateStr ? `· ${dateStr}` : ""} · TUE 07:00 KST
            </span>
          </div>
          <h1 className="text-2xl font-bold leading-snug tracking-tight text-white md:text-4xl">
            {doc.subject}
          </h1>
          {doc.previewText && (
            <p className="mt-3 text-base leading-relaxed text-white/70">{doc.previewText}</p>
          )}
        </header>

        <section className="mt-8 rounded-xl border border-white/10 bg-[#0D131D] p-6 md:p-8">
          <div className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-[#F4C542]">
            {isEn ? "THIS WEEK'S STRUCTURAL SIGNAL" : "이번 주 글로벌 판의 핵심 시그널"}
          </div>
          <p className="whitespace-pre-line text-base leading-8 text-[#E8EDF5] md:text-lg">
            {doc.timelyHook}
          </p>
        </section>

        {stats.length > 0 && (
          <section className="mt-8">
            <div className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-white/60">
              {isEn ? "3 PRIMARY-SOURCE ANCHORS" : "1차 사료 핵심 지표 3가지"}
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {stats.map((st, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-white/10 bg-[#0B1018] p-5"
                >
                  <div className="font-mono text-2xl font-bold text-[#00C361]">
                    {st.value || "-"}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-white/80">{st.label || ""}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mt-10 flex flex-col gap-3 sm:flex-row">
          {doc.youtubeUrl && (
            <a
              href={doc.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center rounded-lg bg-[#00C361] px-5 py-3.5 text-sm font-semibold text-black transition hover:opacity-90"
            >
              {isEn ? "Watch Full Briefing on YouTube ↗" : "YouTube 본편 브리핑 시청하기 ↗"}
            </a>
          )}
          {doc.dossierUrl && (
            <a
              href={doc.dossierUrl}
              className="inline-flex flex-1 items-center justify-center rounded-lg border border-white/25 bg-white/5 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              {isEn ? "Read Primary-Source Dossier →" : "1차 사료 심층 리포트/Dossier 전문 읽기 →"}
            </a>
          )}
        </section>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/50">
          <span>One Big World Show (1BWS) · Tyler Media</span>
          <Link href="/#newsletter-capture" className="text-[#00C361] hover:underline">
            {isEn ? "Subscribe to Tuesday 07:00 KST Dispatch →" : "화요일 아침 7시 위클리 디스패치 구독 →"}
          </Link>
        </footer>
      </article>
    </main>
  );
}
