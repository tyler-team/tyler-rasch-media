export type SignalBrief = {
  _key?: string;
  category?: string;
  headline?: string;
  fact?: string;
  mechanism?: string;
  koreaImpact?: string;
  sourceName?: string;
  sourceUrl?: string;
  radarPageId?: string;
};

export type SponsorBlock = {
  partnerName?: string;
  headline?: string;
  body?: string;
  ctaLabel?: string;
  ctaUrl?: string;
};

export type ReceiptCard = {
  bigNumber?: string;
  label?: string;
  explanation?: string;
  source?: string;
};

export type WatchlistItem = {
  _key?: string;
  dateLabel?: string;
  event?: string;
  watchPoint?: string;
};

export type WeeklyDispatchDoc = {
  _id: string;
  issueNo?: string;
  episodeCode?: string;
  lang: "ko" | "en";
  status: "draft" | "scheduled" | "published" | "cancelled";
  slug?: { current?: string };
  readTimeMinutes?: number;
  subject: string;
  previewText?: string;
  timelyHook: string;
  podcastTitle?: string;
  podcastSummary?: string;
  podcastUrl?: string;
  featuredEpisodeTitle?: string;
  featuredEpisodeSummary?: string;
  youtubeUrl?: string;
  dossierUrl?: string;
  tierAStats?: Array<{ _key?: string; value?: string; label?: string }>;
  big4Signals?: SignalBrief[];
  containsSponsor?: boolean;
  sponsorBlock?: SponsorBlock;
  receiptCard?: ReceiptCard;
  watchlist?: WatchlistItem[];
  scheduledFor?: string;
  publishedAt?: string;
  reviewNote?: string;
  resendBroadcastId?: string;
};

const SITE_ORIGIN = "https://www.onebigworldshow.com";
const LOGO_DARK_URL = `${SITE_ORIGIN}/brand/newsletter/1bws-logo-dark-email.png`;
const SEAL_URL = `${SITE_ORIGIN}/brand/newsletter/1bws-seal-email.png`;

function esc(str?: string | null): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(url?: string | null, fallback = SITE_ORIGIN): string {
  const s = String(url || "").trim();
  if (/^https?:\/\//i.test(s)) return s;
  return fallback;
}

function nl2br(str?: string | null): string {
  return esc(str).replace(/\n/g, "<br/>");
}

function categoryStyle(cat?: string): { bg: string; fg: string; border: string; icon: string } {
  const c = String(cat || "");
  if (c.includes("지정학") || c.includes("안보")) {
    return { bg: "#FFF1EB", fg: "#C84B0F", border: "#FF7F23", icon: "🌍" };
  }
  if (c.includes("테크") || c.includes("AI") || c.includes("인프라")) {
    return { bg: "#EAFBF2", fg: "#007A3D", border: "#00C361", icon: "⚡" };
  }
  if (c.includes("경제") || c.includes("자본")) {
    return { bg: "#FFF9E6", fg: "#8F6500", border: "#E5A910", icon: "💵" };
  }
  return { bg: "#EEF4FF", fg: "#1D4ED8", border: "#3B82F6", icon: "🇰🇷" };
}

/**
 * Single-Source-of-Truth Email HTML Renderer for 1BWS Weekly Brief v2.0.
 * Used identically by:
 *  1) Ops Dashboard Email Preview (Desktop 640px / Mobile 375px toggle)
 *  2) Internal Test Send (POST /api/ops/action -> send_dispatch_test)
 *  3) Friday 08:05 KST Resend Subscriber Broadcast (KR Network Act Art. 50(3) compliant)
 *
 * Designed for 25-65 readability (15-16px body, 1.7 line-height, high-contrast light paper
 * with #000000 pitch-black masthead & receipt card, #FF7F23 brand orange, #00C361 emerald).
 * 100% table-based inline CSS for Gmail, Apple Mail, Naver Mail, and Outlook compatibility.
 */
export function renderWeeklyDispatchEmailHtml(
  doc: WeeklyDispatchDoc,
  opts?: { isTest?: boolean; webArchiveUrl?: string }
): string {
  const isEn = doc.lang === "en";
  const issueLabel = esc(doc.issueNo || doc.episodeCode || "ISSUE");
  const dateStr = (doc.publishedAt || doc.scheduledFor || new Date().toISOString())
    .slice(0, 10)
    .replace(/-/g, ".");
  const readMins = Number(doc.readTimeMinutes) > 0 ? Number(doc.readTimeMinutes) : 4;
  const stats = Array.isArray(doc.tierAStats) ? doc.tierAStats.slice(0, 3) : [];
  const signals = Array.isArray(doc.big4Signals) ? doc.big4Signals.filter((s) => s && s.headline) : [];
  const watchlist = Array.isArray(doc.watchlist) ? doc.watchlist.filter((w) => w && w.event) : [];
  const sponsor = doc.containsSponsor && doc.sponsorBlock && doc.sponsorBlock.headline ? doc.sponsorBlock : null;
  const receipt = doc.receiptCard && doc.receiptCard.bigNumber ? doc.receiptCard : null;
  const webUrl =
    opts?.webArchiveUrl ||
    `${SITE_ORIGIN}/${isEn ? "en" : "ko"}/dispatch/${encodeURIComponent(doc.slug?.current || doc._id)}`;

  const testBanner = opts?.isTest
    ? `<tr><td style="background-color:#FF7F23;padding:10px 24px;text-align:center;font-family:-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;font-size:12px;font-weight:700;color:#000000;letter-spacing:0.04em;">
        [내부 테스트 발송] 실제 구독자 발송 전 렌더링·링크 검수용 메일입니다 · 예약 시각: ${esc((doc.scheduledFor || "금 08:05 KST").slice(0, 16).replace("T", " "))}
      </td></tr>`
    : "";

  const statsHtml =
    stats.length > 0
      ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px;border-collapse:separate;border-spacing:8px 0;margin-left:-8px;margin-right:-8px;width:calc(100% + 16px);">
          <tr>
            ${stats
              .map(
                (st) => `<td valign="top" width="${Math.floor(100 / stats.length)}%" style="background-color:#F7F8FA;border:1px solid #E5E7EB;border-top:3px solid #00C361;border-radius:8px;padding:14px 12px;">
                  <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:20px;font-weight:800;color:#000000;line-height:1.2;">${esc(st.value || "-")}</div>
                  <div style="margin-top:6px;font-size:13px;line-height:1.45;color:#374151;">${esc(st.label || "")}</div>
                </td>`
              )
              .join("")}
          </tr>
        </table>`
      : "";

  const podcastCardHtml =
    doc.podcastTitle || doc.podcastUrl
      ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:14px;background-color:#F9FAFB;border:1px solid #E5E7EB;border-left:4px solid #00C361;border-radius:8px;">
          <tr>
            <td style="padding:14px 16px;">
              <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;color:#007A3D;letter-spacing:0.08em;text-transform:uppercase;">
                STEP 1 · 월요일 18:00 팟캐스트 빌드업
              </div>
              <div style="margin-top:4px;font-size:16px;font-weight:700;color:#111827;line-height:1.4;">
                ${esc(doc.podcastTitle || "이번 주 1BWS 팟캐스트 빌드업")}
              </div>
              ${
                doc.podcastSummary
                  ? `<div style="margin-top:5px;font-size:14px;line-height:1.6;color:#4B5563;">${nl2br(doc.podcastSummary)}</div>`
                  : ""
              }
              ${
                doc.podcastUrl
                  ? `<div style="margin-top:10px;"><a href="${esc(safeUrl(doc.podcastUrl))}" target="_blank" style="display:inline-block;font-size:13px;font-weight:700;color:#007A3D;text-decoration:none;">팟캐스트 빌드업 먼저 듣기 &rarr;</a></div>`
                  : ""
              }
            </td>
          </tr>
        </table>`
      : "";

  const talkingHeadCardHtml = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:12px;background-color:#111318;border:1px solid #262A33;border-left:4px solid #FF7F23;border-radius:8px;">
      <tr>
        <td style="padding:18px 18px;">
          <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;color:#FF7F23;letter-spacing:0.08em;text-transform:uppercase;">
            ${doc.podcastTitle || doc.podcastUrl ? "STEP 2 · 목요일 18:00 토킹헤드 본편 해부" : "THIS WEEK'S FEATURED EPISODE"}
          </div>
          <div style="margin-top:6px;font-size:18px;font-weight:800;color:#FFFFFF;line-height:1.4;">
            ${esc(doc.featuredEpisodeTitle || doc.subject)}
          </div>
          ${
            doc.featuredEpisodeSummary
              ? `<div style="margin-top:6px;font-size:14px;line-height:1.65;color:#D1D5DB;">${nl2br(doc.featuredEpisodeSummary)}</div>`
              : ""
          }
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:14px;">
            <tr>
              ${
                doc.youtubeUrl
                  ? `<td style="padding-right:10px;padding-bottom:6px;">
                      <a href="${esc(safeUrl(doc.youtubeUrl))}" target="_blank" style="display:inline-block;background-color:#FF7F23;color:#000000;font-size:13px;font-weight:800;text-decoration:none;padding:10px 16px;border-radius:6px;">YouTube 본편 시청 &#8599;</a>
                    </td>`
                  : ""
              }
              ${
                doc.dossierUrl
                  ? `<td style="padding-bottom:6px;">
                      <a href="${esc(safeUrl(doc.dossierUrl))}" target="_blank" style="display:inline-block;background-color:#1F242D;border:1px solid #374151;color:#FFFFFF;font-size:13px;font-weight:700;text-decoration:none;padding:9px 15px;border-radius:6px;">심층 리포트 읽기 &rarr;</a>
                    </td>`
                  : ""
              }
            </tr>
          </table>
        </td>
      </tr>
    </table>`;

  const signalsHtml =
    signals.length > 0
      ? `<tr>
          <td style="padding:28px 28px 12px 28px;border-top:1px solid #E5E7EB;">
            <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:800;letter-spacing:0.14em;color:#007A3D;text-transform:uppercase;">
              SECTION 02 // THE BIG 4 SIGNALS
            </div>
            <h2 style="margin:6px 0 4px 0;font-size:21px;font-weight:800;color:#000000;line-height:1.35;">
              이번 주 세계를 움직인 ${signals.length}가지 시그널
            </h2>
            <p style="margin:0 0 18px 0;font-size:14px;color:#6B7280;line-height:1.5;">
              글로벌 1차 매체와 한국 시장을 매일 스캔해 25~65세 직장인·투자자·의사결정자 관점으로 엄선했습니다.
            </p>
            ${signals
              .map((sig, idx) => {
                const st = categoryStyle(sig.category);
                return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:${idx === signals.length - 1 ? "6px" : "16px"};border:1px solid #E5E7EB;border-radius:10px;background-color:#FFFFFF;">
                  <tr>
                    <td style="padding:18px 18px 16px 18px;">
                      <div style="margin-bottom:8px;">
                        <span style="display:inline-block;background-color:${st.bg};color:${st.fg};border:1px solid ${st.border};font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;letter-spacing:0.02em;">
                          ${st.icon} ${esc(sig.category || "글로벌 시그널")}
                        </span>
                      </div>
                      <h3 style="margin:0 0 10px 0;font-size:17px;font-weight:800;color:#111827;line-height:1.4;">
                        ${esc(sig.headline)}
                      </h3>
                      ${
                        sig.fact
                          ? `<p style="margin:0 0 8px 0;font-size:15px;line-height:1.65;color:#1F2937;"><strong style="color:#000000;">핵심 팩트:</strong> ${nl2br(sig.fact)}</p>`
                          : ""
                      }
                      ${
                        sig.mechanism
                          ? `<p style="margin:0 0 8px 0;font-size:15px;line-height:1.65;color:#374151;"><strong style="color:#111827;">이면의 구조:</strong> ${nl2br(sig.mechanism)}</p>`
                          : ""
                      }
                      ${
                        sig.koreaImpact
                          ? `<div style="margin-top:10px;background-color:#F7F8FA;border-left:3px solid #FF7F23;padding:10px 12px;border-radius:0 6px 6px 0;font-size:14px;line-height:1.6;color:#111827;">
                              <strong style="color:#C84B0F;">한국 · 비즈니스 시사점:</strong> ${nl2br(sig.koreaImpact)}
                            </div>`
                          : ""
                      }
                      ${
                        sig.sourceUrl
                          ? `<div style="margin-top:10px;font-size:12px;color:#6B7280;">
                              1차 출처: <a href="${esc(safeUrl(sig.sourceUrl))}" target="_blank" style="color:#374151;text-decoration:underline;font-weight:600;">${esc(sig.sourceName || "원문 보기")} &#8599;</a>
                            </div>`
                          : ""
                      }
                    </td>
                  </tr>
                </table>`;
              })
              .join("")}
          </td>
        </tr>`
      : "";

  const sponsorHtml = sponsor
    ? `<tr>
        <td style="padding:16px 28px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFF8F2;border:1px solid #FDBA74;border-radius:10px;">
            <tr>
              <td style="padding:18px 20px;">
                <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:800;letter-spacing:0.1em;color:#C84B0F;text-transform:uppercase;">
                  PARTNER BRIEF (광고) · ${esc(sponsor.partnerName || "1BWS PARTNER")}
                </div>
                <div style="margin-top:6px;font-size:17px;font-weight:800;color:#111827;line-height:1.4;">
                  ${esc(sponsor.headline)}
                </div>
                ${
                  sponsor.body
                    ? `<p style="margin:8px 0 0 0;font-size:14px;line-height:1.65;color:#374151;">${nl2br(sponsor.body)}</p>`
                    : ""
                }
                ${
                  sponsor.ctaUrl
                    ? `<div style="margin-top:12px;"><a href="${esc(safeUrl(sponsor.ctaUrl))}" target="_blank" style="display:inline-block;background-color:#000000;color:#FFFFFF;font-size:13px;font-weight:700;text-decoration:none;padding:9px 15px;border-radius:6px;">${esc(sponsor.ctaLabel || "자세히 보기")} &rarr;</a></div>`
                    : ""
                }
              </td>
            </tr>
          </table>
        </td>
      </tr>`
    : "";

  const receiptHtml = receipt
    ? `<tr>
        <td style="padding:20px 28px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#000000;border-radius:12px;border:1px solid #22262E;">
            <tr>
              <td style="padding:24px 24px 22px 24px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:800;letter-spacing:0.14em;color:#00C361;text-transform:uppercase;">
                      SECTION 04 // THE RECEIPT · 금주의 숫자 영수증
                    </td>
                    <td align="right" width="38">
                      <img src="${SEAL_URL}" alt="1BWS Seal" width="34" height="34" style="display:block;border:0;border-radius:999px;" />
                    </td>
                  </tr>
                </table>
                <div style="margin-top:10px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:40px;font-weight:900;color:#FF7F23;line-height:1.1;letter-spacing:-0.02em;">
                  ${esc(receipt.bigNumber)}
                </div>
                <div style="margin-top:8px;font-size:17px;font-weight:700;color:#FFFFFF;line-height:1.4;">
                  ${esc(receipt.label || "")}
                </div>
                ${
                  receipt.explanation
                    ? `<p style="margin:10px 0 0 0;font-size:14px;line-height:1.68;color:#D1D5DB;">${nl2br(receipt.explanation)}</p>`
                    : ""
                }
                ${
                  receipt.source
                    ? `<div style="margin-top:12px;padding-top:10px;border-top:1px dashed #374151;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:#9CA3AF;">
                        SOURCE // ${esc(receipt.source)}
                      </div>`
                    : ""
                }
              </td>
            </tr>
          </table>
        </td>
      </tr>`
    : "";

  const watchlistHtml =
    watchlist.length > 0
      ? `<tr>
          <td style="padding:12px 28px 26px 28px;">
            <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:800;letter-spacing:0.14em;color:#6B7280;text-transform:uppercase;">
              SECTION 05 // NEXT WEEK'S WATCHLIST
            </div>
            <h2 style="margin:6px 0 14px 0;font-size:19px;font-weight:800;color:#000000;line-height:1.35;">
              다음 주 미리 챙겨야 할 글로벌 일정
            </h2>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #E5E7EB;border-radius:10px;background-color:#F9FAFB;">
              ${watchlist
                .map(
                  (w, i) => `<tr>
                    <td style="padding:13px 16px;${i > 0 ? "border-top:1px solid #E5E7EB;" : ""}">
                      <span style="display:inline-block;background-color:#000000;color:#FF7F23;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;padding:2px 8px;border-radius:4px;margin-right:8px;">
                        ${esc(w.dateLabel || "차주")}
                      </span>
                      <strong style="font-size:15px;color:#111827;">${esc(w.event)}</strong>
                      ${
                        w.watchPoint
                          ? `<div style="margin-top:4px;font-size:14px;line-height:1.55;color:#4B5563;">${esc(w.watchPoint)}</div>`
                          : ""
                      }
                    </td>
                  </tr>`
                )
                .join("")}
            </table>
          </td>
        </tr>`
      : "";

  return `<!DOCTYPE html>
<html lang="${isEn ? "en" : "ko"}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light only" />
  <title>${esc(doc.subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F2F3F5;font-family:-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Pretendard','Malgun Gothic','Segoe UI',sans-serif;color:#111827;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${esc(doc.previewText || doc.timelyHook?.slice(0, 90))}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F2F3F5;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:640px;background-color:#FFFFFF;border-radius:14px;overflow:hidden;border:1px solid #E2E5EA;">
          ${testBanner}
          <!-- SECTION 0: PITCH BLACK BRAND MASTHEAD -->
          <tr>
            <td style="background-color:#000000;padding:24px 28px 22px 28px;border-bottom:3px solid #FF7F23;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td valign="middle">
                    <a href="${SITE_ORIGIN}" target="_blank" style="text-decoration:none;">
                      <img src="${LOGO_DARK_URL}" alt="One Big World Show (1BWS)" width="118" style="display:block;border:0;height:auto;" />
                    </a>
                  </td>
                  <td valign="middle" align="right" style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;line-height:1.5;color:#9CA3AF;text-transform:uppercase;">
                    <div style="color:#00C361;font-weight:800;letter-spacing:0.12em;">WEEKLY BRIEF</div>
                    <div>${issueLabel} &middot; ${dateStr}</div>
                    <div style="color:#FF7F23;">FRI 08:05 KST &middot; ${readMins}분 컷</div>
                  </td>
                </tr>
              </table>
              <h1 style="margin:20px 0 8px 0;font-size:24px;font-weight:900;color:#FFFFFF;line-height:1.35;letter-spacing:-0.015em;">
                ${esc(doc.subject)}
              </h1>
              ${
                doc.previewText
                  ? `<p style="margin:0;font-size:14px;line-height:1.6;color:#D1D5DB;">${esc(doc.previewText)}</p>`
                  : ""
              }
            </td>
          </tr>

          <!-- EDITOR'S NOTE (TYLER'S LENS) -->
          <tr>
            <td style="padding:26px 28px 22px 28px;background-color:#FFFFFF;">
              <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:800;letter-spacing:0.14em;color:#FF7F23;text-transform:uppercase;">
                SECTION 00 // 이번 주 한 줄 시선
              </div>
              <p style="margin:10px 0 0 0;font-size:16px;line-height:1.75;color:#111827;">
                ${nl2br(doc.timelyHook)}
              </p>
            </td>
          </tr>

          <!-- SECTION 1: THIS WEEK ON 1BWS -->
          <tr>
            <td style="padding:22px 28px 26px 28px;border-top:1px solid #E5E7EB;background-color:#FFFFFF;">
              <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:800;letter-spacing:0.14em;color:#000000;text-transform:uppercase;">
                SECTION 01 // THIS WEEK ON 1BWS
              </div>
              <h2 style="margin:6px 0 4px 0;font-size:20px;font-weight:800;color:#000000;line-height:1.35;">
                이번 주 원빅월드쇼 풀코스: 빌드업에서 핵심 해부까지
              </h2>
              ${podcastCardHtml}
              ${talkingHeadCardHtml}
              ${statsHtml}
            </td>
          </tr>

          <!-- SECTION 2: THE BIG 4 SIGNALS -->
          ${signalsHtml}

          <!-- SECTION 3: OPTIONAL PARTNER BRIEF -->
          ${sponsorHtml}

          <!-- SECTION 4: THE RECEIPT -->
          ${receiptHtml}

          <!-- SECTION 5: NEXT WEEK'S WATCHLIST -->
          ${watchlistHtml}

          <!-- SECTION 6: READER LOOP & BRAND FOOTER -->
          <tr>
            <td style="background-color:#111318;padding:24px 28px;border-top:3px solid #00C361;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td valign="middle" width="52">
                    <img src="${SEAL_URL}" alt="1BWS" width="42" height="42" style="display:block;border:0;border-radius:999px;" />
                  </td>
                  <td valign="middle" style="padding-left:10px;">
                    <div style="font-size:14px;font-weight:800;color:#FFFFFF;">원빅월드쇼 위클리 브리프 (One Big World Show)</div>
                    <div style="margin-top:2px;font-size:12px;color:#9CA3AF;">매주 금요일 오전 08:05 KST 발행 &middot; Tyler Media</div>
                  </td>
                </tr>
              </table>
              <div style="margin-top:16px;padding-top:14px;border-top:1px solid #262A33;font-size:13px;line-height:1.65;color:#D1D5DB;">
                <a href="${esc(webUrl)}" target="_blank" style="color:#00C361;font-weight:700;text-decoration:none;">웹 아카이브로 보기</a>
                &nbsp;&middot;&nbsp;
                <a href="${SITE_ORIGIN}/#inbound-desks" target="_blank" style="color:#FF7F23;font-weight:700;text-decoration:none;">다음 주 주제 제보</a>
                &nbsp;&middot;&nbsp;
                <a href="${SITE_ORIGIN}/#b2b-desk" target="_blank" style="color:#FFFFFF;font-weight:600;text-decoration:none;">B2B 협업 · 스폰서 문의</a>
              </div>
              <div style="margin-top:12px;font-size:11px;line-height:1.6;color:#6B7280;">
                본 메일은 원빅월드쇼(1BWS) 뉴스레터 수신 동의 구독자에게 발송됩니다.
                <br/>더 이상 수신을 원하지 않으시면 메일 하단의 수신거부 링크 또는 <a href="${SITE_ORIGIN}/#newsletter-capture" style="color:#9CA3AF;text-decoration:underline;">구독 관리</a>에서 언제든 즉시 해지하실 수 있습니다. (정보통신망법 제50조 준수)
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
