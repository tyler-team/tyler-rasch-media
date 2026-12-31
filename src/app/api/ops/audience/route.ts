import { NextRequest, NextResponse } from "next/server";
import { isSupabaseAdminConfigured, sbInsert, sbSelect } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

const NO_CACHE = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
};

type SummaryRow = {
  active_members: number;
  pending_double_opt_in: number;
  suppressed_contacts: number;
  new_active_7d: number;
  new_active_30d: number;
  newsletter_opted_in: number;
  marketing_opted_in: number;
  profiled_members: number;
};

type DemoRow = {
  age_bracket: string;
  role_segment: string;
  preferred_lang: string;
  member_count: number;
};

export async function GET(request: NextRequest) {
  const actorEmail = request.headers.get("x-cf-user-email") || "anonymous";
  const readiness = {
    supabaseConfigured: isSupabaseAdminConfigured(),
    resendApiKeyConfigured: Boolean((process.env.RESEND_API_KEY || "").trim()),
    resendWebhookSecretConfigured: Boolean((process.env.RESEND_WEBHOOK_SECRET || "").trim()),
    resendSegmentsConfigured: Boolean(
      (process.env.RESEND_SEGMENT_KO_ID || "").trim() || (process.env.RESEND_SEGMENT_EN_ID || "").trim()
    ),
    posthogConfigured: Boolean((process.env.NEXT_PUBLIC_POSTHOG_KEY || "").trim()),
  };

  if (!readiness.supabaseConfigured) {
    return NextResponse.json(
      { ok: false, error: "supabase_not_configured", readiness },
      { status: 200, headers: NO_CACHE }
    );
  }

  const since30d = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString();

  const [sumRes, demoRes, eventsRes, interestsRes] = await Promise.all([
    sbSelect<SummaryRow>("v_ops_audience_summary", "select=*&limit=1"),
    sbSelect<DemoRow>("v_ops_demographics_breakdown", "select=*&limit=200"),
    sbSelect<{ event_type: string }>(
      "email_events",
      `select=event_type&occurred_at=gte.${encodeURIComponent(since30d)}&limit=5000`
    ),
    sbSelect<{ interest_tags: string[] }>(
      "member_profiles",
      "select=interest_tags&profile_completed_at=not.is.null&limit=5000"
    ),
  ]);

  // Mandatory PIPA access audit log (zero PII exposed in response)
  sbInsert("admin_pii_audit_logs", {
    actor_email: actorEmail,
    action: "view_audience_summary",
    target_scope: "v_ops_audience_summary+demographics",
    row_count: Number(sumRes.data?.[0]?.active_members || 0),
  }).catch(() => {});

  const emailEvents30d: Record<string, number> = {
    sent: 0,
    delivered: 0,
    opened: 0,
    clicked: 0,
    bounced: 0,
    complained: 0,
    unsubscribed: 0,
  };
  for (const row of eventsRes.data || []) {
    if (row.event_type in emailEvents30d) emailEvents30d[row.event_type] += 1;
  }

  const interestCounts: Record<string, number> = {};
  for (const row of interestsRes.data || []) {
    for (const tag of row.interest_tags || []) {
      interestCounts[tag] = (interestCounts[tag] || 0) + 1;
    }
  }

  const ageMap: Record<string, number> = {};
  const roleMap: Record<string, number> = {};
  const langMap: Record<string, number> = {};
  for (const row of demoRes.data || []) {
    const cnt = Number(row.member_count || 0);
    ageMap[row.age_bracket] = (ageMap[row.age_bracket] || 0) + cnt;
    roleMap[row.role_segment] = (roleMap[row.role_segment] || 0) + cnt;
    langMap[row.preferred_lang] = (langMap[row.preferred_lang] || 0) + cnt;
  }

  return NextResponse.json(
    {
      ok: sumRes.ok,
      fetchedAt: new Date().toISOString(),
      actorEmail,
      readiness,
      summary: sumRes.data?.[0] || {
        active_members: 0,
        pending_double_opt_in: 0,
        suppressed_contacts: 0,
        new_active_7d: 0,
        new_active_30d: 0,
        newsletter_opted_in: 0,
        marketing_opted_in: 0,
        profiled_members: 0,
      },
      demographics: {
        ageBrackets: ageMap,
        roles: roleMap,
        languages: langMap,
        interests: interestCounts,
      },
      emailEvents30d,
      ...(sumRes.ok ? {} : { error: sumRes.error }),
    },
    { headers: NO_CACHE }
  );
}
