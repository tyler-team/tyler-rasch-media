/* ==========================================================================
   ONE BIG WORLD SHOW (1BWS-6) — PORTAL APPLICATION ENGINE
   100% Real Playable @1BWS YouTube Episodes · Live Sanity Press & Dossiers
   Single-Source Audited Metrics · Full Bilingual KR/EN · Non-Silent Forms
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. STATE & SINGLE-SOURCE METRICS
     ------------------------------------------------------------------------ */
  let currentLang = 'ko';
  let currentFormatFilter = 'all';
  let currentTopicFilter = 'all';
  let currentRegionFilter = 'all';
  let currentFeaturedEpId = 'ep-1';
  let currentPillarKey = 'realpolitik';
  let activeDrawerDossier = null;
  let lastFocusedEl = null;

  const liveStats = {
    subscribers: { ko: '89.1만+', en: '891K+' },
    views90d: { ko: '2,384만+', en: '23.8M+' },
    decisionMakers: '69.8%',
    retention: '60.6%',
    auditPeriod: {
      ko: 'AUDITED Q4 2026 · YOUTUBE STUDIO 검증 기준',
      en: 'AUDITED Q4 2026 · YOUTUBE STUDIO VERIFIED',
    },
  };

  let liveSanityDossiers = [];
  let liveSanityPress = [];

  /* ------------------------------------------------------------------------
     2. ANALYTICS EVENT HELPER (GA4 / Vercel Analytics Ready)
     ------------------------------------------------------------------------ */
  function trackEvent(eventName, params = {}) {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, params);
      }
      if (window.va && typeof window.va === 'function') {
        window.va('event', { name: eventName, data: params });
      }
      window.dispatchEvent(new CustomEvent('1bws:analytics', { detail: { eventName, params } }));
    } catch (_) {
      // ignore analytics errors
    }
  }

  /* ------------------------------------------------------------------------
     3. BILINGUAL UI DICTIONARY (100% KR + EN COVERAGE INCLUDING ALL MODALS)
     ------------------------------------------------------------------------ */
  const I18N = {
    ko: {
      brand_submark: '원빅월드쇼 · 1BWS',
      nav_broadcast: 'Broadcast',
      nav_dossiers: 'Dossiers',
      nav_panels: 'Panels',
      nav_dispatch: 'Weekly Dispatch',
      nav_press: 'Press',
      nav_store: 'Editions',
      nav_participate: 'Participate',
      nav_partnerships: 'Partnerships',
      nav_subscribe: '뉴스레터 구독',
      mobile_index_btn: 'INDEX',

      hero_dateline_left: 'VOL. 2026 · SEOUL · WASHINGTON · BRUSSELS · SINGAPORE',
      hero_dateline_right: 'PRIMARY-SOURCE EXPLANATORY JOURNALISM',
      hero_kicker: 'BEYOND THE HEADLINES · ONE BIG WORLD SHOW',
      hero_h1: '헤드라인 너머,<br />하나의 세계를 읽다.',
      hero_lead:
        '타일러 라쉬와 각 대륙의 전문 패널이 정부 1차 사료와 MLA 교차 검증을 바탕으로 지정학·거시경제·에너지·기술 패권의 구조를 명쾌하게 해독합니다.',
      hero_cta_primary: '최신 심층 브리핑 시청 →',
      hero_cta_secondary: '1차 사료 도시에 탐색',
      hero_charter_link: '편집 선언문 및 검증 원칙 열람 (Editorial Charter)',
      hero_stat_1_label: '글로벌 지식 오디언스 (YouTube)',
      hero_stat_2_val: '100% MLA',
      hero_stat_2_label: '정부·국제기구 1차 사료 교차 검증',
      hero_stat_3_label: '25–54세 핵심 비즈니스 의사결정층',
      lead_play_btn: '브리핑 재생',
      lead_dossier_btn: '연계 도시에 열람 →',
      pillar_1: '외교·통상',
      pillar_2: '해양·안보',
      pillar_3: 'AI·기술',
      pillar_4: '자본·중동',

      manifesto_kicker: '1BWS EDITORIAL CHARTER & VERIFICATION STANDARD',
      btn_close: '닫기',
      manifesto_h3: '우리는 속보 경쟁이 아닌 구조적 맥락을 기록합니다.',
      manifesto_p1:
        '원빅월드쇼(1BWS)는 자극적인 2차 보도를 배제하고, 미 의회 법안·중앙은행 보고서·국제기구 통계·현지 원어 사료에 기반한 교차 검증 저널리즘을 지향합니다.',
      manifesto_p2:
        '모든 심층 브리핑은 글로벌 시청자와 의사결정권자가 직접 원문을 대조할 수 있도록 MLA 표준 인용과 1차 사료 도시에를 함께 제공합니다.',
      charter_dt_1: 'MAIN HOST',
      charter_dd_1: '타일러 라쉬 (Tyler Rasch) — 시카고대 국제학 · 서울대 외교학 석사',
      charter_dt_2: 'PRODUCTION HOUSE',
      charter_dd_2: '타일러 미디어 (Tyler Media) — 영 PD (Executive Producer & Head)',
      charter_dt_3: 'AUDITED REACH',
      charter_dd_3_sub: '구독자',
      charter_dd_3_views: '최근 90일 검증 조회수 (2026 Q4)',

      media_h2: '글로벌 심층 브리핑 & 라운지 팟캐스트',
      media_sub:
        '전 편 실제 YouTube 본편·팟캐스트·핵심 클립과 바로 연동되며, 챕터 타임스탬프와 1차 사료 도시에를 함께 탐색할 수 있습니다.',
      yt_subscribe_label: 'YouTube 구독하기',
      tab_all: '전체 브리핑',
      tab_main: '심층 본편 (Main)',
      tab_podcast: '라운지 팟캐스트 (Podcast)',
      tab_clip: '핵심 클립 (Clips)',
      briefing_key_points: '핵심 브리핑 요약 · KEY TAKEAWAYS',
      btn_watch_now: '지금 바로 재생하기',
      btn_open_paired_dossier: '연계 도시에 읽기',

      dossier_h2: '1차 사료 리서치 도시에',
      dossier_sub:
        '방송의 논거가 된 정부 보고서, 법안 원문, 국제기구 데이터와 MLA 표준 인용을 원문 그대로 교차 검증할 수 있는 리딩 룸입니다.',
      filter_discipline: 'DISCIPLINE',
      filter_region: 'REGION',
      disc_all: '전체',
      disc_macro: '거시경제 · 자본',
      disc_geo: '지정학 · 외교안보',
      disc_tech: '기술 · 에너지',
      disc_history: '역사 · 사료',
      reg_all: '전 세계',
      reg_na: '북미',
      reg_eume: '유럽 · 중동',
      reg_asia: '아시아 · 한국',
      reg_south: '글로벌 사우스',

      panels_h2: '호스트, 글로벌 패널 & 에디토리얼 매스트헤드',
      panels_sub:
        '각 대륙의 언어와 제도를 직접 경험한 패널리스트들이 한국 중심의 시각을 넘어 입체적인 1차 해석을 제시합니다.',
      panels_row1_label: 'REGIONAL & DOMAIN PANELS',
      panels_row2_label: 'EDITORIAL & PRODUCTION LEADERSHIP',

      dispatch_kicker: 'WEEKLY INTELLIGENCE DISPATCH',
      dispatch_h2: '매주 화요일 아침 7시, 이번 주 꼭 읽어야 할 글로벌 판의 핵심을 3분 만에 보내드립니다.',
      dispatch_desc:
        '이번 주 본편 핵심 지표 3개, 비하인드 데스크 노트, 방금 공개된 1차 사료 도시에(MLA) 직행 링크까지 — 알고리즘 소음 없이 이메일로 받아보세요.',
      newsletter_email_label: '이메일 주소',
      newsletter_placeholder: '이메일 주소를 입력하세요 (예: reader@domain.com)',
      newsletter_submit_btn: '뉴스레터 구독하기 →',
      dispatch_pipa_note:
        '무료 구독 · 주 1회 발송 · 언제든 1클릭 수신거부 · 구독 신청 시 뉴스레터 발송을 위한 이메일 수집에 동의합니다.',
      dispatch_sample_btn: '화요일 브리핑 샘플 미리보기 →',
      ig_title: '1BWS 공식 인스타그램 공지채널',
      ig_desc:
        '매주 본편 발행 직후 3줄 브리핑, 차기 취재 데스크 노트, 실시간 1차 사료 팩트체크 및 독자 리서치 설문이 가장 먼저 업데이트됩니다.',
      ig_cta: '인스타그램 공식 채널 입장하기',

      press_h2: '공식 보도자료 & 프레스 키트',
      press_sub:
        '원빅월드쇼의 최신 에피소드 보도자료, 공식 브랜드 자산(PNG/SVG), 스튜디오 고해상도 인물 사진을 기자·미디어 관계자께 제공합니다.',
      press_full_kit_link: '공식 미디어 킷 (EN) ↗',
      press_kit_h3: '1BWS 공식 브랜드 & 프레스 킷',
      pk_item_1: '공식 브랜드 마크 (PNG & Vector SVG 6종)',
      pk_item_2: '호스트 및 글로벌 패널 공식 스튜디오 초상 (고해상도)',
      pk_item_3: '영문·국문 공식 미디어 킷 및 보일러플레이트',
      press_kit_btn: '프레스 킷 자산 다운로드 열기 →',

      store_h2: '1BWS 큐레이션 에디션 & 오브제',
      store_sub:
        '인쇄 리포트, 헤비웨이트 크루넥 스웨트셔츠, 음각 리서치 다이어리, 플립-리드 보온 텀블러 — 소장 가치 있는 공식 출간물과 에디토리얼 오브제를 선보입니다.',
      store_header_cta: '전 에디션 출시 알림 신청 →',

      part_h2: '취재 제보 및 에디토리얼 펠로우십',
      part_sub:
        '현장의 1차 사료와 깊이 있는 전문 지식이 원빅월드쇼를 움직입니다. 편집 데스크는 매주 월·목 정기 검토를 통해 채택 건에 회신합니다.',
      desk1_sla: '주 2회 정기 검토',
      desk1_h3: '독자 취재 제보 & 1차 사료 제안',
      desk1_desc:
        '한국 언론이 놓치고 있는 글로벌 지정학·산업·정책 이슈나 공개 1차 사료(보고서, 법안, 통계 원문 링크)를 편집 데스크에 직접 제보해 주세요.',
      desk1_b1: '미 의회·EU 집행위·국제기구 원문 보고서 및 현장 이슈 제보',
      desk1_b2: '제보자 신원 비공개 원칙 준수 (민감 사료는 이메일 별도 안내)',
      desk1_cta: '취재 제보 데스크 열기 →',
      desk2_sla: '채택 시 5영업일 내 회신',
      desk2_h3: '리서치 펠로우 & 프로덕션 협업 지원',
      desk2_desc:
        '외국어 1차 사료 독해가 가능한 리서처, 에디토리얼 모션 디자이너, 데이터 저널리스트 및 글로벌 객원 패널리스트의 상시 지원을 받습니다.',
      desk2_b1: '글로벌 리서치 펠로우 (영어·중국어·러시아어·아랍어·유럽어)',
      desk2_b2: '방송 에디토리얼 모션 그래픽 · 다큐멘터리 프로덕션 협업',
      desk2_cta: '펠로우십 · 협업 지원하기 →',

      b2b_h2: 'Institutional & Brand Partnerships',
      b2b_sub:
        '대한민국과 글로벌 의사결정권자들이 신뢰하는 지식 저널리즘 IP, 원빅월드쇼(1BWS)와 함께 깊이 있는 브랜드 내러티브와 지적 권위를 구축하십시오.',
      b2b_kpi_1: '글로벌 지식 오디언스 (YouTube)',
      b2b_kpi_2: '최근 90일 검증 누적 조회수',
      b2b_kpi_3: '25–54세 핵심 비즈니스 의사결정층',
      b2b_kpi_4: '심층 콘텐츠 반복 시청 및 리텐션',
      b2b_formats_kicker: 'COMMERCIAL PARTNERSHIP FORMATS',
      fmt_1_title: '브랜디드 심층 다큐멘터리',
      fmt_1_desc:
        '글로벌 산업·기술 의제 속에서 브랜드의 본질적 경쟁력을 1차 사료 기반 다큐멘터리 본편으로 입체 해독합니다.',
      fmt_2_title: '리서치 도시에 공동 발간',
      fmt_2_desc:
        '특정 산업·정책 분야의 심층 리서치 리포트와 MLA 1차 사료 도시에를 공동 기획·발행합니다.',
      fmt_3_title: '라운지 팟캐스트 · 포럼 후원',
      fmt_3_desc:
        '글로벌 패널 라운드테이블, 오프라인 이그제큐티브 살롱 및 국제 포럼 세션 파트너십을 제공합니다.',
      fmt_4_title: '에디토리얼 세그먼트 & 자문',
      fmt_4_desc:
        '주간 뉴스레터 단독 후원, 맞춤형 본편 세그먼트 통합 및 글로벌 커뮤니케이션 내러티브 전략을 설계합니다.',
      fmt_cta: '제안 문의 →',
      b2b_sla_label: 'EXECUTIVE DESK SLA · 영업일 24시간 이내 전담 본부 회신',
      b2b_cta_kit: '2026 미디어킷 즉시 받기',
      b2b_cta_brief: '브랜드 파트너십 · 맞춤 제안 문의 →',
      b2b_partners_label: 'SELECTED PAST BRAND & INSTITUTIONAL COLLABORATIONS',
      b2b_firewall:
        'Editorial Independence Standard: 모든 브랜드 파트너십과 후원은 1BWS 1차 사료 교차 검증 원칙과 투명한 유료·후원 표기 기준을 엄격히 준수하며, 편집부의 독립적 논조와 분리되어 운영됩니다.',

      footer_producer: 'Produced by Tyler Media (타일러 미디어)',
      footer_colophon:
        'Main Host: Tyler Rasch · Executive Producer: Young PD. 1차 사료와 글로벌 현장의 시선으로 세계의 구조를 해독하는 지식 저널리즘 프로덕션.',
      footer_channels_title: 'OFFICIAL CHANNELS',
      footer_governance_title: 'EDITORIAL GOVERNANCE',
      footer_ethics_desc:
        '원빅월드쇼는 모든 리서치 과정에서 1차 사료 교차 검증 및 투명한 AI 보조 활용 고지 원칙을 준수합니다.',
      footer_ethics_btn: '편집 원칙 · 1차 사료 검증 & AI 윤리 정책',

      drawer_copy_link: '링크 복사',
      drawer_thesis_kicker: 'CORE THESIS · 핵심 논지',
      drawer_mla_heading: 'PRIMARY SOURCES · MLA VERIFIED CITATIONS',
      drawer_conv_kicker: 'NEXT STEP · CONTINUE BRIEFING',
      drawer_conv_h4: '매주 화요일 아침, 이런 1차 사료 도시에를 이메일로 받아보세요.',
      drawer_conv_sub_btn: '주간 브리핑 구독',
      drawer_conv_watch: '연계 본편 영상 시청하기 →',
    },

    en: {
      brand_submark: 'GLOBAL EXPLANATORY JOURNALISM · 1BWS',
      nav_broadcast: 'Broadcast',
      nav_dossiers: 'Dossiers',
      nav_panels: 'Panels',
      nav_dispatch: 'Weekly Dispatch',
      nav_press: 'Press',
      nav_store: 'Editions',
      nav_participate: 'Participate',
      nav_partnerships: 'Partnerships',
      nav_subscribe: 'Subscribe',
      mobile_index_btn: 'INDEX',

      hero_dateline_left: 'VOL. 2026 · SEOUL · WASHINGTON · BRUSSELS · SINGAPORE',
      hero_dateline_right: 'PRIMARY-SOURCE EXPLANATORY JOURNALISM',
      hero_kicker: 'ONE BIG WORLD SHOW · FLAGSHIP EDITORIAL PORTAL',
      hero_h1: 'Beyond the Headlines.<br />Into One Big&nbsp;World.',
      hero_lead:
        'Main Host Tyler Rasch and regional analysts decode global geopolitics, macroeconomics, energy, and technological statecraft directly from MLA-verified primary sources.',
      hero_cta_primary: 'Watch Latest Briefing →',
      hero_cta_secondary: 'Explore Primary Dossiers',
      hero_charter_link: 'Read the 1BWS Editorial Charter & Verification Standard',
      hero_stat_1_label: 'Global Knowledge Audience (YouTube)',
      hero_stat_2_val: '100% MLA',
      hero_stat_2_label: 'Primary-Source Statutory & Institutional Audit',
      hero_stat_3_label: 'Age 25–54 Core Business Decision-Makers',
      lead_play_btn: 'Play Briefing',
      lead_dossier_btn: 'Read Paired Dossier →',
      pillar_1: 'Statecraft',
      pillar_2: 'Maritime',
      pillar_3: 'AI & Grid',
      pillar_4: 'MENA Capital',

      manifesto_kicker: '1BWS EDITORIAL CHARTER & VERIFICATION STANDARD',
      btn_close: 'Close',
      manifesto_h3: 'We document structural reality, not breaking-news noise.',
      manifesto_p1:
        'One Big World Show (1BWS) bypasses sensational secondary chatter to analyze congressional bills, central bank filings, multilateral datasets, and regional primary texts directly.',
      manifesto_p2:
        'Every flagship broadcast is paired with an MLA-cited Intelligence Dossier so global audiences and executives can audit every figure first-hand.',
      charter_dt_1: 'MAIN HOST',
      charter_dd_1: 'Tyler Rasch — B.A. International Studies (UChicago) · M.A. Diplomacy (SNU)',
      charter_dt_2: 'PRODUCTION HOUSE',
      charter_dd_2: 'Tyler Media — Young PD (Executive Producer & Head of Tyler Media)',
      charter_dt_3: 'AUDITED REACH',
      charter_dd_3_sub: 'Subscribers',
      charter_dd_3_views: 'Verified 90-Day Views (Audited Q4 2026)',

      media_h2: 'Global Deep-Dive Broadcasts & Lounge Podcasts',
      media_sub:
        'Every dispatch below connects directly to live YouTube broadcasts with jump-to chapter timestamps and paired primary-source dossiers.',
      yt_subscribe_label: 'Subscribe on YouTube',
      tab_all: 'All Briefings',
      tab_main: 'Main Broadcast',
      tab_podcast: 'Lounge Podcast',
      tab_clip: 'Key Clips',
      briefing_key_points: 'EXECUTIVE SUMMARY · KEY TAKEAWAYS',
      btn_watch_now: 'Play Broadcast Now',
      btn_open_paired_dossier: 'Read Paired Dossier',

      dossier_h2: 'Primary-Source Intelligence Dossiers',
      dossier_sub:
        'Our open reading room housing the government filings, legislative texts, multilateral data, and MLA citations underpinning every broadcast.',
      filter_discipline: 'DISCIPLINE',
      filter_region: 'REGION',
      disc_all: 'All',
      disc_macro: 'Macro & Capital',
      disc_geo: 'Geopolitics',
      disc_tech: 'Tech & Energy',
      disc_history: 'History & Archives',
      reg_all: 'Global',
      reg_na: 'North America',
      reg_eume: 'Europe & ME',
      reg_asia: 'Asia & Korea',
      reg_south: 'Global South',

      panels_h2: 'Main Host, Global Panels & Editorial Masthead',
      panels_sub:
        'Regional specialists reading primary local-language sources across continents—offering multi-angle perspective beyond domestic headlines.',
      panels_row1_label: 'REGIONAL & DOMAIN PANELS',
      panels_row2_label: 'EDITORIAL & PRODUCTION LEADERSHIP',

      dispatch_kicker: 'WEEKLY INTELLIGENCE DISPATCH',
      dispatch_h2: 'Every Tuesday at 07:00 KST, the global shifts that matter—distilled into a 3-minute briefing.',
      dispatch_desc:
        'Three verified figures from the week’s broadcast, editorial desk notes, and direct links to newly published MLA primary-source dossiers—zero algorithmic noise.',
      newsletter_email_label: 'Email address',
      newsletter_placeholder: 'Enter your work or personal email (e.g., reader@domain.com)',
      newsletter_submit_btn: 'Subscribe Free →',
      dispatch_pipa_note:
        'Free · Weekly on Tuesdays · 1-click unsubscribe anytime. By subscribing, you consent to email collection for newsletter delivery.',
      dispatch_sample_btn: 'Preview Sample Tuesday Brief →',
      ig_title: 'Official 1BWS Instagram Broadcast Channel',
      ig_desc:
        'Receive 3-line briefings right after broadcast release, behind-the-scenes desk notes, live fact-check drops, and reader research polls.',
      ig_cta: 'Open Official Instagram Channel',

      press_h2: 'Official Press Releases & Press Kit',
      press_sub:
        'Official announcements, downloadable vector/PNG brand marks, high-resolution studio portraits, and bilingual media fact sheets for journalists.',
      press_full_kit_link: 'Full Media Kit (EN) ↗',
      press_kit_h3: '1BWS Official Brand & Press Kit',
      pk_item_1: 'Official Brand Marks (6 PNG & Vector SVG Variants)',
      pk_item_2: 'High-Resolution Host & Global Panel Studio Portraits',
      pk_item_3: 'Bilingual Media Kit & Copyable Official Boilerplate',
      press_kit_btn: 'Open Press Asset Downloads →',

      store_h2: '1BWS Curated Editions & Objects',
      store_sub:
        'Print monographs, heavyweight crewneck sweatshirts, debossed research diaries, and insulated flip-lid tumblers crafted for 1BWS readers.',
      store_header_cta: 'Join All-Editions Drop Alert →',

      part_h2: 'Editorial Submissions & Fellowships',
      part_sub:
        'Primary-source intelligence and regional expertise power One Big World Show. Our desk reviews submissions every Monday and Thursday.',
      desk1_sla: 'Reviewed Twice Weekly',
      desk1_h3: 'Reader Tips & Primary-Source Leads',
      desk1_desc:
        'Share under-reported global geopolitical, industrial, or policy shifts along with public primary-source links directly with our research desk.',
      desk1_b1: 'Legislative filings, EU Commission reports, and multilateral primary leads',
      desk1_b2: 'Confidential source handling (direct email guidance for sensitive files)',
      desk1_cta: 'Open Tips Desk →',
      desk2_sla: 'Reply within 5 Business Days',
      desk2_h3: 'Research Fellowships & Production Collaborations',
      desk2_desc:
        'We accept rolling applications from multilingual primary-source researchers, editorial motion designers, data journalists, and visiting panelists.',
      desk2_b1: 'Multilingual Research Fellows (EN / ZH / RU / AR / EU languages)',
      desk2_b2: 'Broadcast Editorial Motion Design & Documentary Production',
      desk2_cta: 'Apply to Fellowship Desk →',

      b2b_h2: 'Institutional & Brand Partnerships',
      b2b_sub:
        'Build enduring intellectual authority and executive brand narrative alongside Korea’s premier primary-source global journalism IP.',
      b2b_kpi_1: 'Global Knowledge Audience (YouTube)',
      b2b_kpi_2: 'Verified 90-Day Cumulative Views',
      b2b_kpi_3: 'Age 25–54 Core Business Decision-Makers',
      b2b_kpi_4: 'Deep-Dive Returning Viewer Retention',
      b2b_formats_kicker: 'COMMERCIAL PARTNERSHIP FORMATS',
      fmt_1_title: 'Branded Deep-Dive Documentary',
      fmt_1_desc:
        'Examine global industrial and technological themes where your organization’s real-world capability anchors a primary-source flagship episode.',
      fmt_2_title: 'Intelligence Dossier Underwriting',
      fmt_2_desc:
        'Co-publish authoritative research monographs and MLA-verified primary-source briefings tailored to strategic policy and market sectors.',
      fmt_3_title: 'Lounge Podcast & Live Forum',
      fmt_3_desc:
        'Underwrite multi-panel roundtable discussions, executive salons, and international conference sessions.',
      fmt_4_title: 'Editorial Segment & Advisory',
      fmt_4_desc:
        'Exclusive weekly dispatch sponsorships, integrated broadcast segments, and global narrative strategy.',
      fmt_cta: 'Inquire →',
      b2b_sla_label: 'EXECUTIVE DESK SLA · DEDICATED RESPONSE WITHIN 24 BUSINESS HOURS',
      b2b_cta_kit: 'Get 2026 Media Kit Instantly',
      b2b_cta_brief: 'Inquire About Brand Partnerships →',
      b2b_partners_label: 'SELECTED PAST BRAND & INSTITUTIONAL COLLABORATIONS',
      b2b_firewall:
        'Editorial Independence Standard: All commercial partnerships strictly uphold 1BWS Primary-Source Verification and clear sponsorship disclosure, operating independently from editorial news judgment.',

      footer_producer: 'Produced by Tyler Media',
      footer_colophon:
        'Main Host: Tyler Rasch · Executive Producer: Young PD. Independent primary-source journalism decoding global power, capital, and statecraft.',
      footer_channels_title: 'OFFICIAL CHANNELS',
      footer_governance_title: 'EDITORIAL GOVERNANCE',
      footer_ethics_desc:
        'One Big World Show adheres to strict primary-source cross-verification and transparent AI research assistance disclosure.',
      footer_ethics_btn: 'Editorial Standards & AI Disclosure Policy',

      drawer_copy_link: 'Copy Link',
      drawer_thesis_kicker: 'CORE THESIS',
      drawer_mla_heading: 'PRIMARY SOURCES · MLA VERIFIED CITATIONS',
      drawer_conv_kicker: 'NEXT STEP · CONTINUE BRIEFING',
      drawer_conv_h4: 'Receive primary-source dossiers like this every Tuesday morning.',
      drawer_conv_sub_btn: 'Subscribe Weekly',
      drawer_conv_watch: 'Watch Paired Broadcast →',
    },
  };

  /* ------------------------------------------------------------------------
     4. 8 100% REAL PLAYABLE @1BWS YOUTUBE EPISODES (VERIFIED LIVE)
     ------------------------------------------------------------------------ */
  const EPISODES = [
    {
      id: 'ep-1',
      roman: 'I',
      youtubeId: 'yQUmW4J4RgE',
      format: 'main',
      formatLabel: { ko: '심층 본편', en: 'MAIN BROADCAST' },
      date: '2026.10.19',
      duration: '20:23',
      views: { ko: '62.7만회', en: '627K Views' },
      accent: '#63B08A',
      metricTag: '$350B EXPOSURE',
      relatedDossierId: 'brief-1',
      title: {
        ko: '2026 미국 중간선거와 3,500억 달러 대미 투자 리스크 해부',
        en: "The 2026 U.S. Midterms & Korea's $350B Investment Exposure",
      },
      summary: {
        ko: [
          '미 상·하원 의석 구도 변화가 관세 권한과 IRA·반도체법 보조금 집행에 미치는 입법 구조 해부.',
          '한국 대기업 3,500억 달러 규모 대미 직접투자의 세액공제·공급망 리스크를 의회 법안 원문으로 교차 검증.',
          '행정명령과 의회 예산통제권 사이의 충돌이 향후 2년 글로벌 통상 질서를 어떻게 재편하는지 분석.',
        ],
        en: [
          'Maps how U.S. House and Senate control alters tariff authority, IRA incentives, and CHIPS Act disbursements.',
          'Cross-checks Korea’s $350B U.S. direct investment exposure directly against congressional statutory text.',
          'Explains the clash between executive orders and congressional appropriations over the next 24 months.',
        ],
      },
      keywords: {
        ko: ['미국 중간선거', '3,500억 달러 투자', 'IRA · 관세', '의회 예산권'],
        en: ['U.S. Midterms', '$350B FDI', 'Tariffs & IRA', 'Congress'],
      },
      chapters: [
        { time: '00:00', sec: 0, ko: '중간선거와 한국 경제', en: 'Midterms & Korea' },
        { time: '05:40', sec: 340, ko: '3,500억 달러 투자 구조', en: '$350B FDI Structure' },
        { time: '12:15', sec: 735, ko: '의회 입법 시나리오', en: 'Legislative Scenarios' },
      ],
    },
    {
      id: 'ep-2',
      roman: 'II',
      youtubeId: 'dUWffWSGPwQ',
      format: 'main',
      formatLabel: { ko: '심층 본편', en: 'MAIN BROADCAST' },
      date: '2026.11.02',
      duration: '14:31',
      views: { ko: '45.2만회', en: '452K Views' },
      accent: '#E8762D',
      metricTag: 'MARITIME MRO',
      relatedDossierId: 'brief-2',
      title: {
        ko: '미중 해양 패권 재편과 두만강 항로 — 부산항·한국 조선 MRO의 전략적 전환',
        en: 'Tumen River Access, LOGINK & the Strategic Shift to Busan MRO',
      },
      summary: {
        ko: [
          '163년 만에 재부상한 두만강 하구 동해 출구권과 중국 물류 데이터 플랫폼 LOGINK의 전략적 함의.',
          '미 해군 군수지원함 정비(MRO)가 일본을 넘어 부산항과 한국 조선소로 확장되는 안보·산업적 배경.',
          '동북아 해상 물류 병목이 한국 조선·항만 인프라에 열어주는 구조적 기회와 리스크 점검.',
        ],
        en: [
          'Unpacks renewed Tumen River maritime access alongside China’s LOGINK logistics data platform.',
          'Examines why U.S. Navy maintenance, repair, and overhaul (MRO) is pivoting toward Busan and Korean shipyards.',
          'Assesses structural maritime opportunities and chokepoint risks for Northeast Asian shipping.',
        ],
      },
      keywords: {
        ko: ['두만강 항로', '부산항 MRO', 'LOGINK', '미 해군 조선'],
        en: ['Tumen River', 'Busan MRO', 'LOGINK', 'U.S. Navy'],
      },
      chapters: [
        { time: '00:00', sec: 0, ko: '두만강 바닷길의 역사', en: 'Tumen River History' },
        { time: '05:10', sec: 310, ko: 'LOGINK와 해양 데이터', en: 'LOGINK Data Grid' },
        { time: '09:45', sec: 585, ko: '부산항·한국 조선 MRO', en: 'Busan Naval MRO' },
      ],
    },
    {
      id: 'ep-3',
      roman: 'III',
      youtubeId: 'FTc8PGROh1I',
      format: 'main',
      formatLabel: { ko: '심층 본편', en: 'MAIN BROADCAST' },
      date: '2026.11.23',
      duration: '13:54',
      views: { ko: '11.5만회', en: '115K Views' },
      accent: '#63B08A',
      metricTag: 'AI STATECRAFT',
      relatedDossierId: 'brief-3',
      title: {
        ko: '미 빅테크의 AI 규제 요구와 딥시크 추격 — 글로벌 AI 패권의 모순',
        en: 'Big Tech’s AI Licensing Paradox & the DeepSeek R1 Challenge',
      },
      summary: {
        ko: [
          '최첨단 AI 기업 수장들이 정부 라이선스 규제를 요구하면서 동시에 1,000억 달러 이상 자금을 조달하는 이중 전략.',
          '저비용 오픈웨이트 모델(DeepSeek R1)이 미국 컴퓨팅·전력 중심 독점 해자에 던진 충격.',
          'AI 안전 규제가 공공 보호 장치인지 후발 주자 진입장벽(Regulatory Capture)인지 1차 청문회 기록으로 검증.',
        ],
        en: [
          'Dissects why frontier AI labs lobby for federal licensing while raising $100B+ in compute capital.',
          'Evaluates how open-weight efficiency breakthroughs (DeepSeek R1) challenge capital-intensive moats.',
          'Audits Senate hearing records to distinguish genuine AI safety from regulatory capture.',
        ],
      },
      keywords: {
        ko: ['AI 규제 포획', 'DeepSeek R1', '오픈AI · 앤트로픽', '컴퓨팅 패권'],
        en: ['AI Licensing', 'DeepSeek R1', 'Regulatory Capture', 'Compute'],
      },
      chapters: [
        { time: '00:00', sec: 0, ko: '규제 요구의 모순', en: 'The Licensing Paradox' },
        { time: '04:50', sec: 290, ko: '딥시크 R1 비용 충격', en: 'DeepSeek Cost Shock' },
        { time: '09:20', sec: 560, ko: '글로벌 AI 패권 구도', en: 'Global AI Power Map' },
      ],
    },
    {
      id: 'ep-4',
      roman: 'IV',
      youtubeId: '5QMDw0BuE-w',
      format: 'main',
      formatLabel: { ko: '심층 본편 · 새미 라샤드', en: 'MAIN · SAMMY RASHAD' },
      date: '2026.10.26',
      duration: '13:24',
      views: { ko: '7.1만회', en: '71K Views' },
      accent: '#E8762D',
      metricTag: '$150B GULF SHIFT',
      relatedDossierId: 'brief-4',
      title: {
        ko: '중동 1,500억 달러 자본 이동 — UAE의 이집트 라스 알히크마 매입과 오일머니 헤징',
        en: 'Gulf Sovereign Hedging: UAE’s $35B Ras El-Hekma Deal & Saudi AI Funds',
      },
      summary: {
        ko: [
          'UAE 국부펀드 ADQ의 이집트 지중해 연안 라스 알히크마 초기 350억 달러(총 1,500억 달러) 개발권 확보의 지정학적 셈법.',
          '호르무즈 해협 봉쇄 리스크와 청년 실업 압박에 대응하는 걸프 산유국들의 물리적·디지털 백도어 전략.',
          '단순 건설 수주를 넘어 한국 기업이 주목해야 할 중동 주권 자본의 장기 인프라 회랑 분석.',
        ],
        en: [
          'Analyzes UAE ADQ’s $35B upfront ($150B total) Ras El-Hekma Mediterranean corridor acquisition in Egypt.',
          'Explores how Gulf sovereigns hedge Hormuz chokepoints and youth demographics via physical & AI safe-havens.',
          'Identifies strategic infrastructure corridors for Korean firms beyond conventional EPC bidding.',
        ],
      },
      keywords: {
        ko: ['UAE ADQ', '라스 알히크마', '사우디 AI 펀드', '새미 라샤드'],
        en: ['UAE ADQ', 'Ras El-Hekma', 'Saudi AI Fund', 'MENA Capital'],
      },
      chapters: [
        { time: '00:00', sec: 0, ko: '47조 원 이집트 지중해 매입', en: '$35B Ras El-Hekma Deal' },
        { time: '05:15', sec: 315, ko: '호르무즈 리스크와 물리적 헤징', en: 'Hormuz Physical Hedge' },
        { time: '09:30', sec: 570, ko: '한국 기업의 중동 전략', en: 'Korea Strategic Takeaway' },
      ],
    },
    {
      id: 'ep-5',
      roman: 'V',
      youtubeId: 'HVZI09C3OBM',
      format: 'podcast',
      formatLabel: { ko: '라운지 팟캐스트', en: 'LOUNGE PODCAST' },
      date: '2026.11.19',
      duration: '47:17',
      views: { ko: '13.7만회', en: '137K Views' },
      accent: '#90D4B2',
      metricTag: 'WESTERN POPULISM',
      relatedDossierId: 'brief-1',
      title: {
        ko: '캐나다 앨버타 독립 주민투표와 프랑스 시위의 구조적 배경',
        en: 'Alberta’s Independence Referendum & the Roots of Unrest in France',
      },
      summary: {
        ko: [
          '캐나다 앨버타주 주민투표가 드러낸 자원 주권·연방 재정 이전 갈등의 본질.',
          '프랑스 도심 시위와 사회적 양극화 뒤에 놓인 재정·연금·국경 정책의 구조적 균열.',
          '서구 선진국 내부의 지역 분리주의와 포퓰리즘이 국제 통상 환경에 미치는 연쇄 파장.',
        ],
        en: [
          'Examines resource federalism and fiscal transfer resentment behind Alberta’s referendum debate.',
          'Traces fiscal, pension, and border pressures fueling urban unrest across France.',
          'Connects domestic polarization in G7 democracies to global trade and alliance stability.',
        ],
      },
      keywords: {
        ko: ['캐나다 앨버타', '프랑스 시위', '서구 포퓰리즘', '라운지 팟캐스트'],
        en: ['Alberta Referendum', 'France Unrest', 'G7 Politics', 'Podcast'],
      },
      chapters: [
        { time: '00:00', sec: 0, ko: '댓글 팩트체크와 오프닝', en: 'Fact-Check Opening' },
        { time: '12:30', sec: 750, ko: '앨버타 독립 투표 해부', en: 'Alberta Referendum' },
        { time: '28:00', sec: 1680, ko: '프랑스 시위의 구조적 원인', en: 'France Structural Unrest' },
      ],
    },
    {
      id: 'ep-6',
      roman: 'VI',
      youtubeId: 'DhkuI8DKGnQ',
      format: 'podcast',
      formatLabel: { ko: '라운지 팟캐스트', en: 'LOUNGE PODCAST' },
      date: '2026.11.26',
      duration: '42:17',
      views: { ko: '11.0만회', en: '110K Views' },
      accent: '#90D4B2',
      metricTag: 'AI SURVEILLANCE',
      relatedDossierId: 'brief-3',
      title: {
        ko: 'AI 감시 경제와 빅테크 안전 협약의 이면 — 소비자와 지갑에 미치는 파장',
        en: 'The AI Surveillance Economy & Big Tech’s Regulatory Paradox',
      },
      summary: {
        ko: [
          '동적 가격 책정(Dynamic Pricing)과 AI 소비자 데이터 결합이 1~2년 내 리테일 물가와 가계 지출을 바꾸는 메커니즘.',
          '백악관 AI 안전 협약 이면에서 가속화되는 국방·안보용 AI 조달 경쟁.',
          '개인 프라이버시와 기업 데이터 독점 사이에서 소비자와 정책 당국이 직면한 딜레마.',
        ],
        en: [
          'Explains how AI-driven dynamic pricing and consumer telemetry reshape everyday retail prices.',
          'Contrasts public AI safety pledges with accelerating defense and security AI procurement.',
          'Debates privacy boundaries as algorithmic pricing enters mass consumer markets.',
        ],
      },
      keywords: {
        ko: ['AI 동적 가격', '감시 자본주의', '빅테크 안보', '소비자 경제'],
        en: ['Dynamic Pricing', 'AI Economy', 'Privacy', 'Lounge Podcast'],
      },
      chapters: [
        { time: '00:00', sec: 0, ko: 'AI와 마트 가격표의 변화', en: 'AI Retail Pricing' },
        { time: '14:20', sec: 860, ko: '빅테크 안전 협약의 이면', en: 'Behind Safety Pledges' },
        { time: '29:10', sec: 1750, ko: '소비자·정책 대응 과제', en: 'Policy & Consumer Impact' },
      ],
    },
    {
      id: 'ep-7',
      roman: 'VII',
      youtubeId: 'AVkM51MLyXE',
      format: 'clip',
      formatLabel: { ko: '핵심 클립', en: 'KEY CLIP' },
      date: '2026.11.23',
      duration: '01:11',
      views: { ko: '2.8만회', en: '28K Views' },
      accent: '#63B08A',
      metricTag: 'KILL-SWITCH CLIP',
      relatedDossierId: 'brief-3',
      title: {
        ko: '미국 AI 킬스위치 논란, 중국이 웃는 이유',
        en: 'Why China Welcomes the U.S. AI Kill-Switch Debate',
      },
      summary: {
        ko: [
          '미국 내 반도체·AI 칩 원격 차단(Kill-Switch) 입법 논의가 글로벌 바이어들의 신뢰에 미치는 역효과.',
          '오픈웨이트 모델과 대체 공급망을 앞세운 중국 AI 생태계가 얻는 반사이익 핵심 요약.',
        ],
        en: [
          'Why U.S. chip kill-switch proposals trigger sovereignty concerns among third-country buyers.',
          'How open-weight Chinese AI ecosystems capitalize on Western export-control friction.',
        ],
      },
      keywords: {
        ko: ['AI 킬스위치', '반도체 수출통제', '핵심 클립'],
        en: ['AI Kill-Switch', 'Export Controls', 'Key Clip'],
      },
      chapters: [{ time: '00:00', sec: 0, ko: '1분 핵심 브리핑', en: '1-Min Key Clip' }],
    },
    {
      id: 'ep-8',
      roman: 'VIII',
      youtubeId: 'meKzesX4QRE',
      format: 'clip',
      formatLabel: { ko: '핵심 클립', en: 'KEY CLIP' },
      date: '2026.11.26',
      duration: '00:37',
      views: { ko: '9.5천회', en: '9.5K Views' },
      accent: '#E8762D',
      metricTag: 'US VS EU POLICY',
      relatedDossierId: 'brief-1',
      title: {
        ko: '미국과 EU 산업 정책, 근본부터 달라서 생기는 구조적 격차',
        en: 'Why U.S. & EU Industrial Policies Diverge at the Foundation',
      },
      summary: {
        ko: [
          '자본시장·연방 보조금 중심의 미국 산업정책과 단일시장 규제·조정 중심의 EU 모델 간 결정적 차이.',
          '글로벌 제조·테크 기업들이 대서양 양안에서 완전히 다른 투자 결정을 내리는 이유.',
        ],
        en: [
          'Contrasts U.S. capital-market federal subsidies with EU single-market regulatory coordination.',
          'Highlights why industrial leaders make divergent capex bets across the Atlantic.',
        ],
      },
      keywords: {
        ko: ['미국 산업정책', 'EU 단일시장', '핵심 클립'],
        en: ['Industrial Policy', 'US vs EU', 'Key Clip'],
      },
      chapters: [{ time: '00:00', sec: 0, ko: '핵심 37초 요약', en: '37-Sec Summary' }],
    },
  ];

  /* ------------------------------------------------------------------------
     5. HERO LIVING LEAD DISPATCH PILLARS (4 INTERACTIVE EDITORIAL VIEWS)
     ------------------------------------------------------------------------ */
  const HERO_PILLARS = {
    realpolitik: {
      episodeId: 'ep-1',
      dossierId: 'brief-1',
      issue: 'LEAD DISPATCH · ISSUE 2026-44',
      cat: { ko: 'STATECRAFT & TRADE', en: 'STATECRAFT & TRADE' },
      statA: { val: '$350B', lbl: { ko: '대미 투자 노출', en: 'U.S. FDI Exposure' } },
      statB: { val: '62.7만', lbl: { ko: '본편 누적 조회', en: 'Verified Views' } },
      statC: { val: '20:23', lbl: { ko: '심층 분석 러닝타임', en: 'Deep-Dive Runtime' } },
      title: {
        ko: '2026 미국 중간선거와 3,500억 달러 대미 투자 리스크 해부',
        en: "The 2026 U.S. Midterms & Korea's $350B Investment Exposure",
      },
      desc: {
        ko: '의회 권력 지형 변화가 한국 대미 직접투자, 관세 구조, 그리고 IRA·반도체 보조금 집행에 미치는 구조적 파장을 1차 법안 사료로 해독합니다.',
        en: 'How congressional shifts alter U.S. tariff authority, IRA credits, and $350B in Korean direct investment—audited directly from legislative texts.',
      },
    },
    maritime: {
      episodeId: 'ep-2',
      dossierId: 'brief-2',
      issue: 'MARITIME DESK · ISSUE 2026-45',
      cat: { ko: 'MARITIME & SECURITY', en: 'MARITIME & SECURITY' },
      statA: { val: '163 YRS', lbl: { ko: '두만강 항로 재부상', en: 'Tumen Access Shift' } },
      statB: { val: '45.2만', lbl: { ko: '본편 누적 조회', en: 'Verified Views' } },
      statC: { val: '14:31', lbl: { ko: '심층 분석 러닝타임', en: 'Deep-Dive Runtime' } },
      title: {
        ko: '두만강 항로와 LOGINK — 미 해군 함정이 부산항·한국 조선소로 몰리는 이유',
        en: 'Tumen River Access, LOGINK & the Strategic Shift to Busan MRO',
      },
      desc: {
        ko: '동북아 해상 물류 데이터 패권과 미 해군 MRO 정비 거점 재편이 한국 조선·항만 산업에 열어주는 전략적 전환점을 추적합니다.',
        en: 'Tracking Northeast Asian maritime data corridors and why U.S. Navy maintenance and overhaul is pivoting toward Busan and Korean shipyards.',
      },
    },
    ai: {
      episodeId: 'ep-3',
      dossierId: 'brief-3',
      issue: 'TECH & GRID · ISSUE 2026-47',
      cat: { ko: 'AI & ENERGY STATECRAFT', en: 'AI & ENERGY STATECRAFT' },
      statA: { val: '$100B+', lbl: { ko: '프런티어 자본 투입', en: 'Frontier Capex' } },
      statB: { val: '11.5만', lbl: { ko: '본편 누적 조회', en: 'Verified Views' } },
      statC: { val: '13:54', lbl: { ko: '심층 분석 러닝타임', en: 'Deep-Dive Runtime' } },
      title: {
        ko: '미 빅테크의 AI 규제 요구와 딥시크 추격 — 글로벌 AI 패권의 모순',
        en: 'Big Tech’s AI Licensing Paradox & the DeepSeek R1 Challenge',
      },
      desc: {
        ko: '스스로 규제를 요구하며 천문학적 인프라 자금을 끌어모으는 미국 빅테크의 이중 전략과 오픈웨이트 진영의 반격을 분석합니다.',
        en: 'Why frontier AI labs lobby for federal licensing while deploying $100B+ in compute—and how DeepSeek R1 disrupts capital moats.',
      },
    },
    mena: {
      episodeId: 'ep-4',
      dossierId: 'brief-4',
      issue: 'MENA CAPITAL · ISSUE 2026-43',
      cat: { ko: 'SOVEREIGN CAPITAL', en: 'SOVEREIGN CAPITAL' },
      statA: { val: '$150B', lbl: { ko: '중동 장기 자본 이동', en: 'Long-Term Capital' } },
      statB: { val: '$35B', lbl: { ko: 'UAE 초기 직접 투자', en: 'ADQ Upfront Deal' } },
      statC: { val: '13:24', lbl: { ko: '새미 라샤드 심층 분석', en: 'Sammy Rashad Brief' } },
      title: {
        ko: '중동 1,500억 달러 자본 이동 — UAE의 이집트 라스 알히크마 매입과 오일머니 헤징',
        en: 'Gulf Sovereign Hedging: UAE’s $35B Ras El-Hekma Deal & Saudi AI Funds',
      },
      desc: {
        ko: '새미 라샤드 패널과 함께 호르무즈 리스크를 넘어 지중해 연안과 AI 인프라로 이동하는 중동 국부펀드의 국가 생존 전략을 해부합니다.',
        en: 'With Sammy Rashad: decoding how Gulf sovereign wealth funds hedge chokepoint risks through Mediterranean corridors and $40B AI funds.',
      },
    },
  };

  /* ------------------------------------------------------------------------
     6. VERIFIED PRIMARY-SOURCE DOSSIERS (WITH FIXED CBDC SCHEMATIC & REGION PARITY)
     ------------------------------------------------------------------------ */
  const STATIC_DOSSIERS = [
    {
      id: 'brief-1',
      code: 'DOSSIER NO. 2026-44',
      topic: 'macro',
      tagClass: 'cat-macro',
      topicLabel: { ko: '거시경제 · 자본시장', en: 'Macroeconomics & Capital' },
      region: 'north-america',
      regionShort: 'na',
      regionLabel: { ko: '북미 (North America)', en: 'North America' },
      date: '2026.10.19',
      readTime: '9 MIN READ',
      linkedEpisodeId: 'ep-1',
      hasCbdcSchematic: true,
      title: {
        ko: '미국 통상·통화 전략의 이중축: 3,500억 달러 대미 투자 리스크와 달러 스테이블코인(T-Bills) vs 소매 CBDC 구조 비교',
        en: 'Dual Axes of U.S. Economic Statecraft: $350B FDI Exposure & Regulated T-Bill Stablecoins vs. Retail CBDC',
      },
      thesis: {
        ko: '미국은 연방 차원의 소매 CBDC 도입을 입법으로 제한하는 대신, 100% 단기 국채(T-Bills) 준비금을 의무화한 민간 달러 스테이블코인을 통해 글로벌 달러 수요를 재흡수하고 있으며, 중간선거 이후 의회 예산권 재편은 한국 기업의 대미 투자 세제 구조를 직접 좌우한다.',
        en: 'Rather than launching a state-run retail CBDC, Washington channels global dollar demand through 1:1 T-Bill-backed private stablecoins—while post-midterm congressional appropriations directly govern tax credits tied to Korea’s $350B U.S. FDI.',
      },
      summary: {
        ko: '미 재무부 차입자문위원회(TBAC) 보고서, 미 의회 통상·스테이블코인 법안, 한국은행 금융안정 모니터링 자료를 대조해 민간 준비금 흡수 구조와 소매 CBDC의 결정적 차이를 도식화했습니다.',
        en: 'Cross-examining U.S. Treasury TBAC filings, congressional legislative texts, and Bank of Korea monitoring to contrast T-Bill stablecoin rails against retail CBDC frameworks.',
      },
      bodyHtml: {
        ko: `
          <h4>1. 중간선거 이후 의회 예산통제권과 3,500억 달러 대미 투자</h4>
          <p>대통령 행정명령으로 발동되는 관세 조치와 달리, IRA 첨단제조생산세액공제(AMPC) 및 CHIPS 법안의 세제·보조금 조건 변경은 의회 입법 권한에 속합니다. 한국 배터리·반도체·자동차 공급망 기업들은 연방 보조금 집행 일정과 원산지(FEOC) 규정 강화 시나리오를 법안 조항별로 점검해야 합니다.</p>
          <h4>2. 왜 미국은 소매 CBDC가 아닌 민간 T-Bill 스테이블코인을 선택했는가</h4>
          <p>중앙은행이 개인에게 직접 계좌를 발급하는 소매 CBDC는 위기 시 시중은행 예금이 중앙은행으로 급속 이탈하는 금융중개 약화(Disintermediation)와 프라이버시 감시 논란을 초래합니다. 반면 1:1 초단기 미 국채(T-Bills) 준비금을 강제한 규제 스테이블코인은 시중은행 체계를 보존하면서도 전 세계 신흥국 달러 수요를 미국 재무부 단기채 매입으로 직결시킵니다.</p>
          <h4>3. 한국 자본시장과 외환 당국에 대한 시사점</h4>
          <p>달러 스테이블코인 결제망이 무역·해외송금 영역으로 확산될수록 한국은행의 외환 유출입 모니터링과 원화 기반 기관용 결제 인프라 고도화가 핵심 정책 과제로 부상합니다.</p>
        `,
        en: `
          <h4>1. Congressional Appropriations & Korea's $350B U.S. FDI</h4>
          <p>While executive orders can rapidly shift tariff schedules, altering IRA Advanced Manufacturing Production Credits (AMPC) and CHIPS Act disbursements requires congressional statutory action. Korean battery, semiconductor, and automotive leaders must track committee-level Foreign Entity of Concern (FEOC) revisions.</p>
          <h4>2. Why Washington Favors Regulated T-Bill Stablecoins Over Retail CBDC</h4>
          <p>A direct-to-consumer retail CBDC raises commercial bank disintermediation risks during stress events alongside intense civil-liberties resistance in Congress. By contrast, regulated private stablecoins backed 1:1 by short-dated U.S. Treasury Bills preserve commercial banking while converting global dollar demand directly into sovereign debt absorption.</p>
          <h4>3. Spillover Implications for Korea's FX & Monetary Policy</h4>
          <p>As dollar stablecoin rails scale across cross-border trade settlement, the Bank of Korea faces heightened urgency around wholesale digital settlement architecture and cross-border capital-flow monitoring.</p>
        `,
      },
      mlaSources: [
        'U.S. Department of the Treasury, Treasury Borrowing Advisory Committee (TBAC). "Digital Money & Short-Dated Treasury Demand." Quarterly Refunding Presentation, 2025.',
        'U.S. Congress. "Guiding and Establishing National Innovation for U.S. Stablecoins (GENIUS) Act" & "CBDC Anti-Surveillance State Act." 119th Congress, Congress.gov.',
        'Bank of Korea. "Financial Stability Report: Cross-Border Digital Assets & FX Flows." BOK, 2026.',
      ],
    },
    {
      id: 'brief-2',
      code: 'DOSSIER NO. 2026-45',
      topic: 'geopolitics',
      tagClass: 'cat-geo',
      topicLabel: { ko: '지정학 · 외교안보', en: 'Geopolitics & Statecraft' },
      region: 'asia-korea',
      regionShort: 'asia',
      regionLabel: { ko: '아시아 · 한국 (Asia & Korea)', en: 'Asia & Korea' },
      date: '2026.11.02',
      readTime: '8 MIN READ',
      linkedEpisodeId: 'ep-2',
      title: {
        ko: '두만강 동해 출구권, 중국 LOGINK, 그리고 미 해군 부산항·한국 조선 MRO 피벗',
        en: 'Tumen River Access, China’s LOGINK & the U.S. Navy Pivot to Busan MRO',
      },
      thesis: {
        ko: '중·러 두만강 하구 항행 논의와 중국 국가물류플랫폼(LOGINK)의 글로벌 항만 데이터 확장에 맞서, 미국은 인도·태평양 해군 정비(MRO) 병목을 해소하기 위해 한국 조선소와 부산항을 핵심 동맹 정비 거점으로 편입하고 있다.',
        en: 'As Sino-Russian Tumen River navigation talks and China’s LOGINK logistics network expand maritime leverage, Washington is integrating Korean shipyards and Busan Port as vital Indo-Pacific naval MRO hubs.',
      },
      summary: {
        ko: '미 의회조사국(CRS) 해군 조선 역량 보고서, 미-중 경제안보검토위원회(USCC) LOGINK 분석서, 미 해군 해상수송사령부(MSC) 정비 계약 공고를 교차 검증했습니다.',
        en: 'Auditing CRS naval shipbuilding assessments, USCC reports on LOGINK port telemetry, and U.S. Military Sealift Command (MSC) repair awards in Korea.',
      },
      bodyHtml: {
        ko: `
          <h4>1. 163년 만의 두만강 항로 논의가 갖는 지정학적 의미</h4>
          <p>1860년 베이징 조약 이후 동해 직접 출구를 상실한 중국 동북 3성에게 두만강 하구 준설 및 항행권 확보는 물류비 절감을 넘어 동해권 전략적 투사 능력을 의미합니다.</p>
          <h4>2. 물리적 항만을 넘어선 물류 데이터 패권(LOGINK)</h4>
          <p>미 의회 USCC 보고서가 경고하듯, 글로벌 항만 터미널 운영 소프트웨어와 화물 추적 표준을 장악하면 평시 공급망 가시성과 유사시 전략물자 수송 경로까지 파악할 수 있습니다.</p>
          <h4>3. 미 해군 MRO 병목과 한국 조선·부산항의 기회</h4>
          <p>미국 본토 조선소의 노후화와 도크 적체로 미 해군 함정 가동률이 하락하면서, 세계 최고 수준의 상선·특수선 건조 및 정비 역량을 갖춘 한국 조선소와의 MSRA(함정정비협약) 체결 및 실전 MRO 수주가 새로운 한미 안보·산업 축으로 부상했습니다.</p>
        `,
        en: `
          <h4>1. The Geopolitics of Tumen River Maritime Access</h4>
          <p>Lacking direct Sea of Japan / East Sea access since the 1860 Convention of Peking, dredging and navigation access along the lower Tumen River represents both an economic corridor for Northeast China and a strategic maritime shift.</p>
          <h4>2. Port Telemetry & LOGINK</h4>
          <p>As documented by the U.S.-China Economic and Security Review Commission (USCC), control over port management data standards provides granular visibility into dual-use logistics chains.</p>
          <h4>3. U.S. Naval MRO Bottlenecks & Korean Shipyards</h4>
          <p>With U.S. domestic dry-docks facing multi-year maintenance backlogs, Master Ship Repair Agreements (MSRA) and active U.S. Navy MRO awards to Korean yards position Busan and Korea’s shipbuilding cluster as indispensable allied infrastructure.</p>
        `,
      },
      mlaSources: [
        'U.S.-China Economic and Security Review Commission (USCC). "LOGINK: Risks from China’s Promotion of a Global Logistics Management Platform." Issue Brief, 2022–2025.',
        'Congressional Research Service (CRS). "Navy Force Structure and Shipbuilding Plans: Background and Issues for Congress." RL32665, 2025.',
        'U.S. Navy Military Sealift Command (MSC). "Master Ship Repair Agreement (MSRA) & Indo-Pacific MRO Contract Notices." SAM.gov, 2025–2026.',
      ],
    },
    {
      id: 'brief-3',
      code: 'DOSSIER NO. 2026-47',
      topic: 'tech',
      tagClass: 'cat-tech',
      topicLabel: { ko: '기술 · 에너지 공급망', en: 'Tech & Energy Grids' },
      region: 'north-america',
      regionShort: 'na',
      regionLabel: { ko: '북미 (North America)', en: 'North America' },
      date: '2026.11.23',
      readTime: '8 MIN READ',
      linkedEpisodeId: 'ep-3',
      title: {
        ko: 'AI 라이선스 규제 포획 논란, DeepSeek R1 비용 충격, 그리고 데이터센터 전력망 병목',
        en: 'AI Regulatory Capture, the DeepSeek R1 Cost Shock & Power-Grid Bottlenecks',
      },
      thesis: {
        ko: '미국 빅테크의 AI 안전 규제 요구는 천문학적 연산·전력 인프라를 선점한 선도 기업의 진입장벽으로 작동할 위험을 안고 있으며, 중국 오픈웨이트 모델의 알고리즘 효율화는 자본 독점 공식을 정면으로 흔들고 있다.',
        en: 'Frontier AI licensing proposals risk entrenching capital-heavy incumbents, while open-weight algorithmic efficiency breakthroughs directly challenge compute-only moats.',
      },
      summary: {
        ko: '미 상원 AI 청문회 속기록, DeepSeek-R1 기술 논문(arXiv), 국제에너지기구(IEA) 데이터센터 전력 수요 전망을 바탕으로 AI 패권 경쟁의 실체를 정리했습니다.',
        en: 'Synthesizing U.S. Senate AI hearing transcripts, the DeepSeek-R1 technical paper, and IEA data-center power forecasts.',
      },
      bodyHtml: {
        ko: `
          <h4>1. 규제 요구와 1,000억 달러 자본 조달의 이중주</h4>
          <p>프런티어 AI 연구소들이 연방 라이선스 제도를 제안하는 동시에 초대형 데이터센터 투자를 가속화하는 현상은, 안전 기준이 곧 중소·오픈소스 진영의 컴퓨팅 접근을 제한하는 '규제 포획(Regulatory Capture)'으로 이어질 수 있다는 학계와 산업계의 경고를 불러왔습니다.</p>
          <h4>2. DeepSeek R1과 알고리즘 효율화 충격</h4>
          <p>최첨단 GPU 수출 통제 환경에서도 강화학습과 모델 증류(Distillation)를 결합해 추론 성능을 끌어올린 오픈웨이트 모델의 등장은, 향후 AI 경쟁의 승부처가 단순 칩 물량에서 소프트웨어 효율성과 전력 인프라로 다변화됨을 보여줍니다.</p>
          <h4>3. AI 감시 경제와 동적 가격 책정의 생활 파장</h4>
          <p>소비자 행동 데이터와 실시간 가격 알고리즘이 결합되면서, AI 기술 패권은 더 이상 연구실 의제가 아니라 가계의 마트 장바구니 물가와 개인 프라이버시 문제로 직결되고 있습니다.</p>
        `,
        en: `
          <h4>1. Licensing Lobbying vs. $100B+ Capital Deployment</h4>
          <p>When leading AI labs simultaneously advocate federal compute thresholds and raise historic infrastructure capital, policy scholars warn that compliance barriers can entrench incumbents against open-source challengers.</p>
          <h4>2. DeepSeek R1 & Algorithmic Efficiency</h4>
          <p>Demonstrating frontier-grade reasoning via reinforcement learning and distillation under chip export restrictions signals that compute scale alone is no longer an impenetrable moat.</p>
          <h4>3. From Compute Grids to Consumer Pricing</h4>
          <p>As algorithmic dynamic pricing enters everyday retail, AI governance shifts from abstract existential risk to household affordability and consumer privacy.</p>
        `,
      },
      mlaSources: [
        'U.S. Senate Committee on the Judiciary. "Oversight of A.I.: Rules for Artificial Intelligence." Hearing Transcripts, Congress.gov.',
        'DeepSeek-AI. "DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning." arXiv:2501.12948, 2025.',
        'International Energy Agency (IEA). "Electricity 2025: Data Centres and AI Demand Projections." IEA Publications, 2025.',
      ],
    },
    {
      id: 'brief-4',
      code: 'DOSSIER NO. 2026-43',
      topic: 'geopolitics',
      tagClass: 'cat-geo',
      topicLabel: { ko: '지정학 · 외교안보', en: 'Geopolitics & Statecraft' },
      region: 'europe-me',
      regionShort: 'eume',
      regionLabel: { ko: '유럽 · 중동 (Europe & ME)', en: 'Europe & Middle East' },
      date: '2026.10.26',
      readTime: '7 MIN READ',
      linkedEpisodeId: 'ep-4',
      title: {
        ko: '걸프 산유국 1,500억 달러 자본 헤징: UAE 라스 알히크마 매입과 사우디 AI 국부펀드',
        en: 'Gulf Sovereign Hedging: UAE’s $35B Ras El-Hekma Corridor & Saudi AI Capital',
      },
      thesis: {
        ko: 'UAE의 이집트 지중해 연안 라스 알히크마 개발권 확보(초기 350억 달러)와 사우디의 400억 달러 AI 펀드는 단순 부동산·테크 투자가 아니라, 호르무즈 해협 봉쇄 위기와 탈석유 전환에 대비한 물리적·디지털 국가 생존 백도어다.',
        en: 'UAE’s $35B Ras El-Hekma acquisition and Saudi Arabia’s $40B AI fund are not mere asset allocations—they are physical and digital sovereign hedges against Hormuz vulnerability and post-oil transition.',
      },
      summary: {
        ko: '아부다비 국부펀드(ADQ) 공식 공시, 이집트 내각 개발 협약 발표문, IMF 중동·중앙아시아 경제전망 데이터를 기반으로 새미 라샤드 패널과 공동 정리했습니다.',
        en: 'Compiled with Sammy Rashad using Abu Dhabi ADQ filings, Egyptian Cabinet announcements, and IMF MENA economic outlooks.',
      },
      bodyHtml: {
        ko: `
          <h4>1. 350억 달러 초기 투입, 총 1,500억 달러 지중해 교두보</h4>
          <p>아부다비 국부펀드 ADQ가 이집트 북부 지중해 연안 라스 알히크마 개발권을 확보한 거래는 이집트 역사상 최대 규모의 단일 외국인 직접투자입니다. 이는 UAE가 페르시아만·호르무즈 해협 리스크에서 벗어난 지중해 직결 물류·관광·금융 거점을 확보했음을 의미합니다.</p>
          <h4>2. 청년 실업 압박과 디지털 세이프하우스</h4>
          <p>사우디아라비아 전체 인구의 60% 이상을 차지하는 30세 미만 청년층을 위한 양질의 일자리 창출은 체제 안정의 핵심 변수입니다. 400억 달러 규모의 AI 펀드와 데이터센터 유치는 석유 이후 세대를 위한 주권 자산 전환입니다.</p>
          <h4>3. 한국 기업을 위한 전략적 시사점</h4>
          <p>제2의 중동 특수는 과거의 단순 도급 건설이 아닙니다. 중동 국부펀드가 구축하는 인프라·에너지·AI 회랑 내부에 기술과 운영 파트너십을 결합하는 장기 지분·플랫폼 전략이 요구됩니다.</p>
        `,
        en: `
          <h4>1. A $35B Upfront Mediterranean Foothold</h4>
          <p>ADQ’s landmark Ras El-Hekma agreement represents the largest single foreign direct investment in Egypt’s modern history—giving the UAE a direct Mediterranean logistics, tourism, and financial corridor outside the Strait of Hormuz.</p>
          <h4>2. Youth Demographics & Digital Safe-Havens</h4>
          <p>With over 60% of Saudi Arabia’s population under age 30, Vision 2030’s $40B AI investment push is fundamentally a socioeconomic stability strategy for the post-hydrocarbon era.</p>
          <h4>3. Strategic Implications for Korean Enterprise</h4>
          <p>Winning in the new Gulf requires moving beyond one-off EPC contracting toward joint-venture technology, grid infrastructure, and long-term operational corridors alongside sovereign funds.</p>
        `,
      },
      mlaSources: [
        'ADQ (Abu Dhabi Developmental Holding Company). "ADQ-Led Consortium to Invest USD 35 Billion in Egypt to Develop Ras El-Hekma." Official Press Release, Feb. 2024.',
        'International Monetary Fund (IMF). "Regional Economic Outlook: Middle East and Central Asia." IMF Publications, 2025–2026.',
        'Public Investment Fund (PIF). "Annual Report & Vision 2030 Strategic Sectors." Kingdom of Saudi Arabia, 2025.',
      ],
    },
  ];

  /* ------------------------------------------------------------------------
     7. MASTHEAD & PANELS (UNIFIED "MAIN HOST" + SEPARATED LEADERSHIP BAND)
     ------------------------------------------------------------------------ */
  const MAIN_HOST = {
    name: { ko: '타일러 라쉬', en: 'Tyler Rasch' },
    nameSub: 'TYLER RASCH',
    role: { ko: '메인 호스트 · MAIN HOST', en: 'MAIN HOST' },
    photo: '/1BWS-6/assets/host-tyler.jpg',
    summary: {
      ko: '시카고대학교 국제학 학사와 서울대학교 외교학 석사를 바탕으로, 한국과 글로벌 사회를 잇는 원빅월드쇼(1BWS)의 메인 호스트. 복잡한 국제 정치·경제·기후 의제를 1차 사료와 균형 잡힌 질문으로 풀어냅니다.',
      en: 'Main Host of One Big World Show (1BWS). Educated in International Studies at the University of Chicago and Diplomacy at Seoul National University, bridging global primary sources and clear public discourse.',
    },
    creds: [
      {
        kicker: 'EDUCATION & POLICY',
        ko: '시카고대학교 국제학 학사 · 서울대학교 대학원 외교학 석사',
        en: 'B.A. International Studies (University of Chicago) · M.A. Diplomacy (Seoul National University)',
      },
      {
        kicker: 'BROADCAST & EDITORIAL',
        ko: '원빅월드쇼(1BWS) 메인 호스트 · JTBC·tvN 주요 교양·시사 프로그램 출연',
        en: 'Main Host, One Big World Show · Featured across major Korean broadcasters (JTBC, tvN)',
      },
      {
        kicker: 'ESG & SUSTAINABILITY',
        ko: 'WWF(세계자연기금) 한국본부 홍보대사 · 친환경 출판·기후 위기 커뮤니케이션 활동',
        en: 'WWF-Korea Ambassador · Climate communication & sustainable publishing advocate',
      },
    ],
  };

  const REGIONAL_PANELS = [
    {
      id: 'sujan',
      tag: 'PANEL I · SOUTH ASIA',
      name: { ko: '수잔 샤키아', en: 'Sujan Shakya' },
      nameSub: 'SUJAN SHAKYA',
      domain: { ko: '남아시아 · 인도 공급망 · 글로벌 사우스', en: 'South Asia · India Supply Chains · Global South' },
      photo: '/1BWS-6/assets/cast-sujan.jpg',
      photoPos: 'center 14%',
      shortBio: {
        ko: '네팔 출신 글로벌 비즈니스 전문가로, 인도·남아시아 제조업 전환과 인구 구조 변화, 글로벌 사우스의 산업 인프라 현실을 현지 시각으로 해독합니다.',
        en: 'Nepal-born international business specialist analyzing South Asian manufacturing shifts, demographic dividends, and Global South infrastructure realities.',
      },
      expandedBullets: {
        ko: [
          '단국대학교 도시계획·부동산학 전공 및 한국-남아시아 비즈니스·공공 교류 자문',
          '인도 ‘제2의 중국’ 제조업 함정, 히말라야 지정학 및 신흥국 공급망 현지 리서치',
          '주한 네팔 커뮤니티 및 아시아 개발 협력 포럼 연사·모더레이터',
        ],
        en: [
          'Urban Planning & Real Estate (Dankook Univ.); Korea–South Asia cross-border business advisor',
          'Specializes in India’s manufacturing bottlenecks, Himalayan geopolitics, and emerging-market trade',
          'Frequent speaker and moderator across Asia development and diaspora forums',
        ],
      },
      repEpId: 'ep-1',
    },
    {
      id: 'samy',
      tag: 'PANEL II · MENA',
      name: { ko: '새미 라샤드', en: 'Sammy Rashad' },
      nameSub: 'SAMMY RASHAD',
      domain: { ko: '중동 · 북아프리카 (MENA) · 국부펀드', en: 'Middle East & North Africa · Sovereign Capital' },
      photo: '/1BWS-6/assets/cast-samy.jpg',
      photoPos: 'center 14%',
      shortBio: {
        ko: '이집트 카이로 아인샴스대 한국어과 출신으로 서울대 대학원에서 국어학을 수학. 아랍어 1차 사료와 현지 맥락으로 중동 국부펀드와 해협 안보를 해부합니다.',
        en: 'Educated at Ain Shams University (Cairo) and Seoul National University. Reads Arabic primary sources directly to unpack Gulf sovereign capital and MENA security.',
      },
      expandedBullets: {
        ko: [
          '이집트 아인샴스대학교 한국어과 졸업 · 서울대학교 대학원 국어학 석사 과정',
          'UAE·사우디 국부펀드 자본 이동, 수에즈·호르무즈 해협 안보 및 중동 외교 전문 해설',
          '주요 중동 이슈 방송·포럼 스페셜 프리젠터 및 아랍권 미디어 자문',
        ],
        en: [
          'B.A. Korean Studies (Ain Shams Univ., Cairo) · Graduate studies at Seoul National University',
          'Deep expertise in UAE/Saudi sovereign funds, Suez & Hormuz maritime security, and Arab diplomacy',
          'Special presenter on 1BWS MENA capital dispatches and regional corporate advisor',
        ],
      },
      repEpId: 'ep-4',
    },
    {
      id: 'irina',
      tag: 'PANEL III · EURASIA',
      name: { ko: '이리나 코르군 박사', en: 'Dr. Irina Korgun' },
      nameSub: 'DR. IRINA KORGUN',
      domain: { ko: '유라시아 · 국제정치경제 · 에너지', en: 'Eurasia · Global Political Economy · Energy' },
      photo: '/1BWS-6/assets/cast-irina.jpg',
      photoPos: 'center 6%',
      shortBio: {
        ko: '상트페테르부르크 국립대 세계경제학 박사 및 러시아 과학아카데미(RAS) 아시아센터장 대행 출신. 유라시아 자본·제재·에너지 리스크를 학술적 엄밀함으로 해석합니다.',
        en: 'Ph.D. in World Economy (St. Petersburg State Univ.) and former Acting Director of the Center for Asian Studies (RAS). Analyzes Eurasian sanctions, trade, and energy.',
      },
      expandedBullets: {
        ko: [
          '상트페테르부르크 국립대학교 세계경제학 박사(Ph.D.) · 전 세계은행(World Bank) 연구 참여',
          '러시아 과학아카데미(RAS) 경제연구소 아시아전략센터장 대행 역임',
          '동북아 통상·대러 제재·유라시아 공급망 및 에너지 안보 전문 연구자',
        ],
        en: [
          'Ph.D. in World Economy (St. Petersburg State University); former World Bank research contributor',
          'Former Acting Head, Center for Asian Strategy, Institute of Economics (Russian Academy of Sciences)',
          'Specialist in Eurasian sanctions, Northeast Asian trade architecture, and energy security',
        ],
      },
      repEpId: 'ep-2',
    },
  ];

  const LEADERSHIP_MASTHEAD = {
    name: { ko: '영 PD', en: 'Young PD' },
    role: { ko: 'EXECUTIVE PRODUCER & HEAD OF TYLER MEDIA', en: 'EXECUTIVE PRODUCER & HEAD OF TYLER MEDIA' },
    photo: '/1BWS-6/assets/cast-young.jpg',
    bio: {
      ko: '원빅월드쇼(1BWS) 총괄 프로듀서이자 타일러 미디어 본부장. 채널 에디토리얼 아키텍처, 1차 사료 검증·AI 리서치 제작 시스템, 그리고 국내외 기관·기업 브랜드 파트너십을 총괄합니다.',
      en: 'Executive Producer of One Big World Show and Head of Tyler Media. Leads editorial architecture, primary-source and AI-assisted production workflows, and global institutional & brand partnerships.',
    },
    remits: {
      ko: ['에디토리얼 디렉션', '1차 사료 검증 시스템', '기관·브랜드 파트너십 총괄'],
      en: ['Editorial Direction', 'Primary-Source Systems', 'Institutional & Brand Partnerships'],
    },
  };

  /* ------------------------------------------------------------------------
     8. CURATED EDITIONS (4 REAL STUDIO SKUS — DROP ALERT WAITLIST + SPECS)
     ------------------------------------------------------------------------ */
  const STORE_ITEMS = [
    {
      id: 'sku-report',
      badge: { text: 'PRINT MONOGRAPH', cls: 'badge-forest' },
      category: { ko: 'EDITION 01 · PRINT REPORT', en: 'EDITION 01 · PRINT REPORT' },
      title: { ko: '1BWS 에디토리얼 리포트 (Vol. 01)', en: '1BWS Editorial Report (Vol. 01)' },
      desc: {
        ko: '매트한 한국형 단행본 물성에 1차 사료 인포그래픽과 지정학·거시경제 핵심 도시에를 집대성한 공식 인쇄 리포트.',
        en: 'Matte Korean-bound softcover monograph compiling flagship geopolitical & macroeconomic dossiers and primary-source infographics.',
      },
      price: '₩38,000',
      img: '/1BWS-6/assets/store-1-report.jpg',
      specs: {
        ko: [
          ['판형 · 제본', '152 × 225mm · 매트 소프트커버 무선제본'],
          ['분량 · 용지', '240p · 미색 모조 100g (눈부심 저감)'],
          ['출시 상태', '초판 인쇄 준비 중 (출시 알림 선착순 안내)'],
        ],
        en: [
          ['Format & Binding', '152 × 225mm · Matte Softcover Monograph'],
          ['Pages & Stock', '240pp · 100gsm Warm Archival Uncoated Stock'],
          ['Availability', 'First Printing in Preparation (Drop Alert Open)'],
        ],
      },
    },
    {
      id: 'sku-crewneck',
      badge: { text: 'ESSENTIAL', cls: 'badge-terracotta' },
      category: { ko: 'EDITION 02 · APPAREL', en: 'EDITION 02 · APPAREL' },
      title: { ko: '1BWS 헤비웨이트 크루넥 스웨트셔츠', en: '1BWS Heavyweight Crewneck Sweatshirt' },
      desc: {
        ko: '520g 고밀도 헤비 코튼 원단에 시그널 에메랄드 오비탈 엠블럼을 정교하게 자수 마감한 스튜디오 에센셜 스웨트셔츠.',
        en: '520gsm heavyweight brushed cotton crewneck featuring crisp Signal Emerald orbital emblem embroidery.',
      },
      price: '₩69,000',
      img: '/1BWS-6/assets/store-2-crewneck.jpg',
      specs: {
        ko: [
          ['원단 · 중량', '코튼 100% · 520g 고밀도 헤비 쭈리 (워싱 가공)'],
          ['사이즈 구성', 'M / L / XL (세미 오버핏)'],
          ['출시 상태', '한정 수량 프리오더 예정 (출시 알림 오픈)'],
        ],
        en: [
          ['Fabric & Weight', '100% Cotton · 520gsm Heavyweight Terry'],
          ['Sizing', 'M / L / XL (Relaxed Studio Cut)'],
          ['Availability', 'Limited Pre-Order Batch (Drop Alert Open)'],
        ],
      },
    },
    {
      id: 'sku-diary',
      badge: { text: 'LIMITED', cls: 'badge-terracotta' },
      category: { ko: 'EDITION 03 · STATIONERY', en: 'EDITION 03 · STATIONERY' },
      title: { ko: '1BWS 음각 리서치 다이어리', en: '1BWS Debossed Research Diary' },
      desc: {
        ko: '매트 블랙 커버에 로고를 절제된 블라인드 음각(Debossing)으로 새긴 180도 완전 펼침 리서치·필드 노트북.',
        en: 'Matte black hardbound field notebook finished with understated blind-debossed cover mark and lay-flat binding.',
      },
      price: '₩28,000',
      img: '/1BWS-6/assets/store-3-notebook.jpg',
      specs: {
        ko: [
          ['커버 · 가공', '매트 블랙 소프트터치 · 전면 블라인드 음각'],
          ['내지 · 제본', 'A5 · 192p 도트그리드 120g · 180° 사철 제본'],
          ['출시 상태', '초도 한정판 준비 중 (출시 알림 오픈)'],
        ],
        en: [
          ['Cover Finish', 'Matte Black Soft-Touch · Blind Debossed Emblem'],
          ['Paper & Binding', 'A5 · 192pp 120gsm Dot-Grid · 180° Lay-Flat'],
          ['Availability', 'Limited First Edition (Drop Alert Open)'],
        ],
      },
    },
    {
      id: 'sku-tumbler',
      badge: { text: 'STUDIO OBJECT', cls: 'badge-forest' },
      category: { ko: 'EDITION 04 · DESK OBJECT', en: 'EDITION 04 · DESK OBJECT' },
      title: { ko: '1BWS 포레스트 플립-리드 보온 텀블러', en: '1BWS Forest Flip-Lid Insulated Tumbler' },
      desc: {
        ko: '깊은 다크 포레스트 매트 파우더 코팅과 원터치 푸시오픈 취수구 리드를 적용한 데스크·스튜디오 전용 보온 텀블러.',
        en: 'Deep dark-forest matte powder-coated stainless coffee tumbler engineered with a one-hand push-open flip sip lid.',
      },
      price: '₩36,000',
      img: '/1BWS-6/assets/store-4-tumbler.jpg',
      specs: {
        ko: [
          ['소재 · 용량', '304 스테인리스 이중 진공 · 473ml (Grande)'],
          ['리드 구조', '원터치 푸시오픈 밀폐 취수구 (차량 컵홀더 호환)'],
          ['출시 상태', '1차 생산 진행 중 (출시 알림 오픈)'],
        ],
        en: [
          ['Material & Volume', '304 Double-Wall Vacuum Stainless · 473ml (16oz)'],
          ['Lid Mechanism', 'Leak-Resistant Push-Open Flip Sip Lid'],
          ['Availability', 'First Production Run (Drop Alert Open)'],
        ],
      },
    },
  ];

  /* ------------------------------------------------------------------------
     9. CLEAN EDITORIAL MONOGRAPH PLATE SVG GENERATOR (UNIFIED MEDIA HUB + HERO)
     ------------------------------------------------------------------------ */
  function buildEpisodePlateSVG(ep, isHero = false) {
    const accent = ep.accent || '#63B08A';
    const views = ep.views[currentLang] || ep.views.ko;
    const formatLbl = ep.formatLabel[currentLang] || ep.formatLabel.ko;
    const roman = ep.roman || 'I';
    const metric = ep.metricTag || 'PRIMARY SOURCE';

    return `
      <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeHtml(ep.title[currentLang])}">
        <defs>
          <linearGradient id="bg-${ep.id}-${isHero ? 'h' : 'g'}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0C1C15"/>
            <stop offset="100%" stop-color="#060E0A"/>
          </linearGradient>
          <radialGradient id="glow-${ep.id}-${isHero ? 'h' : 'g'}" cx="78%" cy="22%" r="60%">
            <stop offset="0%" stop-color="${accent}" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#060E0A" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="640" height="360" fill="url(#bg-${ep.id}-${isHero ? 'h' : 'g'})"/>
        <rect width="640" height="360" fill="url(#glow-${ep.id}-${isHero ? 'h' : 'g'})"/>
        <!-- Subtle broadsheet coordinate grid -->
        <g stroke="#63B08A" stroke-opacity="0.11" stroke-width="1">
          <line x1="0" y1="72" x2="640" y2="72"/>
          <line x1="0" y1="288" x2="640" y2="288"/>
          <line x1="160" y1="0" x2="160" y2="360"/>
          <line x1="480" y1="0" x2="480" y2="360"/>
        </g>
        <!-- Orbital Telemetry Arc -->
        <g fill="none" stroke="${accent}" stroke-opacity="0.34" stroke-width="1.2">
          <circle cx="485" cy="180" r="108"/>
          <circle cx="485" cy="180" r="72" stroke-dasharray="4 6"/>
          <ellipse cx="485" cy="180" rx="134" ry="44" transform="rotate(-18 485 180)"/>
          <line x1="340" y1="180" x2="610" y2="180" stroke-opacity="0.22"/>
        </g>
        <circle cx="485" cy="180" r="5" fill="${accent}"/>
        <!-- Top Metadata Strip -->
        <text x="28" y="44" fill="#90D4B2" font-family="JetBrains Mono, monospace" font-size="12" letter-spacing="1.4">${escapeHtml(formatLbl.toUpperCase())}</text>
        <text x="612" y="44" text-anchor="end" fill="#8FA89B" font-family="JetBrains Mono, monospace" font-size="12">${escapeHtml(ep.date)} · ${escapeHtml(ep.duration)}</text>
        <!-- Monumental Serif Roman Numeral -->
        <text x="28" y="196" fill="#F5F2EB" font-family="Newsreader, Georgia, serif" font-size="112" font-weight="500" opacity="0.92">${roman}.</text>
        <!-- Domain Metric Pill -->
        <rect x="28" y="222" width="186" height="28" rx="2" fill="#0F2A1F" stroke="${accent}" stroke-opacity="0.55"/>
        <text x="40" y="241" fill="#F5F2EB" font-family="JetBrains Mono, monospace" font-size="11" letter-spacing="1">${escapeHtml(metric)}</text>
        <!-- Bottom Bar -->
        <text x="28" y="330" fill="#C6D3CC" font-family="JetBrains Mono, monospace" font-size="12">1BWS VERIFIED BROADCAST · ${escapeHtml(views)}</text>
        <text x="612" y="330" text-anchor="end" fill="${accent}" font-family="JetBrains Mono, monospace" font-size="12">▶ PLAY ON YOUTUBE</text>
      </svg>
    `;
  }

  function buildHeroCoverSVG(pillarKey) {
    const p = HERO_PILLARS[pillarKey] || HERO_PILLARS.realpolitik;
    const accent = pillarKey === 'maritime' || pillarKey === 'mena' ? '#E8762D' : '#63B08A';
    return `
      <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeHtml(p.title[currentLang])}">
        <defs>
          <linearGradient id="heroGrad-${pillarKey}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0F291E"/>
            <stop offset="60%" stop-color="#091711"/>
            <stop offset="100%" stop-color="#060D0A"/>
          </linearGradient>
          <radialGradient id="heroRad-${pillarKey}" cx="76%" cy="32%" r="55%">
            <stop offset="0%" stop-color="${accent}" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#060D0A" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="640" height="360" fill="url(#heroGrad-${pillarKey})"/>
        <rect width="640" height="360" fill="url(#heroRad-${pillarKey})"/>
        <g stroke="#63B08A" stroke-opacity="0.12" stroke-width="1">
          <line x1="0" y1="64" x2="640" y2="64"/>
          <line x1="0" y1="242" x2="640" y2="242"/>
          <line x1="213" y1="242" x2="213" y2="360"/>
          <line x1="426" y1="242" x2="426" y2="360"/>
        </g>
        <!-- Editorial Globe Meridians -->
        <g fill="none" stroke="${accent}" stroke-opacity="0.38" stroke-width="1.2">
          <circle cx="490" cy="148" r="76"/>
          <ellipse cx="490" cy="148" rx="76" ry="26"/>
          <ellipse cx="490" cy="148" rx="34" ry="76"/>
          <line x1="398" y1="148" x2="582" y2="148" stroke-opacity="0.25"/>
        </g>
        <circle cx="490" cy="148" r="4.5" fill="#00D96B"/>
        <!-- Top Editorial Stamp -->
        <text x="26" y="40" fill="#90D4B2" font-family="JetBrains Mono, monospace" font-size="11.5" letter-spacing="1.4">${escapeHtml(p.issue)}</text>
        <text x="614" y="40" text-anchor="end" fill="#8FA89B" font-family="JetBrains Mono, monospace" font-size="11">1BWS FLAGSHIP</text>
        <!-- Monumental Editorial Figure -->
        <text x="26" y="152" fill="#F5F2EB" font-family="Newsreader, Georgia, serif" font-size="68" font-weight="600">${escapeHtml(p.statA.val)}</text>
        <text x="28" y="184" fill="#C6D3CC" font-family="Pretendard, sans-serif" font-size="15">${escapeHtml(p.statA.lbl[currentLang])}</text>
        <rect x="28" y="200" width="144" height="24" rx="2" fill="rgba(19,78,54,0.65)" stroke="${accent}" stroke-opacity="0.5"/>
        <text x="40" y="216" fill="#F5F2EB" font-family="JetBrains Mono, monospace" font-size="10.5">${escapeHtml(p.cat[currentLang])}</text>
        <!-- Bottom 3 Telemetry Cells -->
        <text x="26" y="284" fill="#8FA89B" font-family="JetBrains Mono, monospace" font-size="10.5">KEY METRIC</text>
        <text x="26" y="318" fill="#F5F2EB" font-family="Newsreader, Georgia, serif" font-size="28" font-weight="600">${escapeHtml(p.statA.val)}</text>
        <text x="234" y="284" fill="#8FA89B" font-family="JetBrains Mono, monospace" font-size="10.5">${escapeHtml(p.statB.lbl[currentLang])}</text>
        <text x="234" y="318" fill="#F5F2EB" font-family="Newsreader, Georgia, serif" font-size="28" font-weight="600">${escapeHtml(p.statB.val)}</text>
        <text x="448" y="284" fill="#8FA89B" font-family="JetBrains Mono, monospace" font-size="10.5">${escapeHtml(p.statC.lbl[currentLang])}</text>
        <text x="448" y="318" fill="${accent}" font-family="Newsreader, Georgia, serif" font-size="28" font-weight="600">${escapeHtml(p.statC.val)}</text>
      </svg>
    `;
  }

  function buildCbdcSchematicHTML() {
    if (currentLang === 'en') {
      return `
        <div class="dossier-inline-schematic">
          <span class="mono-meta schematic-caption">STRUCTURAL COMPARISON · REGULATED T-BILL STABLECOINS VS. RETAIL CBDC</span>
          <div class="cbdc-compare-grid">
            <div class="cbdc-col col-private">
              <h4>Regulated T-Bill Stablecoins (Private Rail · Advocated)</h4>
              <p>Issued by licensed private institutions backed 1:1 by short-term U.S. Treasury Bills. Preserves commercial banks while channeling global dollar demand directly into U.S. sovereign debt absorption.</p>
            </div>
            <div class="cbdc-col col-retail">
              <h4>Retail CBDC (Central Bank Direct · Legislatively Constrained)</h4>
              <p>Direct central bank liability held by households. Faces congressional opposition over surveillance concerns and commercial bank deposit flight (disintermediation) during financial stress.</p>
            </div>
          </div>
        </div>
      `;
    }
    return `
      <div class="dossier-inline-schematic">
        <span class="mono-meta schematic-caption">구조 비교 도식 · 단기 국채(T-Bills) 규제 스테이블코인 vs 소매 CBDC</span>
        <div class="cbdc-compare-grid">
          <div class="cbdc-col col-private">
            <h4>규제 달러 스테이블코인 (민간 발행 · 1:1 T-Bills 준비금)</h4>
            <p>인가된 민간 발행사가 단기 미 국채(T-Bills)를 100% 준비금으로 예치. 시중은행 체계를 유지하면서 글로벌 달러 수요를 미 국채 매입으로 직결시키는 미국 통화 전략의 핵심 축.</p>
          </div>
          <div class="cbdc-col col-retail">
            <h4>소매 CBDC (중앙은행 직접 발행 · 미 의회 입법 제한)</h4>
            <p>중앙은행이 개인에게 직접 디지털 화폐를 발행하는 구조. 위기 시 시중은행 예금 이탈(금융중개 약화)과 프라이버시 감시 논란으로 미 연방 차원의 도입이 제약을 받음.</p>
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     10. RENDERERS
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function applyLiveStatsToDOM() {
    document.querySelectorAll('[data-live-stat="subscribers"]').forEach((el) => {
      el.textContent = liveStats.subscribers[currentLang];
    });
    document.querySelectorAll('[data-live-stat="views90d"]').forEach((el) => {
      el.textContent = liveStats.views90d[currentLang];
    });
    document.querySelectorAll('[data-live-stat="decisionMakers"]').forEach((el) => {
      el.textContent = liveStats.decisionMakers;
    });
    document.querySelectorAll('[data-live-stat="retention"]').forEach((el) => {
      el.textContent = liveStats.retention;
    });
    document.querySelectorAll('[data-live-stat="auditPeriod"]').forEach((el) => {
      el.textContent = liveStats.auditPeriod[currentLang];
    });
  }

  function renderHeroLeadDispatch(pillarKey) {
    currentPillarKey = pillarKey;
    const p = HERO_PILLARS[pillarKey] || HERO_PILLARS.realpolitik;

    const issueEl = document.getElementById('leadPlateIssue');
    const catEl = document.getElementById('leadPlateCat');
    const stageEl = document.getElementById('leadVisualStage');
    const titleEl = document.getElementById('leadDispatchTitle');
    const descEl = document.getElementById('leadDispatchDesc');
    const playBtn = document.getElementById('leadDispatchPlayBtn');
    const dossierBtn = document.getElementById('leadDispatchDossierBtn');

    if (issueEl) issueEl.textContent = p.issue;
    if (catEl) catEl.textContent = p.cat[currentLang];
    if (stageEl) stageEl.innerHTML = buildHeroCoverSVG(pillarKey);
    if (titleEl) titleEl.textContent = p.title[currentLang];
    if (descEl) descEl.textContent = p.desc[currentLang];
    if (playBtn) playBtn.dataset.episodeId = p.episodeId;
    if (dossierBtn) dossierBtn.dataset.dossierId = p.dossierId;

    document.querySelectorAll('.pillar-tab').forEach((tab) => {
      const isMatch = tab.dataset.pillar === pillarKey;
      tab.classList.toggle('active', isMatch);
      tab.setAttribute('aria-selected', String(isMatch));
    });
  }

  function renderFeaturedEpisode(epId, autoplay = false, startSec = 0) {
    const ep = EPISODES.find((e) => e.id === epId) || EPISODES[0];
    currentFeaturedEpId = ep.id;

    const viewport = document.getElementById('featuredVideoViewport');
    const chapterBar = document.getElementById('featuredChapterBar');
    const formatTag = document.getElementById('featuredFormatTag');
    const statsTag = document.getElementById('featuredStatsTag');
    const titleEl = document.getElementById('featuredEpTitle');
    const bulletsEl = document.getElementById('featuredEpBullets');
    const kwEl = document.getElementById('featuredEpKeywords');
    const playBtn = document.getElementById('featuredPlayToggleBtn');
    const dossierBtn = document.getElementById('featuredOpenDossierBtn');
    const ytOutlink = document.getElementById('featuredYoutubeOutlink');

    if (formatTag) formatTag.textContent = ep.formatLabel[currentLang];
    if (statsTag) statsTag.textContent = `${ep.date} · ${ep.views[currentLang]} · ${ep.duration}`;
    if (titleEl) titleEl.textContent = ep.title[currentLang];

    if (bulletsEl) {
      bulletsEl.innerHTML = ep.summary[currentLang].map((b) => `<li>${escapeHtml(b)}</li>`).join('');
    }
    if (kwEl) {
      kwEl.innerHTML = ep.keywords[currentLang]
        .map((k) => `<span class="kw-chip">#${escapeHtml(k)}</span>`)
        .join('');
    }
    if (dossierBtn) dossierBtn.dataset.dossierId = ep.relatedDossierId;
    if (ytOutlink) ytOutlink.href = `https://www.youtube.com/watch?v=${ep.youtubeId}`;

    if (viewport) {
      if (autoplay) {
        const startParam = startSec > 0 ? `&start=${startSec}` : '';
        viewport.innerHTML = `
          <iframe
            src="https://www.youtube.com/embed/${ep.youtubeId}?autoplay=1&rel=0${startParam}"
            title="${escapeHtml(ep.title[currentLang])}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
          ></iframe>
        `;
        trackEvent('episode_play', { episodeId: ep.id, youtubeId: ep.youtubeId, startSec });
      } else {
        const playLabel = currentLang === 'en' ? 'Play Broadcast on YouTube' : '본편 영상 바로 재생';
        viewport.innerHTML = `
          <button type="button" class="stage-cover-trigger" id="stageInlinePlayBtn" aria-label="${escapeHtml(playLabel)}">
            ${buildEpisodePlateSVG(ep, true)}
            <span class="stage-play-overlay">
              <span class="stage-play-pill">▶ ${escapeHtml(playLabel)} (${ep.duration})</span>
            </span>
          </button>
        `;
        const inlineBtn = document.getElementById('stageInlinePlayBtn');
        if (inlineBtn) {
          inlineBtn.addEventListener('click', () => renderFeaturedEpisode(ep.id, true, 0));
        }
      }
    }

    if (chapterBar) {
      const chLbl = currentLang === 'en' ? 'CHAPTERS' : '챕터 이동';
      chapterBar.innerHTML = `
        <span class="mono-meta chapter-label">${chLbl}</span>
        ${ep.chapters
          .map(
            (ch) => `
          <button type="button" class="chapter-btn" data-start="${ch.sec}">
            <span class="mono-meta">${ch.time}</span>
            <span>${escapeHtml(ch[currentLang])}</span>
          </button>`
          )
          .join('')}
      `;
      chapterBar.querySelectorAll('.chapter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sec = Number(btn.dataset.start || 0);
          renderFeaturedEpisode(ep.id, true, sec);
        });
      });
    }

    if (playBtn) {
      playBtn.onclick = () => renderFeaturedEpisode(ep.id, true, 0);
    }

    document.querySelectorAll('.episode-card').forEach((card) => {
      card.classList.toggle('active-ep', card.dataset.episodeId === ep.id);
    });
  }

  function renderEpisodeGrid() {
    const grid = document.getElementById('episodeGrid');
    if (!grid) return;

    const filtered =
      currentFormatFilter === 'all'
        ? EPISODES.slice(0, 6)
        : EPISODES.filter((ep) => ep.format === currentFormatFilter);

    const watchLbl = currentLang === 'en' ? 'Load in Theater ▶' : '스테이지에서 재생 ▶';
    grid.innerHTML = filtered
      .map(
        (ep) => `
      <button type="button" class="episode-card ${ep.id === currentFeaturedEpId ? 'active-ep' : ''}" data-episode-id="${ep.id}">
        <div class="ep-plate-wrap">${buildEpisodePlateSVG(ep, false)}</div>
        <div class="ep-card-body">
          <div class="ep-card-meta mono-meta">
            <span class="ep-format-badge">${escapeHtml(ep.formatLabel[currentLang])}</span>
            <span>${escapeHtml(ep.duration)} · ${escapeHtml(ep.views[currentLang])}</span>
          </div>
          <h3 class="ep-card-title">${escapeHtml(ep.title[currentLang])}</h3>
          <div class="ep-card-footer">
            <span class="mono-meta">${escapeHtml(ep.date)}</span>
            <span>${watchLbl}</span>
          </div>
        </div>
      </button>
    `
      )
      .join('');

    grid.querySelectorAll('.episode-card').forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.dataset.episodeId;
        renderFeaturedEpisode(id, true, 0);
        const consoleEl = document.getElementById('theaterConsole');
        if (consoleEl) consoleEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  function normalizeRegionShort(regionVal) {
    const map = {
      'north-america': 'na',
      'europe-me': 'eume',
      'asia-korea': 'asia',
      'global-south': 'south',
      na: 'na',
      eume: 'eume',
      asia: 'asia',
      south: 'south',
    };
    return map[String(regionVal || '').toLowerCase()] || 'na';
  }

  function getAllDossiers() {
    const liveMapped = liveSanityDossiers
      .filter((d) => !d.lang || d.lang === currentLang)
      .map((d) => ({
        id: d.id,
        code: d.code || `DOSSIER NO. ${d.dossierNo || '2026'}`,
        topic: d.topic || 'macro',
        tagClass: d.tagClass || 'cat-macro',
        topicLabel: d.topicLabel || { ko: '리서치 도시에', en: 'Research Dossier' },
        region: d.region || 'north-america',
        regionShort: d.regionShort || normalizeRegionShort(d.region),
        regionLabel: d.regionLabel || { ko: '글로벌', en: 'Global' },
        date: d.date || '2026',
        readTime: d.readTime || '8 MIN READ',
        linkedEpisodeId:
          EPISODES.find((e) => e.youtubeId && e.youtubeId === d.linkedYoutubeId)?.id || 'ep-1',
        title: { ko: d.title, en: d.title },
        thesis: { ko: d.thesis, en: d.thesis },
        summary: { ko: d.summary, en: d.summary },
        bodyHtml: { ko: d.bodyHtml, en: d.bodyHtml },
        mlaSources: d.mlaSources || [],
      }));
    return [...liveMapped, ...STATIC_DOSSIERS];
  }

  function renderDossiers() {
    const grid = document.getElementById('dossierGrid');
    const badge = document.getElementById('dossierCountBadge');
    if (!grid) return;

    const all = getAllDossiers();
    const filtered = all.filter((d) => {
      const topicOk = currentTopicFilter === 'all' || d.topic === currentTopicFilter;
      const regShort = d.regionShort || normalizeRegionShort(d.region);
      const regionOk =
        currentRegionFilter === 'all' ||
        regShort === currentRegionFilter ||
        d.region === currentRegionFilter;
      return topicOk && regionOk;
    });

    if (badge) {
      badge.textContent =
        currentLang === 'en'
          ? `${filtered.length} VERIFIED DOSSIERS`
          : `${filtered.length}건 검증 도시에`;
    }

    if (filtered.length === 0) {
      const emptyMsg =
        currentLang === 'en'
          ? 'No dossiers match this Discipline & Region combination yet.'
          : '선택하신 분야와 지역 조합에 해당하는 도시에가 아직 없습니다.';
      const resetLbl = currentLang === 'en' ? 'Reset All Filters' : '전체 필터 초기화';
      grid.innerHTML = `
        <div class="dossier-empty-state">
          <p>${emptyMsg}</p>
          <button type="button" class="btn-paper-solid" id="resetDossierFiltersBtn">${resetLbl}</button>
        </div>
      `;
      const resetBtn = document.getElementById('resetDossierFiltersBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          currentTopicFilter = 'all';
          currentRegionFilter = 'all';
          syncFilterPills();
          renderDossiers();
        });
      }
      return;
    }

    const openLbl = currentLang === 'en' ? 'Read Full Dossier →' : '전문 및 MLA 사료 열람 →';
    grid.innerHTML = filtered
      .map((d, idx) => {
        const isLead = idx === 0 && currentTopicFilter === 'all' && currentRegionFilter === 'all';
        const mlaCount = (d.mlaSources || []).length;
        return `
          <article class="dossier-card ${isLead ? 'lead-dossier' : ''}">
            <div class="dossier-card-top">
              <span class="dossier-cat-tag ${d.tagClass || 'cat-macro'}">${escapeHtml(d.topicLabel[currentLang])} · ${escapeHtml(d.regionLabel[currentLang])}</span>
              <span class="mono-meta dossier-code-meta">${escapeHtml(d.code)}</span>
            </div>
            <h3 class="dossier-card-title">${escapeHtml(d.title[currentLang])}</h3>
            <p class="dossier-thesis-preview">${escapeHtml(d.thesis[currentLang])}</p>
            <p class="dossier-summary-text">${escapeHtml(d.summary[currentLang])}</p>
            ${isLead && d.hasCbdcSchematic ? buildCbdcSchematicHTML() : ''}
            <div class="dossier-card-footer">
              <div class="dossier-meta-left mono-meta">
                <span>${escapeHtml(d.date)}</span>
                <span>${escapeHtml(d.readTime)}</span>
                <span>MLA ${mlaCount} SOURCES</span>
              </div>
              <button type="button" class="dossier-open-btn" data-open-dossier="${escapeHtml(d.id)}">${openLbl}</button>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-open-dossier]').forEach((btn) => {
      btn.addEventListener('click', () => openDossierDrawer(btn.dataset.openDossier));
    });
  }

  function syncFilterPills() {
    document.querySelectorAll('#disciplineFilters .paper-pill').forEach((btn) => {
      const act = btn.dataset.topic === currentTopicFilter;
      btn.classList.toggle('active', act);
      btn.setAttribute('aria-selected', String(act));
    });
    document.querySelectorAll('#regionFilters .paper-pill').forEach((btn) => {
      const act = btn.dataset.region === currentRegionFilter;
      btn.classList.toggle('active', act);
      btn.setAttribute('aria-selected', String(act));
    });
  }

  function renderPanelsAndMasthead() {
    const hostWrap = document.getElementById('mainHostContainer');
    const gridWrap = document.getElementById('regionalPanelsGrid');
    const leadWrap = document.getElementById('leadershipMastheadContainer');

    if (hostWrap) {
      hostWrap.innerHTML = `
        <article class="main-host-card">
          <div class="host-portrait-frame">
            <img src="${MAIN_HOST.photo}" alt="${escapeHtml(MAIN_HOST.name[currentLang])}" />
            <span class="mono-meta portrait-chyron">${escapeHtml(MAIN_HOST.role[currentLang])}</span>
          </div>
          <div class="host-bio-col">
            <span class="mono-meta host-role-kicker">${escapeHtml(MAIN_HOST.role[currentLang])}</span>
            <div class="host-name-row">
              <h3 class="host-name">${escapeHtml(MAIN_HOST.name[currentLang])}</h3>
              <span class="host-name-en">${MAIN_HOST.nameSub}</span>
            </div>
            <p class="host-summary">${escapeHtml(MAIN_HOST.summary[currentLang])}</p>
            <div class="host-cred-grid">
              ${MAIN_HOST.creds
                .map(
                  (c) => `
                <div class="host-cred-box">
                  <h4 class="mono-meta">${c.kicker}</h4>
                  <p>${escapeHtml(c[currentLang])}</p>
                </div>`
                )
                .join('')}
            </div>
            <div class="host-links-row">
              <a href="https://www.tylerrasch.com" target="_blank" rel="noopener noreferrer" class="bio-ext-link">tylerrasch.com ↗</a>
              <a href="https://www.youtube.com/@1BWS" target="_blank" rel="noopener noreferrer" class="bio-ext-link">YouTube @1BWS ↗</a>
            </div>
          </div>
        </article>
      `;
    }

    if (gridWrap) {
      const toggleLabel = currentLang === 'en' ? 'Credentials & Featured Briefing' : '약력 및 대표 에피소드 보기';
      const watchRep = currentLang === 'en' ? 'Play Representative Briefing ▶' : '대표 에피소드 재생 ▶';

      gridWrap.innerHTML = REGIONAL_PANELS.map(
        (p) => `
        <article class="panel-card">
          <div class="panel-portrait-wrap">
            <img src="${p.photo}" alt="${escapeHtml(p.name[currentLang])}" style="object-position: ${p.photoPos};" loading="lazy" />
            <span class="mono-meta portrait-chyron">${p.tag}</span>
          </div>
          <div class="panel-card-body">
            <span class="mono-meta panel-domain">${escapeHtml(p.domain[currentLang])}</span>
            <h3 class="panel-name">${escapeHtml(p.name[currentLang])}</h3>
            <span class="mono-meta panel-name-en">${p.nameSub}</span>
            <p class="panel-bio-short">${escapeHtml(p.shortBio[currentLang])}</p>
            <button type="button" class="panel-bio-toggle" aria-expanded="false" data-panel-toggle="${p.id}">
              <span>${toggleLabel}</span>
              <span class="toggle-plus" aria-hidden="true">+</span>
            </button>
            <div class="panel-bio-expanded" id="panel-bio-${p.id}" hidden>
              <ul>
                ${p.expandedBullets[currentLang].map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
              </ul>
              <button type="button" class="bio-ep-link" data-jump-ep="${p.repEpId}">${watchRep}</button>
            </div>
          </div>
        </article>
      `
      ).join('');

      gridWrap.querySelectorAll('[data-panel-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = document.getElementById(`panel-bio-${btn.dataset.panelToggle}`);
          if (!target) return;
          const willOpen = target.hidden;
          target.hidden = !willOpen;
          btn.setAttribute('aria-expanded', String(willOpen));
          const plus = btn.querySelector('.toggle-plus');
          if (plus) plus.textContent = willOpen ? '−' : '+';
        });
      });

      gridWrap.querySelectorAll('[data-jump-ep]').forEach((btn) => {
        btn.addEventListener('click', () => {
          jumpAndPlayEpisode(btn.dataset.jumpEp);
        });
      });
    }

    if (leadWrap) {
      leadWrap.innerHTML = `
        <article class="leadership-band">
          <div class="leadership-portrait">
            <img src="${LEADERSHIP_MASTHEAD.photo}" alt="${escapeHtml(LEADERSHIP_MASTHEAD.name[currentLang])}" loading="lazy" />
          </div>
          <div class="leadership-copy">
            <span class="mono-meta leadership-role">${escapeHtml(LEADERSHIP_MASTHEAD.role[currentLang])}</span>
            <h3 class="leadership-name">${escapeHtml(LEADERSHIP_MASTHEAD.name[currentLang])}</h3>
            <p class="leadership-bio">${escapeHtml(LEADERSHIP_MASTHEAD.bio[currentLang])}</p>
            <div class="leadership-remit">
              ${LEADERSHIP_MASTHEAD.remits[currentLang]
                .map((r) => `<span class="kw-chip">${escapeHtml(r)}</span>`)
                .join('')}
            </div>
          </div>
        </article>
      `;
    }
  }

  function renderPressRoom() {
    const wrap = document.getElementById('pressListContainer');
    if (!wrap) return;

    // Filter live Sanity press strictly by active language and sort isoDate DESC
    const matched = liveSanityPress
      .filter((item) => item.lang === currentLang)
      .sort((a, b) => String(b.isoDate || b.date || '').localeCompare(String(a.isoDate || a.date || '')));

    const fallbackItems = [
      {
        id: 'pr-fallback-1',
        date: '2026.10.26',
        isoDate: '2026-10-26',
        category: 'OFFICIAL PRESS',
        slug: '1bws-sammy-rashad-middle-east-capital-exodus-261026',
        youtubeUrl: 'https://youtu.be/5QMDw0BuE-w',
        title:
          currentLang === 'en'
            ? "One Big World Show Unpacks Gulf States' Geopolitical Hedging With Sammy Rashad"
            : '원빅월드쇼, 새미 라샤드와 중동 1,500억 달러 자본 이동 해부',
        subtitle:
          currentLang === 'en'
            ? 'Analyzing UAE ADQ’s $35B Ras El-Hekma acquisition and Saudi Arabia’s $40B AI sovereign strategy.'
            : 'UAE의 47조 원 이집트 라스 알히크마 매입과 사우디 400억 달러 AI 펀드의 지정학적 헤징 전략 조명.',
        intro5W1H:
          currentLang === 'en'
            ? 'Tyler Media’s flagship global explanatory journalism channel One Big World Show (1BWS) released an in-depth special with Egypt-born analyst Sammy Rashad decoding Gulf sovereign wealth hedging.'
            : '타일러 미디어가 운영하는 지식 저널리즘 채널 원빅월드쇼(1BWS)가 새미 라샤드 패널과 함께 중동 산유국 국부펀드의 지중해·AI 자본 이동 전략을 심층 해부한 신규 본편을 공개했습니다.',
        highlights: [],
      },
      {
        id: 'pr-fallback-2',
        date: '2026.10.19',
        isoDate: '2026-10-19',
        category: 'OFFICIAL PRESS',
        slug: '1bws-tyler-rasch-2026-us-midterms-korea-economy-261019',
        youtubeUrl: 'https://youtu.be/yQUmW4J4RgE',
        title:
          currentLang === 'en'
            ? 'One Big World Show Analyzes 2026 U.S. Midterms and Korean Trade Risks'
            : '원빅월드쇼, 2026 미국 중간선거와 3,500억 달러 대미 투자 후폭풍 해부',
        subtitle:
          currentLang === 'en'
            ? 'Examining congressional appropriations, tariffs, and Korea’s $350B U.S. investment exposure.'
            : '미 의회 권력 재편이 관세 정책 및 한국 기업의 3,500억 달러 대미 투자에 미치는 파장 분석.',
        intro5W1H:
          currentLang === 'en'
            ? 'Main Host Tyler Rasch examines the structural trade and statutory risks facing Korean enterprises ahead of the 2026 U.S. midterm elections.'
            : '메인 호스트 타일러 라쉬가 2026 미국 중간선거를 앞두고 한국 경제와 대미 투자 기업이 직면한 입법·통상 변수를 1차 사료 중심으로 분석했습니다.',
        highlights: [],
      },
    ];

    const list = matched.length > 0 ? matched : fallbackItems;
    const readLbl = currentLang === 'en' ? 'Read Release →' : '보도자료 전문 →';

    wrap.innerHTML = list
      .map(
        (item, idx) => `
      <article class="press-row">
        <div class="press-date-col">
          <span class="mono-meta press-date">${escapeHtml(item.date || '')}</span>
          <span class="mono-meta press-outlet-badge">${escapeHtml((item.category || 'PRESS RELEASE').toUpperCase())}</span>
        </div>
        <div class="press-copy-col">
          <h3 class="press-item-title">${escapeHtml(item.title)}</h3>
          ${item.subtitle ? `<p class="press-item-sub">${escapeHtml(item.subtitle)}</p>` : ''}
        </div>
        <button type="button" class="press-read-btn" data-press-idx="${idx}">${readLbl}</button>
      </article>
    `
      )
      .join('');

    wrap.querySelectorAll('[data-press-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = list[Number(btn.dataset.pressIdx)];
        if (item) openPressReleaseModal(item);
      });
    });
  }

  function renderStore() {
    const grid = document.getElementById('storeGrid');
    if (!grid) return;

    const ctaLabel = currentLang === 'en' ? 'SPECS · DROP ALERT' : '상세 · 출시 알림';
    grid.innerHTML = STORE_ITEMS.map(
      (item) => `
      <article class="store-card">
        <div class="store-img-frame">
          <img src="${item.img}" alt="${escapeHtml(item.title[currentLang])}" loading="lazy" />
          <span class="store-badge ${item.badge.cls}">${escapeHtml(item.badge.text)}</span>
        </div>
        <div class="store-card-body">
          <span class="mono-meta store-sku-cat">${escapeHtml(item.category[currentLang])}</span>
          <h3 class="store-title">${escapeHtml(item.title[currentLang])}</h3>
          <p class="store-desc">${escapeHtml(item.desc[currentLang])}</p>
          <div class="store-footer">
            <span class="store-price">${item.price}</span>
            <button type="button" class="store-cta-pill" data-open-sku="${item.id}">${ctaLabel}</button>
          </div>
        </div>
      </article>
    `
    ).join('');

    grid.querySelectorAll('[data-open-sku]').forEach((btn) => {
      btn.addEventListener('click', () => openStoreQuickViewModal(btn.dataset.openSku));
    });
  }

  /* ------------------------------------------------------------------------
     11. SLIDE-OVER DOSSIER READER (ACCESSIBLE + CONVERSION FOOTER)
     ------------------------------------------------------------------------ */
  function openDossierDrawer(dossierId) {
    const all = getAllDossiers();
    const d = all.find((item) => item.id === dossierId) || all[0];
    if (!d) return;

    activeDrawerDossier = d;
    lastFocusedEl = document.activeElement;

    document.getElementById('drawerCode').textContent = d.code;
    document.getElementById('drawerReadTime').textContent = d.readTime;
    document.getElementById('drawerTopicTag').textContent = `${d.topicLabel[currentLang]} · ${d.regionLabel[currentLang]}`;
    document.getElementById('drawerTitle').textContent = d.title[currentLang];
    document.getElementById('drawerDate').textContent = `${d.date} · ONE BIG WORLD SHOW RESEARCH DESK`;
    document.getElementById('drawerThesis').textContent = d.thesis[currentLang];
    document.getElementById('drawerDiagramSlot').innerHTML = d.hasCbdcSchematic ? buildCbdcSchematicHTML() : '';
    document.getElementById('drawerBodyHtml').innerHTML = d.bodyHtml[currentLang];

    const mlaList = document.getElementById('drawerMlaList');
    mlaList.innerHTML = (d.mlaSources || []).map((s) => `<li>${escapeHtml(s)}</li>`).join('');

    const watchBtn = document.getElementById('drawerWatchEpisodeBtn');
    if (watchBtn) {
      watchBtn.onclick = () => {
        closeDossierDrawer();
        jumpAndPlayEpisode(d.linkedEpisodeId || 'ep-1');
      };
    }

    const fb = document.getElementById('drawerNewsletterFeedback');
    if (fb) fb.hidden = true;

    const backdrop = document.getElementById('dossierBackdrop');
    const scrollBox = document.getElementById('drawerScrollContainer');
    backdrop.hidden = false;
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (scrollBox) scrollBox.scrollTop = 0;
    updateDrawerProgress();

    const closeBtn = document.getElementById('closeDossierDrawerBtn');
    if (closeBtn) closeBtn.focus();

    trackEvent('dossier_open', { dossierId: d.id, code: d.code });
  }

  function closeDossierDrawer() {
    const backdrop = document.getElementById('dossierBackdrop');
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  function updateDrawerProgress() {
    const box = document.getElementById('drawerScrollContainer');
    const bar = document.getElementById('drawerReadProgress');
    if (!box || !bar) return;
    const max = box.scrollHeight - box.clientHeight;
    const pct = max > 0 ? Math.min(100, Math.round((box.scrollTop / max) * 100)) : 0;
    bar.style.width = `${pct}%`;
  }

  /* ------------------------------------------------------------------------
     12. UNIVERSAL HIGH-CONTRAST MODAL ENGINE (100% BILINGUAL & READABLE)
     ------------------------------------------------------------------------ */
  function openModal(kicker, title, bodyHtml) {
    lastFocusedEl = document.activeElement;
    document.getElementById('modalKicker').textContent = kicker;
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = bodyHtml;

    const backdrop = document.getElementById('editorialModalBackdrop');
    backdrop.hidden = false;
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    const closeBtn = document.getElementById('closeEditorialModalBtn');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    const backdrop = document.getElementById('editorialModalBackdrop');
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  /* --- Modal 1: Full Press Kit (Delivers 100% of Promised PNGs, SVGs, Portraits & Media Kit) --- */
  function openPressKitModal() {
    const isEn = currentLang === 'en';
    const boilerplate = isEn
      ? 'One Big World Show (1BWS), produced by Tyler Media (Executive Producer: Young PD) and anchored by Main Host Tyler Rasch, is a primary-source explanatory journalism IP decoding global geopolitics, macroeconomics, energy, and technological statecraft.'
      : '타일러 미디어(총괄 프로듀서 영 PD)가 제작하고 타일러 라쉬가 메인 호스트를 맡은 원빅월드쇼(One Big World Show · 1BWS)는 1차 사료와 MLA 교차 검증을 바탕으로 지정학·거시경제·에너지·기술 패권을 해독하는 지식 저널리즘 IP입니다.';

    const html = `
      <p class="modal-intro">${
        isEn
          ? 'Download official brand marks (PNG & Vector SVG), high-resolution studio portraits, or visit our full bilingual media kit.'
          : '공식 브랜드 로고(PNG & Vector SVG), 고해상도 스튜디오 인물 사진, 공식 보일러플레이트를 바로 다운로드하실 수 있습니다.'
      }</p>

      <h4 class="mono-meta" style="margin:0 0 10px;color:#134E36;">1. OFFICIAL BRAND MARKS (PNG &amp; VECTOR SVG)</h4>
      <div class="pk-asset-grid">
        <a class="pk-asset-card pk-dark" href="/1BWS-6/assets/logo-orbital-dark.png" download="1BWS-Logo-Dark.png">
          <img src="/1BWS-6/assets/logo-orbital-dark.png" alt="Dark PNG" />
          <span>Orbital Mark (Dark PNG) ↓</span>
        </a>
        <a class="pk-asset-card" href="/1BWS-6/assets/logo-orbital-black.png" download="1BWS-Logo-Light.png">
          <img src="/1BWS-6/assets/logo-orbital-black.png" alt="Light PNG" />
          <span>Orbital Mark (Light PNG) ↓</span>
        </a>
        <a class="pk-asset-card pk-dark" href="/1BWS-6/assets/logo-orbital-seal.png" download="1BWS-Seal.png">
          <img src="/1BWS-6/assets/logo-orbital-seal.png" alt="Seal PNG" />
          <span>Official Circular Seal ↓</span>
        </a>
        <a class="pk-asset-card" href="/1BWS-6/assets/1bws_logo_globe.svg" download="1BWS-Globe.svg">
          <img src="/1BWS-6/assets/1bws_logo_globe.svg" alt="Globe SVG" />
          <span>Orbital Globe (Vector SVG) ↓</span>
        </a>
        <a class="pk-asset-card" href="/1BWS-6/assets/1bws_logo_text_black.svg" download="1BWS-Wordmark-Black.svg">
          <img src="/1BWS-6/assets/1bws_logo_text_black.svg" alt="Black Wordmark SVG" />
          <span>Wordmark Dark (SVG) ↓</span>
        </a>
        <a class="pk-asset-card pk-dark" href="/1BWS-6/assets/1bws_logo_text_white.svg" download="1BWS-Wordmark-White.svg">
          <img src="/1BWS-6/assets/1bws_logo_text_white.svg" alt="White Wordmark SVG" />
          <span>Wordmark White (SVG) ↓</span>
        </a>
      </div>

      <h4 class="mono-meta" style="margin:0 0 10px;color:#134E36;">2. OFFICIAL STUDIO PORTRAITS (CREDIT: TYLER MEDIA / 1BWS)</h4>
      <div class="pk-portrait-grid">
        <a class="pk-portrait-tile" href="/1BWS-6/assets/host-tyler.jpg" download="1BWS-Tyler-Rasch-Main-Host.jpg">
          <img src="/1BWS-6/assets/host-tyler.jpg" alt="Tyler Rasch" />
          <span>Tyler Rasch ↓</span>
        </a>
        <a class="pk-portrait-tile" href="/1BWS-6/assets/cast-sujan.jpg" download="1BWS-Sujan-Shakya.jpg">
          <img src="/1BWS-6/assets/cast-sujan.jpg" alt="Sujan Shakya" />
          <span>Sujan ↓</span>
        </a>
        <a class="pk-portrait-tile" href="/1BWS-6/assets/cast-samy.jpg" download="1BWS-Sammy-Rashad.jpg">
          <img src="/1BWS-6/assets/cast-samy.jpg" alt="Sammy Rashad" />
          <span>Sammy ↓</span>
        </a>
        <a class="pk-portrait-tile" href="/1BWS-6/assets/cast-irina.jpg" download="1BWS-Dr-Irina-Korgun.jpg">
          <img src="/1BWS-6/assets/cast-irina.jpg" alt="Dr. Irina Korgun" />
          <span>Dr. Irina ↓</span>
        </a>
        <a class="pk-portrait-tile" href="/1BWS-6/assets/cast-young.jpg" download="1BWS-Young-PD-Executive-Producer.jpg">
          <img src="/1BWS-6/assets/cast-young.jpg" alt="Young PD" />
          <span>Young PD ↓</span>
        </a>
      </div>

      <h4 class="mono-meta" style="margin:0 0 8px;color:#134E36;">3. OFFICIAL BOILERPLATE &amp; CREDITS</h4>
      <div class="pk-boilerplate-box" id="pkBoilerplateText">${escapeHtml(boilerplate)}</div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;">
        <button type="button" class="btn-paper-outline" id="copyBoilerplateBtn">${isEn ? 'Copy Official Boilerplate' : '보일러플레이트 복사'}</button>
        <a href="/en/media-kit" class="btn-paper-solid" style="color:#F5F2EB;">${isEn ? 'Open Full Media Kit & Fact Sheet ↗' : '공식 미디어 킷 & 팩트시트 열기 ↗'}</a>
      </div>
    `;

    openModal('OFFICIAL PRESS ASSETS', isEn ? '1BWS Brand & Press Kit' : '1BWS 공식 브랜드 & 프레스 킷', html);
    trackEvent('press_kit_open');

    const copyBtn = document.getElementById('copyBoilerplateBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        navigator.clipboard?.writeText(boilerplate);
        showToast(isEn ? 'Official boilerplate copied.' : '공식 보일러플레이트가 복사되었습니다.');
      });
    }
  }

  /* --- Modal 2: Live Press Release Reader --- */
  function openPressReleaseModal(item) {
    const isEn = currentLang === 'en';
    const highlights = Array.isArray(item.highlights) && item.highlights.length > 0
      ? `<ul style="margin:0 0 16px;padding-left:20px;line-height:1.65;color:#3F4E46;">${item.highlights.map((h) => `<li style="margin-bottom:6px;">${escapeHtml(h)}</li>`).join('')}</ul>`
      : '';
    const slugHref = item.slug ? `/${isEn ? 'en' : 'ko'}/press/${item.slug}` : '';

    const html = `
      <p class="mono-meta" style="color:#58675F;margin:0 0 12px;">${escapeHtml(item.date || '')} · ${(item.category || 'OFFICIAL RELEASE').toUpperCase()}</p>
      ${item.subtitle ? `<p style="font-weight:600;font-size:0.98rem;color:#111B16;margin:0 0 16px;line-height:1.55;">${escapeHtml(item.subtitle)}</p>` : ''}
      ${highlights}
      ${item.intro5W1H ? `<p style="font-size:0.92rem;color:#3F4E46;line-height:1.72;margin:0 0 20px;">${escapeHtml(item.intro5W1H)}</p>` : ''}
      <div style="display:flex;flex-wrap:wrap;gap:10px;padding-top:16px;border-top:1px solid rgba(17,27,22,0.14);">
        ${slugHref ? `<a href="${slugHref}" class="btn-paper-solid" style="color:#F5F2EB;">${isEn ? 'Open Permanent Press Page ↗' : '공식 보도자료 원문 페이지 ↗'}</a>` : ''}
        ${item.youtubeUrl ? `<a href="${escapeHtml(item.youtubeUrl)}" target="_blank" rel="noopener noreferrer" class="btn-paper-outline">${isEn ? 'Watch Related Episode ↗' : '관련 방송 시청하기 ↗'}</a>` : ''}
      </div>
    `;
    openModal('PRESS RELEASE', item.title, html);
  }

  /* --- Modal 3: Sample Tuesday Dispatch Preview (Replaces Broken /en/blog 404) --- */
  function openSampleDispatchModal() {
    const isEn = currentLang === 'en';
    const html = `
      <div class="modal-benchmark-bar">
        <strong>${isEn ? 'ISSUE #44 · TUE 07:00 KST · 3-MIN READ' : 'ISSUE #44 · 매주 화요일 07:00 KST · 3분 브리핑'}</strong><br/>
        <span>${isEn ? 'Subject: $350B U.S. FDI Exposure, Busan Naval MRO & 3 Primary-Source Filings' : '제목: 3,500억 달러 대미 투자 리스크, 부산항 MRO 전환, 그리고 이번 주 1차 사료 3선'}</span>
      </div>
      <h4 style="font-family:var(--font-serif);font-size:1.15rem;margin:0 0 8px;">${isEn ? '01 · Three Verified Figures This Week' : '01 · 이번 주 반드시 기억할 숫자 3개'}</h4>
      <ul style="margin:0 0 16px;padding-left:18px;font-size:0.88rem;color:#3F4E46;line-height:1.65;">
        <li><strong>$350B</strong> — ${isEn ? 'Cumulative Korean corporate direct investment exposure subject to post-midterm U.S. committee shifts.' : '2026 미국 중간선거 이후 의회 세제·원산지 규정의 직접 영향권에 놓인 한국 대미 직접투자 규모.'}</li>
        <li><strong>1:1 T-Bills</strong> — ${isEn ? 'Short-term Treasury reserve rule anchoring regulated dollar stablecoins vs. stalled retail CBDC.' : '소매 CBDC 대신 민간 달러 스테이블코인으로 미 국채 수요를 재흡수하는 100% 준비금 구조.'}</li>
        <li><strong>$35B → $150B</strong> — ${isEn ? 'UAE ADQ’s Ras El-Hekma corridor acquisition reshaping Mediterranean sovereign capital.' : 'UAE 국부펀드 ADQ의 이집트 지중해 연안 개발권 확보 및 중동 오일머니 헤징 규모.'}</li>
      </ul>
      <h4 style="font-family:var(--font-serif);font-size:1.15rem;margin:0 0 8px;">${isEn ? '02 · Editor’s Desk Note' : '02 · 편집 데스크 비하인드 노트'}</h4>
      <p style="font-size:0.88rem;color:#3F4E46;line-height:1.65;margin:0 0 18px;">
        ${
          isEn
            ? 'Every Tuesday brief links straight to full MLA primary citations and chapter-indexed video segments—designed for executives who want verifiable facts in 3 minutes.'
            : '매주 화요일 뉴스레터는 본편에서 미처 다 담지 못한 원문 법안 조항과 MLA 사료 직행 링크를 3분 분량으로 압축해 전달합니다.'
        }
      </p>
      <button type="button" class="btn-paper-solid full-width" id="sampleSubscribeJumpBtn">${isEn ? 'Subscribe to Next Tuesday’s Dispatch →' : '다음 화요일 브리핑 무료 구독하기 →'}</button>
    `;
    openModal('WEEKLY INTELLIGENCE DISPATCH · SAMPLE', isEn ? 'Inside the Tuesday 07:00 KST Briefing' : '화요일 아침 7시 브리핑 샘플 미리보기', html);

    const jumpBtn = document.getElementById('sampleSubscribeJumpBtn');
    if (jumpBtn) {
      jumpBtn.addEventListener('click', () => {
        closeModal();
        const emailInput = document.getElementById('newsletterEmail');
        if (emailInput) {
          emailInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTimeout(() => emailInput.focus(), 350);
        }
      });
    }
  }

  /* --- Modal 4: Store Quick-View Specs & SKU Waitlist Capture --- */
  function openStoreQuickViewModal(skuId) {
    const isEn = currentLang === 'en';
    const sku = STORE_ITEMS.find((i) => i.id === skuId);
    const isAll = !sku;

    const topHtml = sku
      ? `
        <div class="sku-quickview-top">
          <img src="${sku.img}" alt="${escapeHtml(sku.title[currentLang])}" />
          <div>
            <span class="mono-meta" style="color:#134E36;font-weight:600;">${escapeHtml(sku.category[currentLang])} · ${sku.price}</span>
            <p style="margin:8px 0 0;font-size:0.88rem;color:#3F4E46;line-height:1.6;">${escapeHtml(sku.desc[currentLang])}</p>
            <ul class="sku-specs-list">
              ${sku.specs[currentLang].map(([k, v]) => `<li><strong>${escapeHtml(k)}</strong><span style="color:#3F4E46;text-align:right;">${escapeHtml(v)}</span></li>`).join('')}
            </ul>
          </div>
        </div>
      `
      : `<p class="modal-intro">${
          isEn
            ? 'All four 1BWS Curated Editions (Editorial Report, Heavyweight Crewneck, Debossed Research Diary, Forest Flip-Lid Tumbler) are in final studio production. Join the priority drop list to receive early checkout access.'
            : '1BWS 공식 큐레이션 에디션 4종(에디토리얼 리포트, 헤비웨이트 크루넥, 음각 리서치 다이어리, 포레스트 플립-리드 텀블러)은 초도 생산 및 검수 중입니다. 출시 알림을 등록하시면 선착순 프리오더 링크를 가장 먼저 보내드립니다.'
        }</p>`;

    const html = `
      ${topHtml}
      <form class="modal-form" id="storeWaitlistForm">
        <input type="hidden" name="sku" value="${sku ? sku.id : 'all-editions'}" />
        <div class="form-row-2">
          <div class="form-field">
            <label for="wlName">${isEn ? 'Name' : '성함'}</label>
            <input type="text" id="wlName" name="name" class="form-control" required placeholder="${isEn ? 'Your name' : '홍길동'}" />
          </div>
          <div class="form-field">
            <label for="wlEmail">${isEn ? 'Email Address' : '알림 받으실 이메일'}</label>
            <input type="email" id="wlEmail" name="email" class="form-control" required placeholder="reader@domain.com" />
          </div>
        </div>
        ${
          sku && sku.id === 'sku-crewneck'
            ? `<div class="form-field">
                 <label for="wlSize">${isEn ? 'Preferred Size' : '희망 사이즈'}</label>
                 <select id="wlSize" name="size" class="form-control">
                   <option value="M">M (Semi-Overfit)</option>
                   <option value="L" selected>L (Semi-Overfit)</option>
                   <option value="XL">XL (Semi-Overfit)</option>
                 </select>
               </div>`
            : ''
        }
        <p class="modal-form-note">${
          isEn
            ? 'Drop alerts are sent once upon official stock release. Zero spam.'
            : '출시 알림은 공식 오픈 시 1회 발송되며, 개인정보는 알림 발송 목적 외 사용하지 않습니다.'
        }</p>
        <button type="submit" class="btn-paper-solid full-width">${
          isEn ? 'Reserve Priority Drop Alert →' : '출시 알림 신청 완료하기 →'
        }</button>
        <div class="inline-feedback paper-feedback" id="storeWaitlistFeedback" hidden></div>
      </form>
    `;

    openModal(
      isAll ? 'CURATED EDITIONS · DROP ALERT' : 'EDITION SPECS · DROP ALERT',
      sku ? sku.title[currentLang] : isEn ? '1BWS Curated Editions Priority List' : '1BWS 전 에디션 출시 알림 신청',
      html
    );
    trackEvent('store_item_click', { sku: sku ? sku.id : 'all' });

    const form = document.getElementById('storeWaitlistForm');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        await handleInboundSubmission('store-waitlist', Object.fromEntries(fd.entries()), {
          submitBtn: form.querySelector('button[type="submit"]'),
          feedbackEl: document.getElementById('storeWaitlistFeedback'),
          successMsg: isEn
            ? 'Drop alert registered. You will receive priority launch access first.'
            : '출시 알림 등록이 완료되었습니다. 공식 오픈 시 가장 먼저 안내해 드립니다.',
          mailtoSubject: `[1BWS Editions Waitlist] ${sku ? sku.id : 'All Editions'}`,
        });
      });
    }
  }

  /* --- Modal 5: Desk 01 (Reader Tips) — Honest URL Field, Readable Dark Ink, Bilingual --- */
  function openTipsModal() {
    const isEn = currentLang === 'en';
    const html = `
      <p class="modal-intro">${
        isEn
          ? 'Submit primary-source leads, legislative filings, or regional angles directly to the 1BWS Editorial Desk. Reviewed every Monday & Thursday.'
          : '한국 언론이 놓치고 있는 글로벌 지정학·경제·산업 이슈나 1차 사료 링크를 편집 데스크에 제보해 주세요. 매주 월·목 정기 검토 후 채택 건에 회신합니다.'
      }</p>
      <form class="modal-form" id="tipsDeskForm">
        <div class="form-row-2">
          <div class="form-field">
            <label for="tipsTopic">${isEn ? 'Primary Discipline' : '제보 분야'}</label>
            <select id="tipsTopic" name="category" class="form-control" required>
              <option value="Geopolitics & Diplomacy">${isEn ? 'Geopolitics & Diplomacy' : '지정학 · 외교안보'}</option>
              <option value="Macroeconomics & Capital">${isEn ? 'Macroeconomics & Capital' : '거시경제 · 자본시장'}</option>
              <option value="Tech & Energy Grids">${isEn ? 'Tech & Energy Supply Chains' : '기술 · 에너지 공급망'}</option>
              <option value="Regional Field Report">${isEn ? 'Regional Field Intelligence' : '해외 현장 리포트'}</option>
            </select>
          </div>
          <div class="form-field">
            <label for="tipsEmail">${isEn ? 'Contact Email (Optional for Anonymous)' : '회신 이메일 (익명 제보 시 선택)'}</label>
            <input type="email" id="tipsEmail" name="email" class="form-control" placeholder="tipster@domain.com" />
          </div>
        </div>
        <div class="form-field">
          <label for="tipsSourceUrl">${isEn ? 'Primary-Source Document URL (PDF / Filing / Drive)' : '1차 사료 원문 링크 (정부 보고서 · PDF · Google Drive 등)'}</label>
          <input type="url" id="tipsSourceUrl" name="sourceUrl" class="form-control" placeholder="https://..." />
        </div>
        <div class="form-field">
          <label for="tipsBody">${isEn ? 'Issue Summary & Context' : '제보 핵심 내용 및 맥락'}</label>
          <textarea id="tipsBody" name="summary" class="form-control" required placeholder="${
            isEn ? 'Describe the structural issue and why it matters...' : '핵심 팩트와 한국/글로벌 관점에서의 중요성을 간략히 적어주세요...'
          }"></textarea>
        </div>
        <p class="modal-form-note">${
          isEn
            ? 'For sensitive or embargoed material, email request@tylerrasch.com directly with [CONFIDENTIAL TIP] in the subject.'
            : '대외비 또는 민감 사료의 경우 request@tylerrasch.com 으로 [비공개 제보] 말머리를 달아 직접 송부해 주세요.'
        }</p>
        <button type="submit" class="btn-terracotta-paper full-width">${isEn ? 'Submit to Editorial Desk →' : '편집 데스크에 제보 접수 →'}</button>
        <div class="inline-feedback paper-feedback" id="tipsDeskFeedback" hidden></div>
      </form>
    `;

    openModal('DESK 01 · EDITORIAL TIPS', isEn ? 'Reader Tips & Primary-Source Leads' : '독자 취재 제보 & 1차 사료 제안', html);

    const form = document.getElementById('tipsDeskForm');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        await handleInboundSubmission('tips', Object.fromEntries(fd.entries()), {
          submitBtn: form.querySelector('button[type="submit"]'),
          feedbackEl: document.getElementById('tipsDeskFeedback'),
          successMsg: isEn
            ? 'Tip received by the 1BWS Editorial Desk. Thank you for contributing.'
            : '편집 데스크에 제보가 접수되었습니다. 정기 검토 후 채택 시 회신드리겠습니다.',
          mailtoSubject: '[1BWS Editorial Tip]',
        });
      });
    }
  }

  /* --- Modal 6: Desk 02 (Fellowships & Careers) — Honest Portfolio URL, Bilingual --- */
  function openCareersModal() {
    const isEn = currentLang === 'en';
    const html = `
      <p class="modal-intro">${
        isEn
          ? 'Apply for multilingual research fellowships, editorial motion design, data journalism, or visiting regional panel roles. Selected candidates receive a reply within 5 business days.'
          : '외국어 1차 사료 리서치 펠로우, 에디토리얼 모션 디자이너, 데이터 저널리스트 및 객원 패널리스트 지원을 받습니다. 검토 후 채택 대상자에 한해 5영업일 내 회신드립니다.'
      }</p>
      <form class="modal-form" id="careersDeskForm">
        <div class="form-row-2">
          <div class="form-field">
            <label for="carName">${isEn ? 'Full Name' : '지원자 성함'}</label>
            <input type="text" id="carName" name="name" class="form-control" required placeholder="${isEn ? 'Jane Doe' : '김원빅'}" />
          </div>
          <div class="form-field">
            <label for="carEmail">${isEn ? 'Email Address' : '이메일 주소'}</label>
            <input type="email" id="carEmail" name="email" class="form-control" required placeholder="applicant@domain.com" />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label for="carTrack">${isEn ? 'Collaboration Track' : '지원 분야'}</label>
            <select id="carTrack" name="track" class="form-control" required>
              <option value="Multilingual Research Fellow">${isEn ? 'Multilingual Research Fellow' : '글로벌 1차 사료 리서치 펠로우'}</option>
              <option value="Editorial Motion Designer">${isEn ? 'Editorial Motion Graphics Designer' : '에디토리얼 모션 그래픽 디자이너'}</option>
              <option value="Data Journalist">${isEn ? 'Data Journalist / Infographic' : '데이터 저널리스트 · 인포그래픽'}</option>
              <option value="Visiting Regional Panelist">${isEn ? 'Visiting Regional Panelist' : '지역 전문 객원 패널리스트'}</option>
            </select>
          </div>
          <div class="form-field">
            <label for="carPortfolio">${isEn ? 'CV / Portfolio URL (Notion, Drive, LinkedIn)' : '이력서 / 포트폴리오 링크 (Notion, Drive, LinkedIn)'}</label>
            <input type="url" id="carPortfolio" name="portfolioUrl" class="form-control" required placeholder="https://..." />
          </div>
        </div>
        <div class="form-field">
          <label for="carNote">${isEn ? 'Languages & Brief Introduction' : '활용 가능 언어 및 핵심 경력 요약'}</label>
          <textarea id="carNote" name="bio" class="form-control" required placeholder="${
            isEn ? 'Key languages, research specialization, or notable projects...' : '1차 사료 독해 가능 언어, 전문 영역, 대표 프로젝트 등을 간략히 적어주세요...'
          }"></textarea>
        </div>
        <button type="submit" class="btn-paper-solid full-width">${isEn ? 'Submit Application →' : '펠로우십 · 협업 지원서 제출 →'}</button>
        <div class="inline-feedback paper-feedback" id="careersDeskFeedback" hidden></div>
      </form>
    `;

    openModal('DESK 02 · FELLOWSHIPS & CAREERS', isEn ? 'Research Fellowships & Collaborations' : '리서치 펠로우 & 프로덕션 협업 지원', html);

    const form = document.getElementById('careersDeskForm');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        await handleInboundSubmission('careers', Object.fromEntries(fd.entries()), {
          submitBtn: form.querySelector('button[type="submit"]'),
          feedbackEl: document.getElementById('careersDeskFeedback'),
          successMsg: isEn
            ? 'Application submitted. Our editorial leadership will respond within 5 business days if shortlisted.'
            : '지원서가 정상 접수되었습니다. 내부 검토 후 적합 포지션 매칭 시 5영업일 이내 회신드리겠습니다.',
          mailtoSubject: '[1BWS Fellowship / Career Application]',
        });
      });
    }
  }

  /* --- Modal 7A: Instant 2-Field Media Kit Gate (Separates Kit Access from B2B Brief!) --- */
  function openMediaKitGateModal() {
    const isEn = currentLang === 'en';
    const html = `
      <div class="modal-benchmark-bar">
        <strong>1BWS AUDITED BENCHMARK (${escapeHtml(liveStats.auditPeriod[currentLang])})</strong><br/>
        <span>${liveStats.subscribers[currentLang]} ${isEn ? 'Subscribers' : '구독자'} · ${liveStats.views90d[currentLang]} ${isEn ? '90-Day Views' : '90일 검증 조회수'} · ${liveStats.decisionMakers} ${isEn ? 'Age 25–54 Decision-Makers' : '25–54세 의사결정층'}</span>
      </div>
      <p class="modal-intro">${
        isEn
          ? 'Enter your company and work email to unlock instant access to the 2026 1BWS Media Kit, audience demographics, and commercial fact sheet.'
          : '소속 기업(또는 에이전시)과 직무 이메일을 입력하시면 2026 원빅월드쇼 미디어 킷과 오디언스 팩트시트 열람 링크가 즉시 활성화됩니다.'
      }</p>
      <form class="modal-form" id="mediaKitGateForm">
        <div class="form-row-2">
          <div class="form-field">
            <label for="mkCompany">${isEn ? 'Company / Agency' : '소속 기업 · 기관명'}</label>
            <input type="text" id="mkCompany" name="company" class="form-control" required placeholder="${isEn ? 'Acme Corp / Agency' : '(주)기업명 / 에이전시'}" />
          </div>
          <div class="form-field">
            <label for="mkEmail">${isEn ? 'Work Email' : '직무 이메일'}</label>
            <input type="email" id="mkEmail" name="email" class="form-control" required placeholder="name@company.com" />
          </div>
        </div>
        <button type="submit" class="btn-paper-solid full-width">${isEn ? 'Unlock 2026 Media Kit Instantly →' : '2026 미디어킷 즉시 열람하기 →'}</button>
        <div class="inline-feedback paper-feedback" id="mediaKitGateFeedback" hidden></div>
      </form>
    `;

    openModal('INSTANT MEDIA KIT ACCESS', isEn ? '2026 1BWS Media Kit & Audience Fact Sheet' : '2026 공식 미디어킷 즉시 열람', html);

    const form = document.getElementById('mediaKitGateForm');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const fb = document.getElementById('mediaKitGateFeedback');
        await handleInboundSubmission('media-kit', Object.fromEntries(fd.entries()), {
          submitBtn: form.querySelector('button[type="submit"]'),
          feedbackEl: fb,
          successMsg: isEn
            ? 'Media Kit unlocked! Open the full bilingual Media Kit below or download brand assets.'
            : '미디어킷 열람이 활성화되었습니다. 아래 버튼을 눌러 공식 미디어킷 페이지로 바로 이동하세요.',
          mailtoSubject: '[1BWS 2026 Media Kit Request]',
          extraHtml: `<div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:8px;"><a href="/en/media-kit" class="btn-paper-solid" style="color:#F5F2EB;text-decoration:none;">${isEn ? 'Open 2026 Media Kit Now ↗' : '2026 미디어킷 페이지 바로 열기 ↗'}</a></div>`,
        });
        trackEvent('b2b_kit_download', { company: fd.get('company') });
      });
    }
  }

  /* --- Modal 7B: Dedicated B2B Partnership Brief (Separated Name & Work Email, Budget, SLA) --- */
  function openB2BModal(preselectedFormat = '') {
    const isEn = currentLang === 'en';
    const formats = [
      'Branded Deep-Dive Documentary',
      'Intelligence Dossier Underwriting',
      'Lounge Podcast & Forum Sponsorship',
      'Executive Briefing & Editorial Segment',
    ];
    const formatLabelsKo = {
      'Branded Deep-Dive Documentary': '브랜디드 심층 다큐멘터리 본편',
      'Intelligence Dossier Underwriting': '1차 사료 리서치 도시에 공동 발간',
      'Lounge Podcast & Forum Sponsorship': '라운지 팟캐스트 · 오프라인 포럼 후원',
      'Executive Briefing & Editorial Segment': '주간 뉴스레터 · 에디토리얼 세그먼트 통합',
    };

    const html = `
      <div class="modal-benchmark-bar">
        <strong>1BWS AUDITED BENCHMARK (${escapeHtml(liveStats.auditPeriod[currentLang])})</strong><br/>
        <span>${liveStats.subscribers[currentLang]} ${isEn ? 'Subscribers' : '구독자'} · ${liveStats.views90d[currentLang]} ${isEn ? '90-Day Views' : '90일 검증 조회수'} · ${liveStats.decisionMakers} ${isEn ? 'Decision-Makers' : '의사결정층'} · ${liveStats.retention} ${isEn ? 'Retention' : '리텐션'}</span>
      </div>
      <form class="modal-form" id="b2bBriefForm">
        <div class="form-row-2">
          <div class="form-field">
            <label for="b2bName">${isEn ? 'Contact Name & Title' : '담당자 성함 및 직함'}</label>
            <input type="text" id="b2bName" name="contactName" class="form-control" required placeholder="${isEn ? 'Alex Kim, VP Marketing' : '김지수 팀장 / 브랜드마케팅팀'}" />
          </div>
          <div class="form-field">
            <label for="b2bEmail">${isEn ? 'Work Email' : '직무 이메일'}</label>
            <input type="email" id="b2bEmail" name="workEmail" class="form-control" required placeholder="name@company.com" />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label for="b2bCompany">${isEn ? 'Organization / Brand' : '소속 기업 · 기관명'}</label>
            <input type="text" id="b2bCompany" name="organization" class="form-control" required placeholder="${isEn ? 'Organization name' : '기업·기관명'}" />
          </div>
          <div class="form-field">
            <label for="b2bFormat">${isEn ? 'Partnership Format' : '희망 파트너십 포맷'}</label>
            <select id="b2bFormat" name="format" class="form-control" required>
              ${formats
                .map(
                  (f) =>
                    `<option value="${f}" ${preselectedFormat === f ? 'selected' : ''}>${isEn ? f : formatLabelsKo[f]}</option>`
                )
                .join('')}
            </select>
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label for="b2bBudget">${isEn ? 'Estimated Budget Tier' : '예상 캠페인 예산 규모'}</label>
            <select id="b2bBudget" name="budgetTier" class="form-control">
              <option value="KRW 30M - 50M">${isEn ? '$20K – $40K (KRW 30M–50M)' : '3,000만 ~ 5,000만 원'}</option>
              <option value="KRW 50M - 100M">${isEn ? '$40K – $80K (KRW 50M–100M)' : '5,000만 ~ 1억 원'}</option>
              <option value="KRW 100M+">${isEn ? '$80K+ (Annual / Multi-Episode)' : '1억 원 이상 (연간 · 시리즈 파트너십)'}</option>
              <option value="Discuss">${isEn ? 'To be discussed with Tyler Media' : '협의 후 결정'}</option>
            </select>
          </div>
          <div class="form-field">
            <label for="b2bQuarter">${isEn ? 'Target Launch Window' : '희망 집행 시기'}</label>
            <select id="b2bQuarter" name="targetWindow" class="form-control">
              <option value="Immediate (Next 30 Days)">${isEn ? 'Immediate (Within 30 Days)' : '즉시 협의 (30일 이내)'}</option>
              <option value="Next Quarter">${isEn ? 'Next Quarter' : '차기 분기'}</option>
              <option value="2027 Annual Plan">${isEn ? '2027 Annual Planning' : '2027 연간 캠페인 기획'}</option>
            </select>
          </div>
        </div>
        <div class="form-field">
          <label for="b2bBrief">${isEn ? 'Campaign Objective & Brief' : '캠페인 목표 및 제안 요약'}</label>
          <textarea id="b2bBrief" name="brief" class="form-control" required placeholder="${
            isEn ? 'Share key themes, launch dates, or target audience goals...' : '핵심 브랜드 메시지, 타깃 오디언스, 희망 일정을 간략히 적어주세요...'
          }"></textarea>
        </div>
        <p class="modal-form-note">${
          isEn
            ? 'Executive SLA: Tyler Media Partnerships Desk responds within 24 business hours (direct: request@tylerrasch.com).'
            : 'Executive SLA: 타일러 미디어 파트너십 본부에서 영업일 기준 24시간 이내 직접 회신드립니다 (직통: request@tylerrasch.com).'
        }</p>
        <button type="submit" class="btn-paper-solid full-width">${isEn ? 'Submit Executive Partnership Brief →' : '파트너십 제안 문의 접수 →'}</button>
        <div class="inline-feedback paper-feedback" id="b2bBriefFeedback" hidden></div>
      </form>
    `;

    openModal('TYLER MEDIA · EXECUTIVE DESK', isEn ? 'Brand Partnership & Sponsorship Brief' : '브랜드 파트너십 · 맞춤 제안 문의', html);

    const form = document.getElementById('b2bBriefForm');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        await handleInboundSubmission('b2b', Object.fromEntries(fd.entries()), {
          submitBtn: form.querySelector('button[type="submit"]'),
          feedbackEl: document.getElementById('b2bBriefFeedback'),
          successMsg: isEn
            ? 'Partnership brief received. Our Executive Producer & Partnerships Desk will respond within 24 business hours.'
            : '파트너십 제안이 정상 접수되었습니다. 영업일 24시간 이내 전담 본부에서 회신드리겠습니다.',
          mailtoSubject: `[1BWS B2B Partnership] ${fd.get('organization') || ''}`,
        });
        trackEvent('b2b_inquiry_submit', { format: fd.get('format'), budget: fd.get('budgetTier') });
      });
    }
  }

  /* --- Modal 8: Editorial Standards & AI Disclosure Policy (Unified Titles!) --- */
  function openEthicsModal() {
    const isEn = currentLang === 'en';
    const html = isEn
      ? `
        <p class="modal-intro">One Big World Show (1BWS) operates under transparent journalistic governance overseen by <strong>Main Host Tyler Rasch</strong> and <strong>Executive Producer Young PD (Tyler Media)</strong>.</p>
        <h4 style="font-family:var(--font-serif);margin:0 0 6px;">1. Primary-Source Cross-Verification</h4>
        <p style="font-size:0.88rem;color:#3F4E46;line-height:1.68;margin:0 0 14px;">Every quantitative claim and statutory interpretation is cross-checked against original government bills, central bank publications, multilateral datasets, or peer-reviewed scholarship and indexed in MLA format.</p>
        <h4 style="font-family:var(--font-serif);margin:0 0 6px;">2. Transparent AI Assistance Disclosure</h4>
        <p style="font-size:0.88rem;color:#3F4E46;line-height:1.68;margin:0 0 14px;">AI tools are utilized strictly as productivity aids for multilingual document indexing, translation triage, and motion-graphic prototyping. Final factual verification, narrative judgment, and editorial responsibility rest 100% with human editors and panelists.</p>
        <h4 style="font-family:var(--font-serif);margin:0 0 6px;">3. Commercial Independence Firewall</h4>
        <p style="font-size:0.88rem;color:#3F4E46;line-height:1.68;margin:0;">All sponsored segments, branded documentaries, and underwritten dossiers carry clear disclosure and undergo the identical primary-source verification gate.</p>
      `
      : `
        <p class="modal-intro">원빅월드쇼(1BWS)는 <strong>메인 호스트 타일러 라쉬</strong>와 <strong>타일러 미디어 총괄 프로듀서 영 PD</strong>의 에디토리얼 거버넌스 아래 다음 3대 원칙을 준수합니다.</p>
        <h4 style="font-family:var(--font-serif);margin:0 0 6px;">1. 1차 사료 교차 검증 및 MLA 인용 원칙</h4>
        <p style="font-size:0.88rem;color:#3F4E46;line-height:1.68;margin:0 0 14px;">방송과 도시에에 인용되는 모든 핵심 통계와 법령 해석은 정부·의회 원문, 중앙은행 보고서, 국제기구 데이터 등 1차 사료 대조를 거치며 MLA 표준 출처를 공개합니다.</p>
        <h4 style="font-family:var(--font-serif);margin:0 0 6px;">2. AI 리서치 보조 투명성 고지</h4>
        <p style="font-size:0.88rem;color:#3F4E46;line-height:1.68;margin:0 0 14px;">AI는 다국어 문헌 색인, 번역 초벌 검토, 시각 자료 프로토타이핑 등 보조 도구로만 활용되며, 최종 사실 검증과 논지 결정 및 편집 책임은 전적으로 편집부와 패널리스트에게 있습니다.</p>
        <h4 style="font-family:var(--font-serif);margin:0 0 6px;">3. 편집 독립성 및 후원 투명 표기</h4>
        <p style="font-size:0.88rem;color:#3F4E46;line-height:1.68;margin:0;">모든 브랜드 파트너십과 공동 발간 콘텐츠는 유료·후원 표기 기준을 명확히 준수하며, 일반 본편과 동일한 1차 사료 검증 절차를 통과합니다.</p>
      `;

    openModal('EDITORIAL GOVERNANCE', isEn ? 'Editorial Standards & AI Disclosure Policy' : '편집 원칙 · 1차 사료 검증 & AI 윤리 정책', html);
  }

  /* ------------------------------------------------------------------------
     13. NON-SILENT AWAITED INBOUND SUBMISSION ENGINE (ZERO LEAD LOSS)
     ------------------------------------------------------------------------ */
  async function handleInboundSubmission(desk, data, { submitBtn, feedbackEl, successMsg, mailtoSubject, extraHtml = '' }) {
    const isEn = currentLang === 'en';
    const originalText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = isEn ? 'Submitting...' : '접수 중...';
    }

    const mailBody = encodeURIComponent(
      Object.entries(data)
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n')
    );
    const mailtoHref = `mailto:request@tylerrasch.com?subject=${encodeURIComponent(mailtoSubject)}&body=${mailBody}`;

    try {
      const res = await fetch('/api/1bws-inbound', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ desk, data: { ...data, lang: currentLang } }),
      });
      const json = await res.json().catch(() => ({}));

      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Inbound desk error');
      }

      if (feedbackEl) {
        feedbackEl.hidden = false;
        feedbackEl.classList.remove('is-error');
        const directBackupNote = !json.forwarded
          ? `<div style="margin-top:8px;font-size:0.8rem;">${
              isEn
                ? `Need urgent confirmation? <a href="${mailtoHref}">Send directly via email →</a>`
                : `긴급 회신이 필요하신가요? <a href="${mailtoHref}">이메일로 즉시 사본 발송 →</a>`
            }</div>`
          : '';
        feedbackEl.innerHTML = `<strong>✓ ${escapeHtml(successMsg)}</strong>${directBackupNote}${extraHtml}`;
      }
      showToast(successMsg);
      return true;
    } catch (_) {
      if (feedbackEl) {
        feedbackEl.hidden = false;
        feedbackEl.classList.add('is-error');
        feedbackEl.innerHTML = isEn
          ? `<strong>Temporary network issue.</strong> Please send your brief directly with one click: <a href="${mailtoHref}">Email request@tylerrasch.com →</a>`
          : `<strong>일시적인 통신 지연이 발생했습니다.</strong> 누락 방지를 위해 아래 버튼으로 즉시 이메일 발송해 주세요: <a href="${mailtoHref}">request@tylerrasch.com 으로 바로 보내기 →</a>`;
      }
      return false;
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    }
  }

  /* ------------------------------------------------------------------------
     14. LANGUAGE ENGINE, NAVIGATION & LIVE API HYDRATION
     ------------------------------------------------------------------------ */
  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'ko';
    document.documentElement.lang = currentLang;

    const dict = I18N[currentLang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) {
        if (key === 'hero_h1') {
          el.innerHTML = dict[key];
        } else {
          el.textContent = dict[key];
        }
      }
    });

    const nlInput = document.getElementById('newsletterEmail');
    if (nlInput && dict.newsletter_placeholder) {
      nlInput.placeholder = dict.newsletter_placeholder;
    }

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      const act = btn.dataset.lang === currentLang;
      btn.classList.toggle('active', act);
      btn.setAttribute('aria-pressed', String(act));
    });

    applyLiveStatsToDOM();
    renderHeroLeadDispatch(currentPillarKey);
    renderFeaturedEpisode(currentFeaturedEpId, false, 0);
    renderEpisodeGrid();
    renderDossiers();
    renderPanelsAndMasthead();
    renderPressRoom();
    renderStore();
  }

  function jumpAndPlayEpisode(epId) {
    const hub = document.getElementById('media-hub');
    if (hub) hub.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => {
      renderFeaturedEpisode(epId, true, 0);
    }, 300);
  }

  function showToast(msg) {
    const region = document.getElementById('toastRegion');
    if (!region) return;
    const item = document.createElement('div');
    item.className = 'toast-item';
    item.textContent = msg;
    region.appendChild(item);
    setTimeout(() => item.remove(), 4200);
  }

  async function hydrateLiveAPIs() {
    // 1. Live Stats
    fetch('/api/1bws-stats')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !data.ok) return;
        if (data.subscribers?.ko) liveStats.subscribers.ko = data.subscribers.ko;
        if (data.subscribers?.en) liveStats.subscribers.en = data.subscribers.en;
        if (data.kpis?.views90d?.ko) liveStats.views90d.ko = data.kpis.views90d.ko;
        if (data.kpis?.views90d?.en) liveStats.views90d.en = data.kpis.views90d.en;
        if (data.kpis?.decisionMakersPct) liveStats.decisionMakers = data.kpis.decisionMakersPct;
        if (data.kpis?.retentionPct) liveStats.retention = data.kpis.retentionPct;
        applyLiveStatsToDOM();
      })
      .catch(() => {});

    // 2. Live Sanity Dossiers
    fetch('/api/1bws-dossiers')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.ok && Array.isArray(data.items) && data.items.length > 0) {
          liveSanityDossiers = data.items;
          renderDossiers();
        }
      })
      .catch(() => {});

    // 3. Live Sanity Press
    fetch('/api/1bws-press')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.ok && Array.isArray(data.items) && data.items.length > 0) {
          liveSanityPress = data.items;
          renderPressRoom();
        }
      })
      .catch(() => {});
  }

  /* ------------------------------------------------------------------------
     15. EVENT WIRING & BOOTSTRAP
     ------------------------------------------------------------------------ */
  function bindEvents() {
    // Language Switcher
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
    });

    // Mobile Index Drawer
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mobileDrawer = document.getElementById('mobileNavDrawer');
    if (mobileBtn && mobileDrawer) {
      mobileBtn.addEventListener('click', () => {
        const willOpen = mobileDrawer.hidden;
        mobileDrawer.hidden = !willOpen;
        mobileBtn.setAttribute('aria-expanded', String(willOpen));
      });
      mobileDrawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          mobileDrawer.hidden = true;
          mobileBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Hero Charter Drawer
    const manifestoBtn = document.getElementById('toggleManifestoBtn');
    const manifestoDrawer = document.getElementById('manifestoDrawer');
    const closeManifestoBtn = document.getElementById('closeManifestoDrawerBtn');
    if (manifestoBtn && manifestoDrawer) {
      manifestoBtn.addEventListener('click', () => {
        const willOpen = manifestoDrawer.hidden;
        manifestoDrawer.hidden = !willOpen;
        manifestoBtn.setAttribute('aria-expanded', String(willOpen));
      });
    }
    if (closeManifestoBtn && manifestoDrawer && manifestoBtn) {
      closeManifestoBtn.addEventListener('click', () => {
        manifestoDrawer.hidden = true;
        manifestoBtn.setAttribute('aria-expanded', 'false');
        manifestoBtn.focus();
      });
    }

    // Hero 4 Editorial Pillar Tabs
    document.querySelectorAll('.pillar-tab').forEach((tab) => {
      tab.addEventListener('click', () => renderHeroLeadDispatch(tab.dataset.pillar));
    });

    const leadPlayBtn = document.getElementById('leadDispatchPlayBtn');
    if (leadPlayBtn) {
      leadPlayBtn.addEventListener('click', () => jumpAndPlayEpisode(leadPlayBtn.dataset.episodeId));
    }
    const leadDossierBtn = document.getElementById('leadDispatchDossierBtn');
    if (leadDossierBtn) {
      leadDossierBtn.addEventListener('click', () => openDossierDrawer(leadDossierBtn.dataset.dossierId));
    }

    // Media Hub Format Filter Tabs
    document.querySelectorAll('#mediaFilterTabs .filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentFormatFilter = btn.dataset.format;
        document.querySelectorAll('#mediaFilterTabs .filter-pill').forEach((b) => {
          const act = b === btn;
          b.classList.toggle('active', act);
          b.setAttribute('aria-selected', String(act));
        });
        renderEpisodeGrid();
      });
    });

    const featuredDossierBtn = document.getElementById('featuredOpenDossierBtn');
    if (featuredDossierBtn) {
      featuredDossierBtn.addEventListener('click', () => openDossierDrawer(featuredDossierBtn.dataset.dossierId));
    }

    // Dossier Filters
    document.querySelectorAll('#disciplineFilters .paper-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentTopicFilter = btn.dataset.topic;
        syncFilterPills();
        renderDossiers();
      });
    });
    document.querySelectorAll('#regionFilters .paper-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentRegionFilter = btn.dataset.region;
        syncFilterPills();
        renderDossiers();
      });
    });

    // Dossier Drawer Controls
    const closeDrawerBtn = document.getElementById('closeDossierDrawerBtn');
    const drawerBackdrop = document.getElementById('dossierBackdrop');
    const drawerScroll = document.getElementById('drawerScrollContainer');
    const copyLinkBtn = document.getElementById('copyDossierLinkBtn');

    if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeDossierDrawer);
    if (drawerBackdrop) {
      drawerBackdrop.addEventListener('click', (e) => {
        if (e.target === drawerBackdrop) closeDossierDrawer();
      });
    }
    if (drawerScroll) drawerScroll.addEventListener('scroll', updateDrawerProgress, { passive: true });
    if (copyLinkBtn) {
      copyLinkBtn.addEventListener('click', () => {
        const url = `${window.location.origin}${window.location.pathname}#dossier=${activeDrawerDossier?.id || ''}`;
        navigator.clipboard?.writeText(url);
        showToast(currentLang === 'en' ? 'Dossier link copied.' : '도시에 링크가 복사되었습니다.');
      });
    }

    // End-of-Dossier Inline Newsletter Form
    const drawerNlForm = document.getElementById('drawerNewsletterForm');
    if (drawerNlForm) {
      drawerNlForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('drawerNewsletterEmail')?.value.trim();
        if (!email || !email.includes('@')) return;
        await handleInboundSubmission('newsletter', { email, sourceDossier: activeDrawerDossier?.code || '' }, {
          submitBtn: drawerNlForm.querySelector('button[type="submit"]'),
          feedbackEl: document.getElementById('drawerNewsletterFeedback'),
          successMsg:
            currentLang === 'en'
              ? 'Subscribed! Watch your inbox next Tuesday at 07:00 KST.'
              : '구독 신청이 완료되었습니다. 다음 화요일 아침 7시에 보내드립니다.',
          mailtoSubject: '[1BWS Weekly Dispatch Subscription]',
        });
        trackEvent('newsletter_submit', { placement: 'dossier_footer' });
      });
    }

    // Main Weekly Dispatch Newsletter Form
    const nlForm = document.getElementById('newsletterForm');
    if (nlForm) {
      nlForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const emailInput = document.getElementById('newsletterEmail');
        const email = emailInput?.value.trim();
        const fb = document.getElementById('newsletterFeedback');
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          if (fb) {
            fb.hidden = false;
            fb.classList.add('is-error');
            fb.textContent =
              currentLang === 'en'
                ? 'Please enter a valid email address.'
                : '올바른 이메일 주소를 입력해 주세요.';
          }
          emailInput?.focus();
          return;
        }
        const ok = await handleInboundSubmission('newsletter', { email }, {
          submitBtn: document.getElementById('newsletterSubmitBtn'),
          feedbackEl: fb,
          successMsg:
            currentLang === 'en'
              ? 'Subscribed! You will receive the Tuesday 07:00 KST Intelligence Dispatch.'
              : '구독이 완료되었습니다! 매주 화요일 아침 7시 1BWS 위클리 디스패치를 보내드립니다.',
          mailtoSubject: '[1BWS Weekly Dispatch Subscription]',
        });
        if (ok && emailInput) emailInput.value = '';
        trackEvent('newsletter_submit', { placement: 'dispatch_band' });
      });
    }

    // Modal Triggers
    document.getElementById('openSampleDispatchBtn')?.addEventListener('click', openSampleDispatchModal);
    document.getElementById('openPressKitModalBtn')?.addEventListener('click', openPressKitModal);
    document.getElementById('storeWaitlistAllBtn')?.addEventListener('click', () => openStoreQuickViewModal(null));
    document.getElementById('openTipsModalBtn')?.addEventListener('click', openTipsModal);
    document.getElementById('openCareersModalBtn')?.addEventListener('click', openCareersModal);
    document.getElementById('openMediaKitGateBtn')?.addEventListener('click', openMediaKitGateModal);
    document.getElementById('openB2BModalBtn')?.addEventListener('click', () => openB2BModal(''));
    document.getElementById('openEthicsModalBtn')?.addEventListener('click', openEthicsModal);

    // Commercial Packaging Format Cards -> Pre-select inside B2B Modal
    document.querySelectorAll('[data-b2b-format]').forEach((card) => {
      card.addEventListener('click', () => openB2BModal(card.dataset.b2bFormat));
    });

    // Modal Close & Escape Key
    document.getElementById('closeEditorialModalBtn')?.addEventListener('click', closeModal);
    document.getElementById('editorialModalBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'editorialModalBackdrop') closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
        closeDossierDrawer();
      }
    });

    // Floating Seal: Visible after scrolling past Hero, Auto-Hidden when Footer enters view
    const sealBtn = document.getElementById('floatingSealBtn');
    const footerEl = document.getElementById('siteFooter');
    let footerInView = false;

    if (sealBtn) {
      sealBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

      if (footerEl && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver(
          (entries) => {
            footerInView = entries.some((en) => en.isIntersecting);
            sealBtn.classList.toggle('is-visible', window.scrollY > 520 && !footerInView);
          },
          { threshold: 0.05 }
        );
        io.observe(footerEl);
      }

      window.addEventListener(
        'scroll',
        () => {
          sealBtn.classList.toggle('is-visible', window.scrollY > 520 && !footerInView);
        },
        { passive: true }
      );
    }

    // Active Nav Highlight on Scroll
    const navLinks = Array.from(document.querySelectorAll('.primary-nav .nav-link'));
    const sections = navLinks
      .map((a) => document.querySelector(a.getAttribute('href')))
      .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
      const secObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              const id = `#${en.target.id}`;
              navLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === id));
            }
          });
        },
        { rootMargin: '-30% 0px -60% 0px' }
      );
      sections.forEach((s) => secObserver.observe(s));
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    applyLanguage('ko');
    hydrateLiveAPIs();
  });
})();
