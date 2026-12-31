import { NextRequest, NextResponse } from "next/server";
import { isSupabaseAdminConfigured, sbInsert, sbSelect } from "@/lib/supabaseAdmin";
import {
  hashToken,
  VALID_AGE_BRACKETS,
  VALID_INTEREST_TAGS,
  VALID_ROLE_SEGMENTS,
} from "@/lib/memberTokens";

export const dynamic = "force-dynamic";

const NO_CACHE = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

type TokenRow = {
  person_id: string;
  expires_at: string;
};

export async function POST(request: NextRequest) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ ok: false, error: "supabase_not_configured" }, { status: 503, headers: NO_CACHE });
  }

  try {
    const body = await request.json();
    const rawToken = String(body?.pt || "").trim();
    if (!rawToken || rawToken.length < 16) {
      return NextResponse.json({ ok: false, error: "Missing or invalid preference token" }, { status: 400, headers: NO_CACHE });
    }

    const tokenHash = hashToken(rawToken);
    const tokRes = await sbSelect<TokenRow>(
      "verification_tokens",
      `select=person_id,expires_at&token_hash=eq.${encodeURIComponent(tokenHash)}&purpose=eq.manage_preferences&limit=1`
    );
    const tok = tokRes.ok ? tokRes.data?.[0] : null;
    if (!tok || new Date(tok.expires_at).getTime() < Date.now()) {
      return NextResponse.json({ ok: false, error: "Preference token expired or invalid" }, { status: 401, headers: NO_CACHE });
    }

    const ageRaw = String(body?.ageBracket || "").trim();
    const roleRaw = String(body?.roleSegment || "").trim();
    const interestsRaw = Array.isArray(body?.interestTags) ? body.interestTags : [];

    const age_bracket = VALID_AGE_BRACKETS.has(ageRaw) ? ageRaw : null;
    const role_segment = VALID_ROLE_SEGMENTS.has(roleRaw) ? roleRaw : null;
    const interest_tags = Array.from(
      new Set(
        interestsRaw
          .map((t: unknown) => String(t || "").trim())
          .filter((t: string) => VALID_INTEREST_TAGS.has(t))
      )
    );

    if (!age_bracket && !role_segment && interest_tags.length === 0) {
      return NextResponse.json({ ok: false, error: "Select at least one option" }, { status: 400, headers: NO_CACHE });
    }

    const nowIso = new Date().toISOString();
    const upsertRes = await sbInsert(
      "member_profiles",
      {
        person_id: tok.person_id,
        ...(age_bracket ? { age_bracket } : {}),
        ...(role_segment ? { role_segment } : {}),
        ...(interest_tags.length ? { interest_tags } : {}),
        profile_completed_at: nowIso,
      },
      { upsert: true, onConflict: "person_id" }
    );

    if (!upsertRes.ok) {
      console.error("[1BWS_PROFILE_SAVE_ERR]", upsertRes.status, upsertRes.error);
      return NextResponse.json({ ok: false, error: "Failed to save profile" }, { status: 500, headers: NO_CACHE });
    }

    return NextResponse.json({ ok: true, savedAt: nowIso }, { headers: NO_CACHE });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Invalid payload" },
      { status: 400, headers: NO_CACHE }
    );
  }
}
