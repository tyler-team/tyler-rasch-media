(() => {
  const D = window.BWS_DATA;

  const urlParams = new URLSearchParams(window.location.search);
  const validTabs = ["home", "morning", "videos", "reports", "news", "perks", "store", "profile"];
  const initTab = validTabs.includes(urlParams.get("tab")) ? urlParams.get("tab") : "home";
  const initTier = urlParams.get("tier") === "black" ? "black" : "free";

  const state = {
    tier: initTier,        // "free" | "black"
    activeTab: initTab,    // "home" | "morning" | "videos" | "reports" | "news" | "perks" | "store" | "profile"
    heroPulseIdx: 0,       // 0..3 for right-hand telemetry cover card
    briefingCadence: "24h",// "24h" | "weekly" | "special"
    audioPlaying: false,
    audioProgress: 34,
    videoFilter: "all",    // "all" | "yt_alpha" | "black"
    selectedVideoId: "sWJuXdeJB4Q",
    videoPlayingId: null,
    videoCut: "main",      // "main" | "alpha"
    sidebarTab: "sources", // "sources" | "questions"
    selectedReportId: "rep-1",
    savedIds: ["rep-1"],
    userTopics: ["글로벌 매크로", "AI · 테크 소유권", "공급망 · 방산"],
    myQuestions: [],
    claimedPerks: [],
    surveyVoted: null,
    cartItems: [],
    cartCount: 0,
    modal: null,           // null | "pricing" | "qr" | "cart"
    pricingBuyer: "b2c",   // "b2c" | "b2b"
    pricingCycle: "annual",// "monthly" | "annual"
    qrInput: "",
    b2bSubmitted: false,
    toast: null
  };

  let toastTimer = null;
  let audioTimer = null;

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    state.toast = msg;
    renderToast();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      state.toast = null;
      renderToast();
    }, 3200);
  }

  function logoLockupHtml(size = "sm") {
    if (size === "emblem") {
      return `<img class="hb-emblem-img" src="./assets/logos/logo-1bws-transparent.png" alt="One Big World Show 1BWS Logo" />`;
    }
    return `<img class="brand-emblem" src="./assets/logos/logo-1bws-transparent.png" alt="One Big World Show 1BWS Logo" width="58" height="44" />`;
  }

  function renderHeader() {
    const isBlack = state.tier === "black";
    const tabs = [
      { id: "home", label: "홈" },
      { id: "morning", label: "모닝브리핑" },
      { id: "videos", label: "1BWS 비디오" },
      { id: "reports", label: "리포트" },
      { id: "news", label: "뉴스 비교", badge: '<span class="nav-beta">BETA</span>' },
      { id: "perks", label: "BLACK 혜택", badge: '<span class="orange-dot"></span>' },
      { id: "store", label: "원빅월드마켓", badge: state.cartCount > 0 ? `<span class="cart-badge">${state.cartCount}</span>` : "" }
    ];

    return `
      <header class="topbar">
        <div class="topbar-inner">
          <button class="brand-btn" data-action="switch-tab" data-tab="home">
            ${logoLockupHtml("sm")}
            <div class="brand-text-wrap">
              <div class="brand-title-row">
                <span class="brand-name">One Big World Show</span>
                ${isBlack ? '<span class="black-pill">BLACK</span>' : ''}
              </div>
              <span class="brand-sub">원빅월드쇼 · 1BWS PLATFORM</span>
            </div>
          </button>

          <nav class="nav-tabs" aria-label="Primary Navigation">
            ${tabs.map(t => `
              <button class="nav-tab ${state.activeTab === t.id ? "active" : ""}" data-action="switch-tab" data-tab="${t.id}">
                <span>${t.label}</span>${t.badge || ""}
              </button>
            `).join("")}
          </nav>

          <div class="top-actions">
            <div class="tier-switcher ${isBlack ? "is-black" : ""}" title="유료/무료 상태 실시간 전환 데모">
              <button class="ts-opt ${!isBlack ? "active-free" : ""}" data-action="switch-tier" data-tier="free">FREE 무료</button>
              <button class="ts-opt ${isBlack ? "active-black" : ""}" data-action="switch-tier" data-tier="black">BLACK 유료</button>
            </div>
            <button class="btn-ghost" data-action="open-modal" data-modal="qr">코드 입력 (QR)</button>
            ${isBlack
              ? `<button class="btn-primary-emerald" data-action="switch-tab" data-tab="profile">MY 프로필</button>`
              : `<button class="btn-ivory-solid" data-action="open-modal" data-modal="pricing">구독하기</button>`
            }
          </div>
        </div>
      </header>
    `;
  }

  function renderDemoContextBar() {
    const isBlack = state.tier === "black";
    return `
      <div class="editorial-dateline">
        <div class="dateline-left">
          <span class="pulse-dot" aria-hidden="true"></span>
          <span>SEOUL · 1BWS INTELLIGENCE PLATFORM · VOL. 2026</span>
        </div>
        <div class="dateline-mode-pill">
          <span>
            ${isBlack
              ? `<strong>1BWS BLACK 활성</strong> · 광고 제거 · 전문 잠금해제`
              : `<strong>FREE 모드</strong> · 상단 스위치 또는 [BOOK2026]으로 BLACK 체험`
            }
          </span>
          <button class="sh-link" data-action="switch-tier" data-tier="${isBlack ? "free" : "black"}">
            ${isBlack ? "무료 전환 ⇄" : "BLACK 전환 →"}
          </button>
        </div>
      </div>
    `;
  }

  function renderLuxuryAd(variant = "hotel") {
    if (state.tier === "black") return "";
    const ads = {
      hotel: {
        img: "./assets/ads/ad_luxury_hotel.jpg",
        alt: "Maison Aurelia Luxury Sanctuary Suite",
        brand: "MAISON AURELIA · SEOUL & KYOTO",
        headline: "The Winter Sanctuary — 도심 위 프라이빗 스위트 & 다이닝 리트릿",
        copy: "남산과 교토 히가시야마의 고요를 담은 어반 생추어리 호텔. 2026–2027 시즌 스위트 2박 예약 시 셰프 테이스팅 코스와 스파 컨시어지를 제공합니다.",
        cta: "시즌 오퍼 보기 ↗"
      },
      horology: {
        img: "./assets/ads/ad_luxury_watch.jpg",
        alt: "Atelier Vaucher Swiss Mechanical Dress Watch",
        brand: "ATELIER VAUCHER · GENÈVE",
        headline: "Calibre 09 Perpetual — 시간을 소유하는 가장 고요한 방식",
        copy: "1884년부터 제네바 공방에서 수작업으로 완성하는 18K 로즈골드 하이 워치메이킹 컬렉션. 서울 청담 살롱 프라이빗 뷰잉 예약 접수 중.",
        cta: "프라이빗 뷰잉 안내 ↗"
      },
      whiskey: {
        img: "./assets/ads/ad_luxury_whiskey.jpg",
        alt: "Glenmore 25 Year Aged Highland Single Malt",
        brand: "GLENMORE 25 · HIGHLAND SINGLE MALT",
        headline: "Cask Reserve 1999 — 25년 셰리 오크가 빚은 깊은 여운",
        copy: "스코틀랜드 하이랜드 단일 증류소에서 단 400병 한정 병입된 싱글 캐스크 에디션. 프라이빗 테이스팅 라운지 초대권을 확인하세요.",
        cta: "테이스팅 라운지 안내 ↗"
      }
    };
    const ad = ads[variant] || ads.hotel;
    return `
      <aside class="luxury-ad-unit" aria-label="Sponsored Editorial Placement">
        <div class="lux-ad-media">
          <img src="${ad.img}" alt="${esc(ad.alt)}" loading="lazy" />
        </div>
        <div class="lux-ad-body">
          <div>
            <div class="lux-ad-meta">
              <span class="lux-ad-brand">${ad.brand}</span>
              <span class="lux-ad-label">SPONSORED · FREE TIER</span>
            </div>
            <h3 class="lux-ad-headline">${ad.headline}</h3>
            <p class="lux-ad-copy">${ad.copy}</p>
          </div>
          <div class="lux-ad-foot">
            <button class="btn-ghost" style="border-color:rgba(208,178,126,0.45);color:#F5EFE4;" data-action="open-modal" data-modal="pricing">${ad.cta}</button>
            <button class="lux-ad-remove" data-action="open-modal" data-modal="pricing">1BWS BLACK으로 모든 광고 숨기기 →</button>
          </div>
        </div>
      </aside>
    `;
  }

  function renderTelemetrySparklineSvg(idx = 0) {
    const accents = ["#63B08A", "#E8762D", "#63B08A", "#E8762D"];
    const paths = [
      { d: "M 10 64 C 34 60, 58 52, 82 40 C 106 28, 128 20, 152 14", endY: 14 },
      { d: "M 10 56 C 36 52, 60 60, 86 42 C 110 26, 130 28, 152 18", endY: 18 },
      { d: "M 10 66 C 38 62, 62 48, 88 38 C 112 28, 132 22, 152 16", endY: 16 },
      { d: "M 10 62 C 34 58, 56 44, 84 36 C 110 28, 132 18, 152 12", endY: 12 }
    ];
    const ac = accents[idx % accents.length];
    const p = paths[idx % paths.length];
    return `
      <svg class="tcc-spark-svg" viewBox="0 0 164 82" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="sparkArea-${idx}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${ac}" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="${ac}" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="162" height="80" rx="2" fill="rgba(6,13,10,0.48)" stroke="rgba(99,176,138,0.18)"/>
        <line x1="10" y1="26" x2="154" y2="26" stroke="rgba(99,176,138,0.12)" stroke-dasharray="2 3"/>
        <line x1="10" y1="48" x2="154" y2="48" stroke="rgba(99,176,138,0.12)" stroke-dasharray="2 3"/>
        <line x1="10" y1="70" x2="154" y2="70" stroke="rgba(99,176,138,0.26)"/>
        <path d="${p.d} L 152 70 L 10 70 Z" fill="url(#sparkArea-${idx})"/>
        <path d="${p.d}" stroke="${ac}" stroke-width="2" stroke-linecap="round"/>
        <circle cx="152" cy="${p.endY}" r="5" fill="${ac}" fill-opacity="0.24"/>
        <circle cx="152" cy="${p.endY}" r="2.6" fill="#F5F2EB" stroke="${ac}" stroke-width="1.4"/>
      </svg>
    `;
  }

  /* ==================== VIEW 1: HOME (3-ACT EDITORIAL ARCHITECTURE) ==================== */
  function renderHome() {
    const b = D.briefings["24h"];
    const isBlack = state.tier === "black";
    const featuredVideos = D.videos.slice(0, 3);
    const totalVotes = D.survey.options.reduce((s, o) => s + o.votes + (state.surveyVoted === o.id ? 1 : 0), 0);
    const pulseTelemetry = [
      { code: "I · AI·전력망", kicker: "SPECIAL BRIEFING · NO. 2026-47", region: "AI & POWER GRID", big: "36 MOS+", sub: "초고압 변압기 · 데이터센터 전력 리드타임", m1k: "사료 검증", m1v: "MLA 100%", m2k: "핵심 병목", m2v: "전력·냉각", m3k: "오디오 요약", m3v: b.audioDuration, headline: "2나노 반도체를 설계하는 빅테크가 100년 된 구리 변압기 앞에서 멈춘 이유", note: "하이퍼스케일러 CAPEX 병목이 칩에서 전력망으로 이동하며 한국 전력기기·원자력 기자재 수혜가 구조화되고 있습니다.", repId: "rep-1" },
      { code: "II · 매크로", kicker: "MACRO TELEMETRY · 07:00 KST", region: "US · FED & DXY", big: "DXY 106", sub: "미 연준 금리 경로 재조정 · 달러 강세 테스트", m1k: "미국 국채", m1v: "리파이낸싱", m2k: "금리 기조", m2v: "속도 조절", m3k: "권역 커버", m3v: "4개 권역", headline: "서비스 물가 끈적임과 대미 무역흑자국 통상 압박의 이중 방정식", note: "자동차·철강에 이어 에너지·방산 패키지 구매를 통한 흑자 축소 요구가 협상 테이블 전면에 등장했습니다.", repId: "rep-1" },
      { code: "III · 방산·조선", kicker: "SUPPLY CHAIN · KOREA LINK", region: "NAVAL MRO & EU", big: "EDIP 2027", sub: "유럽 역내 조달 강화 & 미 해군 태평양 MRO 개방", m1k: "미국 MRO", m1v: "슬롯 확대", m2k: "유럽 대응", m2v: "현지 JV", m3k: "심층 리포트", m3v: "3종 수록", headline: "Buy-European과 미국 MRO 동시 개방: 2027 한국 방산·조선의 전략적 선택지", note: "단순 완제품 직수출에서 30년 주기 MRO 반복 현금흐름과 현지 합작(JV) 전환이 핵심 분기점입니다.", repId: "rep-2" },
      { code: "IV · 자본·온체인", kicker: "CAPITAL FLOWS · GLOBAL", region: "STABLECOIN · RWA", big: "T-BILL", sub: "미 국채 담보 달러 스테이블코인 무역 정산 침투", m1k: "규제 프레임", m1v: "US · MiCA", m2k: "핵심 인터뷰", m2v: "조셉 루빈", m3k: "확장 컷", m3v: "+18분", headline: "달러 부채 36조 시대, 월가와 미 재무부가 스테이블코인을 제도권에 편입하는 이유", note: "국경 없는 달러 결제망과 전통 은행 예금 이탈 논쟁을 조셉 루빈 1차 인터뷰와 MiCA 원문으로 해독합니다.", repId: "rep-3" }
    ];
    const activePulse = pulseTelemetry[state.heroPulseIdx] || pulseTelemetry[0];

    return `
      <!-- ACT I: HERITAGE OBSIDIAN FOREST (#08120E) -->
      <section class="act-dark">
        <div class="container-inner">
          ${renderDemoContextBar()}

          <!-- 2-COLUMN BROADSHEET FRONT PAGE HERO -->
          <div class="hero-frontpage">
            <div class="hero-front-left">
              <div>
                <div class="hero-kicker">TODAY'S 모닝브리핑 · ${b.tag}</div>
                <h1 class="hero-display-h1">${b.title}</h1>
                <ul class="hero-lead-bullets">
                  ${b.bullets.map(item => `
                    <li>
                      <span class="hb-cat">${item.cat}</span>
                      <span>${item.text}</span>
                    </li>
                  `).join("")}
                </ul>
                <div class="hero-cta-row">
                  <button class="btn-primary-orange" data-action="switch-tab" data-tab="morning">모닝브리핑 전체 보기 →</button>
                  <button class="btn-ghost" data-action="switch-tab" data-tab="reports">오늘의 심층 리포트</button>
                </div>
              </div>

              <!-- 3-COLUMN VERIFIED AUDIENCE & RIGOR PROOF STRIP -->
              <div class="hero-proof-strip" aria-label="1BWS Key Audience Proof">
                <div class="hero-proof-cell">
                  <span class="proof-tag">01 · AUDIENCE</span>
                  <strong class="proof-val">89.1만+</strong>
                  <span class="proof-label">글로벌 지식 오디언스 (YouTube)</span>
                </div>
                <div class="hero-proof-cell">
                  <span class="proof-tag">02 · RIGOR</span>
                  <strong class="proof-val">100% MLA</strong>
                  <span class="proof-label">정부·국제기구 1차 사료 교차 검증</span>
                </div>
                <div class="hero-proof-cell">
                  <span class="proof-tag">03 · CORE DEMO</span>
                  <strong class="proof-val">84.5%</strong>
                  <span class="proof-label">25–64세 핵심 비즈니스 의사결정층</span>
                </div>
              </div>
            </div>

            <!-- RIGHT COLUMN: 1BWS-6 LIVE TELEMETRY & AUDIO BRIEFING COVER CARD -->
            <aside class="telemetry-cover-card" aria-label="Morning Telemetry">
              <div>
                <div class="tcc-head">
                  <span>${activePulse.kicker}</span>
                  <span>${activePulse.region}</span>
                </div>
                <div class="tcc-hero-stat">
                  <div>
                    <div class="tcc-big-num">${activePulse.big}</div>
                    <div class="tcc-stat-sub">${activePulse.sub}</div>
                  </div>
                  ${renderTelemetrySparklineSvg(state.heroPulseIdx)}
                </div>
                <div class="tcc-mini-grid">
                  <div class="tcc-mini-cell">
                    <span class="tcc-mini-k">${activePulse.m1k}</span>
                    <strong class="tcc-mini-v">${activePulse.m1v}</strong>
                  </div>
                  <div class="tcc-mini-cell">
                    <span class="tcc-mini-k">${activePulse.m2k}</span>
                    <strong class="tcc-mini-v">${activePulse.m2v}</strong>
                  </div>
                  <div class="tcc-mini-cell">
                    <span class="tcc-mini-k">${activePulse.m3k}</span>
                    <strong class="tcc-mini-v">${activePulse.m3v}</strong>
                  </div>
                </div>
                <div class="tcc-audio-strip">
                  <div>
                    <div class="tcc-dispatch-title">${activePulse.headline}</div>
                    <p class="card-desc" style="font-size:0.8rem;margin-top:6px;">${activePulse.note}</p>
                  </div>
                  <div class="audio-controls" style="padding:10px 12px;background:rgba(8,18,14,0.55);border:1px solid var(--border);border-radius:4px;">
                    <button class="play-btn" data-action="toggle-audio" aria-label="Play Morning Audio Briefing">${state.audioPlaying ? "❚❚" : "▶"}</button>
                    <div style="flex:1;min-width:0;">
                      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.65rem;color:var(--ink-muted);margin-bottom:5px;">
                        <span>AUDIO BRIEFING · 8분 요약</span>
                        <span style="color:var(--sage-bright);">${state.audioPlaying ? "PLAYING" : b.audioDuration}</span>
                      </div>
                      <div class="progress-track"><div class="progress-fill" style="width:${state.audioProgress}%"></div></div>
                    </div>
                  </div>
                  <div class="tcc-dispatch-actions">
                    <button class="btn-primary-emerald" style="font-size:0.78rem;padding:8px 13px;" data-action="toggle-audio">${state.audioPlaying ? "❚❚ 브리핑 일시정지" : "▶ 브리핑 재생"}</button>
                    <button class="btn-ghost" style="font-size:0.78rem;padding:8px 13px;" data-action="open-report" data-id="${activePulse.repId}">연계 리포트 열람 →</button>
                  </div>
                </div>
              </div>
              <div class="tcc-foot-tabs" role="tablist" aria-label="Telemetry Pillars">
                ${pulseTelemetry.map((pt, idx) => `
                  <button class="tcc-foot-tab ${state.heroPulseIdx === idx ? "active" : ""}" data-action="switch-hero-pulse" data-idx="${idx}">${pt.code}</button>
                `).join("")}
              </div>
            </aside>
          </div>

          <!-- FREE-ONLY LUXURY HOTEL SPONSOR PLACEMENT (COMPLETELY REMOVED IN BLACK MODE) -->
          ${renderLuxuryAd("hotel")}

          <!-- 1BWS VIDEOS STRIP (ZERO THUMBNAIL OVERLAP: META STRIP ABOVE IMAGE) -->
          <div class="section-header" style="margin-top:20px;">
            <div class="sh-title-group">
              <h2>1BWS 비디오 · 확장 에디션 &amp; <code>BLACK</code></h2>
              <p>공개 본편과 핵심 원문 자료, 플랫폼 독점 심층 인터뷰를 한 곳에서 시청하세요.</p>
            </div>
            <button class="sh-link" data-action="switch-tab" data-tab="videos">전체 6편 보기 →</button>
          </div>

          <div class="grid-3">
            ${featuredVideos.map(v => {
              const locked = v.type === "black" && !isBlack;
              return `
                <article class="card card-clickable" data-action="open-video" data-id="${v.id}">
                  <div class="ep-meta-strip">
                    <span class="ep-meta-badge ${v.type === "black" ? "is-black" : "is-edition"}">
                      ${v.type === "black" ? "● BLACK EXCLUSIVE" : "● 1BWS 에디션"}
                    </span>
                    <span class="ep-meta-dur">${v.duration} · ${v.alphaDur}</span>
                  </div>
                  <div class="thumb-wrap ${locked ? "is-locked" : ""}">
                    <img src="${v.thumb}" alt="${esc(v.title)}" loading="lazy" />
                    ${locked ? '<div class="lock-center"><span class="lock-chip">🔒 BLACK 전용</span></div>' : ""}
                  </div>
                  <div class="card-pad">
                    <div class="card-meta"><span>${v.region}</span><span>${v.views}</span></div>
                    <h3 class="card-title">${v.title}</h3>
                    <p class="card-desc">${v.desc}</p>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        </div>
      </section>

      <!-- ACT II: WARM ARCHIVAL PAPER READING ROOM (#F5F2EB) -->
      <section class="act-paper">
        <div class="container-inner">
          <div class="section-header">
            <div class="sh-title-group">
              <div class="live-tag" style="color:var(--forest-primary);margin-bottom:6px;">02 · INTELLIGENCE DOSSIERS · WARM ARCHIVAL PAPER</div>
              <h2>Our Reports · 텍스트 + 인포그래픽 리포트</h2>
              <p>Free 회원은 핵심 요약(Preview)까지, BLACK 멤버는 전문(Full Text)과 인포그래픽 전체를 열람합니다.</p>
            </div>
            <button class="sh-link" data-action="switch-tab" data-tab="reports">리포트 리더 열기 →</button>
          </div>

          <div class="grid-3">
            ${D.reports.map(r => `
              <article class="paper-dossier-card" data-action="open-report" data-id="${r.id}">
                <div>
                  <div class="rc-top">
                    <span class="rc-cat">${r.category}</span>
                    <span class="${isBlack ? "paper-pill-forest" : "paper-pill-terracotta"}">
                      ${isBlack ? "FULL TEXT UNLOCKED" : "PREVIEW + PAYWALL"}
                    </span>
                  </div>
                  <h3 class="rc-title">${r.title}</h3>
                  <p class="card-desc">${r.summary[0]}</p>
                </div>
                <div class="rc-foot">
                  <span>${r.date} · ${r.readTime}</span>
                  <strong style="color:${isBlack ? "var(--forest-primary)" : "var(--terracotta-paper)"};">
                    ${isBlack ? "전문 읽기 →" : "미리보기 & 잠금해제 →"}
                  </strong>
                </div>
              </article>
            `).join("")}
          </div>
        </div>
      </section>

      <!-- ACT III: MEMBER INTERACTION, 12/3 INTERVIEW & 2027 LIVE SALON -->
      <section class="act-dark">
        <div class="container-inner">
          <!-- 12/3 STEVEN LEVY INTERVIEW — PRIVATE MEMBER QUESTION BOX -->
          <section class="steven-levy-box">
            <div class="sl-head">
              <div>
                <div class="live-tag" style="color:var(--orange);">UPCOMING EXCLUSIVE INTERVIEW · 12/3(목)</div>
                <h2>스티븐 레비(Steven Levy) 단독 인터뷰 — BLACK 멤버 사전 질문 접수</h2>
                <p style="font-size:0.84rem;color:var(--ink-secondary);">실리콘밸리 최장수 테크 저널리스트(WIRED 수석 에디터)에게 직접 묻고 싶은 질문을 남겨주세요. 제출된 질문은 제작진에게만 비공개로 전달됩니다.</p>
              </div>
              <span class="black-pill" style="flex-shrink:0;">BLACK ONLY · 비공개 접수</span>
            </div>
            ${isBlack ? `
              <form class="sl-form" data-action="submit-question">
                <textarea class="q-input" name="question" rows="2" placeholder="12/3 스티븐 레비 인터뷰에서 다뤄줬으면 하는 질문을 입력해 주세요 (다른 회원에게는 공개되지 않습니다)..." required></textarea>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
                  <span style="font-size:0.76rem;color:var(--ink-muted);">🔒 비공개 접수 · 내 질문만 본인 계정에 기록됩니다 (${state.myQuestions.length}건 제출됨)</span>
                  <button type="submit" class="btn-primary-emerald">제작진에게 질문 보내기</button>
                </div>
              </form>
            ` : `
              <div class="sl-locked">
                <span>🔒 <strong>1BWS BLACK 유료 멤버</strong>만 12/3 스티븐 레비 인터뷰 사전 질문을 비공개로 제출할 수 있습니다.</span>
                <div style="display:flex;gap:8px;flex-shrink:0;">
                  <button class="btn-primary-orange" data-action="open-modal" data-modal="pricing">BLACK 구독하기</button>
                  <button class="btn-ghost" data-action="open-modal" data-modal="qr">코드 입력</button>
                </div>
              </div>
            `}
          </section>

          <!-- BOTTOM 2-COLUMN: 자체홍보 & SURVEY -->
          <div class="section-header" style="margin-top:10px;">
            <div class="sh-title-group">
              <h2>커뮤니티 참여 &amp; 2027 라이브 캘린더</h2>
              <p>단행본 QR 온보딩, 2027 서울 공개 쇼케이스·비공개 포럼, 오디언스 주제 투표</p>
            </div>
          </div>

          <div class="grid-2">
            <section class="card promo-card">
              <div>
                <span class="live-tag" style="color:var(--orange);">1BWS BOOKS &amp; 2027 LIVE EVENTS</span>
                <h3 style="font-family:var(--font-serif);font-size:1.18rem;font-weight:600;margin:6px 0 12px;">단행본 출간 &amp; 2027 서울 라이브 포럼</h3>
                <div class="promo-list">
                  <div class="promo-item">
                    <div>
                      <strong style="font-size:0.86rem;">📖 2026 단행본 (위즈덤하우스)</strong>
                      <p style="font-size:0.78rem; color:var(--ink-secondary);">내지 QR 코드 입력 시 BLACK 멤버십 1개월 무료 전환</p>
                    </div>
                    <button class="btn-ghost" data-action="open-modal" data-modal="qr">QR 등록</button>
                  </div>
                  <div class="promo-item">
                    <div>
                      <strong style="font-size:0.86rem;">🎙️ 2027.01.15 1BWS DIALOG 2027 (송해아트홀 · 150석)</strong>
                      <p style="font-size:0.78rem; color:var(--ink-secondary);">공개 라이브 팟캐스트 쇼케이스 · BLACK 회원 20% 우선예매</p>
                    </div>
                    <button class="btn-ghost" data-action="switch-tab" data-tab="store">자세히</button>
                  </div>
                </div>
              </div>
            </section>

            <section class="card survey-card">
              <span class="live-tag">SURVEY · 오디언스 수요 조사</span>
              <h3 style="font-family:var(--font-serif);font-size:1.12rem;font-weight:600;margin:6px 0 4px;">${D.survey.question}</h3>
              <p style="font-size:0.78rem; color:var(--ink-secondary);">클릭하면 실시간으로 비중이 반영되며 다음 제작 기획에 반영됩니다.</p>
              <div class="survey-opts">
                ${D.survey.options.map(opt => {
                  const count = opt.votes + (state.surveyVoted === opt.id ? 1 : 0);
                  const pct = Math.round((count / totalVotes) * 100);
                  const isVoted = state.surveyVoted === opt.id;
                  return `
                    <button class="survey-opt ${isVoted ? "voted" : ""}" data-action="vote-survey" data-id="${opt.id}">
                      ${state.surveyVoted ? `<div class="survey-bar" style="width:${pct}%"></div>` : ""}
                      <span>${isVoted ? "✓ " : ""}${opt.label}</span>
                      <span style="font-family:var(--font-mono); font-size:0.74rem; color:${isVoted ? "var(--sage-bright)" : "var(--ink-muted)"};">
                        ${state.surveyVoted ? `${pct}%` : "투표"}
                      </span>
                    </button>
                  `;
                }).join("")}
              </div>
            </section>
          </div>
        </div>
      </section>
    `;
  }

  /* ==================== VIEW 1B: MORNING REPORT (DEDICATED) ==================== */
  function renderMorningReport() {
    const b = D.briefings[state.briefingCadence];
    const isBlack = state.tier === "black";

    return `
      ${renderDemoContextBar()}

      <section class="hero-briefing">
        <div class="hb-top">
          <div class="hb-brand">
            ${logoLockupHtml("emblem")}
            <div>
              <div class="live-tag"><span class="pulse-dot"></span> WHAT HAPPENED? · 모닝브리핑 (${b.tag})</div>
              <h1 class="hb-headline">${b.title}</h1>
            </div>
          </div>

          <div class="cadence-tabs">
            <button class="cadence-btn ${state.briefingCadence === "24h" ? "active" : ""}" data-action="switch-cadence" data-cadence="24h">24h 업데이트</button>
            <button class="cadence-btn ${state.briefingCadence === "weekly" ? "active" : ""}" data-action="switch-cadence" data-cadence="weekly">1주간</button>
            <button class="cadence-btn is-special ${state.briefingCadence === "special" ? "active" : ""}" data-action="switch-cadence" data-cadence="special">특별이슈</button>
          </div>
        </div>

        <div class="hb-body">
          <ul class="hb-bullets">
            ${b.bullets.map(item => `
              <li class="hb-bullet">
                <span class="hb-cat ${state.briefingCadence === "special" ? "special" : ""}">${item.cat}</span>
                <span class="hb-txt">${item.text}</span>
              </li>
            `).join("")}
          </ul>

          <div class="audio-box">
            <div class="audio-meta">
              <span>AUDIO BRIEFING · 출근길 10분 맥락 요약</span>
              <span style="color:var(--emerald);">${state.audioPlaying ? "PLAYING" : "READY"}</span>
            </div>
            <div class="audio-title">${b.audioTitle}</div>
            <div class="audio-controls">
              <button class="play-btn" data-action="toggle-audio" aria-label="Play Audio Briefing">${state.audioPlaying ? "❚❚" : "▶"}</button>
              <div class="progress-track"><div class="progress-fill" style="width:${state.audioProgress}%"></div></div>
              <span class="audio-time">${b.audioDuration}</span>
            </div>
            <div style="font-size:12px; color:var(--ink-secondary); display:flex; justify-content:space-between; border-top:1px solid var(--border); padding-top:10px;">
              <span>1BWS 에디터 데스크 검증 완료</span>
              <button class="sh-link" data-action="switch-tab" data-tab="reports">관련 심층 리포트 →</button>
            </div>
          </div>
        </div>
      </section>

      <div class="section-header">
        <div class="sh-title-group">
          <h2>권역별 핵심 시그널 · Morning Pulse</h2>
          <p>오늘 출근길에 반드시 체크해야 할 4대 매크로·산업 변곡점</p>
        </div>
        <button class="sh-link" data-action="switch-tab" data-tab="news">뉴스 비교(Beta) 보기 →</button>
      </div>

      <div class="morning-pulse-grid">
        ${D.morningPulse.map(p => `
          <div class="card" style="padding:16px;">
            <div class="card-meta" style="margin-bottom:6px;"><span style="color:var(--emerald);">${p.region}</span></div>
            <div style="font-size:15px;font-weight:800;margin-bottom:6px;">${p.signal}</div>
            <p class="card-desc">${p.note}</p>
          </div>
        `).join("")}
      </div>

      ${renderLuxuryAd("horology")}

      <div class="section-header">
        <div class="sh-title-group">
          <h2>지난 모닝브리핑 아카이브</h2>
          <p>${isBlack ? "1BWS BLACK 권한으로 모든 과거 브리핑과 오디오 요약을 제한 없이 열람합니다." : "최근 7일 아카이브 무료 제공 · 전체 아카이브 검색은 BLACK 전용"}</p>
        </div>
      </div>

      <div class="grid-3">
        ${D.morningArchive.map(a => `
          <article class="card card-clickable" style="padding:18px;display:flex;flex-direction:column;justify-content:space-between;gap:12px;" data-action="switch-tab" data-tab="reports">
            <div>
              <div class="card-meta"><span>${a.date}</span><span style="color:var(--orange);">${a.tag}</span></div>
              <h3 class="card-title" style="margin-top:6px;">${a.title}</h3>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--ink-secondary);border-top:1px solid var(--border);padding-top:10px;">
              <span>${a.readTime}</span>
              <span style="color:var(--emerald);font-weight:700;">읽기 →</span>
            </div>
          </article>
        `).join("")}
      </div>
    `;
  }

  /* ==================== VIEW 2: VIDEOS ==================== */
  function renderVideos() {
    const isBlack = state.tier === "black";
    const list = D.videos.filter(v => state.videoFilter === "all" || v.type === state.videoFilter);
    const cur = D.videos.find(v => v.id === state.selectedVideoId) || D.videos[0];
    const isLocked = (cur.type === "black" && !isBlack) || (cur.type === "yt_alpha" && state.videoCut === "alpha" && !isBlack);

    return `
      ${renderDemoContextBar()}

      <div class="filter-row">
        <button class="filter-pill ${state.videoFilter === "all" ? "active" : ""}" data-action="filter-videos" data-filter="all">전체 (${D.videos.length})</button>
        <button class="filter-pill ${state.videoFilter === "yt_alpha" ? "active" : ""}" data-action="filter-videos" data-filter="yt_alpha">공개 본편 + 확장 자료</button>
        <button class="filter-pill ${state.videoFilter === "black" ? "active" : ""}" data-action="filter-videos" data-filter="black">BLACK 독점 영상 (유료)</button>
      </div>

      <div class="video-stage">
        <div class="player-shell">
          <div class="player-screen">
            ${!isLocked && state.videoPlayingId === cur.id && cur.type === "yt_alpha" ? `
              <iframe
                src="https://www.youtube.com/embed/${cur.id}?autoplay=1&rel=0"
                title="${esc(cur.title)}"
                style="width:100%;height:100%;border:0;display:block;"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen
              ></iframe>
            ` : `
              <img src="${cur.thumb}" alt="${esc(cur.title)}" style="${isLocked ? "filter:blur(7px) brightness(0.45);transform:scale(1.04);" : ""}" />
              ${isLocked ? `
                <div class="paywall-video-overlay">
                  <img src="./assets/logos/logo-1bws-transparent.png" style="height:48px;width:auto;" alt="One Big World Show 1BWS Logo" />
                  <span class="black-pill" style="font-size:11px;padding:3px 10px;">1BWS BLACK EXCLUSIVE</span>
                  <h3 style="font-family:var(--font-serif);font-size:20px;font-weight:600;max-width:460px;">
                    ${cur.type === "yt_alpha" ? "1BWS 플랫폼 전용 확장 컷 구간입니다" : "BLACK 멤버 전용 1차 현업자 오리지널 영상입니다"}
                  </h3>
                  <p style="font-size:13.5px;color:var(--ink-secondary);max-width:440px;">
                    유튜브 외부의 고밀도 비공개 대담·무편집 Q&amp;A와 1차 사료 브리프를 광고 없이 시청하세요.
                  </p>
                  <div style="display:flex;gap:10px;margin-top:6px;">
                    <button class="btn-primary-orange" data-action="open-modal" data-modal="pricing">BLACK 구독 시작</button>
                    <button class="btn-ghost" data-action="open-modal" data-modal="qr">단행본 QR 코드 입력</button>
                  </div>
                </div>
              ` : `
                <div class="play-hud">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span class="thumb-badge-tl ${cur.type === "black" ? "badge-orange" : "badge-emerald"}" style="position:static;">
                      ${cur.type === "black" ? "1BWS BLACK · 1080p HD" : (state.videoCut === "alpha" ? "1BWS 확장 컷 · 1080p HD" : "1BWS 에디션 · 1080p HD")}
                    </span>
                    <span class="thumb-dur" style="position:static;">${cur.duration}</span>
                  </div>
                  <div style="display:flex;align-items:center;gap:12px;background:rgba(8,18,14,0.88);padding:10px 14px;border-radius:4px;border:1px solid var(--border-strong);">
                    <button class="play-btn" style="width:34px;height:34px;" data-action="play-video" data-id="${cur.id}" aria-label="Play Video">▶</button>
                    <div style="flex:1;">
                      <div style="font-size:12.5px;font-weight:600;">${cur.type === "black" ? "BLACK 암호화 스트림 준비 완료 · 1080p HD" : "YouTube 본편 바로 재생 · 1080p HD"}</div>
                      <div style="height:4px;background:rgba(245,242,235,0.16);border-radius:2px;margin-top:5px;"><div style="width:32%;height:100%;background:var(--sage-accent);border-radius:2px;"></div></div>
                    </div>
                  </div>
                </div>
              `}
            `}
          </div>

          <div class="player-info">
            <div class="card-meta"><span>${cur.region}</span><span>${cur.views} · ${cur.alphaDur}</span></div>
            <h2 style="font-family:var(--font-serif);font-size:1.25rem;font-weight:600;line-height:1.35;margin-bottom:6px;">${cur.title}</h2>
            <p class="card-desc">${cur.desc}</p>
            ${cur.type === "yt_alpha" ? `
              <div class="cut-switcher">
                <button class="cut-btn ${state.videoCut === "main" ? "active" : ""}" data-action="toggle-video-cut" data-cut="main">공개 본편 (무료)</button>
                <button class="cut-btn ${state.videoCut === "alpha" ? "active" : ""}" data-action="toggle-video-cut" data-cut="alpha">
                  ${isBlack ? "✓ 1BWS 확장 컷 (잠금해제)" : "🔒 1BWS 확장 컷 (BLACK)"}
                </button>
              </div>
            ` : ""}
          </div>
        </div>

        <!-- SIDEBAR: CORE SOURCES & 12/3 STEVEN LEVY PRIVATE QUESTION BOX -->
        <aside class="sidebar-panel">
          <div class="sp-tabs">
            <button class="sp-tab ${state.sidebarTab === "sources" ? "active" : ""}" data-action="switch-sidebar-tab" data-tab="sources">핵심 자료실 (${cur.alphaNotes.length})</button>
            <button class="sp-tab ${state.sidebarTab === "questions" ? "active" : ""}" data-action="switch-sidebar-tab" data-tab="questions">12/3 인터뷰 질문</button>
          </div>
          <div class="sp-body">
            ${state.sidebarTab === "sources" ? `
              ${cur.alphaNotes.map((n, idx) => `
                <div class="source-item">
                  <strong>${idx === 0 || isBlack ? n.title : `🔒 ${n.title}`}</strong>
                  <p style="color:var(--ink-secondary);">${idx === 0 || isBlack ? n.detail : "BLACK 멤버십 구독 시 1차 원문 자료 및 PDF 브리프를 바로 열람할 수 있습니다."}</p>
                </div>
              `).join("")}
              <div class="source-item" style="margin-top:auto;border-color:var(--border-strong);background:rgba(19,78,54,0.18);">
                <strong style="color:var(--sage-bright);">연계 모닝브리핑 &amp; 심층 리포트</strong>
                <p style="color:var(--ink-secondary);margin-bottom:8px;">이 영상의 핵심 데이터와 인포그래픽을 텍스트 리포트로 이어서 확인하세요.</p>
                <div style="display:flex;gap:8px;">
                  <button class="btn-ghost" style="font-size:11.5px;padding:5px 10px;" data-action="switch-tab" data-tab="morning">모닝브리핑</button>
                  <button class="btn-ghost" style="font-size:11.5px;padding:5px 10px;border-color:var(--sage-accent);color:var(--sage-bright);" data-action="switch-tab" data-tab="reports">심층 리포트 →</button>
                </div>
              </div>
            ` : `
              <div class="source-item" style="border-color:rgba(232,118,45,0.38);background:rgba(232,118,45,0.08);">
                <strong style="color:var(--orange);">12/3(목) 스티븐 레비(Steven Levy) 인터뷰</strong>
                <p style="color:var(--ink-secondary);">BLACK 멤버 사전 질문을 비공개로 접수합니다. 다른 회원의 질문은 공개되지 않습니다.</p>
              </div>
              ${isBlack ? `
                <form class="q-form" data-action="submit-question">
                  <textarea class="q-input" name="question" rows="3" placeholder="스티븐 레비에게 직접 묻고 싶은 질문을 남겨주세요..." required></textarea>
                  <button type="submit" class="btn-primary-emerald" style="width:100%;">제작진에게 비공개 질문 보내기</button>
                </form>
                ${state.myQuestions.length > 0 ? `
                  <div style="font-size:11.5px;color:var(--ink-muted);margin-top:6px;">내가 제출한 질문 (본인에게만 표시)</div>
                  ${state.myQuestions.map(q => `
                    <div class="q-item">
                      <span>${esc(q.text)}</span>
                      <span style="font-family:var(--font-mono);font-size:10.5px;color:var(--emerald);flex-shrink:0;">접수됨</span>
                    </div>
                  `).join("")}
                ` : `<p style="font-size:12px;color:var(--ink-muted);text-align:center;padding:8px 0;">아직 제출한 질문이 없습니다.</p>`}
              ` : `
                <div class="source-item" style="text-align:center;padding:18px 14px;">
                  <strong style="display:block;margin-bottom:6px;">🔒 BLACK 멤버 전용 질문 접수</strong>
                  <p style="color:var(--ink-secondary);margin-bottom:12px;">유료 멤버십 활성화 후 12/3 스티븐 레비 인터뷰 질문을 비공개로 제출하실 수 있습니다.</p>
                  <button class="btn-primary-orange" style="width:100%;" data-action="open-modal" data-modal="pricing">BLACK 구독 시작 →</button>
                </div>
              `}
            `}
          </div>
        </aside>
      </div>

      <h3 style="font-family:var(--font-serif);font-size:1.15rem;font-weight:600;margin-bottom:14px;">영상 라이브러리</h3>
      <div class="grid-3">
        ${list.map(v => {
          const locked = v.type === "black" && !isBlack;
          return `
            <article class="card card-clickable" data-action="open-video" data-id="${v.id}" style="${v.id === cur.id ? "border-color:var(--sage-accent);" : ""}">
              <div class="ep-meta-strip">
                <span class="ep-meta-badge ${v.type === "black" ? "is-black" : "is-edition"}">
                  ${v.type === "black" ? "● BLACK EXCLUSIVE" : "● 1BWS 에디션"}
                </span>
                <span class="ep-meta-dur">${v.duration}</span>
              </div>
              <div class="thumb-wrap ${locked ? "is-locked" : ""}">
                <img src="${v.thumb}" alt="${esc(v.title)}" loading="lazy" />
                ${locked ? '<div class="lock-center"><span class="lock-chip">🔒 BLACK</span></div>' : ""}
              </div>
              <div class="card-pad">
                <div class="card-meta"><span>${v.region}</span><span>${v.views}</span></div>
                <h4 class="card-title">${v.title}</h4>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    `;
  }

  /* ==================== VIEW 3: REPORTS (LIGHT PAPER READER) ==================== */
  function renderReports() {
    const isBlack = state.tier === "black";
    const rep = D.reports.find(r => r.id === state.selectedReportId) || D.reports[0];
    const isSaved = state.savedIds.includes(rep.id);

    return `
      ${renderDemoContextBar()}

      <div class="report-selector">
        ${D.reports.map(r => `
          <button class="rep-sel-btn ${r.id === rep.id ? "active" : ""}" data-action="select-report" data-id="${r.id}">
            ${r.category} · ${r.title.slice(0, 22)}...
          </button>
        `).join("")}
      </div>

      <div style="max-width:920px;margin:0 auto;">${renderLuxuryAd("whiskey")}</div>

      <article class="paper-reader">
        <div class="paper-masthead">
          <div class="pm-left">
            <img class="pm-logo" src="./assets/logos/logo-orbital-black.png" alt="One Big World Show 1BWS Logo" />
            <span class="pm-badge">OUR REPORTS · TEXT + INFOGRAPHIC</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-ghost" style="background:var(--paper-card);color:var(--paper-ink);border-color:var(--paper-border-strong);" data-action="copy-text" data-text="${esc(rep.mla || rep.title)}">
              MLA 인용 복사
            </button>
            <button class="btn-ghost" style="background:var(--paper-subtle);color:var(--paper-ink);border-color:var(--paper-border-strong);" data-action="toggle-save" data-id="${rep.id}">
              ${isSaved ? "★ 저장됨" : "☆ 리포트 저장"}
            </button>
          </div>
        </div>

        <div class="paper-meta-line">${rep.category} · ${rep.date} · ${rep.readTime}</div>
        <h1 class="paper-title">${rep.title}</h1>

        <div class="paper-summary-box">
          <h4>EXECUTIVE SUMMARY · FREE PREVIEW</h4>
          <ul>
            ${rep.summary.map(s => `<li>${s}</li>`).join("")}
          </ul>
        </div>

        <div class="paper-prose">
          ${rep.previewHtml}
          ${rep.svg1}
        </div>

        <div class="paywall-zone">
          <div class="paper-prose ${!isBlack ? "paywall-blur" : ""}">
            ${rep.fullHtml}
            ${rep.svg2}
          </div>

          ${!isBlack ? `
            <div class="paywall-gate-card">
              <img class="pw-watermark" src="./assets/logos/logo-1bws-transparent.png" alt="1BWS Watermark" />
              <span class="black-pill" style="font-size:10.5px;">1BWS BLACK FULL TEXT</span>
              <h3 style="font-family:var(--font-serif);font-size:21px;font-weight:600;margin:8px 0 6px;">여기서부터 1BWS BLACK 전문(Full Text)입니다</h3>
              <p style="font-size:13.5px;color:var(--ink-secondary);max-width:560px;line-height:1.58;">
                월 ₩15,000(연간 구독 시 월 ₩12,000)으로 심층 리포트 전문, 시나리오 인포그래픽, 독점 인터뷰 영상, 광고 없는 모닝브리핑 및 파트너 PERKS를 모두 이용하세요.
              </p>
              <div class="pw-actions">
                <button class="btn-primary-orange" data-action="open-modal" data-modal="pricing">BLACK 구독 시작 →</button>
                <button class="btn-ghost" data-action="open-modal" data-modal="qr">단행본 QR / B2B 코드 입력</button>
                <button class="btn-ghost" data-action="switch-tier" data-tier="black" style="border-color:var(--sage-accent);color:var(--sage-bright);">데모: 즉시 잠금 해제</button>
              </div>
            </div>
          ` : `
            ${rep.mla ? `
              <div class="mla-citation-box">
                <strong style="color:var(--forest-primary);font-family:var(--font-mono);font-size:0.68rem;letter-spacing:0.05em;">PRIMARY-SOURCE CITATION (MLA 9TH ED.)</strong>
                <code>${esc(rep.mla)}</code>
              </div>
            ` : ""}
            <div style="margin-top:16px;padding:12px 16px;border-radius:4px;background:#EAF3EE;border:1px solid #63B08A;color:#134E36;font-size:13px;font-weight:600;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <span>✓ 1BWS BLACK 회원 권한으로 리포트 전문 및 인포그래픽 2종이 모두 열람되었습니다.</span>
              <button class="btn-ghost" style="background:var(--paper-card);color:var(--paper-ink);border-color:var(--paper-border-strong);" data-action="copy-text" data-text="https://www.tylerrasch.com/1bws2?tab=reports">링크 복사</button>
            </div>
          `}
        </div>
      </article>
    `;
  }

  /* ==================== VIEW 4: NEWS COMPARISON (BETA) ==================== */
  function renderNews() {
    return `
      ${renderDemoContextBar()}

      <div class="beta-banner">
        <div>
          <strong style="color:var(--emerald);font-family:var(--font-mono);">BETA · 글로벌 언론 보도 비교</strong>
          <div style="color:var(--ink-primary);margin-top:2px;">글로벌 주요 이슈에 대한 미국·유럽·아시아/한국 매체의 보도 프레임을 한눈에 비교합니다.</div>
        </div>
        <span class="nav-beta">3개 권역 프레임 비교</span>
      </div>

      ${D.newsClusters.map(c => `
        <article class="card news-cluster">
          <div class="card-meta"><span>${c.topic}</span><span>3개 권역 비교 분석</span></div>
          <h3 style="font-family:var(--font-serif);font-size:18px;font-weight:600;">${c.title}</h3>
          <div style="display:flex;gap:14px;font-family:var(--font-mono);font-size:11px;color:var(--ink-secondary);margin:8px 0 4px;">
            <span><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:#4A7FA7;margin-right:5px;"></span>US ${c.ratios.us}%</span>
            <span><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:var(--sage-accent);margin-right:5px;"></span>EU ${c.ratios.eu}%</span>
            <span><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:var(--orange);margin-right:5px;"></span>KOREA / ASIA ${c.ratios.asia}%</span>
          </div>
          <div class="coverage-bar">
            <div style="width:${c.ratios.us}%;background:#4A7FA7;" title="US"></div>
            <div style="width:${c.ratios.eu}%;background:var(--sage-accent);" title="EU"></div>
            <div style="width:${c.ratios.asia}%;background:var(--orange);" title="Korea/Asia"></div>
          </div>
          <div style="font-size:13px;color:var(--ink-primary);padding:11px 14px;border-radius:4px;background:rgba(19,78,54,0.22);border:1px solid var(--border-strong);">
            <strong style="color:var(--sage-bright);">1BWS 에디터 맥락:</strong> ${c.editorNote}
          </div>
          <div class="outlet-grid">
            ${c.outlets.map(o => `
              <div class="outlet-box">
                <div class="region">${o.region}</div>
                <p style="color:var(--ink-secondary);line-height:1.45;">${o.stance}</p>
              </div>
            `).join("")}
          </div>
        </article>
      `).join("")}
    `;
  }

  /* ==================== VIEW 5: PERKS ==================== */
  function renderPerks() {
    const isBlack = state.tier === "black";
    return `
      ${renderDemoContextBar()}

      <div class="section-header" style="margin-top:6px;">
        <div class="sh-title-group">
          <h2>BLACK PERKS · 멤버 전용 파트너 제휴 혜택</h2>
          <p>외부 파트너사 % 우대, 전용 쿠폰 코드 및 오프라인 살롱 우선 예매 혜택 (BLACK 멤버 전용)</p>
        </div>
        <span class="black-pill" style="font-size:11px;padding:5px 10px;">연간 예상 혜택 가치 ₩380,000+</span>
      </div>

      <div class="grid-2">
        ${D.perks.map(p => {
          const claimed = state.claimedPerks.includes(p.id);
          return `
            <article class="perk-card">
              <div>
                <div class="card-meta"><span style="color:var(--orange);">${p.partner}</span><span class="black-pill">BLACK ONLY</span></div>
                <div class="perk-discount">${p.discount}</div>
                <h3 style="font-size:17px;font-weight:800;margin:6px 0;">${p.title}</h3>
                <p class="card-desc">${p.desc}</p>
              </div>
              <div>
                ${!isBlack ? `
                  <button class="btn-primary-orange" style="width:100%;padding:10px;" data-action="open-modal" data-modal="pricing">🔒 BLACK 멤버 전용 · 혜택 열기</button>
                ` : claimed ? `
                  <div class="coupon-box">
                    <span>발급 코드: ${p.code}</span>
                    <button class="btn-ghost" style="padding:4px 9px;font-size:11.5px;" data-action="copy-text" data-text="${p.code}">복사 ✓</button>
                  </div>
                ` : `
                  <button class="btn-primary-emerald" style="width:100%;padding:10px;" data-action="claim-perk" data-id="${p.id}">전용 쿠폰 코드 발급받기</button>
                `}
              </div>
            </article>
          `;
        }).join("")}
      </div>
    `;
  }

  /* ==================== VIEW 6: ONE BIG WORLD MARKET & EVENTS ==================== */
  function renderStore() {
    const isBlack = state.tier === "black";
    return `
      ${renderDemoContextBar()}

      <div class="section-header" style="margin-top:6px;">
        <div class="sh-title-group">
          <h2>원빅월드마켓 · 글로벌 직수입 셀렉션</h2>
          <p>원빅월드쇼가 세계 각지에서 직접 선별·수입한 커피, 초콜릿, 티 컬렉션 ${isBlack ? "(BLACK 회원 10% 상시 우대 적용)" : "(BLACK 멤버 10% 상시 할인)"}</p>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button class="btn-ghost" data-action="open-modal" data-modal="cart">장바구니 (${state.cartCount})</button>
          <span class="black-pill" style="padding:5px 10px;">ONE BIG WORLD MARKET</span>
        </div>
      </div>

      <div class="grid-3">
        ${D.marketImports.map(item => `
          <article class="card">
            <div class="market-photo-wrap">
              <img src="${item.img}" alt="${esc(item.title)}" />
              <span class="thumb-badge-tl badge-orange">${item.badge}</span>
            </div>
            <div class="card-pad">
              <div class="card-meta"><span style="color:var(--emerald);">${item.origin}</span></div>
              <h3 class="card-title">${item.title}</h3>
              <p class="card-desc" style="min-height:54px;">${item.desc}</p>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;">
                <div>
                  <strong style="font-family:var(--font-display);font-size:17px;">${item.price}</strong>
                  <div style="font-family:var(--font-mono);font-size:10.5px;color:var(--emerald);">${item.blackPrice}</div>
                </div>
                <button class="btn-primary-emerald" data-action="add-cart" data-title="${esc(item.title)}" data-price="${esc(item.price)}">장바구니 담기</button>
              </div>
            </div>
          </article>
        `).join("")}
      </div>

      <div class="section-header">
        <div class="sh-title-group">
          <h2>1BWS 오리지널 굿즈 &amp; 단행본 · <code>1BWS</code> EDITION</h2>
          <p>플랫폼 QR이 수록된 단행본·리포트와 1BWS 스튜디오 에디션 굿즈 4종</p>
        </div>
      </div>

      <div class="grid-4">
        ${D.storeItems.map(item => `
          <article class="card" style="display:flex;flex-direction:column;">
            <div class="market-photo-wrap" style="aspect-ratio:4/3;">
              <img src="${item.img}" alt="${esc(item.title)}" loading="lazy" />
              <span class="thumb-badge-tl badge-dark">${item.badge}</span>
            </div>
            <div class="card-pad" style="flex:1;display:flex;flex-direction:column;justify-content:space-between;">
              <div>
                <h3 class="card-title">${item.title}</h3>
                <p class="card-desc">${item.desc}</p>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:12px;border-top:1px solid var(--border);">
                <strong style="font-family:var(--font-display);font-size:1.05rem;">${item.price}</strong>
                <button class="btn-primary-emerald" style="padding:7px 11px;font-size:0.78rem;" data-action="add-cart" data-title="${esc(item.title)}" data-price="${esc(item.price)}">장바구니 담기</button>
              </div>
            </div>
          </article>
        `).join("")}
      </div>

      <div class="section-header">
        <div class="sh-title-group">
          <h2>오프라인 포럼 &amp; 북콘서트 티켓팅</h2>
          <p>1BWS 출연 패널과 직접 호흡하는 비공개 살롱 및 단행본 강연 일정</p>
        </div>
      </div>

      <div class="${D.events.length === 1 ? "" : "grid-2"}">
        ${D.events.map(ev => `
          <article class="card" style="padding:24px 26px;display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
            <div>
              <span class="black-pill">${ev.tag}</span>
              <h3 style="font-family:var(--font-serif);font-size:1.25rem;font-weight:600;margin:10px 0 6px;">${ev.title}</h3>
              <div style="font-family:var(--font-mono);font-size:0.74rem;color:var(--sage-bright);margin-bottom:8px;">${ev.date}</div>
              <p class="card-desc" style="max-width:780px;">${ev.desc}</p>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;padding-top:14px;border-top:1px solid var(--border);flex-wrap:wrap;gap:10px;">
              <strong style="font-size:0.86rem;color:var(--orange);">${ev.price}</strong>
              <button class="btn-primary-emerald" data-action="add-cart" data-title="${esc(ev.title)}" data-price="${esc(ev.price)}">사전 알림 / 예매 신청</button>
            </div>
          </article>
        `).join("")}
      </div>
    `;
  }

  /* ==================== VIEW 7: PROFILE & PERSONALIZATION ==================== */
  function renderProfile() {
    const isBlack = state.tier === "black";
    const topics = ["글로벌 매크로", "AI · 테크 소유권", "공급망 · 방산", "자본 · 디지털 자산", "글로벌 유통 · 소비", "북미 · 지정학"];
    const savedReports = D.reports.filter(r => state.savedIds.includes(r.id));

    return `
      ${renderDemoContextBar()}

      <div class="hero-proof-strip" style="margin-bottom:22px;">
        <div class="hero-proof-cell">
          <span class="proof-tag">01 · MEMBERSHIP</span>
          <strong class="proof-val">${isBlack ? "1BWS BLACK" : "FREE BASIC"}</strong>
          <span class="proof-label">${isBlack ? "광고 제거 · 전문·독점 영상 활성" : "기본 요약 및 공개 본편 이용 중"}</span>
        </div>
        <div class="hero-proof-cell">
          <span class="proof-tag">02 · SAVED DOSSIERS</span>
          <strong class="proof-val">${savedReports.length}건</strong>
          <span class="proof-label">내 서재에 저장된 심층 리포트</span>
        </div>
        <div class="hero-proof-cell">
          <span class="proof-tag">03 · CLAIMED PERKS</span>
          <strong class="proof-val">${state.claimedPerks.length}건</strong>
          <span class="proof-label">발급 완료된 BLACK 파트너 혜택</span>
        </div>
      </div>

      <div class="grid-2">
        <section class="card" style="padding:22px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <div>
              <div class="card-meta" style="margin-bottom:2px;">MEMBER PROFILE</div>
              <h2 style="font-family:var(--font-serif);font-size:1.3rem;font-weight:600;">내 계정 &amp; 관심 분야 개인화</h2>
            </div>
            <span class="${isBlack ? "black-pill" : "nav-beta"}" style="font-size:11px;padding:4px 10px;">
              ${isBlack ? "1BWS BLACK · 광고 제거 활성" : "FREE BASIC"}
            </span>
          </div>

          <p class="card-desc" style="margin-bottom:12px;">선택한 주제에 맞춰 <strong>모닝브리핑</strong> 및 추천 리포트 피드가 우선 정렬됩니다.</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px;">
            ${topics.map(t => `
              <button class="topic-chip ${state.userTopics.includes(t) ? "selected" : ""}" data-action="toggle-topic" data-topic="${t}">
                ${state.userTopics.includes(t) ? "✓ " : "+ "}${t}
              </button>
            `).join("")}
          </div>

          <div style="border-top:1px solid var(--border);padding-top:14px;display:flex;justify-content:space-between;align-items:center;font-size:12.5px;color:var(--ink-secondary);">
            <span>약정 없이 언제든 원클릭으로 간편 해지 가능</span>
            <button class="btn-ghost" data-action="cancel-confirm" style="color:#FCA5A5;border-color:rgba(248,113,113,0.35);">구독 해지 / 계정 관리</button>
          </div>
        </section>

        <section class="card" style="padding:22px;">
          <div class="card-meta">SAVED &amp; MY QUESTIONS</div>
          <h3 style="font-family:var(--font-serif);font-size:1.2rem;font-weight:600;margin-bottom:12px;">저장한 리포트 (${savedReports.length})</h3>
          ${savedReports.length === 0 ? `<p class="card-desc">저장된 리포트가 없습니다.</p>` : savedReports.map(r => `
            <div class="promo-item" style="margin-bottom:8px;">
              <span style="font-size:13px;font-weight:600;">${r.title}</span>
              <button class="btn-ghost" data-action="open-report" data-id="${r.id}">열기</button>
            </div>
          `).join("")}

          <h3 style="font-family:var(--font-serif);font-size:1.1rem;font-weight:600;margin:18px 0 8px;">12/3 스티븐 레비 인터뷰 — 내가 제출한 질문 (${state.myQuestions.length})</h3>
          ${state.myQuestions.length === 0 ? `<p class="card-desc">아직 제출한 질문이 없습니다. (다른 회원의 질문은 비공개입니다)</p>` : state.myQuestions.map(q => `
            <div class="q-item" style="margin-bottom:6px;">
              <span>${esc(q.text)}</span>
              <span style="font-family:var(--font-mono);font-size:11px;color:var(--emerald);">비공개 접수됨</span>
            </div>
          `).join("")}
        </section>
      </div>
    `;
  }

  /* ==================== MODALS ==================== */
  function renderModal() {
    if (!state.modal) return "";

    if (state.modal === "pricing") {
      const annual = state.pricingCycle === "annual";
      return `
        <div class="modal-backdrop" data-action="backdrop-close">
          <div class="modal-card">
            <div class="modal-head">
              <div>
                <span class="live-tag" style="color:var(--orange);">ONE BIG WORLD SHOW · WEB CHECKOUT</span>
                <h2 style="font-family:var(--font-serif);font-size:21px;font-weight:600;margin-top:3px;">1BWS 멤버십 구독 안내</h2>
              </div>
              <button class="modal-close" data-action="close-modal">✕</button>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
              <div class="cadence-tabs">
                <button class="cadence-btn ${state.pricingBuyer === "b2c" ? "active" : ""}" data-action="switch-buyer" data-buyer="b2c">👤 개인 구독 (B2C)</button>
                <button class="cadence-btn is-special ${state.pricingBuyer === "b2b" ? "active" : ""}" data-action="switch-buyer" data-buyer="b2b">🏢 기업 · 팀 구독 (B2B)</button>
              </div>
              ${state.pricingBuyer === "b2c" ? `
                <div class="cadence-tabs">
                  <button class="cadence-btn ${!annual ? "active" : ""}" data-action="switch-cycle" data-cycle="monthly">월간 결제</button>
                  <button class="cadence-btn ${annual ? "active" : ""}" data-action="switch-cycle" data-cycle="annual">연간 결제 (20% ↓)</button>
                </div>
              ` : ""}
            </div>

            ${state.pricingBuyer === "b2c" ? `
              <div class="pricing-grid">
                <div class="plan-card">
                  <div>
                    <span class="nav-beta">FREE</span>
                    <h3 style="font-size:18px;font-weight:800;margin-top:6px;">Free Basic</h3>
                    <div class="plan-price">₩0</div>
                    <ul class="plan-list">
                      <li>✓ 모닝브리핑 (24h · 1주간 · 특별이슈 요약)</li>
                      <li>✓ 공개 본편 영상 + 기본 사료 링크</li>
                      <li>✓ Our Reports 핵심 요약 (Preview)</li>
                      <li>• 파트너 브랜드 배너 포함</li>
                    </ul>
                  </div>
                  <button class="btn-ghost" data-action="switch-tier-close" data-tier="free">무료 모드로 계속 보기</button>
                </div>

                <div class="plan-card featured">
                  <div>
                    <span class="black-pill">BLACK MEMBERSHIP</span>
                    <h3 style="font-size:18px;font-weight:800;margin-top:6px;">1BWS BLACK</h3>
                    <div class="plan-price" style="color:var(--orange);">${annual ? "₩12,000" : "₩15,000"} <span style="font-size:13px;color:var(--ink-secondary);font-weight:500;">/ 월 ${annual ? "(연 ₩144,000)" : ""}</span></div>
                    <ul class="plan-list">
                      <li>✓ <strong style="color:#fff;">모든 광고 완전 제거 (Ad-Free)</strong></li>
                      <li>✓ BLACK 독점 영상 &amp; 1BWS 확장 컷 무제한</li>
                      <li>✓ Our Reports 전문(Full Text) + 인포그래픽 전체</li>
                      <li>✓ 12/3 스티븐 레비 등 인터뷰 사전 질문 · 파트너 제휴 혜택 · 살롱 선예매</li>
                    </ul>
                  </div>
                  <button class="btn-primary-orange" style="padding:11px;" data-action="activate-black">BLACK 체험 즉시 활성화 →</button>
                </div>
              </div>
            ` : `
              <div class="plan-card featured" style="margin-top:14px;">
                <div>
                  <span class="black-pill">B2B CORPORATE · 10 SEATS+</span>
                  <h3 style="font-size:19px;font-weight:800;margin-top:6px;">기업 · 임직원 팀 라이선스</h3>
                  <p class="card-desc" style="margin:6px 0 12px;">전략기획실·리서치팀·해외사업부 등 10석 이상 단체 구독 시 <strong>전자세금계산서 발행</strong> 및 임직원 전용 <strong>일괄 등록 코드</strong>를 발급해 드립니다.</p>
                  <ul class="plan-list" style="margin-bottom:14px;">
                    <li>✓ 전 임직원 1BWS BLACK 풀 액세스 (월 ₩11,000/석~ · 볼륨 할인)</li>
                    <li>✓ 1BWS 오프라인 라이브 이벤트 VIP 좌석 우선 배정 협의</li>
                  </ul>
                  ${state.b2bSubmitted ? `
                    <div style="padding:12px;border-radius:8px;background:var(--emerald-soft);border:1px solid var(--emerald);color:var(--emerald);font-size:13px;font-weight:700;">
                      ✓ 기업 구독 견적 요청이 접수되었습니다. (데모: 아래 버튼으로 팀 시트 체험 가능)
                    </div>
                  ` : `
                    <form class="q-form" data-action="submit-b2b">
                      <div class="grid-2" style="gap:10px;">
                        <input class="q-input" name="company" placeholder="기업명 / 부서" required />
                        <input class="q-input" name="email" type="email" placeholder="업무용 이메일" required />
                      </div>
                      <button type="submit" class="btn-primary-orange" style="padding:10px;">세금계산서 · 단체 견적 요청하기</button>
                    </form>
                  `}
                </div>
              </div>
            `}

            <p style="font-size:11.5px;color:var(--ink-muted);margin-top:14px;text-align:center;">
              웹 정기결제 (국내외 카드 · 간편결제 지원) · 모바일 앱 출시 시 동일 계정 자동 연동
            </p>
          </div>
        </div>
      `;
    }

    if (state.modal === "qr") {
      return `
        <div class="modal-backdrop" data-action="backdrop-close">
          <div class="modal-card" style="max-width:520px;">
            <div class="modal-head">
              <div>
                <span class="live-tag">DYNAMIC QR &amp; CODE REDEEM</span>
                <h2 style="font-size:19px;font-weight:800;margin-top:3px;">단행본 QR · B2B 시트 코드 등록</h2>
              </div>
              <button class="modal-close" data-action="close-modal">✕</button>
            </div>
            <p class="card-desc">2026 단행본 내지에 수록된 QR 코드(<code>onebigworldshow.com/b/...</code>) 또는 기업 단체 코드를 입력해 <strong>1BWS BLACK</strong> 권한을 즉시 활성화합니다.</p>
            <div class="qr-chips">
              <button class="qr-chip" data-action="fill-qr" data-code="BOOK2026">BOOK2026 (단행본 독자 1개월)</button>
              <button class="qr-chip" data-action="fill-qr" data-code="B2BTEAM">B2BTEAM (기업 시트 코드)</button>
            </div>
            <form class="q-form" data-action="redeem-qr">
              <input class="q-input" id="qr-code-input" name="code" value="${esc(state.qrInput)}" placeholder="코드 입력 (예: BOOK2026)" required />
              <button type="submit" class="btn-primary-emerald" style="padding:11px;">코드 적용 및 BLACK 활성화</button>
            </form>
          </div>
        </div>
      `;
    }
    if (state.modal === "cart") {
      const isBlack = state.tier === "black";
      return `
        <div class="modal-backdrop" data-action="backdrop-close">
          <div class="modal-card" style="max-width:560px;">
            <div class="modal-head">
              <div>
                <span class="live-tag">ONE BIG WORLD MARKET · CART</span>
                <h2 style="font-family:var(--font-serif);font-size:1.25rem;font-weight:600;margin-top:3px;">장바구니 (${state.cartItems.length}건)</h2>
              </div>
              <button class="modal-close" data-action="close-modal" aria-label="Close">✕</button>
            </div>
            ${state.cartItems.length === 0 ? `
              <p class="card-desc" style="padding:18px 0;text-align:center;">장바구니가 비어 있습니다. 원빅월드마켓 셀렉션이나 1BWS 에디션을 담아보세요.</p>
            ` : `
              <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px;">
                ${state.cartItems.map((it, i) => `
                  <div class="cart-item-row">
                    <div>
                      <strong style="font-size:0.86rem;display:block;">${esc(it.title)}</strong>
                      <span style="font-family:var(--font-mono);font-size:0.72rem;color:var(--sage-bright);">${esc(it.price || "사전 예약")} ${isBlack ? "· BLACK 10% 우대 대상" : ""}</span>
                    </div>
                    <button class="btn-ghost" style="padding:4px 9px;font-size:0.72rem;" data-action="remove-cart" data-idx="${i}">삭제</button>
                  </div>
                `).join("")}
              </div>
              <button class="btn-primary-orange" style="width:100%;padding:11px;" data-action="checkout-cart">주문서 작성 진행 (데모) →</button>
            `}
          </div>
        </div>
      `;
    }
    return "";
  }

  function renderToast() {
    const root = document.getElementById("toast-root");
    if (!root) return;
    root.innerHTML = state.toast ? `<div class="toast">${esc(state.toast)}</div>` : "";
  }

  function render() {
    const views = {
      home: renderHome,
      morning: renderMorningReport,
      videos: renderVideos,
      reports: renderReports,
      news: renderNews,
      perks: renderPerks,
      store: renderStore,
      profile: renderProfile
    };
    const app = document.getElementById("app");
    const viewHtml = (views[state.activeTab] || renderHome)();
    const wrappedMain = state.activeTab === "home"
      ? viewHtml
      : `<section class="act-dark"><div class="container-inner">${viewHtml}</div></section>`;
    app.innerHTML = `
      ${renderHeader()}
      <main class="main-wrap">${wrappedMain}</main>
      <footer class="site-footer">
        <div class="footer-inner">
          <div style="display:flex;align-items:center;gap:12px;">
            <img src="./assets/logos/logo-1bws-transparent.png" style="height:26px;width:auto;opacity:0.9;" alt="One Big World Show 1BWS Logo" />
            <span>© 2026 타일러 미디어 (Tyler Media) · One Big World Show (1BWS)</span>
          </div>
          <span>Contact: <a href="mailto:jeongeun@tylerrasch.com" style="color:var(--ink-secondary);text-decoration:underline;">jeongeun@tylerrasch.com</a> · <a href="https://www.tylerrasch.com" target="_blank" rel="noopener" style="color:var(--ink-secondary);text-decoration:underline;">www.tylerrasch.com</a></span>
        </div>
      </footer>
    `;
    document.getElementById("modal-root").innerHTML = renderModal();
    renderToast();
  }

  function startAudioLoop() {
    clearInterval(audioTimer);
    if (!state.audioPlaying) return;
    audioTimer = setInterval(() => {
      state.audioProgress = state.audioProgress >= 100 ? 0 : state.audioProgress + 2;
      const fill = document.querySelector(".progress-fill");
      if (fill) fill.style.width = `${state.audioProgress}%`;
    }, 500);
  }

  function syncUrl() {
    try {
      const u = new URL(window.location.href);
      u.searchParams.set("tab", state.activeTab);
      u.searchParams.set("tier", state.tier);
      window.history.replaceState({}, "", u.toString());
    } catch (_) {}
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.modal) {
      state.modal = null;
      render();
    }
  });

  document.addEventListener("click", (e) => {
    const target = e.target.closest("[data-action]");
    if (!target) return;
    const action = target.dataset.action;

    if (action === "switch-tab") {
      state.activeTab = target.dataset.tab;
      state.videoPlayingId = null;
      syncUrl();
      window.scrollTo({ top: 0, behavior: "smooth" });
      render();
    } else if (action === "switch-hero-pulse") {
      state.heroPulseIdx = Number(target.dataset.idx) || 0;
      render();
    } else if (action === "switch-tier") {
      state.tier = target.dataset.tier;
      syncUrl();
      showToast(state.tier === "black" ? "1BWS BLACK 유료 모드가 활성화되었습니다 (광고 제거 · 전문 잠금해제)" : "FREE 무료 모드로 전환되었습니다");
      render();
    } else if (action === "play-video") {
      state.videoPlayingId = target.dataset.id;
      const vid = D.videos.find(v => v.id === state.videoPlayingId);
      if (vid && vid.type === "black") {
        showToast("▶ BLACK 암호화 스트림 데모 재생을 시작합니다 (1080p HD)");
      }
      render();
    } else if (action === "switch-tier-close") {
      state.tier = target.dataset.tier;
      state.modal = null;
      render();
    } else if (action === "switch-cadence") {
      state.briefingCadence = target.dataset.cadence;
      render();
    } else if (action === "toggle-audio") {
      state.audioPlaying = !state.audioPlaying;
      startAudioLoop();
      render();
    } else if (action === "open-video") {
      state.selectedVideoId = target.dataset.id;
      state.videoCut = "main";
      state.activeTab = "videos";
      window.scrollTo({ top: 0, behavior: "smooth" });
      render();
    } else if (action === "filter-videos") {
      state.videoFilter = target.dataset.filter;
      render();
    } else if (action === "toggle-video-cut") {
      state.videoCut = target.dataset.cut;
      render();
    } else if (action === "switch-sidebar-tab") {
      state.sidebarTab = target.dataset.tab;
      render();
    } else if (action === "upvote-question") {
      const id = Number(target.dataset.id);
      const q = state.submittedQuestions.find(x => x.id === id);
      if (q) {
        q.liked = !q.liked;
        q.votes += q.liked ? 1 : -1;
        render();
      }
    } else if (action === "open-report") {
      state.selectedReportId = target.dataset.id;
      state.activeTab = "reports";
      window.scrollTo({ top: 0, behavior: "smooth" });
      render();
    } else if (action === "select-report") {
      state.selectedReportId = target.dataset.id;
      render();
    } else if (action === "toggle-save") {
      const id = target.dataset.id;
      if (state.savedIds.includes(id)) {
        state.savedIds = state.savedIds.filter(x => x !== id);
        showToast("저장이 해제되었습니다");
      } else {
        state.savedIds.push(id);
        showToast("내 프로필에 리포트가 저장되었습니다");
      }
      render();
    } else if (action === "vote-survey") {
      state.surveyVoted = target.dataset.id;
      showToast("투표가 반영되었습니다. 제작 기획에 참고하겠습니다!");
      render();
    } else if (action === "claim-perk") {
      state.claimedPerks.push(target.dataset.id);
      showToast("BLACK 전용 쿠폰 코드가 발급되었습니다!");
      render();
    } else if (action === "add-cart") {
      state.cartItems.push({ title: target.dataset.title, price: target.dataset.price || "" });
      state.cartCount = state.cartItems.length;
      showToast(`장바구니에 담았습니다: ${target.dataset.title}`);
      render();
    } else if (action === "remove-cart") {
      const idx = Number(target.dataset.idx);
      state.cartItems.splice(idx, 1);
      state.cartCount = state.cartItems.length;
      render();
    } else if (action === "checkout-cart") {
      state.cartItems = [];
      state.cartCount = 0;
      state.modal = null;
      showToast("✓ 데모 주문이 접수되었습니다. 실제 오픈 시 웹 간편결제로 연결됩니다.");
      render();
    } else if (action === "toggle-topic") {
      const t = target.dataset.topic;
      if (state.userTopics.includes(t)) {
        state.userTopics = state.userTopics.filter(x => x !== t);
      } else {
        state.userTopics.push(t);
      }
      showToast("맞춤 추천 피드에 관심 주제가 반영되었습니다");
      render();
    } else if (action === "open-modal") {
      state.modal = target.dataset.modal;
      render();
    } else if (action === "close-modal") {
      state.modal = null;
      render();
    } else if (action === "backdrop-close") {
      if (e.target.classList.contains("modal-backdrop")) {
        state.modal = null;
        render();
      }
    } else if (action === "switch-buyer") {
      state.pricingBuyer = target.dataset.buyer;
      render();
    } else if (action === "switch-cycle") {
      state.pricingCycle = target.dataset.cycle;
      render();
    } else if (action === "activate-black") {
      state.tier = "black";
      state.modal = null;
      showToast("🎉 1BWS BLACK 체험이 활성화되었습니다!");
      render();
    } else if (action === "fill-qr") {
      state.qrInput = target.dataset.code;
      const inp = document.getElementById("qr-code-input");
      if (inp) inp.value = state.qrInput;
    } else if (action === "copy-text") {
      navigator.clipboard?.writeText(target.dataset.text).catch(() => {});
      showToast(`클립보드에 복사되었습니다: ${target.dataset.text}`);
    } else if (action === "cancel-confirm") {
      showToast("데모 안내: 실제 서비스에서는 위약금 없이 1클릭 즉시 해지가 지원됩니다.");
    }
  });

  document.addEventListener("submit", (e) => {
    const form = e.target;
    if (!(form instanceof HTMLFormElement)) return;
    const action = form.dataset.action;
    if (!action) return;
    e.preventDefault();

    if (action === "submit-question") {
      const val = new FormData(form).get("question")?.toString().trim();
      if (val) {
        state.myQuestions.unshift({ id: Date.now(), text: val });
        showToast("✓ 12/3 스티븐 레비 인터뷰 질문이 제작진에게 비공개로 접수되었습니다!");
        render();
      }
    } else if (action === "redeem-qr") {
      const code = new FormData(form).get("code")?.toString().trim().toUpperCase();
      state.tier = "black";
      state.modal = null;
      state.qrInput = "";
      showToast(`✓ 코드 [${code}] 적용 완료 — 1BWS BLACK이 활성화되었습니다!`);
      render();
    } else if (action === "submit-b2b") {
      state.b2bSubmitted = true;
      showToast("기업 단체 구독 문의가 접수되었습니다!");
      render();
    }
  });

  render();
})();
