"use client";

import React, { useState } from "react";
import Link from "next/link";

const AGE_OPTIONS = [
  { id: "20s", ko: "20대", en: "20s" },
  { id: "30s", ko: "30대", en: "30s" },
  { id: "40s", ko: "40대", en: "40s" },
  { id: "50s", ko: "50대", en: "50s" },
  { id: "60s_plus", ko: "60대+", en: "60+" },
];

const ROLE_OPTIONS = [
  { id: "employee", ko: "직장인", en: "Employee" },
  { id: "investor", ko: "투자자", en: "Investor" },
  { id: "executive", ko: "기업 임원 · 대표", en: "Executive / Director" },
  { id: "specialist", ko: "전문직 · 연구", en: "Specialist / Research" },
  { id: "founder", ko: "창업 · 자영업", en: "Founder / Self-Employed" },
  { id: "academic", ko: "학계 · 학생", en: "Academic / Student" },
  { id: "other", ko: "기타", en: "Other" },
];

const INTEREST_OPTIONS = [
  { id: "geopolitics", ko: "지정학 · 외교안보", en: "Geopolitics & Security" },
  { id: "tech_ai", ko: "테크 · AI · 인프라", en: "Tech, AI & Infrastructure" },
  { id: "macro_capital", ko: "글로벌 경제 · 자본", en: "Global Macro & Capital" },
  { id: "korea_link", ko: "한국 산업 · 공급망", en: "Korea Industry & Supply Chain" },
  { id: "energy_minerals", ko: "에너지 · 핵심광물", en: "Energy & Critical Minerals" },
  { id: "defense_security", ko: "방산 · 전략산업", en: "Defense & Strategic Tech" },
];

export function WelcomeProfileClient({
  pt,
  lang,
}: {
  pt: string;
  lang: "ko" | "en";
}) {
  const isEn = lang === "en";
  const [ageBracket, setAgeBracket] = useState("");
  const [roleSegment, setRoleSegment] = useState("");
  const [interestTags, setInterestTags] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  function toggleInterest(id: string) {
    setInterestTags((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!ageBracket && !roleSegment && interestTags.length === 0) {
      setError(
        isEn
          ? "Please pick at least one option or skip below."
          : "한 가지 이상 선택하거나 아래 '건너뛰기'를 눌러 주세요."
      );
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/members/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pt, ageBracket, roleSegment, interestTags }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || (isEn ? "Could not save preferences." : "저장 중 오류가 발생했습니다."));
        return;
      }
      setDone(true);
    } catch {
      setError(isEn ? "Network error. Please try again." : "네트워크 오류입니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#070A0F] px-5 py-14 text-[#F4F4F4]">
      <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-[#0E141E] shadow-2xl">
        <div className="border-b-2 border-[#00C361] bg-black px-7 py-6">
          <div className="font-mono text-[11px] font-bold tracking-[0.16em] text-[#00C361]">
            ONE BIG WORLD SHOW · 1BWS
          </div>
          <h1 className="mt-2 text-2xl font-extrabold leading-snug text-white">
            {isEn
              ? "Your subscription is confirmed."
              : "이메일 확인이 완료되었습니다. 구독을 환영합니다."}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-white/70">
            {isEn
              ? "You will receive the Weekly Intelligence Dispatch every Friday at 08:05 KST. Help us tailor future briefings in 15 seconds (optional — no birth date or address collected)."
              : "매주 금요일 오전 08:05 KST에 1BWS 위클리 브리프를 전해드립니다. 아래 15초 선택(완전 선택사항 · 생년월일/주소 미수집)으로 관심 분야에 맞는 리포트 구성을 받아보세요."}
          </p>
        </div>

        <div className="px-7 py-7">
          {!pt ? (
            <div className="space-y-4">
              <p className="text-sm text-white/75">
                {isEn
                  ? "This customization link is missing a token, but you can return to the main hub anytime."
                  : "맞춤 설정 토큰이 없습니다. 원빅월드쇼 메인 페이지에서 최신 리포트와 영상을 확인해 주세요."}
              </p>
              <Link
                href="/"
                className="inline-block rounded-lg bg-[#00C361] px-5 py-2.5 text-sm font-extrabold text-black transition hover:brightness-110"
              >
                {isEn ? "Go to 1BWS →" : "원빅월드쇼로 이동 →"}
              </Link>
            </div>
          ) : done ? (
            <div className="space-y-5 py-4">
              <div className="inline-flex rounded-full border border-[#00C361]/40 bg-[#00C361]/15 px-3 py-1 font-mono text-xs font-bold text-[#00C361]">
                {isEn ? "PREFERENCES SAVED" : "맞춤 설정 저장 완료"}
              </div>
              <p className="text-base leading-relaxed text-white/85">
                {isEn
                  ? "Thank you. Your briefing profile is saved securely in our Seoul database."
                  : "감사합니다. 선택하신 관심 분야가 안전하게 반영되었습니다. 다음 금요일 오전 08:05 KST 첫 브리핑에서 뵙겠습니다."}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/#dossier-library"
                  className="rounded-lg bg-[#00C361] px-5 py-2.5 text-sm font-extrabold text-black transition hover:brightness-110"
                >
                  {isEn ? "Read Latest Dossiers →" : "최신 심층 리포트 보러가기 →"}
                </Link>
                <Link
                  href="/"
                  className="rounded-lg border border-white/15 px-5 py-2.5 text-sm font-semibold text-white/85 transition hover:border-white/35"
                >
                  {isEn ? "Back Home" : "홈으로"}
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-7">
              <div>
                <div className="mb-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white/60">
                  {isEn ? "1. Age Group (Optional)" : "1. 연령대 (선택 · 생년월일 미수집)"}
                </div>
                <div className="flex flex-wrap gap-2">
                  {AGE_OPTIONS.map((opt) => {
                    const active = ageBracket === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAgeBracket(active ? "" : opt.id)}
                        className={`rounded-lg border px-3.5 py-2 text-sm font-semibold transition ${
                          active
                            ? "border-[#00C361] bg-[#00C361] text-black"
                            : "border-white/15 bg-white/[0.03] text-white/80 hover:border-white/35"
                        }`}
                      >
                        {isEn ? opt.en : opt.ko}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white/60">
                  {isEn ? "2. Current Role (Optional)" : "2. 현재 역할 (선택)"}
                </div>
                <div className="flex flex-wrap gap-2">
                  {ROLE_OPTIONS.map((opt) => {
                    const active = roleSegment === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setRoleSegment(active ? "" : opt.id)}
                        className={`rounded-lg border px-3.5 py-2 text-sm font-semibold transition ${
                          active
                            ? "border-[#FF7F24] bg-[#FF7F24] text-black"
                            : "border-white/15 bg-white/[0.03] text-white/80 hover:border-white/35"
                        }`}
                      >
                        {isEn ? opt.en : opt.ko}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white/60">
                  {isEn ? "3. Core Interests (Select Multiple)" : "3. 가장 관심 있는 분야 (복수 선택)"}
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {INTEREST_OPTIONS.map((opt) => {
                    const active = interestTags.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleInterest(opt.id)}
                        className={`rounded-lg border px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                          active
                            ? "border-[#00C361] bg-[#00C361]/15 text-[#00C361]"
                            : "border-white/15 bg-white/[0.03] text-white/80 hover:border-white/35"
                        }`}
                      >
                        {active ? "✓ " : ""}
                        {isEn ? opt.en : opt.ko}
                      </button>
                    );
                  })}
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-red-400/40 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
                  {error}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                <Link
                  href="/#dossier-library"
                  className="text-xs font-semibold text-white/50 underline-offset-4 hover:text-white hover:underline"
                >
                  {isEn ? "Skip for now →" : "건너뛰고 리포트 보러가기 →"}
                </Link>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-[#00C361] px-6 py-2.5 text-sm font-extrabold text-black transition hover:brightness-110 disabled:opacity-50"
                >
                  {submitting
                    ? isEn
                      ? "Saving..."
                      : "저장 중..."
                    : isEn
                    ? "Save Preferences"
                    : "맞춤 설정 저장"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
