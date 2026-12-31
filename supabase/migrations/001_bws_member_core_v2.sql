-- ============================================================================
-- Tyler Media / One Big World Show (1BWS) — Member Core v2 (Future-Proof SSOT)
-- Target Region: Supabase Seoul (ap-northeast-2)
-- Compliance: Korea PIPA (개인정보보호법) + Network Act Art. 50 (정보통신망법)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. CANONICAL PERSON MASTER (Multi-brand SSOT)
CREATE TABLE IF NOT EXISTS public.people (
  person_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id    UUID UNIQUE, -- Nullable until Phase 2 Supabase Auth login
  status          TEXT NOT NULL DEFAULT 'pending_verification'
                  CHECK (status IN ('pending_verification', 'active', 'suppressed', 'deleted')),
  brand_origin    TEXT NOT NULL DEFAULT '1bws'
                  CHECK (brand_origin IN ('1bws', 'really_tyler', 'tyler_media')),
  preferred_lang  TEXT NOT NULL DEFAULT 'ko' CHECK (preferred_lang IN ('ko', 'en')),
  primary_email   TEXT, -- Denormalized lowercase primary email for fast lookup
  suppressed_reason TEXT, -- hard_bounce | spam_complaint | user_deleted
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_people_primary_email_active
  ON public.people (lower(primary_email))
  WHERE primary_email IS NOT NULL AND deleted_at IS NULL;

-- 2. IDENTITY GRAPH (Solves Email vs Kakao vs Google vs Naver vs Store split)
CREATE TABLE IF NOT EXISTS public.identities (
  identity_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id         UUID NOT NULL REFERENCES public.people(person_id) ON DELETE CASCADE,
  provider          TEXT NOT NULL
                    CHECK (provider IN ('email', 'kakao', 'google', 'naver', 'resend', 'portone', 'stripe', 'shopify', 'cafe24')),
  provider_subject  TEXT NOT NULL, -- e.g. normalized email or OAuth sub or external customer ID
  normalized_email  TEXT,
  is_primary        BOOLEAN NOT NULL DEFAULT false,
  verified_at       TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (provider, provider_subject)
);

CREATE INDEX IF NOT EXISTS idx_identities_person ON public.identities(person_id);
CREATE INDEX IF NOT EXISTS idx_identities_email ON public.identities(lower(normalized_email));

-- 3. IMMUTABLE CONSENT LEDGER (PIPA + 정보통신망법 제50조 + 2년 재확인)
CREATE TABLE IF NOT EXISTS public.consent_ledger (
  consent_id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id         UUID NOT NULL REFERENCES public.people(person_id) ON DELETE CASCADE,
  brand_id          TEXT NOT NULL DEFAULT '1bws'
                    CHECK (brand_id IN ('1bws', 'really_tyler', 'tyler_media')),
  channel           TEXT NOT NULL
                    CHECK (channel IN ('privacy_required', 'newsletter', 'promo_marketing', 'night_ad', 'cross_border_transfer')),
  opted_in          BOOLEAN NOT NULL,
  policy_version    TEXT NOT NULL DEFAULT '2026-12-v1',
  source            TEXT NOT NULL DEFAULT 'web_newsletter_form',
  ip_hash           TEXT, -- SHA-256 salted hash (never store raw IP indefinitely)
  user_agent_hash   TEXT,
  consented_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  reconfirm_due_at  TIMESTAMPTZ -- Auto-set to consented_at + 2 years when channel = 'promo_marketing' & opted_in = true
);

CREATE INDEX IF NOT EXISTS idx_consent_person_channel
  ON public.consent_ledger (person_id, brand_id, channel, consented_at DESC);

-- Latest effective consent state per (person_id, brand_id, channel)
CREATE OR REPLACE VIEW public.v_current_consents
WITH (security_invoker = true) AS
SELECT DISTINCT ON (person_id, brand_id, channel)
  person_id,
  brand_id,
  channel,
  opted_in,
  policy_version,
  source,
  consented_at,
  reconfirm_due_at
FROM public.consent_ledger
ORDER BY person_id, brand_id, channel, consented_at DESC;

-- 4. PROGRESSIVE DEMOGRAPHICS & BEHAVIORAL PROFILE (No raw DOB — PIPA minimal collection)
CREATE TABLE IF NOT EXISTS public.member_profiles (
  person_id            UUID PRIMARY KEY REFERENCES public.people(person_id) ON DELETE CASCADE,
  age_bracket          TEXT CHECK (age_bracket IN ('20s', '30s', '40s', '50s', '60s_plus')),
  role_segment         TEXT CHECK (role_segment IN ('employee', 'investor', 'executive', 'specialist', 'founder', 'academic', 'other')),
  interest_tags        TEXT[] NOT NULL DEFAULT '{}', -- e.g. {'geopolitics','tech_ai','macro_capital','korea_link'}
  inferred_topics      JSONB NOT NULL DEFAULT '{}'::jsonb, -- Auto-incremented from dossier reads & clicks
  region_country       TEXT DEFAULT 'KR',
  utm_source           TEXT,
  utm_medium           TEXT,
  utm_campaign         TEXT,
  profile_completed_at TIMESTAMPTZ,
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. DOUBLE OPT-IN & 1-CLICK PREFERENCE / UNSUBSCRIBE TOKENS
CREATE TABLE IF NOT EXISTS public.verification_tokens (
  token_hash   TEXT PRIMARY KEY, -- SHA-256 hex of opaque random token
  person_id    UUID NOT NULL REFERENCES public.people(person_id) ON DELETE CASCADE,
  purpose      TEXT NOT NULL CHECK (purpose IN ('double_opt_in', 'unsubscribe', 'manage_preferences')),
  brand_id     TEXT NOT NULL DEFAULT '1bws',
  expires_at   TIMESTAMPTZ NOT NULL,
  consumed_at  TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_verification_tokens_person ON public.verification_tokens(person_id);

-- 6. FIRST-PARTY EMAIL ENGAGEMENT & DELIVERABILITY EVENTS (ESP-Agnostic)
CREATE TABLE IF NOT EXISTS public.email_events (
  event_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id           UUID REFERENCES public.people(person_id) ON DELETE SET NULL,
  email_hash          TEXT, -- Fallback correlation if person deleted
  provider            TEXT NOT NULL DEFAULT 'resend',
  provider_message_id TEXT,
  broadcast_id        TEXT,
  dispatch_slug       TEXT,
  event_type          TEXT NOT NULL
                      CHECK (event_type IN ('sent', 'delivered', 'opened', 'clicked', 'bounced', 'complained', 'unsubscribed')),
  clicked_url         TEXT,
  occurred_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  raw_meta            JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_email_events_person_time ON public.email_events(person_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_events_type_time ON public.email_events(event_type, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_events_msg ON public.email_events(provider_message_id);

-- 7. PHASE 2 & 3 READY: ENTITLEMENTS (PAID MEMBERSHIP) & ORDERS (STORE / TICKETS)
CREATE TABLE IF NOT EXISTS public.entitlements (
  entitlement_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id            UUID NOT NULL REFERENCES public.people(person_id) ON DELETE CASCADE,
  brand_id             TEXT NOT NULL DEFAULT '1bws',
  tier                 TEXT NOT NULL DEFAULT 'free'
                       CHECK (tier IN ('free', 'member', 'founder', 'corporate_seat')),
  status               TEXT NOT NULL DEFAULT 'active'
                       CHECK (status IN ('active', 'past_due', 'canceled', 'expired')),
  pg_provider          TEXT CHECK (pg_provider IN ('portone_toss', 'stripe', 'manual_b2b')),
  external_sub_id      TEXT,
  current_period_start TIMESTAMPTZ,
  current_period_end   TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT false,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_entitlements_person_active
  ON public.entitlements(person_id, brand_id, status);

CREATE TABLE IF NOT EXISTS public.orders (
  order_id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id          UUID REFERENCES public.people(person_id) ON DELETE SET NULL,
  brand_id           TEXT NOT NULL DEFAULT '1bws',
  channel            TEXT NOT NULL CHECK (channel IN ('native_digital', 'native_ticket', 'native_merch', 'shopify', 'cafe24')),
  external_order_id  TEXT,
  currency           TEXT NOT NULL DEFAULT 'KRW',
  amount_minor       BIGINT NOT NULL DEFAULT 0,
  status             TEXT NOT NULL DEFAULT 'pending'
                     CHECK (status IN ('pending', 'paid', 'refunded', 'partially_refunded', 'canceled')),
  items_json         JSONB NOT NULL DEFAULT '[]'::jsonb,
  paid_at            TIMESTAMPTZ,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_person ON public.orders(person_id, created_at DESC);

-- 8. PIPA ADMIN ACCESS AUDIT LOG (Retain >= 2 years per Korea PIPA 안전성 확보조치)
CREATE TABLE IF NOT EXISTS public.admin_pii_audit_logs (
  log_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_email  TEXT NOT NULL,
  action       TEXT NOT NULL, -- e.g. 'view_audience_summary', 'export_segment', 'delete_member'
  target_scope TEXT,
  row_count    INTEGER NOT NULL DEFAULT 0,
  occurred_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. ANONYMIZED OPS DASHBOARD AGGREGATE VIEWS (Zero PII exposed to dashboard)
CREATE OR REPLACE VIEW public.v_ops_audience_summary
WITH (security_invoker = true) AS
SELECT
  COUNT(*) FILTER (WHERE p.status = 'active' AND p.deleted_at IS NULL) AS active_members,
  COUNT(*) FILTER (WHERE p.status = 'pending_verification' AND p.deleted_at IS NULL) AS pending_double_opt_in,
  COUNT(*) FILTER (WHERE p.status = 'suppressed') AS suppressed_contacts,
  COUNT(*) FILTER (WHERE p.status = 'active' AND p.created_at >= now() - INTERVAL '7 days') AS new_active_7d,
  COUNT(*) FILTER (WHERE p.status = 'active' AND p.created_at >= now() - INTERVAL '30 days') AS new_active_30d,
  COUNT(DISTINCT c_nl.person_id) FILTER (WHERE c_nl.opted_in = true) AS newsletter_opted_in,
  COUNT(DISTINCT c_mk.person_id) FILTER (WHERE c_mk.opted_in = true) AS marketing_opted_in,
  COUNT(DISTINCT mp.person_id) FILTER (WHERE mp.profile_completed_at IS NOT NULL) AS profiled_members
FROM public.people p
LEFT JOIN public.v_current_consents c_nl
  ON c_nl.person_id = p.person_id AND c_nl.brand_id = '1bws' AND c_nl.channel = 'newsletter'
LEFT JOIN public.v_current_consents c_mk
  ON c_mk.person_id = p.person_id AND c_mk.brand_id = '1bws' AND c_mk.channel = 'promo_marketing'
LEFT JOIN public.member_profiles mp
  ON mp.person_id = p.person_id;

CREATE OR REPLACE VIEW public.v_ops_demographics_breakdown
WITH (security_invoker = true) AS
SELECT
  COALESCE(mp.age_bracket, 'unspecified') AS age_bracket,
  COALESCE(mp.role_segment, 'unspecified') AS role_segment,
  p.preferred_lang,
  COUNT(*) AS member_count
FROM public.people p
LEFT JOIN public.member_profiles mp ON mp.person_id = p.person_id
WHERE p.status = 'active' AND p.deleted_at IS NULL
GROUP BY 1, 2, 3;

-- 9b. UPDATED_AT TRIGGER (Fixed search_path for Security Advisor)
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_people_updated_at ON public.people;
CREATE TRIGGER trg_people_updated_at
  BEFORE UPDATE ON public.people
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_member_profiles_updated_at ON public.member_profiles;
CREATE TRIGGER trg_member_profiles_updated_at
  BEFORE UPDATE ON public.member_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_entitlements_updated_at ON public.entitlements;
CREATE TRIGGER trg_entitlements_updated_at
  BEFORE UPDATE ON public.entitlements
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 10. STRICT ROW-LEVEL SECURITY & EXPLICIT GRANTS (Deny anon/public by default)
ALTER TABLE public.people ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.identities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.entitlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_pii_audit_logs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.people, public.identities, public.consent_ledger, public.member_profiles,
  public.verification_tokens, public.email_events, public.entitlements, public.orders,
  public.admin_pii_audit_logs, public.v_current_consents, public.v_ops_audience_summary,
  public.v_ops_demographics_breakdown FROM PUBLIC, anon, authenticated;

GRANT ALL ON public.people, public.identities, public.consent_ledger, public.member_profiles,
  public.verification_tokens, public.email_events, public.entitlements, public.orders,
  public.admin_pii_audit_logs TO service_role;
GRANT SELECT ON public.v_current_consents, public.v_ops_audience_summary,
  public.v_ops_demographics_breakdown TO service_role;

-- Phase 2 self-service read grants (strictly gated by RLS auth.uid())
GRANT SELECT ON public.people, public.member_profiles, public.entitlements TO authenticated;

DROP POLICY IF EXISTS "Users read own person record" ON public.people;
CREATE POLICY "Users read own person record"
  ON public.people FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) IS NOT NULL AND (SELECT auth.uid()) = auth_user_id);

DROP POLICY IF EXISTS "Users read own profile" ON public.member_profiles;
CREATE POLICY "Users read own profile"
  ON public.member_profiles FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.people p WHERE p.person_id = member_profiles.person_id AND p.auth_user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "Users read own entitlements" ON public.entitlements;
CREATE POLICY "Users read own entitlements"
  ON public.entitlements FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.people p WHERE p.person_id = entitlements.person_id AND p.auth_user_id = (SELECT auth.uid())));
