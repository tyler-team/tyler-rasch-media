"use client";

import React, { useCallback, useEffect, useState } from "react";

type AudienceResponse = {
  ok: boolean;
  error?: string;
  fetchedAt?: string;
  readiness?: {
    supabaseConfigured: boolean;
    resendApiKeyConfigured: boolean;
    resendWebhookSecretConfigured: boolean;
    resendSegmentsConfigured: boolean;
    posthogConfigured: boolean;
  };
  summary?: {
    active_members: number;
    pending_double_opt_in: number;
    suppressed_contacts: number;
    new_active_7d: number;
    new_active_30d: number;
    newsletter_opted_in: number;
    marketing_opted_in: number;
    profiled_members: number;
  };
  demographics?: {
    ageBrackets: Record<string, number>;
    roles: Record<string, number>;
    languages: Record<string, number>;
    interests: Record<string, number>;
  };
  emailEvents30d?: Record<string, number>;
};

const LABEL_MAP: Record<string, string> = {
  "20s": "20대",
  "30s": "30대",
  "40s": "40대",
  "50s": "50대",
  "60s_plus": "60대+",
  unspecified: "미응답",
  employee: "직장인",
  investor: "투자자",
  executive: "기업 임원 · 대표",
  specialist: "전문직 · 연구",
  founder: "창업 · 자영업",
  academic: "학계 · 학생",
  other: "기타",
  ko: "한국어 (KO)",
  en: "English (EN)",
  geopolitics: "지정학 · 외교안보",
  tech_ai: "테크 · AI · 인프라",
  macro_capital: "글로벌 경제 · 자본",
  korea_link: "한국 산업 · 공급망",
  energy_minerals: "에너지 · 핵심광물",
  defense_security: "방산 · 전략산업",
};

function DistributionCard({
  title,
  counts,
  barColor,
}: {
  title: string;
  counts: Record<string, number>;
  barColor: string;
}) {
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((sum, [, v]) => sum + v, 0);

  return (
    <div className="rounded-xl border border-white/10 bg-[#0B1018] p-5">
      <div className="mb-3 flex items-center justify-between border-b border-white/[0.07] pb-2.5">
        <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-white/75">
          {title}
        </h3>
        <span className="font-mono text-[11px] text-white/45">n = {total}</span>
      </div>
      {entries.length === 0 ? (
        <p className="py-4 text-xs text-white/40">아직 응답 데이터가 없습니다.</p>
      ) : (
        <div className="space-y-2.5">
          {entries.map(([key, val]) => {
            const pct = total > 0 ? Math.round((val / total) * 100) : 0;
            return (
              <div key={key}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-white/80">{LABEL_MAP[key] || key}</span>
                  <span className="font-mono tabular-nums text-white/60">
                    {val} ({pct}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className={`h-full rounded-full ${barColor}`}
                    style={{ width: `${Math.max(pct, val > 0 ? 4 : 0)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function OpsAudiencePanel() {
  const [data, setData] = useState<AudienceResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/ops/audience", { cache: "no-store" });
      const json = (await res.json()) as AudienceResponse;
      setData(json);
    } catch {
      setData({ ok: false, error: "오디언스 통계를 불러오지 못했습니다." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const s = data?.summary;
  const r = data?.readiness;
  const ev = data?.emailEvents30d || {};
  const openRate =
    (ev.delivered || 0) > 0 ? Math.round(((ev.opened || 0) / ev.delivered) * 100) : 0;
  const ctr =
    (ev.delivered || 0) > 0 ? Math.round(((ev.clicked || 0) / ev.delivered) * 100) : 0;

  return (
    <section className="mt-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0B1018] px-5 py-4">
        <div>
          <h2 className="text-sm font-bold text-white">
            1BWS 자체 오디언스 원장 · 인구통계 (비식별 집계)
          </h2>
          <p className="mt-1 font-mono text-[11px] text-white/50">
            Supabase Seoul (ap-northeast-2) · 이메일/PII 원본 미노출 · PIPA 접속기록 자동 저장
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-white/85 transition hover:border-white/30 hover:bg-white/10 disabled:opacity-40"
        >
          {loading ? "불러오는 중..." : "새로고침"}
        </button>
      </div>

      {/* Infrastructure Readiness Strip */}
      {r && (
        <div className="flex flex-wrap gap-2">
          {[
            { label: "Supabase Seoul SSOT", ok: r.supabaseConfigured },
            { label: "Resend API (DOI·발송)", ok: r.resendApiKeyConfigured },
            { label: "Resend Webhook (Svix)", ok: r.resendWebhookSecretConfigured },
            { label: "Resend Segments (KO/EN)", ok: r.resendSegmentsConfigured },
            { label: "PostHog Analytics", ok: r.posthogConfigured },
          ].map((item) => (
            <span
              key={item.label}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] ${
                item.ok
                  ? "border-[#00C361]/40 bg-[#00C361]/10 text-[#00C361]"
                  : "border-[#FF7F24]/35 bg-[#FF7F24]/10 text-[#FF7F24]"
              }`}
            >
              <span>{item.ok ? "●" : "○"}</span>
              <span>{item.label}</span>
              <span className="opacity-70">{item.ok ? "연동됨" : "키 대기"}</span>
            </span>
          ))}
        </div>
      )}

      {data && !data.ok && data.error && (
        <div className="rounded-xl border border-amber-400/35 bg-amber-400/10 px-4 py-3 text-xs text-amber-200">
          {data.error}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { label: "활성 구독자 (DOI 완료)", val: s?.active_members ?? 0, sub: `최근 7일 +${s?.new_active_7d ?? 0}`, accent: "text-[#00C361]" },
          { label: "이메일 확인 대기 (Pending)", val: s?.pending_double_opt_in ?? 0, sub: "Double Opt-In 미완료", accent: "text-[#F4C542]" },
          { label: "프로모션 수신동의 (선택)", val: s?.marketing_opted_in ?? 0, sub: `뉴스레터 동의 ${s?.newsletter_opted_in ?? 0}`, accent: "text-[#60A5FA]" },
          { label: "인구통계 응답 완료", val: s?.profiled_members ?? 0, sub: `차단/수신거부 ${s?.suppressed_contacts ?? 0}`, accent: "text-[#FF7F24]" },
        ].map((k) => (
          <div key={k.label} className="rounded-xl border border-white/10 bg-[#0C121C] p-4">
            <div className="font-mono text-[11px] text-white/55">{k.label}</div>
            <div className={`mt-1.5 font-mono text-2xl font-bold tabular-nums ${k.accent}`}>
              {loading && !data ? "—" : k.val.toLocaleString()}
            </div>
            <div className="mt-1 font-mono text-[10px] text-white/40">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* 30-day Email Events */}
      <div className="rounded-xl border border-white/10 bg-[#0B1018] p-5">
        <div className="mb-3 flex items-center justify-between border-b border-white/[0.07] pb-2.5">
          <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-white/75">
            최근 30일 이메일 도달 · 반응 원장 (ESP-Agnostic)
          </h3>
          <span className="font-mono text-[11px] text-[#00C361]">
            오픈율 {openRate}% · 클릭률 {ctr}%
          </span>
        </div>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {[
            { label: "발송", val: ev.sent || 0 },
            { label: "도달", val: ev.delivered || 0 },
            { label: "오픈", val: ev.opened || 0 },
            { label: "클릭", val: ev.clicked || 0 },
            { label: "바운스", val: ev.bounced || 0 },
            { label: "수신거부/신고", val: (ev.unsubscribed || 0) + (ev.complained || 0) },
          ].map((m) => (
            <div key={m.label} className="rounded-lg bg-white/[0.03] px-3 py-2.5 text-center">
              <div className="font-mono text-[10px] text-white/50">{m.label}</div>
              <div className="mt-1 font-mono text-lg font-bold tabular-nums text-white">{m.val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Demographics & Interests */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <DistributionCard
          title="연령대 분포 (Age Brackets)"
          counts={data?.demographics?.ageBrackets || {}}
          barColor="bg-[#00C361]"
        />
        <DistributionCard
          title="역할 분포 (Role Segments)"
          counts={data?.demographics?.roles || {}}
          barColor="bg-[#FF7F24]"
        />
        <DistributionCard
          title="관심 분야 (Interest Tags)"
          counts={data?.demographics?.interests || {}}
          barColor="bg-[#60A5FA]"
        />
        <DistributionCard
          title="언어 선호 (Language)"
          counts={data?.demographics?.languages || {}}
          barColor="bg-[#C084FC]"
        />
      </div>
    </section>
  );
}
