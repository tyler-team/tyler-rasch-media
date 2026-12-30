/* ==========================================================================
   ONE BIG WORLD SHOW (1BWS) — EDITORIAL & PARTNERSHIP PORTAL ENGINE
   Live @1BWS Broadcast Feed · Primary-Source Dossiers · Full Press Reader
   100% Bilingual Executive Commercial Partnerships Suite
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. STATE & SINGLE-SOURCE AUDITED METRICS (2026 Q4 VERIFIED)
     ------------------------------------------------------------------------ */
  let currentLang = 'ko';
  let currentFormatFilter = 'all';
  let currentTopicFilter = 'all';
  let currentRegionFilter = 'all';
  let currentFeaturedEpId = 'ep-dhku';
  let currentPillarKey = 'grid';
  let activeDrawerDossier = null;
  let lastFocusedEl = null;

  const liveStats = {
    subscribers: { ko: '89.1만+', en: '891K+' },
    views90d: { ko: '2,384만+', en: '23.8M+' },
    decisionMakers: '84.5%',
    retention: '60.6%',
    auditPeriod: {
      ko: '2026 Q4 검증 지표 · 90일 노출 1억 400만+ · 누적 시청 590만+ 시간 · TV·PC 시청 36.9%',
      en: 'AUDITED Q4 2026 · 104M+ 90-DAY IMPRESSIONS · 5.9M+ HRS WATCH TIME · 36.9% TV & DESKTOP',
    },
  };

  let liveSanityDossiers = [];
  let liveSanityPress = [];

  /* ------------------------------------------------------------------------
     2. ANALYTICS EVENT HELPER
     ------------------------------------------------------------------------ */
  function trackEvent(eventName, params = {}) {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', eventName, params);
      if (window.va && typeof window.va === 'function') window.va('event', { name: eventName, data: params });
      window.dispatchEvent(new CustomEvent('1bws:analytics', { detail: { eventName, params } }));
    } catch (_) {
      // ignore
    }
  }

  /* ------------------------------------------------------------------------
     3. BILINGUAL UI DICTIONARY (100% KR + EN)
     ------------------------------------------------------------------------ */
  const I18N = {
    ko: {
      brand_submark: '원빅월드쇼 · 1BWS',
      nav_broadcast: '영상',
      nav_dossiers: '심층 리포트',
      nav_panels: '패널',
      nav_dispatch: '주간 브리핑',
      nav_press: '보도자료',
      nav_store: '스토어',
      nav_participate: '제보·지원',
      nav_partnerships: '협업',
      nav_subscribe: '뉴스레터 구독',
      mobile_index_btn: '메뉴',
      banner_partner_tag: 'BRAND PARTNERSHIPS',
      banner_partner_text: '25–64세 핵심 의사결정층 84.5% · 1.35M+ 에코시스템 — 2026–2027 브랜드 파트너십',
      banner_partner_cta: '협업 · 광고 문의',

      hero_dateline_left: 'SEOUL · GLOBAL EDITION · VOL. 2026',
      hero_dateline_right: 'PRIMARY-SOURCE EXPLANATORY JOURNALISM',
      hero_kicker: 'BEYOND THE HEADLINES · ONE BIG WORLD SHOW',
      hero_h1: '헤드라인 너머,<br />하나의 세계를 읽다.',
      hero_lead:
        '타일러 라쉬와 각 대륙의 전문 패널이 정부 1차 사료와 MLA 교차 검증을 바탕으로 지정학·거시경제·에너지·기술 패권의 구조를 명쾌하게 해독합니다.',
      hero_cta_primary: '최신 영상 시청',
      hero_cta_secondary: '1차 사료 심층 리포트 탐색',
      hero_charter_link: '편집 선언문 및 검증 원칙 열람 (Editorial Charter)',
      hero_stat_1_label: '글로벌 지식 오디언스 (YouTube)',
      hero_stat_2_val: '100% MLA',
      hero_stat_2_label: '정부·국제기구 1차 사료 교차 검증',
      hero_stat_3_label: '25–64세 핵심 비즈니스 의사결정층',
      lead_play_btn: '영상 재생',
      lead_dossier_btn: '심층 리포트 ↗',
      pillar_1: '미국·북미',
      pillar_2: '유럽·중동',
      pillar_3: '남미·광물',
      pillar_4: '남아시아',
      pillar_5: '한국·동북아',

      manifesto_kicker: '1BWS EDITORIAL CHARTER & VERIFICATION STANDARD',
      btn_close: '닫기',
      manifesto_h3: '우리는 속보 경쟁이 아닌 구조적 맥락을 기록합니다.',
      manifesto_p1:
        '원빅월드쇼(1BWS)는 자극적인 2차 보도를 배제하고, 미 의회 법안·중앙은행 보고서·국제기구 통계·현지 원어 사료에 기반한 교차 검증 저널리즘을 지향합니다.',
      manifesto_p2:
        '모든 심층 브리핑은 글로벌 시청자와 의사결정권자가 직접 원문을 대조할 수 있도록 MLA 표준 인용과 1차 사료 심층 리포트를 함께 제공합니다.',
      charter_dt_1: 'MAIN PANEL',
      charter_dd_1: '타일러 라쉬 (Tyler Rasch) — 시카고대 국제학 · 서울대 외교학 석사',
      charter_dt_2: 'PRODUCTION HOUSE',
      charter_dd_2: '타일러 미디어 (Tyler Media) — 영PD (Executive Producer & Head)',
      charter_dt_3: 'AUDITED REACH',
      charter_dd_3_sub: '구독자',
      charter_dd_3_views: '최근 90일 검증 조회수 (2026 Q4)',

      media_h2: '글로벌 심층 브리핑 & 라운지 팟캐스트',
      media_sub:
        '@1bigworldshow 유튜브 채널과 자동 연동되어 최신 업로드 순으로 정렬됩니다. 챕터 타임스탬프와 1차 사료 심층 리포트를 함께 탐색할 수 있습니다.',
      yt_subscribe_label: 'YouTube 구독하기',
      tab_all: '전체 (최신순)',
      tab_main: '심층 본편 (Main)',
      tab_podcast: '라운지 팟캐스트 (Podcast)',
      tab_clip: '핵심 클립 (Clips)',
      briefing_key_points: '핵심 브리핑 요약 · KEY TAKEAWAYS',
      btn_watch_now: '지금 바로 재생하기',
      btn_open_paired_dossier: '연계 심층 리포트 읽기',

      dossier_h2: '심층 리포트',
      dossier_sub:
        '정부 보고서, 의회 법안 원문, 국제기구 통계를 교차 검증해 정리한 MLA 인용 기반 심층 리포트입니다.',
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

      panels_h2: '메인 패널 & 글로벌 패널',
      panels_sub:
        '각 대륙의 언어와 제도를 직접 경험한 패널리스트들이 한국 중심의 시각을 넘어 입체적인 1차 해석을 제시합니다.',
      panels_row1_label: 'REGIONAL & DOMAIN PANELS',
      panels_row2_label: 'EXECUTIVE PRODUCTION · 제작 총괄',

      dispatch_kicker: 'WEEKLY INTELLIGENCE DISPATCH',
      dispatch_h2: '매주 화요일 아침 7시, 이번 주 꼭 읽어야 할 글로벌 판의 핵심을 3분 브리핑으로 전해드립니다.',
      dispatch_desc:
        '이번 주 본편 핵심 지표 3개, 비하인드 데스크 노트, 방금 공개된 1차 사료 심층 리포트(MLA) 직행 링크까지 — 알고리즘 소음 없이 이메일로 받아보세요.',
      newsletter_email_label: '이메일 주소',
      newsletter_placeholder: '이메일 주소를 입력하세요 (예: reader@domain.com)',
      newsletter_submit_btn: '뉴스레터 구독하기 →',
      nl_consent_privacy: '[필수] 뉴스레터 발송을 위한 개인정보(이메일) 수집·이용 동의',
      nl_consent_marketing: '[선택] 1BWS 이벤트·파트너십 소식 수신 동의',
      dispatch_pipa_note:
        '무료 구독 · 주 1회 발송 · 언제든 1클릭 수신거부 · 구독 신청 시 뉴스레터 발송을 위한 이메일 수집에 동의합니다.',
      dispatch_sample_btn: '화요일 브리핑 샘플 미리보기 →',
      ig_title: '1BWS 공식 인스타그램 공지채널',
      ig_desc:
        '매주 본편 발행 직후 3줄 브리핑, 차기 취재 데스크 노트, 실시간 1차 사료 팩트체크 및 독자 리서치 설문이 가장 먼저 업데이트됩니다.',
      ig_cta: '인스타그램 공식 채널 입장하기',

      press_h2: '보도자료',
      press_sub:
        '원빅월드쇼 공식 보도자료 전문(현장·스튜디오 사진 포함), 브랜드 자산(PNG/SVG), 공식 PDF 미디어킷을 한곳에서 바로 확인·다운로드하실 수 있습니다.',
      press_full_kit_link: '공식 미디어 킷 (EN) ↗',
      press_kit_h3: '1BWS 공식 브랜드 & 프레스 킷',
      pk_item_1: '공식 브랜드 마크 (PNG & Vector SVG 6종)',
      pk_item_2: '메인 패널 및 글로벌 패널 공식 스튜디오 초상 (고해상도)',
      pk_item_3: '2026 국문·영문 공식 미디어킷 PDF & 보일러플레이트',
      press_kit_btn: '프레스 킷 자산 다운로드 열기 →',

      store_h2: '1BWS 오리지널 에디션',
      store_sub:
        '인쇄 리포트, 헤비웨이트 크루넥 스웨트셔츠, 음각 리서치 다이어리, 플립-리드 보온 텀블러 — 소장 가치 있는 공식 출간물과 오리지널 에디션을 선보입니다.',
      store_header_cta: '전 에디션 출시 알림 신청 →',

      part_h2: '취재 제보 및 심층 인터뷰 · 객원 패널 지원',
      part_sub:
        '현장의 1차 사료와 각 분야 최고 전문가의 통찰이 원빅월드쇼를 움직입니다. 편집 데스크는 매주 월·목 정기 검토를 통해 회신합니다.',
      desk1_sla: '주 2회 정기 검토',
      desk1_h3: '독자 취재 제보 & 1차 사료 제안',
      desk1_desc:
        '한국 언론이 놓치고 있는 글로벌 지정학·산업·정책 이슈나 공개 1차 사료(보고서, 법안, 통계 원문 링크)를 편집 데스크에 직접 제보해 주세요.',
      desk1_b1: '미 의회·EU 집행위·국제기구 원문 보고서 및 현장 이슈 제보',
      desk1_b2: '제보자 신원 비공개 원칙 준수 (민감 사료는 이메일 별도 안내)',
      desk1_cta: '취재 제보 데스크 열기 →',
      desk2_sla: '채택 시 5영업일 내 회신',
      desk2_h3: '심층 인터뷰 & 게스트 호스트 지원',
      desk2_desc:
        '국제정치·경제·첨단기술·에너지·지역 전문성을 갖춘 학자, 외교·산업 리더, 글로벌 현장 전문가의 심층 인터뷰 출연 및 게스트 호스트 제안을 상시 접수합니다.',
      desk2_b1: '글로벌 석학·산업 리더·정책 전문가 1:1 심층 대담 및 스튜디오 인터뷰',
      desk2_b2: '특정 지역·산업 이슈를 직접 해부하는 스페셜 게스트 호스트 · 객원 패널',
      desk2_cta: '심층 인터뷰 · 게스트 호스트 지원하기 →',

      b2b_h2: 'Institutional & Brand Partnerships',
      b2b_sub:
        '1.35M+ 멀티플랫폼 에코시스템(1BWS · Really Tyler · IG 247K · LinkedIn 30K+)을 기반으로 대한민국 핵심 의사결정층에게 브랜드의 본질적 경쟁력을 각인하십시오.',
      b2b_kpi_1: 'YouTube 구독자 (2027 Q1 100만 목표)',
      b2b_kpi_2: '최근 90일 검증 조회수 (단일 AI편 138만+)',
      b2b_kpi_3: '25–64세 핵심 의사결정층 (성인 25+ 97.4%)',
      b2b_kpi_4_val: '150만+',
      b2b_kpi_4: '월간 순시청자 MAU (신규 유입 74.6%)',
      b2b_formats_kicker: '2026–2027 COMMERCIAL PORTFOLIO',
      b2b_tab_lineup: '5-Tier 상품 라인업 (Product 01–05)',
      b2b_tab_packages: '옴니채널 패키지 & 2027 VIP 포럼',
      prod1_title: '프로그램 제작지원',
      prod1_desc:
        '인트로·아웃트로 "Supported by [Brand]" 하단 배너·로고 고지 및 설명란 최상단·고정댓글 공식 URL 배치. 빠르고 효율적인 의사결정층 트래픽 검증에 최적화.',
      prod2_title: '팟캐스트 스탠다드 PPL',
      prod2_desc:
        '타일러 라이브 호스트 리드 30–45초(Hook → 핵심 가치 → CTA) + 스튜디오 데스크 제품·앱 실물 배치 + 고정댓글 직결 링크로 높은 신뢰 전환 유도.',
      prod3_title: '팟캐스트 프리미엄 PPL',
      prod3_desc:
        '2–3분 분량의 자연스러운 토크형 대화와 네이티브 브랜드 스토리텔링 + 에피소드 전 구간 스튜디오 데스크 상시 노출로 깊은 브랜드 호감도 형성.',
      prod4_title: '본편 심층 PPL',
      prod4_desc:
        'Mid-Roll(최대 60초) 또는 Post-Roll(최대 90초) 선택. 타일러의 지적인 스크립트·전용 모션그래픽·B-roll 구성 및 유튜브 타임라인 공식 브랜드 챕터명 표기.',
      prod5_title: '단독 브랜디드 본편',
      prod5_desc:
        '브랜드의 핵심 아젠다와 기술력을 중심으로 한 단독 기획 본편 제작. 3개 플랫폼 Omni Shorts 1건 및 유튜브 커뮤니티 포스트 무상 번들 포함.',
      fmt_cta: '이 상품으로 문의 →',
      pkg1_title: '임팩트 라이트',
      pkg1_l1: '팟캐스트 스탠다드 PPL 1회',
      pkg1_l2: 'Omni Shorts 1건 (YouTube · IG Reels · TikTok 3채널)',
      pkg1_l3: '타일러 개인 SNS 1건 (IG 캐러셀/스토리 또는 LinkedIn/Threads 아티클)',
      pkg1_l4: 'UTM 추적 고정댓글 링크',
      pkg2_title: '시그니처 옴니채널',
      pkg2_l1: '본편 심층 PPL (Talking Head Deep-Dive) 1회',
      pkg2_l2: 'Omni Shorts 1건 (3개 플랫폼 동시 배포)',
      pkg2_l3: '타일러 개인 IG 릴스 (@tyleroninsta 247K) 크로스포스팅',
      pkg2_l4: 'LinkedIn(30K+) & Threads B2B 아티클 + YouTube 커뮤니티 포스트',
      pkg3_title: '히어로 360° 엔터프라이즈',
      pkg3_l1: '단독 브랜디드 본편 1편 + Omni Shorts 2건 (총 6개 업로드)',
      pkg3_l2: '타일러 개인 IG 릴스 + LinkedIn/Threads B2B 아티클 + 커뮤니티 포스트',
      pkg3_l3: '[Bonus] 30일 디지털 퍼포먼스 광고 2차 활용(Whitelisting) 라이선스',
      pkg3_l4: '1BWS + Really Tyler 듀얼채널 통합 확장 옵션',
      pkg4_title: '장기 리테이너 & 2027 반얀트리 VIP 포럼',
      pkg4_l1: '6–12개월 글로벌 테크·AI·금융 카테고리 독점 리테이너',
      pkg4_l2: '1BWS + Really Tyler 멀티 에피소드 듀얼채널 시리즈',
      pkg4_l3: '2027년 2월 반얀트리 서울 C-Suite VIP 이그제큐티브 포럼 타이틀·패널 스폰서십',
      pkg4_l4: '금융투자협회(KOFIA) 등 법정 광고 심의 일정 100% 준수 제작',
      pkg_cta: '패키지 맞춤 제안 요청 →',
      b2b_sla_label: 'EXECUTIVE DESK · 영업일 1~3일 이내 전담 본부 회신 · KOFIA 등 법정 심의 대응',
      b2b_cta_kit: '2026–2027 미디어킷(PDF) 즉시 받기',
      b2b_cta_brief: '협업 · 단가표 문의하기 →',
      b2b_partners_label: 'SELECTED PAST BRAND & INSTITUTIONAL COLLABORATIONS',
      b2b_firewall:
        'Editorial Integrity & Brand Safety: 원빅월드쇼(1BWS)는 엄격한 객관성과 1차 사료 검증을 바탕으로 비당파적·정치적 중립성을 유지하며, 글로벌 기업 및 기관 파트너를 위한 최고 수준의 Brand-Safe 환경을 보장합니다.',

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
      drawer_conv_h4: '매주 화요일 아침, 이런 1차 사료 심층 리포트를 이메일로 받아보세요.',
      drawer_conv_sub_btn: '주간 브리핑 구독',
      drawer_conv_watch: '연계 본편 영상 시청하기 →',
    },

    en: {
      brand_submark: 'GLOBAL BRIEFING · 1BWS',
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
      banner_partner_tag: 'BRAND PARTNERSHIPS',
      banner_partner_text: '84.5% core decision-makers (25–64) · 1.35M+ ecosystem — 2026–2027 Brand Partnerships',
      banner_partner_cta: 'Partnership & Ad Inquiries',

      hero_dateline_left: 'SEOUL · GLOBAL EDITION · VOL. 2026',
      hero_dateline_right: 'PRIMARY-SOURCE EXPLANATORY JOURNALISM',
      hero_kicker: 'ONE BIG WORLD SHOW · FLAGSHIP EDITORIAL PORTAL',
      hero_h1: 'Beyond the Headlines.<br />Into One Big&nbsp;World.',
      hero_lead:
        'Main Panel Tyler Rasch and regional analysts decode global geopolitics, macroeconomics, energy, and technological statecraft directly from MLA-verified primary sources.',
      hero_cta_primary: 'Watch Latest Briefing →',
      hero_cta_secondary: 'Explore Primary Dossiers',
      hero_charter_link: 'Read the 1BWS Editorial Charter & Verification Standard',
      hero_stat_1_label: 'Global Knowledge Audience (YouTube)',
      hero_stat_2_val: '100% MLA',
      hero_stat_2_label: 'Primary-Source Statutory & Institutional Audit',
      hero_stat_3_label: 'Ages 25–64 Core Decision-Makers',
      lead_play_btn: 'Play Episode',
      lead_dossier_btn: 'Dossier ↗',
      pillar_1: 'U.S. & NA',
      pillar_2: 'Europe & MENA',
      pillar_3: 'Latin America',
      pillar_4: 'South Asia',
      pillar_5: 'Korea HQ',

      manifesto_kicker: '1BWS EDITORIAL CHARTER & VERIFICATION STANDARD',
      btn_close: 'Close',
      manifesto_h3: 'We document structural reality, not breaking-news noise.',
      manifesto_p1:
        'One Big World Show (1BWS) bypasses sensational secondary chatter to analyze congressional bills, central bank filings, multilateral datasets, and regional primary texts directly.',
      manifesto_p2:
        'Every flagship broadcast is paired with an MLA-cited Intelligence Dossier so global audiences and executives can audit every figure first-hand.',
      charter_dt_1: 'MAIN PANEL',
      charter_dd_1: 'Tyler Rasch — B.A. International Studies (UChicago) · M.A. Diplomacy (SNU)',
      charter_dt_2: 'PRODUCTION HOUSE',
      charter_dd_2: 'Tyler Media — Young PD (Executive Producer & Head of Tyler Media)',
      charter_dt_3: 'AUDITED REACH',
      charter_dd_3_sub: 'Subscribers',
      charter_dd_3_views: 'Verified 90-Day Views (Audited Q4 2026)',

      media_h2: 'Global Deep-Dive Broadcasts & Lounge Podcasts',
      media_sub:
        'Automatically synced with @1bigworldshow on YouTube in newest-first upload order, complete with chapter timestamps and paired primary-source dossiers.',
      yt_subscribe_label: 'Subscribe on YouTube',
      tab_all: 'All (Latest First)',
      tab_main: 'Main Broadcast',
      tab_podcast: 'Lounge Podcast',
      tab_clip: 'Key Clips',
      briefing_key_points: 'EXECUTIVE SUMMARY · KEY TAKEAWAYS',
      btn_watch_now: 'Play Broadcast Now',
      btn_open_paired_dossier: 'Read Paired Dossier',

      dossier_h2: 'Primary-Source Intelligence Dossiers',
      dossier_sub:
        'MLA-verified research monographs compiled directly from legislative filings, central bank reports, and multilateral datasets.',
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

      panels_h2: 'Main Host & Global Panels',
      panels_sub:
        'Regional specialists reading primary local-language sources across continents—offering multi-angle perspective beyond domestic headlines.',
      panels_row1_label: 'REGIONAL & DOMAIN PANELS',
      panels_row2_label: 'EXECUTIVE PRODUCTION',

      dispatch_kicker: 'WEEKLY INTELLIGENCE DISPATCH',
      dispatch_h2: 'Every Tuesday at 07:00 KST, the global shifts that matter—distilled into a 3-minute briefing.',
      dispatch_desc:
        'Three verified figures from the week’s broadcast, editorial desk notes, and direct links to newly published MLA primary-source dossiers—zero algorithmic noise.',
      newsletter_email_label: 'Email address',
      newsletter_placeholder: 'Enter your work or personal email (e.g., reader@domain.com)',
      newsletter_submit_btn: 'Subscribe Free →',
      nl_consent_privacy: '[Required] Consent to email collection for weekly dispatch delivery',
      nl_consent_marketing: '[Optional] Receive 1BWS event & partnership updates',
      dispatch_pipa_note:
        'Free · Weekly on Tuesdays · 1-click unsubscribe anytime. By subscribing, you consent to email collection for newsletter delivery.',
      dispatch_sample_btn: 'Preview Sample Tuesday Brief →',
      ig_title: 'Official 1BWS Instagram Broadcast Channel',
      ig_desc:
        'Receive 3-line briefings right after broadcast release, behind-the-scenes desk notes, live fact-check drops, and reader research polls.',
      ig_cta: 'Open Official Instagram Channel',

      press_h2: 'Official Press Releases & Press Kit',
      press_sub:
        'Full official press releases with studio photography, downloadable PNG/SVG brand marks, and 2026 bilingual PDF media kits.',
      press_full_kit_link: 'Full Media Kit (EN) ↗',
      press_kit_h3: '1BWS Official Brand & Press Kit',
      pk_item_1: 'Official Brand Marks (6 PNG & Vector SVG Variants)',
      pk_item_2: 'High-Resolution Official Panel Studio Portraits',
      pk_item_3: '2026 Bilingual Media Kit PDFs (KR / EN) & Boilerplate',
      press_kit_btn: 'Open Press Asset Downloads →',

      store_h2: '1BWS Curated Editions & Objects',
      store_sub:
        'Print monographs, heavyweight crewneck sweatshirts, debossed research diaries, and insulated flip-lid tumblers crafted for 1BWS readers.',
      store_header_cta: 'Join All-Editions Drop Alert →',

      part_h2: 'Editorial Tips & In-Depth Interview / Guest Panel Inquiries',
      part_sub:
        'Primary-source intelligence and frontline expertise power One Big World Show. Our editorial desk reviews submissions every Monday and Thursday.',
      desk1_sla: 'Reviewed Weekly',
      desk1_h3: 'Reader Tips & Primary-Source Leads',
      desk1_desc:
        'Share under-reported global geopolitical, industrial, or policy shifts along with public primary-source links directly with our research desk.',
      desk1_b1: 'Legislative filings, EU Commission reports, and multilateral primary leads',
      desk1_b2: 'Confidential source handling (direct email guidance for sensitive files)',
      desk1_cta: 'Open Tips Desk →',
      desk2_sla: 'Reply in 5 Days',
      desk2_h3: 'In-Depth Interviews & Guest Panel Applications',
      desk2_desc:
        'We welcome inquiries from scholars, diplomats, industry executives, and regional specialists for 1:1 studio interviews or guest panel appearances.',
      desk2_b1: 'In-depth studio interviews with global scholars, executives & policy leaders',
      desk2_b2: 'Guest Panel & Regional Panelist proposals for domain deep-dives',
      desk2_cta: 'Apply for Interview / Guest Panel →',

      b2b_h2: 'Institutional & Brand Partnerships',
      b2b_sub:
        'Leverage our 1.35M+ cross-platform ecosystem (1BWS · Really Tyler · IG 247K · LinkedIn 30K+) to build enduring intellectual authority with Korea’s premier decision-maker audience.',
      b2b_kpi_1: 'YouTube Subscribers (1M+ Q1 ’27 Target)',
      b2b_kpi_2: 'Verified 90-Day Views (1.38M+ Single AI Ep.)',
      b2b_kpi_3: 'Age 25–64 Core Decision-Makers (97.4% 25+)',
      b2b_kpi_4_val: '1.5M+',
      b2b_kpi_4: 'Monthly Unique Viewers MAU (74.6% Discovery)',
      b2b_formats_kicker: '2026–2027 COMMERCIAL PORTFOLIO',
      b2b_tab_lineup: '5-Tier Lineup (Product 01–05)',
      b2b_tab_packages: 'Omnichannel Packages & 2027 VIP Forum',
      prod1_title: 'Production Support',
      prod1_desc:
        '"Supported by [Brand/Logo]" lower-third graphic overlay in Intro & Outro plus top description & pinned comment URL. Built for rapid decision-maker traffic validation.',
      prod2_title: 'Podcast Standard PPL',
      prod2_desc:
        '30–45s live host read by Tyler (Hook → Key Value Proposition → CTA) with studio desk product display and pinned link driving high-trust conversions.',
      prod3_title: 'Podcast Premium PPL',
      prod3_desc:
        '2–3 min organic contextual dialogue and native brand storytelling paired with full-episode permanent studio desk placement.',
      prod4_title: 'Talking Head Deep-Dive PPL',
      prod4_desc:
        'Mid-Roll (up to 60s) or Post-Roll (up to 90s) featuring Tyler’s intellectual script, custom motion graphics & B-roll, and official brand name inside YouTube timeline chapters.',
      prod5_title: 'Talking Head Full Branded Episode',
      prod5_desc:
        'Dedicated original documentary built around your brand’s core agenda and technology—bundled with complimentary 1x Omni Shorts (3 platforms) & YouTube Community Post.',
      fmt_cta: 'Inquire This Tier →',
      pkg1_title: 'Impact Lite',
      pkg1_l1: '1x Podcast Standard PPL',
      pkg1_l2: '1x Omni Shorts (YouTube Shorts · IG Reels · TikTok)',
      pkg1_l3: '1x Tyler Personal Social Endorsement (IG Carousel/Story OR LinkedIn/Threads Article)',
      pkg1_l4: 'Pinned UTM conversion link',
      pkg2_title: 'Signature Omnichannel',
      pkg2_l1: '1x Talking Head Deep-Dive PPL (Official Chapter Tag)',
      pkg2_l2: '1x Omni Shorts (3 Platforms)',
      pkg2_l3: '1x Tyler Personal IG Repurposed Reel (@tyleroninsta 247K)',
      pkg2_l4: '1x LinkedIn (30K+) & Threads B2B Article + 1x YouTube Community Post',
      pkg3_title: 'Hero 360° Enterprise',
      pkg3_l1: '1x Full Branded Content + 2x Omni Shorts (6 Total Uploads)',
      pkg3_l2: '1x Tyler Personal IG Reel + 1x LinkedIn & Threads B2B Article + Community Post',
      pkg3_l3: '[Bonus] 30-Day Digital Ad Whitelisting License',
      pkg3_l4: 'Optional Dual-Channel Extension (1BWS + Really Tyler)',
      pkg4_title: 'Global Retainers & 2027 Banyan Tree VIP Forum',
      pkg4_l1: '6–12 Month Global Category Retainers (Tech, AI, Finance, Consumer)',
      pkg4_l2: 'Multi-Episode Dual-Channel Series (1BWS + Really Tyler)',
      pkg4_l3: 'Feb 2027 Banyan Tree Seoul Closed-Door C-Suite VIP Forum — Title & Panel Sponsorships',
      pkg4_l4: 'Full compliance with statutory ad review timelines (including KOFIA financial filings)',
      pkg_cta: 'Request Custom Proposal →',
      b2b_sla_label: 'EXECUTIVE DESK · RESPONSE WITHIN 1–3 BUSINESS DAYS · KOFIA COMPLIANCE READY',
      b2b_cta_kit: 'Download 2026–2027 Media Kit (PDF)',
      b2b_cta_brief: 'Request Rate Card & Proposal →',
      b2b_partners_label: 'SELECTED PAST BRAND & INSTITUTIONAL COLLABORATIONS',
      b2b_firewall:
        'Editorial Integrity & Brand Safety: 1BWS covers global macroeconomics, tech, and geopolitics with strict objectivity and primary-source due diligence—remaining strictly non-partisan and brand-safe for global institutional partners.',

      footer_producer: 'Produced by Tyler Media',
      footer_colophon:
        'Main Panel: Tyler Rasch · Executive Producer: Young PD. Independent primary-source journalism decoding global power, capital, and statecraft.',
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
     4. CURATED EPISODE ENRICHMENT + AUTO-SYNCED LATEST-FIRST YOUTUBE LIST
     ------------------------------------------------------------------------ */
  const CURATED_EPISODES_META = {
    DhkuI8DKGnQ: {
      id: 'ep-dhku',
      format: 'podcast',
      formatLabel: { ko: '라운지 팟캐스트', en: 'LOUNGE PODCAST' },
      publishedAt: '2026-11-26T09:00:00Z',
      date: '2026.11.26',
      duration: '42:17',
      views: { ko: '11.0만회', en: '110K Views' },
      accent: '#90D4B2',
      metricTag: 'AI SURVEILLANCE',
      relatedDossierId: 'brief-ep23',
      title: {
        ko: 'AI 감시 경제와 빅테크 안전 협약의 이면 — 소비자와 지갑에 미치는 파장',
        en: 'The AI Surveillance Economy & Big Tech’s Regulatory Paradox',
      },
      summary: {
        ko: [
          '동적 가격 책정(Dynamic Pricing)과 AI 소비자 데이터 결합이 1~2년 내 리테일 물가와 가계 지출을 바꾸는 메커니즘.',
          '백악관 AI 안전 협약 이면에서 가속화되는 국방·안보용 AI 조달 경쟁 해부.',
          '개인 프라이버시와 기업 데이터 독점 사이에서 소비자와 정책 당국이 직면한 딜레마.',
        ],
        en: [
          'Explains how AI-driven dynamic pricing and consumer telemetry reshape everyday retail prices.',
          'Contrasts public AI safety pledges with accelerating defense and security AI procurement.',
          'Debates privacy boundaries as algorithmic pricing enters mass consumer markets.',
        ],
      },
      keywords: { ko: ['AI 동적 가격', '빅테크 규제', '라운지 팟캐스트'], en: ['Dynamic Pricing', 'AI Economy', 'Podcast'] },
      chapters: [
        { time: '00:00', sec: 0, ko: 'AI와 마트 가격표의 변화', en: 'AI Retail Pricing' },
        { time: '14:20', sec: 860, ko: '빅테크 안전 협약의 이면', en: 'Behind Safety Pledges' },
        { time: '29:10', sec: 1750, ko: '소비자·정책 대응 과제', en: 'Policy & Consumer Impact' },
      ],
    },
    meKzesX4QRE: {
      id: 'ep-mekz',
      format: 'clip',
      formatLabel: { ko: '핵심 클립', en: 'KEY CLIP' },
      publishedAt: '2026-11-26T06:00:00Z',
      date: '2026.11.26',
      duration: '00:37',
      views: { ko: '9.5천회', en: '9.5K Views' },
      accent: '#E8762D',
      metricTag: 'US VS EU POLICY',
      relatedDossierId: 'brief-ep25',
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
          'Contrasts U.S. capital-market subsidies with EU single-market regulatory coordination.',
          'Highlights why industrial leaders make divergent capex bets across the Atlantic.',
        ],
      },
      keywords: { ko: ['미국 산업정책', 'EU 단일시장', '핵심 클립'], en: ['Industrial Policy', 'US vs EU', 'Key Clip'] },
      chapters: [{ time: '00:00', sec: 0, ko: '핵심 37초 요약', en: '37-Sec Summary' }],
    },
    FTc8PGROh1I: {
      id: 'ep-ftc8',
      format: 'main',
      formatLabel: { ko: '심층 본편', en: 'MAIN BROADCAST' },
      publishedAt: '2026-11-23T09:00:00Z',
      date: '2026.11.23',
      duration: '13:54',
      views: { ko: '11.5만회', en: '115K Views' },
      accent: '#63B08A',
      metricTag: 'AI STATECRAFT',
      relatedDossierId: 'brief-ep23',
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
      keywords: { ko: ['AI 규제 포획', 'DeepSeek R1', '컴퓨팅 패권'], en: ['AI Licensing', 'DeepSeek R1', 'Compute'] },
      chapters: [
        { time: '00:00', sec: 0, ko: '규제 요구의 모순', en: 'The Licensing Paradox' },
        { time: '04:50', sec: 290, ko: '딥시크 R1 비용 충격', en: 'DeepSeek Cost Shock' },
        { time: '09:20', sec: 560, ko: '글로벌 AI 패권 구도', en: 'Global AI Power Map' },
      ],
    },
    AVkM51MLyXE: {
      id: 'ep-avkm',
      format: 'clip',
      formatLabel: { ko: '핵심 클립', en: 'KEY CLIP' },
      publishedAt: '2026-11-23T06:00:00Z',
      date: '2026.11.23',
      duration: '01:11',
      views: { ko: '2.8만회', en: '28K Views' },
      accent: '#63B08A',
      metricTag: 'KILL-SWITCH CLIP',
      relatedDossierId: 'brief-ep25',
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
      keywords: { ko: ['AI 킬스위치', '수출통제', '핵심 클립'], en: ['AI Kill-Switch', 'Export Controls', 'Clip'] },
      chapters: [{ time: '00:00', sec: 0, ko: '1분 핵심 브리핑', en: '1-Min Key Clip' }],
    },
    HVZI09C3OBM: {
      id: 'ep-hvzi',
      format: 'podcast',
      formatLabel: { ko: '라운지 팟캐스트', en: 'LOUNGE PODCAST' },
      publishedAt: '2026-11-19T09:00:00Z',
      date: '2026.11.19',
      duration: '47:17',
      views: { ko: '13.7만회', en: '137K Views' },
      accent: '#90D4B2',
      metricTag: 'WESTERN POPULISM',
      relatedDossierId: 'brief-ep25',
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
      keywords: { ko: ['캐나다 앨버타', '프랑스 시위', '라운지 팟캐스트'], en: ['Alberta', 'France Unrest', 'Podcast'] },
      chapters: [
        { time: '00:00', sec: 0, ko: '댓글 팩트체크와 오프닝', en: 'Fact-Check Opening' },
        { time: '12:30', sec: 750, ko: '앨버타 독립 투표 해부', en: 'Alberta Referendum' },
        { time: '28:00', sec: 1680, ko: '프랑스 시위의 구조적 원인', en: 'France Structural Unrest' },
      ],
    },
    dUWffWSGPwQ: {
      id: 'ep-duwf',
      format: 'main',
      formatLabel: { ko: '심층 본편', en: 'MAIN BROADCAST' },
      publishedAt: '2026-11-02T09:00:00Z',
      date: '2026.11.02',
      duration: '14:31',
      views: { ko: '45.2만회', en: '452K Views' },
      accent: '#E8762D',
      metricTag: 'MARITIME MRO',
      relatedDossierId: 'brief-ep25',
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
          'Examines why U.S. Navy MRO is pivoting toward Busan and Korean shipyards.',
          'Assesses structural maritime opportunities and chokepoint risks for Northeast Asian shipping.',
        ],
      },
      keywords: { ko: ['두만강 항로', '부산항 MRO', 'LOGINK'], en: ['Tumen River', 'Busan MRO', 'LOGINK'] },
      chapters: [
        { time: '00:00', sec: 0, ko: '두만강 바닷길의 역사', en: 'Tumen River History' },
        { time: '05:10', sec: 310, ko: 'LOGINK와 해양 데이터', en: 'LOGINK Data Grid' },
        { time: '09:45', sec: 585, ko: '부산항·한국 조선 MRO', en: 'Busan Naval MRO' },
      ],
    },
    '5QMDw0BuE-w': {
      id: 'ep-5qmd',
      format: 'main',
      formatLabel: { ko: '심층 본편 · 새미 라샤드', en: 'MAIN · SAMMY RASHAD' },
      publishedAt: '2026-10-26T09:00:00Z',
      date: '2026.10.26',
      duration: '13:24',
      views: { ko: '7.1만회', en: '71K Views' },
      accent: '#E8762D',
      metricTag: '$150B GULF SHIFT',
      relatedDossierId: 'brief-ep19',
      title: {
        ko: '중동 1,500억 달러 자본 이동 — UAE의 이집트 라스 알히크마 매입과 오일머니 헤징',
        en: 'Gulf Sovereign Hedging: UAE’s $35B Ras El-Hekma Deal & Saudi AI Funds',
      },
      summary: {
        ko: [
          'UAE 국부펀드 ADQ의 이집트 지중해 연안 라스 알히크마 개발권 확보(초기 350억 달러·총 1,500억 달러)의 지정학적 셈법.',
          '호르무즈 해협 봉쇄 리스크와 청년 실업 압박에 대응하는 걸프 산유국들의 물리적·디지털 백도어 전략.',
          '단순 건설 수주를 넘어 한국 기업이 주목해야 할 중동 주권 자본의 장기 인프라 회랑 분석.',
        ],
        en: [
          'Analyzes UAE ADQ’s $35B upfront ($150B total) Ras El-Hekma Mediterranean corridor acquisition in Egypt.',
          'Explores how Gulf sovereigns hedge Hormuz chokepoints via physical & AI safe-havens.',
          'Identifies strategic infrastructure corridors for Korean firms beyond conventional EPC bidding.',
        ],
      },
      keywords: { ko: ['UAE ADQ', '라스 알히크마', '새미 라샤드'], en: ['UAE ADQ', 'Ras El-Hekma', 'MENA Capital'] },
      chapters: [
        { time: '00:00', sec: 0, ko: '47조 원 이집트 지중해 매입', en: '$35B Ras El-Hekma Deal' },
        { time: '05:15', sec: 315, ko: '호르무즈 리스크와 물리적 헤징', en: 'Hormuz Physical Hedge' },
        { time: '09:30', sec: 570, ko: '한국 기업의 중동 전략', en: 'Korea Strategic Takeaway' },
      ],
    },
    yQUmW4J4RgE: {
      id: 'ep-yqum',
      format: 'main',
      formatLabel: { ko: '심층 본편', en: 'MAIN BROADCAST' },
      publishedAt: '2026-10-19T09:00:00Z',
      date: '2026.10.19',
      duration: '20:23',
      views: { ko: '62.7만회', en: '627K Views' },
      accent: '#63B08A',
      metricTag: '$350B EXPOSURE',
      relatedDossierId: 'brief-ep24',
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
      keywords: { ko: ['미국 중간선거', '3,500억 달러 투자', 'IRA · 관세'], en: ['U.S. Midterms', '$350B FDI', 'Tariffs & IRA'] },
      chapters: [
        { time: '00:00', sec: 0, ko: '중간선거와 한국 경제', en: 'Midterms & Korea' },
        { time: '05:40', sec: 340, ko: '3,500억 달러 투자 구조', en: '$350B FDI Structure' },
        { time: '12:15', sec: 735, ko: '의회 입법 시나리오', en: 'Legislative Scenarios' },
      ],
    },
  };

  let EPISODES = Object.entries(CURATED_EPISODES_META)
    .map(([youtubeId, meta]) => ({ youtubeId, ...meta }))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  function assignRomanNumerals(list) {
    const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];
    list.forEach((ep, i) => {
      ep.roman = romans[i] || String(i + 1);
    });
  }
  assignRomanNumerals(EPISODES);

  /* ------------------------------------------------------------------------
     5. INTERACTIVE GLOBAL BRIEFING MAP CORRIDORS (5 REGIONS · REAL EPISODES)
     ------------------------------------------------------------------------ */
  const HERO_PILLARS = {
    grid: {
      episodeId: 'ep-ftc8',
      youtubeId: 'FTc8PGROh1I',
      dossierId: 'brief-ep23',
      issue: 'GLOBAL BRIEFING MAP',
      coords: '38.9°N 77.0°W · WASHINGTON',
      pinLabel: { ko: 'WASHINGTON', en: 'WASHINGTON' },
      labelPos: 'left',
      panelist: {
        name: { ko: '타일러 라쉬', en: 'Tyler Rasch' },
        role: { ko: '메인 패널', en: 'MAIN PANEL' },
        avatar: '/1BWS-6/assets/host-tyler.jpg',
      },
      statBadge: { ko: '143 WKS', en: '143 WKS' },
      cat: { ko: '38.9°N 77.0°W · WASHINGTON', en: '38.9°N 77.0°W · WASHINGTON' },
      title: {
        ko: 'AI 140주 초고압 변압기 병목과 구리 전력망의 역설',
        en: 'The 140-Week Transformer Bottleneck Behind U.S. AI Grids',
      },
      desc: {
        ko: 'DOE 의회 보고서·H.R. 9340과 한국 전력기기 3사(38.1조) 수주 구조를 해부합니다.',
        en: 'Auditing DOE EXEC-2022-001242, H.R. 9340, and Korea’s 38.1T KRW grid backlog.',
      },
    },
    defense: {
      episodeId: 'ep-5qmd',
      youtubeId: '5QMDw0BuE-w',
      dossierId: 'brief-ep25',
      issue: 'GLOBAL BRIEFING MAP',
      coords: '35.5°N 25.5°E · MENA / EU',
      pinLabel: { ko: 'MENA · EU', en: 'MENA · EU' },
      labelPos: 'top',
      panelist: {
        name: { ko: '새미 라샤드', en: 'Sammy Rashad' },
        role: { ko: '패널', en: 'PANEL' },
        avatar: '/1BWS-6/assets/cast-samy.jpg',
      },
      statBadge: { ko: '$150B SHIFT', en: '$150B SHIFT' },
      cat: { ko: '35.5°N 25.5°E · MENA / EU', en: '35.5°N 25.5°E · MENA / EU' },
      title: {
        ko: '중동 1,500억 달러 자본 이동과 오일머니 전략 헤징',
        en: 'Gulf Sovereign Hedging & Europe’s Defense Autonomy',
      },
      desc: {
        ko: 'UAE 라스 알히크마 공시와 EU 방산 보고서(JOIN 2024)를 교차 검증합니다.',
        en: 'Cross-verifying Arabic sovereign filings and EU Commission defense strategy reports.',
      },
    },
    southasia: {
      episodeId: 'ep-hvzi',
      youtubeId: 'HVZI09C3OBM',
      dossierId: 'brief-ep19',
      issue: 'GLOBAL BRIEFING MAP',
      coords: '22.0°N 78.5°E · SOUTH ASIA',
      pinLabel: { ko: 'SOUTH ASIA', en: 'SOUTH ASIA' },
      labelPos: 'bottom',
      panelist: {
        name: { ko: '수잔 샤키아', en: 'Sujan Shakya' },
        role: { ko: '패널', en: 'PANEL' },
        avatar: '/1BWS-6/assets/cast-sujan.jpg',
      },
      statBadge: { ko: '10 GW GRID', en: '10 GW GRID' },
      cat: { ko: '22.0°N 78.5°E · SOUTH ASIA', en: '22.0°N 78.5°E · SOUTH ASIA' },
      title: {
        ko: '인도 10GW 국경 전력망과 중국 자본 배제의 역설',
        en: 'India’s 10GW Cross-Border Grid & Chinese Capital Paradox',
      },
      desc: {
        ko: 'UN COMTRADE(HS85)와 인도 재무부 GFR 제144조(xi)항 원문을 해독합니다.',
        en: 'Decoding UN COMTRADE ($37.78B HS85) and India’s GFR Rule 144(xi) restrictions.',
      },
    },
    lithium: {
      episodeId: 'ep-yqum',
      youtubeId: 'yQUmW4J4RgE',
      dossierId: 'brief-ep24',
      issue: 'GLOBAL BRIEFING MAP',
      coords: '23.5°S 68.2°W · ATACAMA',
      pinLabel: { ko: 'LATIN AMERICA', en: 'LATIN AMERICA' },
      labelPos: 'right',
      panelist: {
        name: { ko: '이리나 코르군 박사', en: 'Dr. Irina Korgun' },
        role: { ko: '패널', en: 'PANEL' },
        avatar: '/1BWS-6/assets/cast-irina.jpg',
      },
      statBadge: { ko: '23.77% FEOC', en: '23.77% FEOC' },
      cat: { ko: '23.5°S 68.2°W · ATACAMA', en: '23.5°S 68.2°W · ATACAMA' },
      title: {
        ko: '남미 리튬 삼각지대의 국유화 역설과 IRA 리스크',
        en: 'Latin America’s Lithium Triangle & IRA FEOC Risks',
      },
      desc: {
        ko: '칠레·볼리비아·아르헨티나 자원 정책을 USGS 2026과 미 IRA 30D로 비교합니다.',
        en: 'Comparing Chile, Bolivia, and Argentina policies under USGS 2026 & IRA Section 30D.',
      },
    },
    korea: {
      episodeId: 'ep-duwf',
      youtubeId: 'dUWffWSGPwQ',
      dossierId: 'brief-ep25',
      issue: 'GLOBAL BRIEFING MAP',
      coords: '37.6°N 127.0°E · SEOUL HQ',
      pinLabel: { ko: 'SEOUL HQ', en: 'SEOUL HQ' },
      labelPos: 'right',
      panelist: {
        name: { ko: '타일러 라쉬', en: 'Tyler Rasch' },
        role: { ko: '메인 패널', en: 'MAIN PANEL' },
        avatar: '/1BWS-6/assets/host-tyler.jpg',
      },
      statBadge: { ko: '45.2만회', en: '452K VIEWS' },
      cat: { ko: '37.6°N 127.0°E · SEOUL HQ', en: '37.6°N 127.0°E · SEOUL HQ' },
      title: {
        ko: '두만강 항로 재부상과 부산항·한국 조선 MRO 전환',
        en: 'Tumen River Access & the Strategic Shift to Busan MRO',
      },
      desc: {
        ko: '163년 만의 동해 출구권과 미 해군 군수지원함 정비(MRO) 확장을 분석합니다.',
        en: 'Examining Tumen River maritime access and U.S. Navy MRO expansion into Busan.',
      },
    },
  };

  /* ------------------------------------------------------------------------
     6. 4 PUBLICATION-GRADE DOSSIERS FROM REAL NOTION PHASE 3 BLUEPRINTS
     ------------------------------------------------------------------------ */
  const STATIC_DOSSIERS = [
    {
      id: 'brief-ep23',
      code: 'DOSSIER NO. 2026-47',
      topic: 'tech',
      tagClass: 'cat-tech',
      topicLabel: { ko: '기술 · 에너지 공급망', en: 'Tech & Energy Grids' },
      region: 'north-america',
      regionShort: 'na',
      regionLabel: { ko: '북미 (North America)', en: 'North America' },
      date: '2026.11.14',
      readTime: '11 MIN READ',
      linkedEpisodeId: 'ep-ftc8',
      hasTransformerSchematic: true,
      title: {
        ko: 'AI 140주 초고압 변압기 병목: 2나노 반도체를 설계하는 미국이 100년 된 구리 변압기 앞에서 멈춘 이유',
        en: 'The 140-Week Transformer Bottleneck: Why Frontier U.S. AI Data Centers Stall Behind Century-Old Copper Grids',
      },
      thesis: {
        ko: '착공 후 18~24개월이면 완공되는 하이퍼스케일 AI 데이터센터가 평균 128주(LPT)~144주(GSU) 납기의 초고압 변압기 병목 앞에서 전원을 켜지 못하고 있다. 노후 전력망(평균 선령 38~40년)과 숙련공 부족(89%) 위에, 미국 철강 50% 관세 vs 완제품 한시 15% 관세 역전과 메이저 제조사들의 자본비용(WACC) 규율이 겹친 구조적 역설이다.',
        en: 'Hyperscale AI data centers built in 18–24 months cannot energize due to 128-week LPT and 143–144-week GSU transformer bottlenecks—compounded by 38–40-year-old grids, an 89% skilled-labor shortage, a 50% raw GOES vs. 15% finished-unit tariff inversion, and disciplined manufacturer capex.',
      },
      summary: {
        ko: '미 에너지부 보고서(EXEC-2022-001242), PJM 용량시장 294억 달러 급증 보고서, 미 하원 H.R. 9340(417-3 가결), 무역확장법 232조(86 FR 64606) 및 포고령 제11021·11032호를 교차 검증하고, 한국 전력기기 3사(38.1조 수주잔고)와 용인 10GW 송전망 역설을 분석했습니다.',
        en: 'Cross-verifying DOE EXEC-2022-001242, PJM’s $29.4B capacity-cost surge, House Bill H.R. 9340 (417–3), Section 232 (86 FR 64606), Proclamations 11021/11032, Korea’s 38.1T KRW transformer backlog, and the Yongin 10GW transmission paradox.',
      },
      bodyHtml: {
        ko: `
          <h4>1. 물리적 장벽: 18개월 데이터센터 vs 143주 초고압 변압기</h4>
          <p>미 에너지부 의회 보고서(EXEC-2022-001242)에 따르면 북미 대형 전력 변압기(LPT, 150~400톤급)의 평균 선령은 설계 수명 한계인 38~40년에 도달했으며, 수작업 구리 권선 공정에 필수적인 숙련 인력 구인난은 89%에 달합니다. 이에 따라 대형 전력 변압기 평균 납기는 128주, 발전기 승압용 변압기(GSU)는 143~144주까지 늘어났습니다.</p>
          <h4>2. 정치적 방어벽: PJM 294억 달러 청구서와 H.R. 9340</h4>
          <p>데이터센터 전력 부하 급증으로 북미 최대 전력시장 PJM의 누적 용량시장 비용은 294억 달러 급증했습니다. 미국 연방에너지규제위원회(FERC)는 연방전력법 제206조에 따라 6대 지역 전력망에 소명 명령을 내렸고, 미 하원은 가계 전기요금 전가를 막기 위한 전기요금 납부자 보호 법안(H.R. 9340)을 417 대 3이라는 압도적 표차로 가결했습니다.</p>
          <h4>3. 통상 역설과 WACC 규율: 원소재 50% 관세 vs 완제품 15% 관세</h4>
          <p>미국 내 유일한 방향성 전기강판(GOES) 제조사 클리블랜드-클리프스를 보호하기 위해 부과된 철강 50% 관세는 대통령 포고령 제11021·11032호(부속서 III)의 완제품 한시 15% 관세와 충돌하며 미국 내 조립 원가를 역전시켰습니다. 결국 클리블랜드-클리프스조차 4억 8,300만 달러 분기 순손실 끝에 위어턴 변압기 신공장 계획을 철회했고, GE버노바·지멘스에너지 등 글로벌 메이저들은 2010년대 과잉설비 트라우마 속에 30% 선수금과 4~5년 슬롯 예약 범위 안에서만 보수적으로 증설하며 현금을 대규모 자사주 매입으로 돌리고 있습니다.</p>
          <h4>4. 한국 전력기기 3사(38.1조 수주잔고)와 용인 10GW 송전망 역설</h4>
          <p>효성중공업·HD현대일렉트릭·LS일렉트릭 등 한국 전력기기 3사는 합산 약 38조 1,000억 원의 수주잔고를 쌓으며 북미 전력망의 핵심 파트너로 부상했습니다. 그러나 2028년 이후 글로벌 증설 물량 합류와 수입 전기강판 50% 관세 원가 전가 협상, 그리고 국가기간 전력망 확충 특별법 시행(2025.09.26, 99개 사업) 이후에도 한전의 200조 원대 부채와 경과지 갈등으로 지연되는 용인 반도체 클러스터(10GW+) 송전망 과제를 동시에 마주하고 있습니다.</p>
        `,
        en: `
          <h4>1. The Physical Wall: 18-Month Data Centers vs. 143-Week Transformers</h4>
          <p>According to U.S. DOE Report EXEC-2022-001242, North America’s Large Power Transformer (150–400t) fleet averages 38–40 years in age alongside an 89% skilled-labor shortage in precision copper winding—stretching average delivery to 128 weeks (LPT) and 143–144 weeks (GSU).</p>
          <h4>2. The Political Wall: PJM’s $29.4B Capacity Surge & H.R. 9340</h4>
          <p>PJM’s Independent Market Monitor documented a $29.4B cumulative surge in capacity costs driven by data-center load. FERC issued Federal Power Act Section 206 show-cause orders across six regional grids, while the U.S. House passed ratepayer-protection bill H.R. 9340 by 417–3.</p>
          <h4>3. Trade Inversion & Manufacturer Capex Discipline</h4>
          <p>A 50% tariff on imported Grain-Oriented Electrical Steel (GOES) collided with a temporary 15% tariff on finished transformers under Proclamations 11021/11032 (Annex III), inverting domestic assembly economics—forcing Cleveland-Cliffs to cancel its Weirton transformer plant after a $483M quarterly net loss. Global incumbents remain scarred by 2010s overcapacity and tie expansion strictly to ~30% non-refundable deposits and 4–5 year slot commitments.</p>
          <h4>4. Korea’s Dual Reality: 38.1T KRW Backlog vs. Yongin 10GW Grid Bottleneck</h4>
          <p>Hyosung Heavy Industries, HD Hyundai Electric, and LS Electric have amassed ~38.1 trillion KRW in combined order backlogs across North America—yet face post-2028 global capacity arrivals, 50% GOES tariff pass-through talks, and domestic transmission bottlenecks for the 10GW+ Yongin semiconductor cluster.</p>
        `,
      },
      mlaSources: [
        'U.S. Department of Energy (DOE). "Review of Critical Materials & Large Power Transformer Supply Chain (EXEC-2022-001242)." Report to Congress.',
        'Monitoring Analytics (PJM Independent Market Monitor). "State of the Market Report for PJM: Capacity Market Cost Analysis ($29.4B Data Center Load Impact)." 2025–2026.',
        'U.S. Congress. "H.R. 9340 (Passed House 417–3)" & Federal Energy Regulatory Commission (FERC) "Federal Power Act Section 206 Show-Cause Orders." Congress.gov / FERC.',
        'U.S. Department of Commerce. "Section 232 Investigation on Transformers & GOES (86 FR 64606)" & "Presidential Proclamations 11021 / 11032 (Annex III)." Federal Register, 2026.',
      ],
    },
    {
      id: 'brief-ep25',
      code: 'DOSSIER NO. 2026-46',
      topic: 'geopolitics',
      tagClass: 'cat-geo',
      topicLabel: { ko: '지정학 · 외교안보', en: 'Geopolitics & Statecraft' },
      region: 'europe-me',
      regionShort: 'eume',
      regionLabel: { ko: '유럽 · 중동 (Europe & ME)', en: 'Europe & Middle East' },
      date: '2026.11.02',
      readTime: '10 MIN READ',
      linkedEpisodeId: 'ep-duwf',
      title: {
        ko: '방산 킬스위치와 미국 무기 독점 균열: 소프트웨어 정의 무기(SDW) 시대의 작전 주권 딜레마',
        en: 'Defense Kill-Switches & Cracks in U.S. Arms Dominance: Operational Sovereignty in the SDW Era',
      },
      thesis: {
        ko: '유럽과 미들파워 국가들이 독자 우주발사장(영국 SaxaVord), 106억 유로 주권 위성망(EU IRIS²), 제3국 무기를 도입하는 이유는 외교적 감정이 아니라 12년 이상의 미 무기 전력화 지연(GAO-26-108457), 80~200:1 방공 비용 교환비 역설, 그리고 ITAR·지오펜싱이 초래한 소프트웨어 작전 주권(Kill-Switch) 리스크 때문이다.',
        en: 'Allies investing in sovereign launchports (SaxaVord), EU IRIS² (€10.6B / 290 satellites), and non-U.S. arms are driven not by diplomatic friction but by 12+ year U.S. fielding delays (GAO-26-108457), 80–200:1 air-defense cost-exchange ratios, and ITAR/geofencing kill-switch constraints.',
      },
      summary: {
        ko: '미 회계감사원(GAO-26-108457), 국제무기거래규정(ITAR, 22 CFR 120–130), EU 집행위 JOIN(2024) 10 final 및 유럽의회 EPRS PE 762.402를 대조하고, 한국 방산의 상시 가동 생산라인 경쟁력과 60조 캐나다 잠수함(CPSP)·항공엔진 ITAR 의존이라는 이중 과제를 해부했습니다.',
        en: 'Auditing GAO-26-108457, ITAR (22 CFR 120–130), EU Commission JOIN(2024) 10 final, and EPRS PE 762.402 alongside Korea’s warm-line advantage and dual challenges in Canada’s 60T KRW CPSP and GE engine ITAR rules.',
      },
      bodyHtml: {
        ko: `
          <h4>1. 외교적 감정론의 반박: 물리적 대기열과 5대 프라임 과점</h4>
          <p>1993년 미 국방부 ‘최후의 만찬(Last Supper)’ 이후 51개에서 5대 프라임으로 재편된 미국 방산 생태계는 자본수익률(ROIC) 중심의 적시 생산 구조에 고착되었습니다. 미 회계감사원(GAO-26-108457)은 주요 무기체계의 평균 12년 이상 전력화 지연을 경고했으며, 사상 최대 9,000억 달러 국방예산에도 PAC-3 MSE 요격미사일 연간 생산량을 600기에서 2,000기로 늘리는 데 2030년 말까지 기다려야 합니다.</p>
          <h4>2. 80~200 대 1의 비용 교환비와 EU 긴급조달의 현실</h4>
          <p>유럽집행위원회(JOIN(2024) 10 final)와 유럽의회 조사처(EPRS PE 762.402)에 따르면 우크라이나 개전 후 2023년 중반까지 EU 긴급 무기 조달의 78%(미국산 63%)가 역외에 집중되었습니다. 동시에 발당 400만 달러짜리 요격미사일로 2만~5만 달러짜리 군집 자폭 드론을 막는 80~200 대 1의 비용 교환비(Cost-Exchange Ratio)는 고가 소량 생산 체계의 한계를 드러냈습니다.</p>
          <h4>3. 소프트웨어 정의 무기(SDW)와 작전 주권(Kill-Switch) 딜레마</h4>
          <p>국제무기거래규정(ITAR, 22 CFR Parts 120–130)과 저궤도 위성통신 지오펜싱(Geofencing), 클라우드 임무데이터 업데이트 통제는 하드웨어 소유권과 실제 작전 통제권을 분리시켰습니다. EU가 106억 유로를 투입해 290기 다중궤도 위성망 IRIS² 구축에 나선 배경입니다.</p>
          <h4>4. 한국 방산의 반사이익과 이중 과제</h4>
          <p>한화에어로스페이스·현대로템·LIG넥스원·KAI는 상시 가동 생산라인(Warm Production Line)과 기술이전으로 유럽·중동 공백을 파고들었습니다. 다만 2026년 7월 약 60조 원 규모 캐나다 차세대 초계잠수함(CPSP) 수주전에서 드러난 유럽·나토 방산 카르텔 장벽과, 국산 전투기 항공엔진(GE F404/F414)의 대미 ITAR 의존 해소가 다음 단계의 핵심 과제입니다.</p>
        `,
        en: `
          <h4>1. Not Diplomatic Pride—Physical Queues & Prime Consolidation</h4>
          <p>Following the 1993 "Last Supper" consolidation from 51 defense contractors to 5 primes, U.S. defense manufacturing optimized for ROIC over surge capacity. GAO-26-108457 flags 12+ year fielding delays, and scaling PAC-3 MSE output from ~600 to 2,000 interceptors/year stretches to late 2030.</p>
          <h4>2. The 80–200:1 Cost-Exchange Ratio & EU Procurement Shock</h4>
          <p>EU Commission JOIN(2024) 10 final and EPRS PE 762.402 show 78% of EU emergency procurement through mid-2023 went outside the bloc (63% U.S.), while firing $4M interceptors at $20K–$50K one-way drones exposes the fiscal unsustainability of low-rate exquisite systems.</p>
          <h4>3. Software-Defined Weapons & Operational Sovereignty</h4>
          <p>ITAR (22 CFR Parts 120–130), mission-data software updates, and satellite geofencing decouple hardware ownership from operational autonomy—driving Europe’s €10.6B / 290-satellite IRIS² sovereign constellation.</p>
          <h4>4. Korea’s Warm Production Line vs. Alliance & Engine Hurdles</h4>
          <p>Hanwha Aerospace, Hyundai Rotem, LIG Nex1, and KAI captured European and Middle Eastern demand via active warm lines and tech transfer—yet face NATO/European bloc preferences (highlighted in Canada’s 60T KRW CPSP tender) and lingering GE F404/F414 ITAR constraints.</p>
        `,
      },
      mlaSources: [
        'U.S. Government Accountability Office (GAO). "Weapon Systems Annual Assessment (GAO-26-108457)." U.S. GAO, 2026.',
        'U.S. Department of State. "International Traffic in Arms Regulations (ITAR), 22 CFR Parts 120–130." Electronic Code of Federal Regulations.',
        'European Commission & High Representative. "A New European Defence Industrial Strategy (JOIN(2024) 10 final)" & EPRS Briefing "PE 762.402." 2024.',
        'Center for Strategic and International Studies (CSIS) & Bruegel. "Empty Bins in a Wartime Environment" & "U.S. Defence Industrial Base Supply Analysis." 2023–2025.',
      ],
    },
    {
      id: 'brief-ep24',
      code: 'DOSSIER NO. 2026-45',
      topic: 'macro',
      tagClass: 'cat-macro',
      topicLabel: { ko: '거시경제 · 자본시장', en: 'Macroeconomics & Capital' },
      region: 'global-south',
      regionShort: 'south',
      regionLabel: { ko: '글로벌 사우스 (Latin America)', en: 'Global South (Latin America)' },
      date: '2026.10.25',
      readTime: '10 MIN READ',
      linkedEpisodeId: 'ep-yqum',
      title: {
        ko: '남미 ‘리튬 삼각지대’의 국유화 역설과 중국의 은밀한 독점: 칠레·볼리비아·아르헨티나 3국 거버넌스 해부',
        en: 'Latin America’s Lithium Triangle Paradox: Resource Nationalism, Chinese Off-Take & IRA FEOC Traps',
      },
      thesis: {
        ko: '남미 리튬 삼각지대는 단일 좌파 카르텔이 아니라 완전히 다른 3개 법제 시장이다. 국유화와 고율 로열티 장벽이 서방 민간 자본을 위축시키는 사이, 국책 금융과 정련 독점력을 갖춘 중국 컨소시엄이 오프테이크를 장악하고 있으며, 한국 배터리 3사와 포스코는 IRA FEOC 25% 임계치(SQM 톈치 지분 23.77%)의 칼날 위에 서 있다.',
        en: 'Chile, Bolivia, and Argentina operate three radically different legal regimes. While resource-nationalist barriers deter Western private equity, state-backed Chinese consortia secure long-term off-take—leaving Korean battery makers navigating the razor-thin 25% IRA FEOC line (SQM’s 23.77% Tianqi stake).',
      },
      summary: {
        ko: 'USGS 2026 광물 통계(볼리비아 식별자원 2,300만 톤 vs 상업 매장량 0톤), 칠레 노바안디노(50%+1주), 아르헨티나 기본법 제27.742호(RIGI), 미국 IRA 섹션 30D(26 U.S.C. § 30D / 89 FR 37706)를 교차 검증해 포스코 Sal de Oro($5.47억 RIGI 승인)와 한국 배터리 공급망 리스크를 해부했습니다.',
        en: 'Cross-referencing USGS 2026 (Bolivia 23M t resources vs. 0 t reserves), Chile’s NovaAndino Litio, Argentina Law 27.742 (RIGI), and U.S. IRA Section 30D (89 FR 37706) to audit Korean battery & POSCO Sal de Oro exposure.',
      },
      bodyHtml: {
        ko: `
          <h4>1. 단일 카르텔의 착시: 칠레·볼리비아·아르헨티나 3국 법제 비교</h4>
          <p>칠레는 중앙정부 주도의 민관합작(NovaAndino Litio SpA 50%+1주, 최대 40% 누진 로열티, 2025~2060)을, 볼리비아는 국영 YLB 독점 체제를 택한 반면, 아르헨티나는 1994년 헌법 제124조에 따라 주정부가 원천 소유권을 행사하며 기본법 제27.742호(RIGI)를 통해 로열티 3% 상한과 법인세 25% 감면이라는 시장 개방 모델을 가동하고 있습니다.</p>
          <h4>2. 자원량(Resources)과 상업 매장량(Reserves)의 함정</h4>
          <p>USGS 2026 통계 기준 볼리비아는 2,300만 톤의 세계 최상위권 식별 자원량을 보유했지만, 12년간의 국영 독점과 원주민 사전협의(FPIC) 누락에 따른 10.3억 달러 DLE 계약 사법 중단 사태 끝에 공식 상업 매장량(Reserves)은 0톤(미집계)에 머물러 있습니다. 반면 칠레는 상업 매장량 920만 톤(세계 1위), 2025년 리튬 생산량 56,000톤을 기록했습니다.</p>
          <h4>3. 23.77% vs 25%: 한국 배터리 3사와 IRA FEOC 실질 통제 심사</h4>
          <p>미국 IRA 섹션 30D(26 U.S.C. § 30D / 89 FR 37706)의 해외우려집단(FEOC) 지분 25% 상한선과 적격 광물 비율 상향(2026년 70% → 2027년 80%) 앞에서, 칠레 SQM(중국 톈치리튬 지분 23.77% 보유)과의 장기 계약은 법적 경계선 바로 아래에 위치합니다. 아르헨티나 옴브레 무에르토 염호에 포스코홀딩스(Sal de Oro, RIGI 5.47억 달러 승인)가 수조 원을 투입하는 한편, 중국 간펑리튬 역시 아르헨티나 PPG 분지에 33억 달러(지분 67%)를 통합 투자하며 공급망 경쟁이 격화되고 있습니다.</p>
        `,
        en: `
          <h4>1. Three Distinct Legal Markets, Not One Cartel</h4>
          <p>Chile mandates central-state joint control via NovaAndino Litio SpA (50%+1, up to 40% progressive royalties); Bolivia enforces state YLB monopoly; Argentina vests mineral ownership in provincial governments under Constitution Article 124 and attracts capital via Law 27.742 (RIGI, 3% royalty cap & 25% corporate tax).</p>
          <h4>2. Identified Resources vs. Commercial Reserves (USGS 2026)</h4>
          <p>Despite 23M metric tons of identified resources, Bolivia lists 0 tons of USGS commercial reserves after 12 years of state bottlenecks and judicial freezes on its $1.03B YLB–CBC DLE deal over missing FPIC consultations. Chile holds 9.2M tons of reserves (#1 globally) and produced 56,000t in 2025.</p>
          <h4>3. 23.77% vs. 25%: Korea’s IRA FEOC Tightrope</h4>
          <p>Under U.S. IRA Section 30D (26 U.S.C. § 30D / 89 FR 37706), qualifying mineral thresholds rise from 70% (2026) to 80% (2027). Long-term Korean supply ties to Chile’s SQM (23.77% owned by China’s Tianqi Lithium) sit just 1.23 percentage points below the 25% FEOC red line, while POSCO’s $547M RIGI-approved Sal de Oro competes alongside Ganfeng Lithium’s $3.3B (67% stake) PPG consolidation in Argentina.</p>
        `,
      },
      mlaSources: [
        'U.S. Geological Survey (USGS). "Mineral Commodity Summaries 2026: Lithium (Identified Resources, Reserves & Production)." USGS, 2026.',
        'U.S. Department of the Treasury & IRS. "Section 30D Clean Vehicle Credit Final Regulations — Foreign Entity of Concern (26 U.S.C. § 30D / 89 FR 37706)." Federal Register.',
        'Republic of Argentina. "Ley Bases y Puntos de Partida para la Libertad de los Argentinos (Law No. 27.742 — RIGI Regime)" & CSIS "Leveraging Argentina’s Mineral Resources."',
        'EconoSur. "Lithium Is Not One Market: Governance Divergence Across Chile, Bolivia, and Argentina." EconoSur Insights, 2026.',
      ],
    },
    {
      id: 'brief-ep19',
      code: 'DOSSIER NO. 2026-44',
      topic: 'geopolitics',
      tagClass: 'cat-geo',
      topicLabel: { ko: '지정학 · 에너지 안보 (w/ 수잔 샤키야)', en: 'Geopolitics & Energy (w/ Sujan Shakya)' },
      region: 'asia-korea',
      regionShort: 'asia',
      regionLabel: { ko: '아시아 · 남아시아 (Asia & South Asia)', en: 'Asia & South Asia' },
      date: '2026.11.17',
      readTime: '10 MIN READ',
      linkedEpisodeId: 'ep-5qmd',
      title: {
        ko: '인도 10GW 국경 전력망과 중국 자본 배제의 역설: 53조 전기장비는 사들이며 220V 수력 전기만 막는 이유',
        en: 'India’s 10GW Cross-Border Grid & the Chinese Capital Paradox: Buying $37.8B in Chinese Hardware While Blocking Hydro Power',
      },
      thesis: {
        ko: '인도는 중국으로부터 한 해 53조 원(377.8억 달러) 규모의 전기·전자장비(HS85)를 수입하면서도, 네팔 국경 수력 발전소에 중국 시공사가 참여했다는 이유로 456MW 어퍼 타마코시 전력 반입을 차단했다. 부품 무역은 허용하되 기간망 지배력(지분 25% 초과)과 변전 스위치 통행권은 정밀 차단하는 인도의 ‘4중 예외 밸브’ 전략을 해부한다.',
        en: 'India imports $37.78B/year in Chinese electrical machinery (HS85) yet blocked Nepal’s 456MW Upper Tamakoshi hydro exports over Chinese EPC involvement—executing a precision four-valve security doctrine that separates commodity trade from grid chokepoint control.',
      },
      summary: {
        ko: '2023 UN COMTRADE, 인도 재무부 일반재정규칙 제144조(xi)항, 중앙전력청(CEA) 세부승인절차 제6.3(i)항, 미국 MCC 5.5억 달러 무상 송전선, IFC 35701·AIIB P000085 공시를 교차 검증해 수잔 샤키야 패널과 함께 정리했습니다.',
        en: 'Compiled with Sujan Shakya using 2023 UN COMTRADE, India GFR Rule 144(xi), CEA Clause 6.3(i), U.S. MCC’s $550M grant transmission line, and IFC 35701 / AIIB P000085 disclosures.',
      },
      bodyHtml: {
        ko: `
          <h4>1. 270.8GW 피크 수요와 53조 전기장비 수입의 역설</h4>
          <p>사상 최고치인 270.8GW 피크 전력 수요에 직면한 인도는 2023년 UN COMTRADE 기준 중국으로부터 총 1,176.8억 달러, 그중 전기·전자기계(HS85)만 377.8억 달러(약 53조 원)를 수입했습니다. 그럼에도 네팔 국내 자본 100%로 완공된 456MW 어퍼 타마코시(Upper Tamakoshi) 수력발전소는 토목 공사에 중국 국영 시노하이드로(Sinohydro)가 참여했다는 이유로 인도 중앙전력청(CEA) 절차 제6.3(i)항에 걸려 인도 시장 반입이 불허되었습니다.</p>
          <h4>2. 변전 독점 관문과 시한부 상업 시간창</h4>
          <p>남아시아 광역 전력망은 인도가 물리적 연결 변전소(Dhalkebar–Muzaffarpur 400kV 등)와 반입 승인권을 동시에 쥔 독점 구매·통행 관문(Monopsony Chokepoint)입니다. 한편 인도 내 태양광+배터리(BESS) 입찰 단가는 2018년 kWh당 6.99루피에서 2.70~2.87루피로 급락하며 네팔 수출 도매가(6.4센트) 턱밑을 추격 중이지만, 인도 단독 배터리 실제 가동률(1.3%)과 피크 대응 한계 탓에 수력 기저·유연성 전력의 가치는 여전히 유효합니다.</p>
          <h4>3. 미국 MCC 5.5억 달러 무상 송전선과 한국 기업 프리미엄 회랑</h4>
          <p>미국의 MCC 5억 5,000만 달러 무상원조 송전선은 자본비용(WACC)을 제로화하며 서방·동맹권 송전 표준을 심고 있습니다. 동시에 인도의 국경 공유국 지분 25% 초과 차단(GFR 제144조(xi)항)은 중국산 초고압 설비 진입을 막아내며, 한국 전력기기 기업(푸네 765kV GIS·STATCOM 수주 등)과 다자금융(IFC 35701 · AIIB P000085, 어퍼 트리슐리-1 216MW) 컨소시엄에 고마진 프리미엄 회랑을 열어주고 있습니다.</p>
        `,
        en: `
          <h4>1. 270.8GW Peak Demand vs. the $37.78B Hardware Paradox</h4>
          <p>Facing record 270.8GW peak load, India imported $117.68B from China in 2023 (including $37.78B in HS85 electrical machinery, UN COMTRADE). Yet India’s Central Electricity Authority (CEA Clause 6.3(i)) barred Nepal’s domestically financed 456MW Upper Tamakoshi hydro plant from grid export because China’s Sinohydro performed civil works.</p>
          <h4>2. Monopsony Grid Chokepoint & Narrowing Commercial Window</h4>
          <p>Even Nepal’s 40MW power export to Bangladesh transits India’s 400kV Dhalkebar–Muzaffarpur and Baharampur–Bheramara substations. While Indian solar+BESS tariffs plunged from ₹6.99 to ₹2.70–2.87/kWh, standalone battery utilization sits at just 1.3%—preserving hydro’s peak-shaving premium.</p>
          <h4>3. U.S. MCC’s $550M Grant Grid & Korea’s High-Margin Corridor</h4>
          <p>Washington’s $550M MCC grant transmission line eliminates WACC drag on allied grid architecture, while India’s GFR Rule 144(xi) restrictions on bordering-nation control (>25% equity) open high-margin ultra-high-voltage corridors (765kV GIS/STATCOM) and multilateral hydro projects (IFC 35701 / AIIB P000085, Upper Trishuli-1 216MW) for Korean engineering firms.</p>
        `,
      },
      mlaSources: [
        'United Nations Comtrade Database. "India Merchandise Imports from China (Total $117.68B & HS85 Electrical Machinery $37.78B)." 2023.',
        'Ministry of Finance, Government of India. "General Financial Rules (GFR) Rule 144(xi) & Public Procurement Order No. 1 (Border-Sharing Nations)."',
        'Central Electricity Authority (CEA), India. "Procedure for Approval and Facilitating Import/Export (Cross Border) of Electricity, Clause 6.3(i)."',
        'Millennium Challenge Corporation (MCC, $550M Nepal Compact) & International Finance Corporation (IFC 35701) / AIIB (P000085) "Upper Trishuli-1 (216MW) Project Disclosures."',
      ],
    },
  ];

  function buildTransformerSchematicHTML() {
    if (currentLang === 'en') {
      return `
        <div class="dossier-inline-schematic">
          <span class="mono-meta schematic-caption">STRUCTURAL PARADOX · LEAD-TIME &amp; TARIFF INVERSION</span>
          <div class="cbdc-compare-grid">
            <div class="cbdc-col col-private">
              <h4>Physical Grid Wall: 18–24 Mo Build vs. 143–144 Wk Wait</h4>
              <p>Hyperscale AI data centers finish construction in 18–24 months, yet Large Power Transformers (128 wks) and GSU units (143–144 wks) stall behind 38–40 yr aging fleets and an 89% skilled-winding labor gap (DOE EXEC-2022-001242).</p>
            </div>
            <div class="cbdc-col col-retail">
              <h4>Tariff Inversion: 50% Raw GOES vs. 15% Finished Import</h4>
              <p>Section 232 raw electrical steel tariffs (50%) collide with temporary 15% finished-unit tariffs (Proclamations 11021/11032 Annex III)—inverting U.S. domestic core assembly costs while opening a 38.1T KRW backlog for Korea’s Big 3.</p>
            </div>
          </div>
        </div>
      `;
    }
    return `
      <div class="dossier-inline-schematic">
        <span class="mono-meta schematic-caption">핵심 구조 도식 · 납기 병목 &amp; 관세 역전 패러독스</span>
        <div class="cbdc-compare-grid">
          <div class="cbdc-col col-private">
            <h4>물리적 장벽: 데이터센터 18~24개월 vs 변압기 143~144주</h4>
            <p>하이퍼스케일 AI 데이터센터 완공은 2년 이내지만, 북미 노후 변압기(평균 선령 38~40년) 교체와 89% 숙련공 구인난(DOE EXEC-2022-001242)이 겹치며 LPT 128주·GSU 143~144주 대기열 발생.</p>
          </div>
          <div class="cbdc-col col-retail">
            <h4>통상 역전: 원소재 전기강판 50% 관세 vs 완제품 한시 15%</h4>
            <p>무역확장법 232조 철강 50% 관세와 대통령 포고령 제11021·11032호(부속서 III) 완제품 15% 관세가 충돌하며 미국 내 조립 원가가 역전, 한국 전력기기 3사 합산 38.1조 수주잔고 형성.</p>
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     7. HOST & GLOBAL PANELS (TYLER = MAIN HOST · YOUNG PD = EXECUTIVE PRODUCTION)
     ------------------------------------------------------------------------ */
  const MAIN_HOST = {
    name: { ko: '타일러 라쉬', en: 'Tyler Rasch' },
    nameSub: 'TYLER RASCH',
    role: { ko: '메인 패널 · MAIN PANEL', en: 'MAIN PANEL' },
    photo: '/1BWS-6/assets/host-tyler.jpg',
    summary: {
      ko: '시카고대학교 국제학 학사와 서울대학교 외교학 석사를 바탕으로, 한국과 글로벌 사회를 잇는 원빅월드쇼(1BWS)의 메인 패널. 복잡한 국제 정치·경제·기후 의제를 1차 사료와 균형 잡힌 질문으로 풀어냅니다.',
      en: 'Main Panel of One Big World Show (1BWS). Educated in International Studies at the University of Chicago and Diplomacy at Seoul National University, bridging global primary sources and clear public discourse.',
    },
    creds: [
      {
        kicker: 'EDUCATION & POLICY',
        ko: '시카고대학교 국제학 학사 · 서울대학교 대학원 외교학 석사 · 주미대한민국대사관 · 미 상원 법사위 경력',
        en: 'B.A. International Studies (UChicago) · M.A. Diplomacy (SNU) · ROK Embassy in Washington & U.S. Senate Judiciary Committee',
      },
      {
        kicker: 'BROADCAST & EDITORIAL',
        ko: '원빅월드쇼(1BWS) 메인 패널 · JTBC·tvN 주요 교양·시사 프로그램 10년+ 활동',
        en: 'Main Panel, One Big World Show · 10+ years across major Korean broadcasts (JTBC, tvN)',
      },
      {
        kicker: 'ESG & SUSTAINABILITY',
        ko: 'WWF(세계자연기금) 한국본부 홍보대사 · FSC 친환경 출판 및 기후 커뮤니케이션 활동',
        en: 'WWF-Korea Ambassador · FSC-certified sustainable publishing & climate communication advocate',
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
        ko: '네팔 출신 글로벌 비즈니스 전문가로, 인도·남아시아 제조업 전환과 국경 전력망, 글로벌 사우스의 산업 인프라 현실을 현지 시각으로 해독합니다.',
        en: 'Nepal-born international business specialist analyzing South Asian manufacturing shifts, cross-border grids, and Global South infrastructure realities.',
      },
      expandedBullets: {
        ko: [
          '단국대학교 도시계획·부동산학 전공 및 한국-남아시아 비즈니스·공공 교류 자문',
          '인도 10GW 국경 전력망, ‘제2의 중국’ 제조업 함정 및 히말라야 지정학 현지 리서치',
          '주한 네팔 커뮤니티 및 아시아 개발 협력 포럼 연사·모더레이터',
        ],
        en: [
          'Urban Planning & Real Estate (Dankook Univ.); Korea–South Asia cross-border business advisor',
          'Specializes in India’s 10GW cross-border grid, manufacturing bottlenecks & Himalayan geopolitics',
          'Frequent speaker and moderator across Asia development and diaspora forums',
        ],
      },
      repDossierId: 'brief-ep19',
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
          'UAE ADQ 47조 이집트 라스 알히크마 매입, 사우디 AI 펀드 및 호르무즈 해협 안보 전문 해설',
          '주요 중동 이슈 방송·포럼 스페셜 프리젠터 및 아랍권 미디어 자문',
        ],
        en: [
          'B.A. Korean Studies (Ain Shams Univ., Cairo) · Graduate studies at Seoul National University',
          'Deep expertise in UAE/Saudi sovereign funds, Ras El-Hekma corridor, and Hormuz maritime security',
          'Special presenter on 1BWS MENA capital dispatches and regional corporate advisor',
        ],
      },
      repEpId: 'ep-5qmd',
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
        ko: '상트페테르부르크 국립대 세계경제학 박사 및 러시아 과학아카데미(RAS) 아시아센터장 대행 출신. 유라시아 자본·제재·핵심광물 리스크를 학술적 엄밀함으로 해석합니다.',
        en: 'Ph.D. in World Economy (St. Petersburg State Univ.) and former Acting Director of the Center for Asian Studies (RAS). Analyzes Eurasian sanctions, minerals, and energy.',
      },
      expandedBullets: {
        ko: [
          '상트페테르부르크 국립대학교 세계경제학 박사(Ph.D.) · 전 세계은행(World Bank) 연구 참여',
          '러시아 과학아카데미(RAS) 경제연구소 아시아전략센터장 대행 역임',
          '카자흐스탄 우라늄·핵심광물 지정학, 동북아 통상 및 에너지 안보 전문 연구자',
        ],
        en: [
          'Ph.D. in World Economy (St. Petersburg State University); former World Bank research contributor',
          'Former Acting Head, Center for Asian Strategy, Institute of Economics (Russian Academy of Sciences)',
          'Specialist in Kazakh uranium & critical minerals, Eurasian sanctions, and energy security',
        ],
      },
      repEpId: 'ep-duwf',
    },
  ];

  const LEADERSHIP_MASTHEAD = {
    name: { ko: '영PD', en: 'Young PD' },
    role: { ko: 'EXECUTIVE PRODUCER & HEAD OF TYLER MEDIA', en: 'EXECUTIVE PRODUCER & HEAD OF TYLER MEDIA' },
    photo: '/1BWS-6/assets/cast-young.jpg',
    bio: {
      ko: '원빅월드쇼(1BWS) 총괄 프로듀서이자 타일러 미디어 본부장. 채널 에디토리얼 아키텍처, 1차 사료 검증·리서치 제작 시스템, 그리고 국내외 기관·기업 브랜드 파트너십을 총괄합니다.',
      en: 'Executive Producer of One Big World Show and Head of Tyler Media. Leads editorial architecture, primary-source research & production workflows, and global institutional & brand partnerships.',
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
        ko: '매트한 한국형 단행본 물성에 1차 사료 인포그래픽과 지정학·거시경제 핵심 리서치를 집대성한 공식 인쇄 리포트.',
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
      img: '/1BWS-6/assets/store-2-crewneck.jpg?v=261201c',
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
     9. CLEAN EDITORIAL MONOGRAPH PLATE SVG GENERATORS
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildEpisodeThumbnailHTML(ep, isHero = false) {
    const title = escapeHtml(ep.title[currentLang] || ep.title.ko);
    const ytId = encodeURIComponent(ep.youtubeId || '');
    const primarySrc = `https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg`;
    const fallbackSrc = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
    const loadingAttr = isHero ? 'eager' : 'lazy';

    return `
      <img
        class="ep-thumb-img"
        src="${primarySrc}"
        alt="${title}"
        loading="${loadingAttr}"
        decoding="async"
        onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${fallbackSrc}';}"
      />
      ${
        !isHero && ep.duration
          ? `<span class="ep-thumb-duration mono-meta">${escapeHtml(ep.duration)}</span>`
          : ''
      }
    `;
  }

  function buildHeroCoverSVG(activeKey) {
    const mapData = window.BWS_WORLD_MAP || null;
    const hubs = mapData ? mapData.hubs : {
      grid: { x: 228.1, y: 121.1, px: 28.5, py: 30.3 },
      defense: { x: 431.0, y: 130.3, px: 53.9, py: 32.6 },
      southasia: { x: 542.6, y: 167.2, px: 67.8, py: 41.8 },
      lithium: { x: 237.8, y: 290.9, px: 29.7, py: 72.7 },
      korea: { x: 632.2, y: 124.7, px: 79.0, py: 31.2 },
    };
    const arcs = mapData ? mapData.arcs : {};
    const hq = hubs.korea;
    const activeHub = hubs[activeKey] || hubs.grid;

    // Passive geodesic arcs linking Seoul HQ to all other corridors
    const passiveArcs = Object.entries(arcs)
      .filter(([k]) => k !== activeKey)
      .map(([, d]) => `<path d="${d}" fill="none" stroke="rgba(144,212,178,0.20)" stroke-width="1" stroke-dasharray="2.5 4"/>`)
      .join('');

    // Active geodesic corridor in exact 1BWS Logo Orange (#FF7F23) with animated traveling signal pulse
    let activeArc = '';
    if (activeKey !== 'korea' && arcs[activeKey]) {
      const activePath = arcs[activeKey];
      activeArc = `
        <path d="${activePath}" fill="none" stroke="rgba(255,127,35,0.24)" stroke-width="5" stroke-linecap="round"/>
        <path class="gmap-arc-active" d="${activePath}" fill="none" stroke="#FF7F23" stroke-width="1.65" stroke-linecap="round"/>
        <circle r="3" opacity="0" fill="#FFF3E6" filter="url(#gmapPulseGlow)">
          <animateMotion dur="2.8s" repeatCount="indefinite" path="${activePath}"/>
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.08;0.9;1" dur="2.8s" repeatCount="indefinite"/>
        </circle>
      `;
    } else {
      activeArc = `
        <circle cx="${hq.x}" cy="${hq.y}" r="20" fill="none" stroke="rgba(255,127,35,0.58)" stroke-width="1.4" stroke-dasharray="3 3"/>
        <circle cx="${hq.x}" cy="${hq.y}" r="36" fill="none" stroke="rgba(0,217,107,0.34)" stroke-width="1"/>
      `;
    }

    const pinsHtml = Object.entries(HERO_PILLARS)
      .map(([key, p]) => {
        const isAct = key === activeKey;
        const h = hubs[key] || hubs.grid;
        const anchor = p.labelPos || 'right';
        return `
          <button
            type="button"
            class="gmap-pin ${isAct ? 'is-active' : ''}"
            data-map-pin="${key}"
            data-anchor="${anchor}"
            style="left:${h.px}%;top:${h.py}%;"
            aria-label="${escapeHtml(p.pinLabel[currentLang])}"
            aria-pressed="${isAct}"
          >
            <span class="gmap-pin-dot" aria-hidden="true"></span>
            <span class="gmap-pin-label">${escapeHtml(p.pinLabel[currentLang])}</span>
          </button>
        `;
      })
      .join('');

    const landPath = mapData ? mapData.landPath : '';
    const bordersPath = mapData ? mapData.bordersPath : '';
    const graticulePath = mapData ? mapData.graticulePath : '';
    const outlinePath = mapData ? mapData.outlinePath : '';

    return `
      <svg class="gmap-svg" viewBox="0 0 800 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="One Big World Show Global Briefing Map">
        <defs>
          <radialGradient id="gmapOceanGlow" cx="52%" cy="44%" r="60%">
            <stop offset="0%" stop-color="#0E281D" stop-opacity="0.72"/>
            <stop offset="68%" stop-color="#071510" stop-opacity="0.94"/>
            <stop offset="100%" stop-color="#050D0A" stop-opacity="1"/>
          </radialGradient>
          <radialGradient id="gmapFocusGlow" cx="${activeHub.px}%" cy="${activeHub.py}%" r="28%">
            <stop offset="0%" stop-color="#FF7F23" stop-opacity="0.24"/>
            <stop offset="52%" stop-color="#00D96B" stop-opacity="0.10"/>
            <stop offset="100%" stop-color="#050D0A" stop-opacity="0"/>
          </radialGradient>
          <pattern id="gmapDotMatrix" width="5" height="5" patternUnits="userSpaceOnUse">
            <circle cx="2.5" cy="2.5" r="0.85" fill="rgba(144, 212, 178, 0.22)"/>
          </pattern>
          <clipPath id="gmapLandClip">
            <path d="${landPath}"/>
          </clipPath>
          <filter id="gmapPulseGlow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="2.2" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <!-- Natural Earth I Curved Ocean Frame -->
        <path d="${outlinePath}" fill="url(#gmapOceanGlow)" stroke="rgba(99, 176, 138, 0.16)" stroke-width="0.9"/>

        <!-- Curved Meridians & Parallels Graticule -->
        <path d="${graticulePath}" fill="none" stroke="rgba(99, 176, 138, 0.085)" stroke-width="0.65"/>

        <!-- Authentic Natural Earth 110m Landmasses + Tactile Cartographic Dot Matrix -->
        <path d="${landPath}" fill="#10251C"/>
        <rect x="0" y="0" width="800" height="400" fill="url(#gmapDotMatrix)" clip-path="url(#gmapLandClip)"/>

        <!-- Subtle Interior National Boundaries -->
        <path d="${bordersPath}" fill="none" stroke="rgba(144, 212, 178, 0.14)" stroke-width="0.45" stroke-linejoin="round"/>

        <!-- Crisp Coastal Silhouettes -->
        <path d="${landPath}" fill="none" stroke="rgba(144, 212, 178, 0.42)" stroke-width="0.75" stroke-linejoin="round"/>

        <!-- Active Corridor Atmospheric Spotlight -->
        <rect x="0" y="0" width="800" height="400" fill="url(#gmapFocusGlow)"/>

        <!-- Geodesic Signal Corridors (Seoul HQ -> Active Bureau) -->
        ${passiveArcs}
        ${activeArc}

        <!-- Persistent Seoul HQ Beacon Ring (Logo Emerald #00D96B) -->
        <circle cx="${hq.x}" cy="${hq.y}" r="8" fill="none" stroke="rgba(0, 217, 107, 0.48)" stroke-width="1"/>
      </svg>
      ${pinsHtml}
    `;
  }

  /* ------------------------------------------------------------------------
     10. RENDERERS
     ------------------------------------------------------------------------ */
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
    currentPillarKey = HERO_PILLARS[pillarKey] ? pillarKey : 'grid';
    const p = HERO_PILLARS[currentPillarKey];

    const issueEl = document.getElementById('leadPlateIssue');
    const catEl = document.getElementById('leadPlateCat');
    const stageEl = document.getElementById('leadVisualStage');
    const titleEl = document.getElementById('leadDispatchTitle');
    const descEl = document.getElementById('leadDispatchDesc');
    const playBtn = document.getElementById('leadDispatchPlayBtn');
    const dossierBtn = document.getElementById('leadDispatchDossierBtn');
    const thumbBtn = document.getElementById('gmapThumbPlayBtn');
    const titleBtn = document.getElementById('gmapTitlePlayBtn');
    const thumbImg = document.getElementById('gmapThumbImg');
    const thumbStat = document.getElementById('gmapThumbStat');
    const panelAvatar = document.getElementById('gmapPanelAvatar');
    const panelName = document.getElementById('gmapPanelName');
    const panelRole = document.getElementById('gmapPanelRole');

    if (issueEl) issueEl.textContent = p.issue;
    if (catEl) catEl.textContent = p.coords || p.cat[currentLang];
    if (stageEl) {
      stageEl.innerHTML = buildHeroCoverSVG(currentPillarKey);
      stageEl.querySelectorAll('[data-map-pin]').forEach((pin) => {
        pin.addEventListener('click', () => renderHeroLeadDispatch(pin.dataset.mapPin));
      });
    }
    if (thumbImg) {
      thumbImg.src = `https://i.ytimg.com/vi/${p.youtubeId}/hqdefault.jpg`;
      thumbImg.alt = p.title[currentLang];
    }
    if (thumbStat && p.statBadge) thumbStat.textContent = p.statBadge[currentLang];
    if (thumbBtn) {
      thumbBtn.onclick = () => jumpAndPlayEpisode(p.episodeId);
    }
    if (titleBtn) {
      titleBtn.onclick = () => jumpAndPlayEpisode(p.episodeId);
    }
    if (panelAvatar && p.panelist) {
      panelAvatar.src = p.panelist.avatar;
      panelAvatar.alt = p.panelist.name[currentLang];
    }
    if (panelName && p.panelist) panelName.textContent = p.panelist.name[currentLang];
    if (panelRole && p.panelist) panelRole.textContent = p.panelist.role[currentLang];

    if (titleEl) titleEl.textContent = p.title[currentLang];
    if (descEl) descEl.textContent = p.desc[currentLang];
    if (playBtn) playBtn.dataset.episodeId = p.episodeId;
    if (dossierBtn) dossierBtn.dataset.dossierId = p.dossierId;

    document.querySelectorAll('.pillar-tab').forEach((tab) => {
      const isMatch = tab.dataset.pillar === currentPillarKey;
      tab.classList.toggle('active', isMatch);
      tab.setAttribute('aria-selected', String(isMatch));
    });
  }

  function renderFeaturedEpisode(epId, autoplay = false, startSec = 0) {
    const ep = EPISODES.find((e) => e.id === epId) || EPISODES[0];
    if (!ep) return;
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

    if (formatTag) formatTag.textContent = ep.formatLabel[currentLang] || ep.formatLabel.ko;
    if (statsTag) statsTag.textContent = `${ep.date} · ${ep.views[currentLang] || ep.views.ko} · ${ep.duration}`;
    if (titleEl) titleEl.textContent = ep.title[currentLang] || ep.title.ko;

    const bullets = ep.summary[currentLang] || ep.summary.ko || [];
    if (bulletsEl) {
      bulletsEl.innerHTML = bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('');
    }
    const keywords = ep.keywords[currentLang] || ep.keywords.ko || [];
    if (kwEl) {
      kwEl.innerHTML = keywords.map((k) => `<span class="kw-chip">#${escapeHtml(k)}</span>`).join('');
    }
    if (dossierBtn) dossierBtn.dataset.dossierId = ep.relatedDossierId || 'brief-ep23';
    if (ytOutlink) ytOutlink.href = `https://www.youtube.com/watch?v=${ep.youtubeId}`;

    if (viewport) {
      if (autoplay) {
        const startParam = startSec > 0 ? `&start=${startSec}` : '';
        viewport.innerHTML = `
          <iframe
            src="https://www.youtube.com/embed/${ep.youtubeId}?autoplay=1&rel=0${startParam}"
            title="${escapeHtml(ep.title[currentLang] || ep.title.ko)}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
          ></iframe>
        `;
        trackEvent('episode_play', { episodeId: ep.id, youtubeId: ep.youtubeId, startSec });
      } else {
        const playLabel = currentLang === 'en' ? 'Play Broadcast on YouTube' : '본편 영상 바로 재생';
        viewport.innerHTML = `
          <button type="button" class="stage-cover-trigger" id="stageInlinePlayBtn" aria-label="${escapeHtml(playLabel)}">
            ${buildEpisodeThumbnailHTML(ep, true)}
            <span class="stage-play-overlay">
              <span class="stage-play-pill">▶ ${escapeHtml(playLabel)} (${ep.duration})</span>
            </span>
          </button>
        `;
        document.getElementById('stageInlinePlayBtn')?.addEventListener('click', () => {
          renderFeaturedEpisode(ep.id, true, 0);
        });
      }
    }

    if (chapterBar) {
      const chLbl = currentLang === 'en' ? 'CHAPTERS' : '챕터 이동';
      const chapters = ep.chapters && ep.chapters.length ? ep.chapters : [{ time: '00:00', sec: 0, ko: '처음부터 재생', en: 'Play from Start' }];
      chapterBar.innerHTML = `
        <span class="mono-meta chapter-label">${chLbl}</span>
        ${chapters
          .map(
            (ch) => `
          <button type="button" class="chapter-btn" data-start="${ch.sec}">
            <span class="mono-meta">${ch.time}</span>
            <span>${escapeHtml(ch[currentLang] || ch.ko)}</span>
          </button>`
          )
          .join('')}
      `;
      chapterBar.querySelectorAll('.chapter-btn').forEach((btn) => {
        btn.addEventListener('click', () => renderFeaturedEpisode(ep.id, true, Number(btn.dataset.start || 0)));
      });
    }

    if (playBtn) playBtn.onclick = () => renderFeaturedEpisode(ep.id, true, 0);

    document.querySelectorAll('.episode-card').forEach((card) => {
      card.classList.toggle('active-ep', card.dataset.episodeId === ep.id);
    });
  }

  function renderEpisodeGrid() {
    const grid = document.getElementById('episodeGrid');
    const footerBar = document.getElementById('videoArchiveFooter');
    if (!grid) return;

    // Strictly newest-first, LONGFORM ONLY (Main & Podcast — zero Shorts/Clips)
    const longFormOnly = EPISODES.filter((ep) => ep.format !== 'clip');
    const matching =
      currentFormatFilter === 'all'
        ? longFormOnly
        : longFormOnly.filter((ep) => ep.format === currentFormatFilter);
    const filtered = matching.slice(0, 6);

    const watchLbl = currentLang === 'en' ? 'Load in Theater ▶' : '스테이지에서 재생 ▶';
    grid.innerHTML = filtered
      .map(
        (ep) => `
      <button type="button" class="episode-card ${ep.id === currentFeaturedEpId ? 'active-ep' : ''}" data-episode-id="${ep.id}">
        <div class="ep-plate-wrap">${buildEpisodeThumbnailHTML(ep, false)}</div>
        <div class="ep-card-body">
          <div class="ep-card-meta mono-meta">
            <span class="ep-format-badge">${escapeHtml(ep.formatLabel[currentLang] || ep.formatLabel.ko)}</span>
            <span>${[ep.duration, ep.views?.[currentLang] || ep.views?.ko].filter(Boolean).map(escapeHtml).join(' · ')}</span>
          </div>
          <h3 class="ep-card-title">${escapeHtml(ep.title[currentLang] || ep.title.ko)}</h3>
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
        renderFeaturedEpisode(card.dataset.episodeId, true, 0);
        document.getElementById('theaterConsole')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    if (footerBar) {
      if (longFormOnly.length > 6 || matching.length > 6) {
        const metaText =
          currentLang === 'en'
            ? `SHOWING LATEST ${filtered.length} OF ${matching.length} MATCHING (${longFormOnly.length} IN FULL VIDEO ARCHIVE)`
            : `최신 ${filtered.length}편 표시 중 · 전체 영상 ${longFormOnly.length}편 아카이브`;
        const btnText =
          currentLang === 'en'
            ? `View Full Video Library (${longFormOnly.length}) →`
            : `영상 전체 보기 (${longFormOnly.length}편) →`;
        footerBar.hidden = false;
        footerBar.innerHTML = `
          <span class="mono-meta archive-footer-meta">${metaText}</span>
          <button type="button" class="archive-view-all-btn" id="openVideoArchiveBtn">${btnText}</button>
        `;
        document.getElementById('openVideoArchiveBtn')?.addEventListener('click', () => {
          openArchiveLibrary('videos');
        });
      } else {
        footerBar.hidden = true;
      }
    }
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

  function mapSanityDossier(d) {
    return {
      id: d.id,
      episodeCode: d.episodeCode || '',
      dossierNo: d.dossierNo || '',
      code: d.code || `DOSSIER NO. ${d.dossierNo || '2026'}`,
      lang: d.lang || currentLang,
      status: d.status || 'published',
      isUnlistedPreview: Boolean(d.isUnlistedPreview || d.status === 'unlisted'),
      isInternalDraft: Boolean(d.isInternalDraft || d.status === 'draft'),
      topic: d.topic || 'macro',
      tagClass: d.tagClass || 'cat-macro',
      topicLabel: d.topicLabel || { ko: '심층 리포트', en: 'Research Dossier' },
      region: d.region || 'north-america',
      regionShort: d.regionShort || normalizeRegionShort(d.region),
      regionLabel: d.regionLabel || { ko: '글로벌', en: 'Global' },
      date: d.date || '2026',
      readTime: d.readTime || '10 MIN READ',
      linkedYoutubeId: d.linkedYoutubeId || '',
      mechanismSteps: Array.isArray(d.mechanismSteps) ? d.mechanismSteps : [],
      title: { ko: d.title, en: d.title },
      thesis: { ko: d.thesis, en: d.thesis },
      summary: { ko: d.summary, en: d.summary },
      bodyHtml: { ko: d.bodyHtml, en: d.bodyHtml },
      mlaSources: d.mlaSources || [],
    };
  }

  function getAllDossiers() {
    const liveMapped = liveSanityDossiers
      .filter((d) => !d.lang || d.lang === currentLang)
      .map(mapSanityDossier);
    const liveCodes = new Set(liveMapped.map((d) => d.code));
    const dedupedStatic = STATIC_DOSSIERS.filter((s) => !liveCodes.has(s.code));
    return [...liveMapped, ...dedupedStatic];
  }

  const HOMEPAGE_DOSSIER_LIMIT_ALL = 5;
  const HOMEPAGE_DOSSIER_LIMIT_FILTERED = 4;
  const HOMEPAGE_PRESS_LIMIT = 5;

  let activeArchiveType = null; // 'videos' | 'dossiers' | 'press' | null
  let archiveSearchQuery = '';
  let archiveTopicFilter = 'all';
  let archiveRegionFilter = 'all';
  let archiveVideoFormatFilter = 'all';

  function buildDossierCardHTML(d, { isLead = false } = {}) {
    const openLbl = currentLang === 'en' ? 'Read Full Dossier →' : '전문 및 MLA 사료 열람 →';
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
        ${isLead && d.hasTransformerSchematic ? buildTransformerSchematicHTML() : ''}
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
  }

  function renderDossiers() {
    const grid = document.getElementById('dossierGrid');
    const badge = document.getElementById('dossierCountBadge');
    const footerBar = document.getElementById('dossierArchiveFooter');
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
          : `1차 사료 검증 심층 리포트 ${filtered.length}편`;
    }

    if (filtered.length === 0) {
      const emptyMsg =
        currentLang === 'en'
          ? 'No dossiers match this Discipline & Region combination yet.'
          : '선택하신 분야와 지역 조합에 해당하는 심층 리포트가 아직 없습니다.';
      const resetLbl = currentLang === 'en' ? 'Reset All Filters' : '전체 필터 초기화';
      grid.innerHTML = `
        <div class="dossier-empty-state">
          <p>${emptyMsg}</p>
          <button type="button" class="btn-paper-solid" id="resetDossierFiltersBtn">${resetLbl}</button>
        </div>
      `;
      if (footerBar) footerBar.hidden = true;
      document.getElementById('resetDossierFiltersBtn')?.addEventListener('click', () => {
        currentTopicFilter = 'all';
        currentRegionFilter = 'all';
        syncFilterPills();
        renderDossiers();
      });
      return;
    }

    const isUnfiltered = currentTopicFilter === 'all' && currentRegionFilter === 'all';
    const limit = isUnfiltered ? HOMEPAGE_DOSSIER_LIMIT_ALL : HOMEPAGE_DOSSIER_LIMIT_FILTERED;
    const visible = filtered.slice(0, limit);

    grid.innerHTML = visible
      .map((d, idx) => buildDossierCardHTML(d, { isLead: idx === 0 && isUnfiltered }))
      .join('');

    grid.querySelectorAll('[data-open-dossier]').forEach((btn) => {
      btn.addEventListener('click', () => openDossierDrawer(btn.dataset.openDossier));
    });

    if (footerBar) {
      if (filtered.length > limit || all.length > HOMEPAGE_DOSSIER_LIMIT_ALL) {
        const metaText =
          currentLang === 'en'
            ? `SHOWING LATEST ${visible.length} OF ${filtered.length} MATCHING (${all.length} IN FULL LIBRARY)`
            : `최신 ${visible.length}편 표시 중 · 전체 심층 리포트 ${all.length}편 아카이브`;
        const btnText =
          currentLang === 'en'
            ? `View Full Dossier Library (${all.length}) →`
            : `심층 리포트 전체 보기 (${all.length}편) →`;
        footerBar.hidden = false;
        footerBar.innerHTML = `
          <span class="mono-meta archive-footer-meta">${metaText}</span>
          <button type="button" class="archive-view-all-btn" id="openDossierArchiveBtn">${btnText}</button>
        `;
        document.getElementById('openDossierArchiveBtn')?.addEventListener('click', () => {
          openArchiveLibrary('dossiers');
        });
      } else {
        footerBar.hidden = true;
      }
    }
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
              <a href="https://www.youtube.com/@1bigworldshow" target="_blank" rel="noopener noreferrer" class="bio-ext-link">YouTube @1bigworldshow ↗</a>
            </div>
          </div>
        </article>
      `;
    }

    if (gridWrap) {
      const toggleLabel = currentLang === 'en' ? 'Credentials & Featured Briefing' : '약력 및 대표 브리핑 보기';
      const watchRep = currentLang === 'en' ? 'Open Featured Briefing →' : '대표 브리핑 열람 →';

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
              ${
                p.repDossierId
                  ? `<button type="button" class="bio-ep-link" data-jump-dossier="${p.repDossierId}">${watchRep}</button>`
                  : `<button type="button" class="bio-ep-link" data-jump-ep="${p.repEpId}">${watchRep}</button>`
              }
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
        btn.addEventListener('click', () => jumpAndPlayEpisode(btn.dataset.jumpEp));
      });
      gridWrap.querySelectorAll('[data-jump-dossier]').forEach((btn) => {
        btn.addEventListener('click', () => openDossierDrawer(btn.dataset.jumpDossier));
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

  function getAllPressItems() {
    const matched = liveSanityPress
      .filter((item) => item.lang === currentLang)
      .sort((a, b) => String(b.isoDate || b.date || '').localeCompare(String(a.isoDate || a.date || '')));

    const fallbackItems = [
      {
        id: 'pr-fallback-1',
        date: '2026.10.26',
        isoDate: '2026-10-26',
        category: 'EPISODE',
        slug: '1bws-sammy-rashad-middle-east-capital-exodus-261026',
        heroImageUrl: '/1BWS-6/assets/cast-samy.jpg',
        youtubeUrl: 'https://youtu.be/5QMDw0BuE-w',
        title:
          currentLang === 'en'
            ? "One Big World Show Unpacks Gulf States' Geopolitical Hedging With Sammy Rashad"
            : '원빅월드쇼, 새미 라샤드와 중동 1500억 달러 자본 이동 해부',
        subtitle:
          currentLang === 'en'
            ? 'Analyzing UAE ADQ’s $35B Ras El-Hekma acquisition and Saudi Arabia’s $40B AI sovereign strategy.'
            : 'UAE의 47조 원 이집트 라스 알히크마 매입과 사우디 400억 달러 AI 펀드에 숨겨진 헤징 전략 집중 조명.',
        intro5W1H:
          currentLang === 'en'
            ? 'Tyler Media’s flagship global explanatory journalism channel One Big World Show (1BWS) released an in-depth special with Egypt-born analyst Sammy Rashad decoding Gulf sovereign wealth hedging.'
            : '타일러 미디어가 운영하는 원빅월드쇼(1BWS)가 이집트 출신 패널 새미 라샤드와 함께 중동 산유국 국부펀드의 지중해·AI 자본 이동 전략을 해부한 신규 본편을 공개했습니다.',
        highlights: [],
        bodyBlocks: [],
      },
      {
        id: 'pr-fallback-2',
        date: '2026.10.19',
        isoDate: '2026-10-19',
        category: 'EPISODE',
        slug: '1bws-tyler-rasch-2026-us-midterms-korea-economy-261019',
        heroImageUrl: '/1BWS-6/assets/host-tyler.jpg',
        youtubeUrl: 'https://youtu.be/yQUmW4J4RgE',
        title:
          currentLang === 'en'
            ? 'One Big World Show Analyzes 2026 U.S. Midterms and Korean Trade Risks'
            : '원빅월드쇼, 2026 미국 중간선거와 3500억 달러 대미 투자 후폭풍 해부',
        subtitle:
          currentLang === 'en'
            ? 'Examining congressional appropriations, tariffs, and Korea’s $350B U.S. investment exposure.'
            : '미 의회 권력 재편이 관세 정책 및 한국 기업의 3,500억 달러 대미 투자에 미치는 파장 분석.',
        intro5W1H:
          currentLang === 'en'
            ? 'Main Panel Tyler Rasch examines the structural trade and statutory risks facing Korean enterprises ahead of the 2026 U.S. midterm elections.'
            : '메인 패널 타일러 라쉬가 2026 미국 중간선거를 앞두고 한국 경제와 대미 투자 기업이 직면한 입법·통상 변수를 1차 사료 중심으로 분석했습니다.',
        highlights: [],
        bodyBlocks: [],
      },
    ];

    return matched.length > 0 ? matched : fallbackItems;
  }

  function buildPressRowHTML(item) {
    const readLbl = currentLang === 'en' ? 'Read Release →' : '보도자료 전문 →';
    const hasPhoto = Boolean(item.heroImageUrl);
    return `
      <article class="press-row ${hasPhoto ? '' : 'no-photo'}">
        ${
          hasPhoto
            ? `<div class="press-thumb-wrap"><img src="${escapeHtml(item.heroImageUrl)}" alt="${escapeHtml(item.heroImageAlt || item.title)}" loading="lazy" /></div>`
            : `<div class="press-date-col"><span class="mono-meta press-date">${escapeHtml(item.date || '')}</span><span class="mono-meta press-outlet-badge">${escapeHtml((item.category || 'PRESS').toUpperCase())}</span></div>`
        }
        <div class="press-copy-col">
          ${
            hasPhoto
              ? `<div class="press-inline-meta"><span class="mono-meta press-date">${escapeHtml(item.date || '')}</span><span class="mono-meta press-outlet-badge">${escapeHtml((item.category || 'PRESS').toUpperCase())}</span></div>`
              : ''
          }
          <h3 class="press-item-title"><a href="/${escapeHtml(item.lang || currentLang)}/press/${encodeURIComponent(item.slug || '')}" style="color:inherit;text-decoration:none;">${escapeHtml(item.title)}</a></h3>
          ${item.subtitle ? `<p class="press-item-sub">${escapeHtml(item.subtitle)}</p>` : ''}
        </div>
        <a href="/${escapeHtml(item.lang || currentLang)}/press/${encodeURIComponent(item.slug || '')}" class="press-read-btn" style="text-decoration:none;display:inline-flex;align-items:center;">${readLbl}</a>
      </article>
    `;
  }

  function renderPressRoom() {
    const wrap = document.getElementById('pressListContainer');
    const footerBar = document.getElementById('pressArchiveFooter');
    if (!wrap) return;

    const list = getAllPressItems();
    const visible = list.slice(0, HOMEPAGE_PRESS_LIMIT);
    wrap.innerHTML = visible.map(buildPressRowHTML).join('');

    if (footerBar) {
      if (list.length > HOMEPAGE_PRESS_LIMIT) {
        const metaText =
          currentLang === 'en'
            ? `SHOWING LATEST ${visible.length} OF ${list.length} OFFICIAL RELEASES`
            : `최신 ${visible.length}건 표시 중 · 전체 보도자료 ${list.length}건 아카이브`;
        const btnText =
          currentLang === 'en'
            ? `View Full Press Archive (${list.length}) →`
            : `보도자료 전체 보기 (${list.length}건) →`;
        footerBar.hidden = false;
        footerBar.innerHTML = `
          <span class="mono-meta archive-footer-meta">${metaText}</span>
          <button type="button" class="archive-view-all-btn" id="openPressArchiveBtn">${btnText}</button>
        `;
        document.getElementById('openPressArchiveBtn')?.addEventListener('click', () => {
          openArchiveLibrary('press');
        });
      } else {
        footerBar.hidden = true;
      }
    }
  }

  /* ------------------------------------------------------------------------
     10B. FULL ARCHIVE LIBRARY OVERLAY (DOSSIERS & PRESS RELEASES)
     ------------------------------------------------------------------------ */
  function openArchiveLibrary(type) {
    activeArchiveType = type === 'press' ? 'press' : type === 'videos' ? 'videos' : 'dossiers';
    archiveSearchQuery = '';
    archiveTopicFilter = activeArchiveType === 'dossiers' ? currentTopicFilter : 'all';
    archiveRegionFilter = activeArchiveType === 'dossiers' ? currentRegionFilter : 'all';
    archiveVideoFormatFilter = activeArchiveType === 'videos' ? currentFormatFilter : 'all';

    const searchInput = document.getElementById('archiveSearchInput');
    const clearBtn = document.getElementById('archiveSearchClearBtn');
    if (searchInput) searchInput.value = '';
    if (clearBtn) clearBtn.hidden = true;

    renderArchiveLibrary();

    const backdrop = document.getElementById('archiveOverlayBackdrop');
    if (backdrop) {
      backdrop.hidden = false;
      backdrop.setAttribute('aria-hidden', 'false');
    }
    document.body.style.overflow = 'hidden';
    const bodyEl = document.getElementById('archiveOverlayBody');
    if (bodyEl) bodyEl.scrollTop = 0;
    document.getElementById('closeArchiveOverlayBtn')?.focus();
    trackEvent('archive_library_open', { type: activeArchiveType });
  }

  function closeArchiveLibrary() {
    const backdrop = document.getElementById('archiveOverlayBackdrop');
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    backdrop.setAttribute('aria-hidden', 'true');
    activeArchiveType = null;
    const drawerOpen = !document.getElementById('dossierBackdrop')?.hidden;
    const modalOpen = !document.getElementById('editorialModalBackdrop')?.hidden;
    if (!drawerOpen && !modalOpen) document.body.style.overflow = '';
  }

  function renderArchiveLibrary() {
    if (!activeArchiveType) return;
    const isEn = currentLang === 'en';
    const kickerEl = document.getElementById('archiveOverlayKicker');
    const titleEl = document.getElementById('archiveOverlayTitle');
    const countEl = document.getElementById('archiveOverlayCount');
    const searchInput = document.getElementById('archiveSearchInput');
    const filtersSlot = document.getElementById('archiveFiltersSlot');
    const bodyEl = document.getElementById('archiveOverlayBody');
    if (!bodyEl) return;

    const q = archiveSearchQuery.trim().toLowerCase();

    if (activeArchiveType === 'videos') {
      if (kickerEl) kickerEl.textContent = isEn ? '1BWS BROADCAST ARCHIVE · COMPLETE VIDEO LIBRARY' : '1BWS 공식 영상 아카이브 · 전체 라이브러리';
      if (titleEl) titleEl.textContent = isEn ? 'Broadcast Video Archive' : '영상 전체 아카이브';
      if (searchInput) searchInput.placeholder = isEn ? 'Search videos by title, topic, or date...' : '영상 제목, 키워드, 날짜 검색...';

      const formats = [
        { k: 'all', ko: '전체 (최신순)', en: 'All (Latest)' },
        { k: 'main', ko: '심층 본편 (Main)', en: 'Main Broadcast' },
        { k: 'podcast', ko: '라운지 팟캐스트 (Podcast)', en: 'Lounge Podcast' },
      ];

      if (filtersSlot) {
        filtersSlot.innerHTML = `
          <div class="archive-filter-row" role="group" aria-label="Archive video format filter">
            <span class="filter-group-label mono-meta">${isEn ? 'FORMAT' : '포맷'}</span>
            ${formats.map((f) => `<button type="button" class="paper-pill ${archiveVideoFormatFilter === f.k ? 'active' : ''}" data-arch-vfmt="${f.k}">${isEn ? f.en : f.ko}</button>`).join('')}
          </div>
          <a href="https://www.youtube.com/@1bigworldshow/videos" target="_blank" rel="noopener noreferrer" class="archive-yt-outlink">${isEn ? 'YouTube Channel ↗' : 'YouTube 전체 채널 ↗'}</a>
        `;
        filtersSlot.querySelectorAll('[data-arch-vfmt]').forEach((btn) => {
          btn.addEventListener('click', () => {
            archiveVideoFormatFilter = btn.dataset.archVfmt;
            renderArchiveLibrary();
          });
        });
      }

      const all = EPISODES.filter((ep) => ep.format !== 'clip');
      const filtered = all.filter((ep) => {
        if (archiveVideoFormatFilter !== 'all' && ep.format !== archiveVideoFormatFilter) return false;
        if (!q) return true;
        const hay = [
          ep.title?.ko,
          ep.title?.en,
          ep.date,
          ep.episodeCode,
          ...(ep.keywords?.ko || []),
          ...(ep.keywords?.en || []),
          ...(ep.summary?.ko || []),
          ...(ep.summary?.en || []),
        ].join(' ').toLowerCase();
        return hay.includes(q);
      });

      if (countEl) countEl.textContent = isEn ? `${filtered.length} / ${all.length}` : `${filtered.length} / ${all.length}편`;

      if (filtered.length === 0) {
        bodyEl.innerHTML = `
          <div class="dossier-empty-state">
            <p>${isEn ? 'No videos match your search or format filter.' : '검색어 또는 포맷 조건에 맞는 영상이 없습니다.'}</p>
            <button type="button" class="btn-paper-solid" id="resetArchiveFiltersBtn">${isEn ? 'Reset Search & Filters' : '검색·필터 초기화'}</button>
          </div>
        `;
        document.getElementById('resetArchiveFiltersBtn')?.addEventListener('click', () => {
          archiveSearchQuery = '';
          archiveVideoFormatFilter = 'all';
          if (searchInput) searchInput.value = '';
          const clearBtn = document.getElementById('archiveSearchClearBtn');
          if (clearBtn) clearBtn.hidden = true;
          renderArchiveLibrary();
        });
        return;
      }

      const watchLbl = isEn ? 'Play in Theater ▶' : '스테이지에서 재생 ▶';
      bodyEl.innerHTML = `<div class="archive-video-grid">${filtered
        .map(
          (ep) => `
          <button type="button" class="archive-video-card ${ep.id === currentFeaturedEpId ? 'active-ep' : ''}" data-arch-episode-id="${escapeHtml(ep.id)}">
            <div class="ep-plate-wrap">${buildEpisodeThumbnailHTML(ep, false)}</div>
            <div class="ep-card-body">
              <div class="ep-card-meta mono-meta">
                <span class="ep-format-badge">${escapeHtml(ep.formatLabel[currentLang] || ep.formatLabel.ko)}</span>
                <span>${[ep.duration, ep.views?.[currentLang] || ep.views?.ko].filter(Boolean).map(escapeHtml).join(' · ')}</span>
              </div>
              <h3 class="ep-card-title">${escapeHtml(ep.title[currentLang] || ep.title.ko)}</h3>
              <div class="ep-card-footer">
                <span class="mono-meta">${escapeHtml(ep.date)}</span>
                <span>${watchLbl}</span>
              </div>
            </div>
          </button>
        `
        )
        .join('')}</div>`;

      bodyEl.querySelectorAll('[data-arch-episode-id]').forEach((card) => {
        card.addEventListener('click', () => {
          const epId = card.dataset.archEpisodeId;
          closeArchiveLibrary();
          jumpAndPlayEpisode(epId);
        });
      });
      return;
    }

    if (activeArchiveType === 'dossiers') {
      if (kickerEl) kickerEl.textContent = isEn ? '1BWS RESEARCH LIBRARY · COMPLETE ARCHIVE' : '1BWS 1차 사료 리서치 라이브러리 · 전체 아카이브';
      if (titleEl) titleEl.textContent = isEn ? 'Intelligence Dossiers Archive' : '심층 리포트 전체 아카이브';
      if (searchInput) searchInput.placeholder = isEn ? 'Search dossiers by title, keyword, or issue number...' : '심층 리포트 제목, 키워드, 이슈 번호 검색...';

      const topics = [
        { k: 'all', ko: '전체', en: 'All' },
        { k: 'macro', ko: '거시경제 · 자본', en: 'Macro & Capital' },
        { k: 'geopolitics', ko: '지정학 · 외교안보', en: 'Geopolitics' },
        { k: 'tech', ko: '기술 · 에너지', en: 'Tech & Energy' },
        { k: 'history', ko: '역사 · 사료', en: 'History & Archives' },
      ];
      const regions = [
        { k: 'all', ko: '전 세계', en: 'Global' },
        { k: 'na', ko: '북미', en: 'North America' },
        { k: 'eume', ko: '유럽 · 중동', en: 'Europe & ME' },
        { k: 'asia', ko: '아시아 · 한국', en: 'Asia & Korea' },
        { k: 'south', ko: '글로벌 사우스', en: 'Global South' },
      ];

      if (filtersSlot) {
        filtersSlot.innerHTML = `
          <div class="archive-filter-row" role="group" aria-label="Archive discipline filter">
            <span class="filter-group-label mono-meta">${isEn ? 'DISCIPLINE' : '분야'}</span>
            ${topics.map((t) => `<button type="button" class="paper-pill ${archiveTopicFilter === t.k ? 'active' : ''}" data-arch-topic="${t.k}">${isEn ? t.en : t.ko}</button>`).join('')}
          </div>
          <div class="archive-filter-row" role="group" aria-label="Archive region filter">
            <span class="filter-group-label mono-meta">${isEn ? 'REGION' : '지역'}</span>
            ${regions.map((r) => `<button type="button" class="paper-pill ${archiveRegionFilter === r.k ? 'active' : ''}" data-arch-region="${r.k}">${isEn ? r.en : r.ko}</button>`).join('')}
          </div>
        `;
        filtersSlot.querySelectorAll('[data-arch-topic]').forEach((btn) => {
          btn.addEventListener('click', () => {
            archiveTopicFilter = btn.dataset.archTopic;
            renderArchiveLibrary();
          });
        });
        filtersSlot.querySelectorAll('[data-arch-region]').forEach((btn) => {
          btn.addEventListener('click', () => {
            archiveRegionFilter = btn.dataset.archRegion;
            renderArchiveLibrary();
          });
        });
      }

      const all = getAllDossiers();
      const filtered = all.filter((d) => {
        const topicOk = archiveTopicFilter === 'all' || d.topic === archiveTopicFilter;
        const regShort = d.regionShort || normalizeRegionShort(d.region);
        const regionOk = archiveRegionFilter === 'all' || regShort === archiveRegionFilter || d.region === archiveRegionFilter;
        if (!topicOk || !regionOk) return false;
        if (!q) return true;
        const hay = [d.code, d.date, d.title?.[currentLang], d.thesis?.[currentLang], d.summary?.[currentLang]].join(' ').toLowerCase();
        return hay.includes(q);
      });

      if (countEl) countEl.textContent = isEn ? `${filtered.length} / ${all.length}` : `${filtered.length} / ${all.length}편`;

      if (filtered.length === 0) {
        bodyEl.innerHTML = `
          <div class="dossier-empty-state">
            <p>${isEn ? 'No dossiers match your current search or filter.' : '검색어 또는 필터 조건에 맞는 심층 리포트가 없습니다.'}</p>
            <button type="button" class="btn-paper-solid" id="resetArchiveFiltersBtn">${isEn ? 'Reset Search & Filters' : '검색·필터 초기화'}</button>
          </div>
        `;
        document.getElementById('resetArchiveFiltersBtn')?.addEventListener('click', () => {
          archiveSearchQuery = '';
          archiveTopicFilter = 'all';
          archiveRegionFilter = 'all';
          if (searchInput) searchInput.value = '';
          const clearBtn = document.getElementById('archiveSearchClearBtn');
          if (clearBtn) clearBtn.hidden = true;
          renderArchiveLibrary();
        });
        return;
      }

      bodyEl.innerHTML = `<div class="archive-dossier-grid">${filtered.map((d) => buildDossierCardHTML(d, { isLead: false })).join('')}</div>`;
      bodyEl.querySelectorAll('[data-open-dossier]').forEach((btn) => {
        btn.addEventListener('click', () => openDossierDrawer(btn.dataset.openDossier));
      });
    } else {
      if (kickerEl) kickerEl.textContent = isEn ? '1BWS PRESS & MEDIA ROOM · COMPLETE ARCHIVE' : '1BWS 공식 보도자료실 · 전체 아카이브';
      if (titleEl) titleEl.textContent = isEn ? 'Press Releases Archive' : '보도자료 전체 아카이브';
      if (searchInput) searchInput.placeholder = isEn ? 'Search press releases by headline, topic, or date...' : '보도자료 제목, 주제, 날짜 검색...';
      if (filtersSlot) filtersSlot.innerHTML = '';

      const all = getAllPressItems();
      const filtered = all.filter((item) => {
        if (!q) return true;
        const hay = [item.title, item.subtitle, item.date, item.category, item.slug].join(' ').toLowerCase();
        return hay.includes(q);
      });

      if (countEl) countEl.textContent = isEn ? `${filtered.length} / ${all.length}` : `${filtered.length} / ${all.length}건`;

      if (filtered.length === 0) {
        bodyEl.innerHTML = `
          <div class="dossier-empty-state">
            <p>${isEn ? 'No press releases match your search.' : '검색어와 일치하는 보도자료가 없습니다.'}</p>
            <button type="button" class="btn-paper-solid" id="resetArchiveFiltersBtn">${isEn ? 'Clear Search' : '검색어 초기화'}</button>
          </div>
        `;
        document.getElementById('resetArchiveFiltersBtn')?.addEventListener('click', () => {
          archiveSearchQuery = '';
          if (searchInput) searchInput.value = '';
          const clearBtn = document.getElementById('archiveSearchClearBtn');
          if (clearBtn) clearBtn.hidden = true;
          renderArchiveLibrary();
        });
        return;
      }

      bodyEl.innerHTML = `<div class="archive-press-list">${filtered.map(buildPressRowHTML).join('')}</div>`;
    }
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
     11. SLIDE-OVER DOSSIER READER
     ------------------------------------------------------------------------ */
  function buildMechanismSchematicHTML(steps) {
    if (!Array.isArray(steps) || steps.length === 0) return '';
    return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin:16px 0;padding:14px;border:1px solid rgba(15,23,42,0.14);border-radius:8px;background:rgba(15,23,42,0.03);">${steps
      .slice(0, 3)
      .map(
        (s, idx) =>
          `<div style="padding:10px 12px;border-radius:6px;background:#fff;border:1px solid rgba(15,23,42,0.1);">
            <div style="font-size:11px;font-weight:700;letter-spacing:0.06em;color:#059669;margin-bottom:4px;">${escapeHtml(s.kicker || `STEP 0${idx + 1}`)}</div>
            <div style="font-size:13px;font-weight:600;color:#0f172a;line-height:1.45;">${escapeHtml(s.headline || '')}</div>
          </div>`
      )
      .join('')}</div>`;
  }

  function openDossierDrawer(dossierIdOrObj) {
    const all = getAllDossiers();
    const d =
      dossierIdOrObj && typeof dossierIdOrObj === 'object'
        ? dossierIdOrObj
        : all.find((item) => item.id === dossierIdOrObj || item.dossierNo === dossierIdOrObj) || all[0];
    if (!d) return;

    activeDrawerDossier = d;
    lastFocusedEl = document.activeElement;

    document.getElementById('drawerCode').textContent = d.code;
    document.getElementById('drawerReadTime').textContent = d.readTime;
    document.getElementById('drawerTopicTag').textContent = `${d.topicLabel[currentLang]} · ${d.regionLabel[currentLang]}`;
    document.getElementById('drawerTitle').textContent = d.title[currentLang];
    document.getElementById('drawerDate').textContent = `${d.date} · ONE BIG WORLD SHOW RESEARCH DESK`;
    document.getElementById('drawerThesis').textContent = d.thesis[currentLang];

    let previewBanner = '';
    if (d.isInternalDraft) {
      previewBanner = `<div style="background:#FFF4E5;border:1px solid #FF7F24;color:#9A3412;padding:10px 14px;border-radius:6px;font-size:12.5px;font-weight:700;margin-bottom:14px;">${
        currentLang === 'en'
          ? 'INTERNAL DRAFT REVIEW · UNPUBLISHED (5-MIN TEAM CHECK)'
          : 'INTERNAL DRAFT · 내부 5분 검수용 초안 (미발행 · 로그인 불필요)'
      }</div>`;
    } else if (d.isUnlistedPreview) {
      previewBanner = `<div style="background:#EFF6FF;border:1px solid #3B82F6;color:#1E40AF;padding:10px 14px;border-radius:6px;font-size:12.5px;font-weight:700;margin-bottom:14px;">${
        currentLang === 'en'
          ? 'UNLISTED PARTNER PREVIEW · PRE-RELEASE INTELLIGENCE DOSSIER'
          : 'UNLISTED PARTNER PREVIEW · 협업사 비공개 프리뷰 (공개 전 심층 리포트)'
      }</div>`;
    }

    const diagramHtml = d.hasTransformerSchematic
      ? buildTransformerSchematicHTML()
      : buildMechanismSchematicHTML(d.mechanismSteps);
    document.getElementById('drawerDiagramSlot').innerHTML = previewBanner + diagramHtml;
    document.getElementById('drawerBodyHtml').innerHTML = d.bodyHtml[currentLang];

    document.getElementById('drawerMlaList').innerHTML = (d.mlaSources || [])
      .map((s) => {
        const cleaned = String(s || '').replace(/^\s*(?:★\s*)?(?:\[\d+\]|\d+[.)]|[-•*]|[①-⑳])\s*/, '').trim();
        const escaped = escapeHtml(cleaned).replace(
          /(https?:\/\/[^\s<>"')]+?)([.,;:]?)(?=\s|$|<)/g,
          '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>$2'
        );
        return `<li><span class="mla-entry-text">${escaped}</span></li>`;
      })
      .join('');

    const watchBtn = document.getElementById('drawerWatchEpisodeBtn');
    if (watchBtn) {
      watchBtn.onclick = () => {
        const matchedEp = d.linkedYoutubeId
          ? EPISODES.find((e) => e.youtubeId && e.youtubeId === d.linkedYoutubeId)
          : null;
        if (matchedEp) {
          closeDossierDrawer();
          jumpAndPlayEpisode(matchedEp.id);
        } else if (d.linkedYoutubeId) {
          window.open(`https://www.youtube.com/watch?v=${encodeURIComponent(d.linkedYoutubeId)}`, '_blank', 'noopener,noreferrer');
        } else {
          closeDossierDrawer();
          jumpAndPlayEpisode(d.linkedEpisodeId || EPISODES[0]?.id);
        }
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

    document.getElementById('closeDossierDrawerBtn')?.focus();
    trackEvent('dossier_open', { dossierId: d.id, code: d.code });
  }

  function closeDossierDrawer() {
    const backdrop = document.getElementById('dossierBackdrop');
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    backdrop.setAttribute('aria-hidden', 'true');
    const archiveOpen = !document.getElementById('archiveOverlayBackdrop')?.hidden;
    const modalOpen = !document.getElementById('editorialModalBackdrop')?.hidden;
    if (!archiveOpen && !modalOpen) document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') lastFocusedEl.focus();
  }

  function updateDrawerProgress() {
    const box = document.getElementById('drawerScrollContainer');
    const bar = document.getElementById('drawerReadProgress');
    if (!box || !bar) return;
    const max = box.scrollHeight - box.clientHeight;
    bar.style.width = `${max > 0 ? Math.min(100, Math.round((box.scrollTop / max) * 100)) : 0}%`;
  }

  /* ------------------------------------------------------------------------
     12. UNIVERSAL HIGH-CONTRAST MODAL ENGINE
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
    document.getElementById('closeEditorialModalBtn')?.focus();
  }

  function closeModal() {
    const backdrop = document.getElementById('editorialModalBackdrop');
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') lastFocusedEl.focus();
  }

  /* --- Modal 1: Press Kit (PNG + Vector SVGs + 5 Portraits + Direct KR/EN PDFs) --- */
  function openPressKitModal() {
    const isEn = currentLang === 'en';
    const boilerplate = isEn
      ? 'One Big World Show (1BWS), produced by Tyler Media (KNMIR INC. · Executive Producer: Young PD) and anchored by Main Host Tyler Rasch, is a primary-source explanatory journalism IP decoding global geopolitics, macroeconomics, energy, and technological statecraft.'
      : '타일러 미디어((주)큰미르 · 총괄 프로듀서 영PD)가 제작하고 타일러 라쉬가 메인 호스트를 맡은 원빅월드쇼(One Big World Show · 1BWS)는 1차 사료와 MLA 교차 검증을 바탕으로 지정학·거시경제·에너지·기술 패권을 해독하는 지식 저널리즘 IP입니다.';

    const html = `
      <p class="modal-intro">${
        isEn
          ? 'Download official transparent brand marks (PNG & Vector SVG), high-resolution studio portraits, and official 2026 Media Partnership Guide PDFs.'
          : '투명 배경 공식 브랜드 로고(PNG & Vector SVG), 고해상도 스튜디오 인물 사진, 그리고 공식 2026 국문·영문 미디어킷 PDF를 바로 다운로드하실 수 있습니다.'
      }</p>

      <h4 class="mono-meta" style="margin:0 0 10px;color:#134E36;">1. OFFICIAL BRAND MARKS (PNG &amp; VECTOR SVG)</h4>
      <div class="pk-asset-grid">
        <a class="pk-asset-card pk-dark" href="/1BWS-6/assets/logo-1bws-transparent.png" download="1BWS-Logo-White-Transparent.png">
          <img src="/1BWS-6/assets/logo-1bws-transparent.png" alt="White Transparent PNG" />
          <span>Orbital White (Transparent) ↓</span>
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
        <a class="pk-portrait-tile" href="/1BWS-6/assets/host-tyler.jpg" download="1BWS-Tyler-Rasch-Main-Panel.jpg">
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

      <h4 class="mono-meta" style="margin:0 0 8px;color:#134E36;">3. OFFICIAL MEDIA KIT PDFS &amp; BOILERPLATE</h4>
      <div class="pk-boilerplate-box">${escapeHtml(boilerplate)}</div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;">
        <a href="/assets/docs/TylerRasch_MediaKit_2026_KR.pdf" download class="btn-paper-solid" style="color:#F5F2EB;">${isEn ? 'Media Kit PDF (KR) ↓' : '국문 미디어킷 PDF ↓'}</a>
        <a href="/assets/docs/TylerRasch_MediaKit_2026_EN.pdf" download class="btn-paper-solid" style="color:#F5F2EB;">${isEn ? 'Media Kit PDF (EN) ↓' : '영문 미디어킷 PDF ↓'}</a>
        <button type="button" class="btn-paper-outline" id="copyBoilerplateBtn">${isEn ? 'Copy Boilerplate' : '보일러플레이트 복사'}</button>
      </div>
    `;

    openModal('OFFICIAL PRESS ASSETS', isEn ? '1BWS Brand & Press Kit' : '1BWS 공식 브랜드 & 프레스 킷', html);
    trackEvent('press_kit_open');

    document.getElementById('copyBoilerplateBtn')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(boilerplate);
      showToast(isEn ? 'Official boilerplate copied.' : '공식 보일러플레이트가 복사되었습니다.');
    });
  }

  /* --- Modal 2: Full Press Release Reader (100% FULL TEXT + ALL SANITY PHOTOS DIRECTLY IN 1BWS-6!) --- */
  function openPressReleaseModal(item) {
    const isEn = currentLang === 'en';
    const draftBannerHtml = item.isDraft
      ? `<div style="background:#FFF4E5;border:1px solid #FF7F24;color:#9A3412;padding:10px 14px;border-radius:6px;font-size:13px;font-weight:700;margin-bottom:16px;letter-spacing:0.02em;">${
          isEn
            ? 'DRAFT PREVIEW · UNPUBLISHED (INTERNAL TEAM REVIEW — NO LOGIN REQUIRED)'
            : 'DRAFT PREVIEW · 미발행 초안 (팀 내부 검토용 · 로그인 불필요)'
        }</div>`
      : '';
    const heroHtml = item.heroImageUrl
      ? `${draftBannerHtml}<figure class="modal-press-figure" style="margin-top:0;"><img src="${escapeHtml(item.heroImageUrl)}" alt="${escapeHtml(item.heroImageAlt || item.title)}" class="modal-press-hero" style="margin:0;" />${
          item.heroImageCaption ? `<figcaption>${escapeHtml(item.heroImageCaption)}</figcaption>` : ''
        }</figure>`
      : draftBannerHtml;

    const highlightsHtml =
      Array.isArray(item.highlights) && item.highlights.length > 0
        ? `<div class="modal-benchmark-bar"><strong style="display:block;margin-bottom:6px;">${
            isEn ? 'KEY HIGHLIGHTS' : '보도자료 핵심 요약'
          }</strong><ul style="margin:0;padding-left:18px;line-height:1.6;">${item.highlights
            .map((h) => `<li style="margin-bottom:4px;">${escapeHtml(h)}</li>`)
            .join('')}</ul></div>`
        : '';

    const bodyHtml =
      Array.isArray(item.bodyBlocks) && item.bodyBlocks.length > 0
        ? item.bodyBlocks
            .map((b) => {
              if (b.type === 'image' && b.url) {
                return `<figure class="modal-press-figure"><img src="${escapeHtml(b.url)}" alt="${escapeHtml(b.alt || '')}" loading="lazy" />${
                  b.caption ? `<figcaption>${escapeHtml(b.caption)}</figcaption>` : ''
                }</figure>`;
              }
              if (b.type === 'text' && b.text) {
                const formatted = escapeHtml(b.text)
                  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
                  .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" style="color:#134E36;text-decoration:underline;text-underline-offset:2px;">$1</a>');
                return `<p style="font-size:0.93rem;color:#2E3B34;line-height:1.78;margin:0 0 14px;">${formatted}</p>`;
              }
              return '';
            })
            .join('')
        : '';

    const plainTextParts = [
      item.title,
      item.subtitle,
      item.byline,
      ...(item.highlights || []),
      item.intro5W1H,
      ...(item.bodyBlocks || []).filter((b) => b.type === 'text').map((b) => b.text),
      item.boilerplate,
    ].filter(Boolean);

    const html = `
      <p class="mono-meta" style="color:#58675F;margin:0 0 12px;">${escapeHtml(item.date || '')} · ${(item.category || 'OFFICIAL RELEASE').toUpperCase()}${
        item.byline ? ` · ${escapeHtml(item.byline)}` : ''
      }</p>
      ${heroHtml}
      ${item.subtitle ? `<p style="font-weight:600;font-size:1rem;color:#111B16;margin:0 0 16px;line-height:1.58;">${escapeHtml(item.subtitle)}</p>` : ''}
      ${highlightsHtml}
      ${item.intro5W1H ? `<p style="font-size:0.94rem;color:#111B16;line-height:1.76;margin:0 0 16px;">${escapeHtml(item.intro5W1H)}</p>` : ''}
      ${bodyHtml}
      ${
        item.boilerplate
          ? `<div class="pk-boilerplate-box" style="margin-top:18px;">${escapeHtml(item.boilerplate).replace(/\n/g, '<br/>')}</div>`
          : ''
      }
      <div style="display:flex;flex-wrap:wrap;gap:10px;padding-top:16px;border-top:1px solid rgba(17,27,22,0.14);">
        <button type="button" class="btn-paper-solid" id="copyFullPressReleaseBtn">${isEn ? 'Copy Full Release Text' : '보도자료 전문 복사'}</button>
        ${item.heroImageUrl ? `<a href="${escapeHtml(item.heroImageUrl)}" target="_blank" rel="noopener noreferrer" download class="btn-paper-outline">${isEn ? 'Download Press Photo ↓' : '보도용 대표 사진 ↓'}</a>` : ''}
        ${item.youtubeUrl ? `<a href="${escapeHtml(item.youtubeUrl)}" target="_blank" rel="noopener noreferrer" class="btn-paper-outline">${isEn ? 'Watch Related Broadcast ↗' : '관련 방송 시청하기 ↗'}</a>` : ''}
      </div>
    `;
    openModal(isEn ? 'OFFICIAL PRESS RELEASE' : '공식 보도자료 전문', item.title, html);

    document.getElementById('copyFullPressReleaseBtn')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(plainTextParts.join('\n\n'));
      showToast(isEn ? 'Full press release copied to clipboard.' : '보도자료 전문이 클립보드에 복사되었습니다.');
    });
  }

  /* --- Modal 3: Sample Tuesday Dispatch --- */
  function openSampleDispatchModal() {
    const isEn = currentLang === 'en';
    const html = `
      <div class="modal-benchmark-bar">
        <strong>${isEn ? 'ISSUE #23 · TUE 07:00 KST · 3-MIN READ' : 'ISSUE #23 · 매주 화요일 07:00 KST · 3분 브리핑'}</strong><br/>
        <span>${isEn ? 'Subject: 143-Week Grid Bottlenecks, Defense Kill-Switches & India’s 10GW Hydro Paradox' : '제목: 143주 변압기 병목, 방산 킬스위치, 그리고 인도 10GW 전력망 역설'}</span>
      </div>
      <h4 style="font-family:var(--font-serif);font-size:1.15rem;margin:0 0 8px;">${isEn ? '01 · Three Verified Figures This Week' : '01 · 이번 주 반드시 기억할 숫자 3개'}</h4>
      <ul style="margin:0 0 16px;padding-left:18px;font-size:0.88rem;color:#3F4E46;line-height:1.65;">
        <li><strong>143–144 Weeks</strong> — ${isEn ? 'Average U.S. delivery lead time for Generator Step-Up (GSU) transformers halting AI data centers.' : '최첨단 AI 데이터센터의 전원 연결을 멈춰 세운 북미 발전기 승압용 변압기(GSU) 평균 납기.'}</li>
        <li><strong>23.77% vs 25%</strong> — ${isEn ? 'Tianqi Lithium’s stake in Chile’s SQM sitting 1.23% below the U.S. IRA FEOC disqualification line.' : '미국 IRA FEOC 25% 데드라인 바로 아래에 걸린 칠레 SQM 내 중국 톈치리튬 지분율.'}</li>
        <li><strong>$37.78B (HS85)</strong> — ${isEn ? 'India’s annual Chinese electrical equipment imports despite blocking 456MW Sinohydro-built hydro power.' : '중국 시공 수력 전기는 차단하면서도 인도가 매년 중국에서 수입하는 전기·전자장비 규모.'}</li>
      </ul>
      <button type="button" class="btn-paper-solid full-width" id="sampleSubscribeJumpBtn">${isEn ? 'Subscribe to Next Tuesday’s Dispatch →' : '다음 화요일 브리핑 무료 구독하기 →'}</button>
    `;
    openModal('WEEKLY INTELLIGENCE DISPATCH · SAMPLE', isEn ? 'Inside the Tuesday 07:00 KST Briefing' : '화요일 아침 7시 브리핑 샘플 미리보기', html);

    document.getElementById('sampleSubscribeJumpBtn')?.addEventListener('click', () => {
      closeModal();
      const emailInput = document.getElementById('newsletterEmail');
      if (emailInput) {
        emailInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => emailInput.focus(), 350);
      }
    });
  }

  /* --- Modal 4: Store Quick-View Specs & SKU Waitlist --- */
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
            ? 'All four 1BWS Curated Editions (Editorial Report, Heavyweight Crewneck, Debossed Research Diary, Forest Flip-Lid Tumbler) are in final studio production. Join the priority drop list.'
            : '1BWS 오리지널 에디션 4종(에디토리얼 리포트, 헤비웨이트 크루넥, 음각 리서치 다이어리, 포레스트 플립-리드 텀블러)은 초도 생산 및 검수 중입니다. 출시 알림을 등록하시면 프리오더 링크를 가장 먼저 보내드립니다.'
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
        <p class="modal-form-note">${isEn ? 'Drop alerts are sent once upon official stock release.' : '출시 알림은 공식 오픈 시 1회 발송되며, 알림 발송 목적 외 사용하지 않습니다.'}</p>
        <button type="submit" class="btn-paper-solid full-width">${isEn ? 'Reserve Priority Drop Alert →' : '출시 알림 신청 완료하기 →'}</button>
        <div class="inline-feedback paper-feedback" id="storeWaitlistFeedback" hidden></div>
      </form>
    `;

    openModal(
      isAll ? 'CURATED EDITIONS · DROP ALERT' : 'EDITION SPECS · DROP ALERT',
      sku ? sku.title[currentLang] : isEn ? '1BWS Curated Editions Priority List' : '1BWS 전 에디션 출시 알림 신청',
      html
    );

    const form = document.getElementById('storeWaitlistForm');
    form?.addEventListener('submit', async (e) => {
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

  /* --- Modal 5: Desk 01 (Reader Tips) --- */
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
            <label for="tipsEmail">${isEn ? 'Contact Email (Optional)' : '회신 이메일 (익명 제보 시 선택)'}</label>
            <input type="email" id="tipsEmail" name="email" class="form-control" placeholder="tipster@domain.com" />
          </div>
        </div>
        <div class="form-field">
          <label for="tipsSourceUrl">${isEn ? 'Primary-Source Document URL' : '1차 사료 원문 링크 (정부 보고서 · PDF · Google Drive 등)'}</label>
          <input type="url" id="tipsSourceUrl" name="sourceUrl" class="form-control" placeholder="https://..." />
        </div>
        <div class="form-field">
          <label for="tipsBody">${isEn ? 'Issue Summary & Context' : '제보 핵심 내용 및 맥락'}</label>
          <textarea id="tipsBody" name="summary" class="form-control" required placeholder="${
            isEn ? 'Describe the structural issue and why it matters...' : '핵심 팩트와 한국/글로벌 관점에서의 중요성을 간략히 적어주세요...'
          }"></textarea>
        </div>
        <button type="submit" class="btn-terracotta-paper full-width">${isEn ? 'Submit to Editorial Desk →' : '편집 데스크에 제보 접수 →'}</button>
        <div class="inline-feedback paper-feedback" id="tipsDeskFeedback" hidden></div>
      </form>
    `;

    openModal('DESK 01 · EDITORIAL TIPS', isEn ? 'Reader Tips & Primary-Source Leads' : '독자 취재 제보 & 1차 사료 제안', html);

    const form = document.getElementById('tipsDeskForm');
    form?.addEventListener('submit', async (e) => {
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

  /* --- Modal 6: Desk 02 (In-Depth Interview & Guest Host Application) --- */
  function openGuestHostModal() {
    const isEn = currentLang === 'en';
    const html = `
      <p class="modal-intro">${
        isEn
          ? 'Apply as an in-depth interview guest, regional panelist, or special guest host on One Big World Show. Our Editorial Desk reviews proposals twice weekly and replies to selected speakers within 5 business days.'
          : '원빅월드쇼 심층 인터뷰 출연, 객원 패널, 또는 스페셜 게스트 호스트(프리젠터) 지원을 받습니다. 학계·외교·산업·현장 전문가의 직접 지원 및 추천 모두 환영하며, 채택 시 5영업일 이내 회신드립니다.'
      }</p>
      <form class="modal-form" id="guestHostForm">
        <div class="form-row-2">
          <div class="form-field">
            <label for="ghName">${isEn ? 'Full Name & Title' : '성함 및 소속·직함'}</label>
            <input type="text" id="ghName" name="nameAndTitle" class="form-control" required placeholder="${isEn ? 'Dr. Jane Kim, Professor of IPE' : '김지수 교수 / 국제정치경제학'}" />
          </div>
          <div class="form-field">
            <label for="ghEmail">${isEn ? 'Email Address' : '회신 이메일'}</label>
            <input type="email" id="ghEmail" name="email" class="form-control" required placeholder="speaker@institution.org" />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label for="ghRole">${isEn ? 'Appearance Format' : '희망 참여 유형'}</label>
            <select id="ghRole" name="appearanceFormat" class="form-control" required>
              <option value="In-Depth Studio Interview">${isEn ? '1:1 In-Depth Studio Interview' : '1:1 스튜디오 심층 인터뷰 출연'}</option>
              <option value="Special Guest Host / Presenter">${isEn ? 'Special Guest Host / Presenter' : '스페셜 게스트 호스트 (단독 주제 프리젠터)'}</option>
              <option value="Regional Panelist (Lounge Podcast)">${isEn ? 'Regional Panelist / Lounge Roundtable' : '글로벌 라운지 팟캐스트 객원 패널'}</option>
              <option value="Expert Recommendation">${isEn ? 'Recommend an External Expert' : '외부 석학 · 현장 전문가 추천'}</option>
            </select>
          </div>
          <div class="form-field">
            <label for="ghDomain">${isEn ? 'Domain & Region Expertise' : '전문 분야 및 담당 지역'}</label>
            <input type="text" id="ghDomain" name="domain" class="form-control" required placeholder="${isEn ? 'Semiconductors, EU Energy, MENA, etc.' : '반도체 공급망, 유럽 에너지, 중동·남미 등'}" />
          </div>
        </div>
        <div class="form-field">
          <label for="ghProfileUrl">${isEn ? 'Profile / Publication / Past Talk Link (Optional)' : '프로필 · 저서 · 강연/방송 링크 (선택)'}</label>
          <input type="url" id="ghProfileUrl" name="profileUrl" class="form-control" placeholder="https://linkedin.com/in/... or YouTube / Scholar URL" />
        </div>
        <div class="form-field">
          <label for="ghPitch">${isEn ? 'Proposed Topic & Key Primary-Source Insight' : '제안 주제 및 핵심 인사이트'}</label>
          <textarea id="ghPitch" name="pitch" class="form-control" required placeholder="${
            isEn ? 'What structural issue or primary-source insight would you like to unpack with 1BWS?' : '원빅월드쇼 시청자들과 함께 해부하고 싶은 핵심 의제와 차별화된 현장·1차 사료 관점을 적어주세요...'
          }"></textarea>
        </div>
        <button type="submit" class="btn-paper-solid full-width">${isEn ? 'Submit Interview / Guest Host Proposal →' : '심층 인터뷰 · 게스트 호스트 지원서 제출 →'}</button>
        <div class="inline-feedback paper-feedback" id="guestHostFeedback" hidden></div>
      </form>
    `;

    openModal('DESK 02 · INTERVIEW & GUEST HOST', isEn ? 'In-Depth Interviews & Guest Host Inquiries' : '심층 인터뷰 & 게스트 호스트 지원', html);

    const form = document.getElementById('guestHostForm');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      await handleInboundSubmission('guest-host', Object.fromEntries(fd.entries()), {
        submitBtn: form.querySelector('button[type="submit"]'),
        feedbackEl: document.getElementById('guestHostFeedback'),
        successMsg: isEn
          ? 'Proposal submitted. Our Editorial Desk will reply within 5 business days if matched to upcoming programming.'
          : '심층 인터뷰·게스트 호스트 제안이 정상 접수되었습니다. 기획 방향과 매칭 시 5영업일 이내 회신드리겠습니다.',
        mailtoSubject: '[1BWS Interview / Guest Host Application]',
      });
    });
  }

  /* --- Modal 7A: Instant Media Kit PDF Gate (DIRECT KR/EN PDF DOWNLOADS!) --- */
  function openMediaKitGateModal() {
    const isEn = currentLang === 'en';
    const html = `
      <div class="modal-benchmark-bar">
        <strong>1BWS AUDITED BENCHMARK (${escapeHtml(liveStats.auditPeriod[currentLang])})</strong><br/>
        <span>${liveStats.subscribers[currentLang]} ${isEn ? 'Subscribers' : '구독자'} · ${liveStats.views90d[currentLang]} ${isEn ? '90-Day Views' : '90일 검증 조회수'} · 84.5% ${isEn ? 'Age 25–64 Decision-Makers' : '25–64세 의사결정층'} · 1.5M+ MAU</span>
      </div>
      <p class="modal-intro">${
        isEn
          ? 'Enter your company and work email to unlock immediate download links for the 2026–2027 1BWS Media Partnership Guide PDFs (KR & EN).'
          : '소속 기업(또는 에이전시)과 직무 이메일을 입력하시면 2026–2027 원빅월드쇼 공식 미디어 파트너십 가이드 PDF(국문·영문) 다운로드 버튼이 즉시 활성화됩니다.'
      }</p>
      <form class="modal-form" id="mediaKitGateForm">
        <div class="form-row-2">
          <div class="form-field">
            <label for="mkCompany">${isEn ? 'Company / Agency' : '소속 기업 · 에이전시명'}</label>
            <input type="text" id="mkCompany" name="company" class="form-control" required placeholder="${isEn ? 'Company or Agency' : '(주)기업명 / 광고대행사'}" />
          </div>
          <div class="form-field">
            <label for="mkEmail">${isEn ? 'Work Email' : '직무 이메일'}</label>
            <input type="email" id="mkEmail" name="email" class="form-control" required placeholder="name@company.com" />
          </div>
        </div>
        <button type="submit" class="btn-paper-solid full-width">${isEn ? 'Unlock Media Kit PDFs Instantly →' : '공식 미디어킷 PDF 즉시 받기 →'}</button>
        <div class="inline-feedback paper-feedback" id="mediaKitGateFeedback" hidden></div>
      </form>
    `;

    openModal('INSTANT MEDIA KIT PDF', isEn ? '2026–2027 Media Partnership Guide (PDF)' : '2026–2027 공식 미디어킷(PDF) 즉시 받기', html);

    const form = document.getElementById('mediaKitGateForm');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      await handleInboundSubmission('media-kit', Object.fromEntries(fd.entries()), {
        submitBtn: form.querySelector('button[type="submit"]'),
        feedbackEl: document.getElementById('mediaKitGateFeedback'),
        successMsg: isEn
          ? 'Media Kit unlocked! Download the official KR or EN PDF directly below.'
          : '미디어킷 다운로드가 활성화되었습니다. 아래 버튼을 눌러 공식 PDF를 즉시 저장하세요.',
        mailtoSubject: '[1BWS 2026-2027 Media Kit Request]',
        extraHtml: `<div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:8px;">
          <a href="/assets/docs/TylerRasch_MediaKit_2026_KR.pdf" download class="btn-paper-solid" style="color:#F5F2EB;text-decoration:none;">${isEn ? 'Media Kit PDF (KR) ↓' : '국문 미디어킷 PDF 다운로드 ↓'}</a>
          <a href="/assets/docs/TylerRasch_MediaKit_2026_EN.pdf" download class="btn-paper-solid" style="color:#F5F2EB;text-decoration:none;">${isEn ? 'Media Kit PDF (EN) ↓' : '영문 미디어킷 PDF 다운로드 ↓'}</a>
          <a href="https://www.tylerrasch.com/en/media-kit" target="_blank" rel="noopener noreferrer" class="btn-paper-outline" style="text-decoration:none;">${isEn ? 'Web Media Kit ↗' : '웹 미디어킷 보기 ↗'}</a>
        </div>`,
      });
      trackEvent('b2b_kit_download', { company: fd.get('company') });
    });
  }

  /* --- 100% BILINGUAL EXECUTIVE COMMERCIAL SUITE (SELLING POINTS + PROMINENT BRAND SAFETY) --- */
  function renderCommercialSuite() {
    const container = document.getElementById('b2bExecutiveSuite');
    if (!container) return;
    const isEn = currentLang === 'en';

    const copy = isEn
      ? {
          kicker: '06 — TYLER MEDIA · 2026–2027 GLOBAL PARTNERSHIPS',
          title: 'Institutional & Brand Partnerships',
          sub: 'South Korea’s premier intellectual media platform connecting global brands directly with high-intent, affluent decision-makers across a 1.35M+ cross-platform ecosystem.',
          kpi1Lbl: 'YouTube Subscribers (1M+ Q1 ’27 Target)',
          kpi2Lbl: 'Verified 90-Day Views (1.38M+ Single AI Ep.)',
          kpi3Val: '84.5%',
          kpi3Lbl: 'Core Decision-Makers Age 25–64 (97.4% Adults 25+)',
          kpi4Val: '1.5M+',
          kpi4Lbl: 'Monthly Unique Viewers (74.6% New Discovery)',
          safetyBadge: 'BRAND SAFETY & RISK MITIGATION',
          safetyTitle: 'Strictly Non-Partisan · Primary-Source Due Diligence · KOFIA & Statutory Ad-Review Compliant',
          safetyDesc:
            '1BWS covers global macroeconomics, technology, and geopolitics with rigorous objectivity and MLA-verified primary sources—eliminating political, reputational, and regulatory risk. All programming is vetted to remain strictly non-partisan and brand-safe, with full support for KOFIA and global corporate compliance reviews.',
          merits: [
            [
              '01 · AFFLUENT DECISION-MAKER REACH',
              'Korea’s Highest-Intent Adult Audience',
              '97.4% adults 25+, 84.5% core decision-makers (25–64), and 49.7% high-income 45–64—with 36.9% of watch time on TV & Desktop (43.2% incl. Tablet) for deep, lean-in brand attention.',
            ],
            [
              '02 · 1.35M+ DUAL-CHANNEL ECOSYSTEM',
              'Balanced Reach Across Macro, Lifestyle & C-Suite',
              'Combine 1BWS (891K+ · 62% Male · Macro/Tech/Business) with Really Tyler (65% Female · 30–55 Lifestyle · 52.2% Big-Screen TV), plus Tyler’s personal IG (247K), LinkedIn (30K+ C-Suite & Founders), and Threads (48K+).',
            ],
            [
              '03 · ZERO AD BACKLASH & CONVERSION PROOF',
              'Native Intellectual Authority That Drives Action',
              'Documented direct-to-commerce sell-outs and overwhelmingly positive viewer sentiment—paired with reduced YouTube auto mid-rolls (“Clean-Watch”) on sponsored episodes for peak brand recall.',
            ],
            [
              '04 · EXPLOSIVE DISCOVERY & GLOBAL BRIDGE',
              '74.6% Non-Subscriber Reach & Bilingual Execution',
              'Flagship episodes exceed 1.38M+ views in 7 days via algorithmic discovery, led by Main Host Tyler Rasch (UChicago · SNU · U.S. Senate Judiciary / Korean Embassy alumni) for seamless KR/EN enterprise collaboration.',
            ],
          ],
          sla: 'EXECUTIVE DESK · OFFICIAL MEDIA KIT, RATE CARD & TAILORED PROPOSALS WITHIN 1–3 BUSINESS DAYS',
          kitBtn: 'Download 2026–2027 Media Kit (PDF)',
          briefBtn: 'Request Rate Card & Proposal →',
          partnersLbl: 'SELECTED PAST BRAND & INSTITUTIONAL COLLABORATIONS',
        }
      : {
          kicker: '06 — TYLER MEDIA · 2026–2027 공식 파트너십 가이드',
          title: '브랜드 파트너십 & 광고 협업',
          sub: '1.35M+ 멀티플랫폼 에코시스템을 기반으로 대한민국 최상위 고관여·고소득 의사결정층에게 브랜드의 신뢰와 실질적 비즈니스 전환을 동시에 설계합니다.',
          kpi1Lbl: 'YouTube 구독자 (2027 Q1 100만 목표)',
          kpi2Lbl: '최근 90일 검증 조회수 (단일 AI편 138만+)',
          kpi3Val: '84.5%',
          kpi3Lbl: '25–64세 핵심 의사결정층 (성인 25+ 97.4%)',
          kpi4Val: '150만+',
          kpi4Lbl: '월간 순시청자 MAU (신규 알고리즘 유입 74.6%)',
          safetyBadge: 'BRAND SAFETY & 리스크 관리',
          safetyTitle: '엄격한 비당파적 중립성 · 1차 사료 교차 검증 · 금융투자협회(KOFIA) 등 법정 사전 심의 완벽 대응',
          safetyDesc:
            '원빅월드쇼(1BWS)는 글로벌 거시경제·기술·지정학을 엄격한 객관성과 MLA 1차 사료 검증으로만 다루어 정치적·평판 리스크를 원천 차단합니다. 글로벌 기업·금융권·공공기관의 까다로운 컴플라이언스와 사전 심의 일정을 준수하는 최고 수준의 Brand-Safe 환경을 보장합니다.',
          merits: [
            [
              '01 · 최상위 고소득 의사결정층 집중',
              '대한민국에서 가장 구매력 높은 성인 지식 오디언스',
              '시청자의 97.4%가 25세 이상 성인, 84.5%가 25–64세 핵심 의사결정층(45–64세 고소득층 49.7%)이며, 전체 시청의 36.9%가 TV·PC 대화면(태블릿 포함 43.2%)에서 고집중 소비됩니다.',
            ],
            [
              '02 · 1.35M+ 듀얼채널 · C-Suite 에코시스템',
              '매크로·테크부터 라이프스타일·임원 네트워크까지 입체 도달',
              '1BWS(89.1만+ · 남성 62% 매크로·테크)와 리얼리타일러(여성 65% · TV 대화면 52.2%) 듀얼 채널에 타일러 개인 IG(247K) · LinkedIn(30K+ 임원·창업가) · Threads(48K+)를 유기적으로 연결합니다.',
            ],
            [
              '03 · 광고 반감 제로 & 실제 품절 전환 실증',
              '신뢰가 곧 구매 전환으로 이어지는 클린 워치(Clean-Watch)',
              '“광고인 줄 모르고 끝까지 들었다”는 압도적 시청자 호평과 방송 직후 공식몰 품절로 입증된 전환력. 유료 스폰서 편은 유튜브 자동 미드롤을 최소화해 브랜드 집중도를 극대화합니다.',
            ],
            [
              '04 · 폭발적 신규 유입 & 글로벌 브릿지',
              '비구독자 알고리즘 유입 74.6% · 한·영 이중언어 완벽 대응',
              '단일 AI 본편 7일 138만+ 조회가 증명하는 매주 새로운 고관여 오디언스 확장력. 시카고대·서울대 외교학 석사 출신 타일러 라쉬와 전담 제작 본부가 글로벌 본사·국내 지사 캠페인을 매끄럽게 수행합니다.',
            ],
          ],
          sla: '전담 파트너십 본부 · 상세 상품 라인업, 공식 단가표 및 맞춤 제안서는 문의 시 영업일 1~3일 내 회신',
          kitBtn: '2026–2027 공식 미디어킷(PDF) 즉시 받기',
          briefBtn: '협업 · 공식 단가표 문의하기 →',
          partnersLbl: '주요 협업 브랜드 및 기관 파트너',
        };

    container.innerHTML = `
      <div class="b2b-suite-header">
        <div class="b2b-seal-lockup">
          <img src="/1BWS-6/assets/logo-1bws-transparent.png" alt="One Big World Show Logo" class="b2b-brand-mark" width="68" height="52" />
          <div class="b2b-title-wrap">
            <span class="mono-meta b2b-kicker">${escapeHtml(copy.kicker)}</span>
            <h2 class="b2b-h2">${escapeHtml(copy.title)}</h2>
            <p class="b2b-sub">${escapeHtml(copy.sub)}</p>
          </div>
        </div>
      </div>

      <div class="b2b-kpi-grid" aria-label="Audited Audience Metrics">
        <div class="b2b-kpi-cell">
          <strong class="b2b-kpi-val" data-live-stat="subscribers">${escapeHtml(liveStats.subscribers[currentLang])}</strong>
          <span class="b2b-kpi-label">${escapeHtml(copy.kpi1Lbl)}</span>
        </div>
        <div class="b2b-kpi-cell">
          <strong class="b2b-kpi-val" data-live-stat="views90d">${escapeHtml(liveStats.views90d[currentLang])}</strong>
          <span class="b2b-kpi-label">${escapeHtml(copy.kpi2Lbl)}</span>
        </div>
        <div class="b2b-kpi-cell">
          <strong class="b2b-kpi-val">${escapeHtml(copy.kpi3Val)}</strong>
          <span class="b2b-kpi-label">${escapeHtml(copy.kpi3Lbl)}</span>
        </div>
        <div class="b2b-kpi-cell">
          <strong class="b2b-kpi-val">${escapeHtml(copy.kpi4Val)}</strong>
          <span class="b2b-kpi-label">${escapeHtml(copy.kpi4Lbl)}</span>
        </div>
      </div>
      <p class="b2b-audit-footnote mono-meta" data-live-stat="auditPeriod">${escapeHtml(liveStats.auditPeriod[currentLang])}</p>

      <div class="b2b-brand-safety-banner" role="note" aria-label="Brand Safety and Risk Mitigation">
        <span class="mono-meta b2b-safety-badge">${escapeHtml(copy.safetyBadge)}</span>
        <div class="b2b-safety-copy">
          <strong>${escapeHtml(copy.safetyTitle)}</strong>
          <p>${escapeHtml(copy.safetyDesc)}</p>
        </div>
      </div>

      <div class="b2b-merits-grid">
        ${copy.merits
          .map(
            ([k, t, d]) => `
          <article class="b2b-merit-card">
            <span class="mono-meta merit-kicker">${escapeHtml(k)}</span>
            <h3>${escapeHtml(t)}</h3>
            <p>${escapeHtml(d)}</p>
          </article>`
          )
          .join('')}
      </div>

      <div class="b2b-cta-bar">
        <div class="b2b-sla-note">
          <span class="mono-meta">${escapeHtml(copy.sla)}</span>
          <a href="mailto:contact@tylerrasch.com" class="b2b-direct-mail mono-meta">contact@tylerrasch.com</a>
        </div>
        <div class="b2b-cta-buttons">
          <button type="button" class="btn-outline-dark" id="openMediaKitGateBtn">${escapeHtml(copy.kitBtn)}</button>
          <button type="button" class="btn-ivory-solid" id="openB2BModalBtn">${escapeHtml(copy.briefBtn)}</button>
        </div>
      </div>

      <div class="b2b-partners-strip">
        <span class="mono-meta partners-strip-label">${escapeHtml(copy.partnersLbl)}</span>
        <div class="partners-logo-row" aria-label="Selected past partner organizations">
          <img src="/partners/sk_telecom_new.png" alt="SK Telecom" class="partner-logo partner-logo--skt" loading="lazy" />
          <img src="/partners/lg_electronics_new.png" alt="LG Electronics" class="partner-logo partner-logo--lg" loading="lazy" />
          <img src="/partners/lg_uplus_final.png" alt="LG U+" class="partner-logo partner-logo--lgu" loading="lazy" />
          <img src="/partners/3m_new.png" alt="3M" class="partner-logo partner-logo--3m" loading="lazy" />
          <img src="/partners/toss_final_v2.png" alt="Toss" class="partner-logo partner-logo--toss" loading="lazy" />
          <img src="/partners/media__1771143775321.png" alt="NordVPN" class="partner-logo partner-logo--nordvpn" loading="lazy" />
          <img src="/partners/fsc_final_v2.png" alt="FSC" class="partner-logo partner-logo--fsc" loading="lazy" />
          <img src="/partners/29cm.png" alt="29CM" class="partner-logo partner-logo--29cm" loading="lazy" />
        </div>
      </div>
    `;

    document.getElementById('openMediaKitGateBtn')?.addEventListener('click', openMediaKitGateModal);
    document.getElementById('openB2BModalBtn')?.addEventListener('click', () => openB2BModal(''));
  }

  /* --- Modal 7B: 100% Bilingual Executive B2B Inquiry --- */
  function openB2BModal(preselectedFormat = '') {
    const isEn = currentLang === 'en';
    const formatOptions = isEn
      ? [
          'Package 2 — Signature Omnichannel (Best Seller)',
          'Package 1 — Impact Lite',
          'Package 3 — Hero 360° Enterprise',
          '6–12M Dual-Channel Retainer / 2027 VIP Forum',
          'Product 01 — Production Support',
          'Product 02 — Podcast Standard PPL',
          'Product 03 — Podcast Premium PPL',
          'Product 04 — Main Episode Deep-Dive PPL',
          'Product 05 — Full Branded Documentary Episode',
          'Social Add-On A — Personal Social Originals',
          'Social Add-On B — Short-Form & Paid Ad Whitelisting',
          'External Engagement — Keynotes, Forums & MC',
          'External Engagement — Brand Ambassador & Model',
          'Request Official Media Kit & Rate Card First',
        ]
      : [
          '패키지 2 — 시그니처 옴니채널 ★Best Seller',
          '패키지 1 — 임팩트 라이트 (Impact Lite)',
          '패키지 3 — 히어로 360° 엔터프라이즈',
          '장기 리테이너 · 듀얼채널 · 2027 반얀트리 VIP 포럼',
          'Product 01 — 프로그램 제작지원 스폰서십',
          'Product 02 — 팟캐스트 스탠다드 PPL',
          'Product 03 — 팟캐스트 프리미엄 PPL',
          'Product 04 — 본편 심층 PPL',
          'Product 05 — 단독 브랜디드 다큐멘터리 본편',
          '소셜 Add-On A — 타일러 개인 소셜 오리지널',
          '소셜 Add-On B — 숏폼 3사 확산 & 2차 광고 라이선스',
          '대외 섭외 — 기업 강연 · 포럼 · MC',
          '대외 섭외 — 광고 모델 · 앰배서더 · 출판',
          '공식 미디어킷·단가표 먼저 확인 후 결정 희망',
        ];

    const html = `
      <div class="modal-benchmark-bar">
        <strong>1BWS · TYLER MEDIA (${escapeHtml(liveStats.auditPeriod[currentLang])})</strong><br/>
        <span>${
          isEn
            ? '891K+ Subscribers · 23.8M+ 90-Day Views · 84.5% Decision-Makers · KOFIA & Statutory Ad Review Compliant'
            : '구독자 89.1만+ · 90일 조회수 2,384만+ · 25–64세 84.5% · 금융투자협회(KOFIA) 등 법정 광고 심의 준수'
        }</span>
      </div>

      <form class="modal-form" id="b2bBriefForm">
        <div class="form-row-2">
          <div class="form-field">
            <label for="b2bChannel">${isEn ? 'Target Channel / Track' : '희망 협업 채널 · 트랙'}</label>
            <select id="b2bChannel" name="channel" class="form-control" required>
              <option value="1BWS">${isEn ? 'One Big World Show (1BWS — Macro, Tech & Business)' : '원빅월드쇼 (1BWS — 글로벌 경제·지정학·테크)'}</option>
              <option value="Dual-Channel (1BWS + Really Tyler)">${isEn ? 'Dual-Channel Package (1BWS + Really Tyler)' : '멀티 채널 통합 패키지 (1BWS + 리얼리타일러 동시 집행)'}</option>
              <option value="Really Tyler">${isEn ? 'Really Tyler (Lifestyle & Big-Screen TV)' : '리얼리타일러 (라이프스타일·브랜드 체험)'}</option>
              <option value="External Engagement">${isEn ? 'External Engagement (Keynote / Model / Ambassador)' : '타일러 대외 섭외 (강연 · 포럼 · 모델 · 출판)'}</option>
            </select>
          </div>
          <div class="form-field">
            <label for="b2bFormat">${isEn ? 'Preferred Package / Format' : '관심 협업 상품 · 패키지'}</label>
            <select id="b2bFormat" name="format" class="form-control" required>
              ${formatOptions
                .map((opt) => `<option value="${escapeHtml(opt)}" ${preselectedFormat === opt ? 'selected' : ''}>${escapeHtml(opt)}</option>`)
                .join('')}
            </select>
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-field">
            <label for="b2bOrgType">${isEn ? 'Affiliation Type' : '문의 소속 유형'}</label>
            <select id="b2bOrgType" name="orgType" class="form-control" required>
              <option value="Direct Brand / Institution">${isEn ? 'Direct Brand / Enterprise / Institution' : '브랜드 · 기업 직접 문의 (광고주 · 공공기관)'}</option>
              <option value="Agency / Media Rep / PR">${isEn ? 'Ad Agency / Media Rep / PR Agency' : '광고대행사 · 미디어렙 · PR 에이전시'}</option>
              <option value="Other">${isEn ? 'Other' : '기타'}</option>
            </select>
          </div>
          <div class="form-field">
            <label for="b2bClientBrand">${isEn ? 'Client Brand & Category (Exclusivity Check)' : '광고주 기업명 및 홍보 브랜드·품목 (중복 확인용)'}</label>
            <input type="text" id="b2bClientBrand" name="clientBrand" class="form-control" required placeholder="${isEn ? 'e.g., Brand X — AI SaaS / Financial App' : '예: OO기업 · AI SaaS / 금융 앱 (대행사 시 클라이언트명 필수)'}" />
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-field">
            <label for="b2bBudget">${isEn ? 'Estimated Budget (Excl. VAT)' : '예상 캠페인 예산 구간 (VAT 별도)'}</label>
            <select id="b2bBudget" name="budgetTier" class="form-control" required>
              <option value="KRW 5M-10M">${isEn ? '$3.5K – $7K (KRW 5M–10M)' : '500만 원 ~ 1,000만 원 미만'}</option>
              <option value="KRW 10M-20M">${isEn ? '$7K – $14K (KRW 10M–20M)' : '1,000만 원 ~ 2,000만 원 미만'}</option>
              <option value="KRW 20M-35M" selected>${isEn ? '$14K – $25K (KRW 20M–35M)' : '2,000만 원 ~ 3,500만 원 미만'}</option>
              <option value="KRW 35M+">${isEn ? '$25K+ (KRW 35M+ · Enterprise & Retainer)' : '3,500만 원 이상 (단독 브랜디드 · 리테이너)'}</option>
              <option value="TBD (Media Kit)">${isEn ? 'TBD — Request Official Rate Card & Proposal' : '예산 조율 중 (공식 미디어킷 · 단가표 수령 희망)'}</option>
            </select>
          </div>
          <div class="form-field">
            <label for="b2bName">${isEn ? 'Contact Name & Title' : '담당자 성함 및 직함'}</label>
            <input type="text" id="b2bName" name="contactName" class="form-control" required placeholder="${isEn ? 'Alex Kim, Brand Lead' : '김지수 팀장 / 마케팅팀'}" />
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-field">
            <label for="b2bEmail">${isEn ? 'Work Email' : '회신받으실 이메일 주소'}</label>
            <input type="email" id="b2bEmail" name="workEmail" class="form-control" required placeholder="name@company.com" />
          </div>
          <div class="form-field">
            <label for="b2bPhone">${isEn ? 'Phone Number (Optional)' : '연락 가능한 전화번호'}</label>
            <input type="tel" id="b2bPhone" name="phone" class="form-control" placeholder="${isEn ? '+82-10-0000-0000' : '010-0000-0000'}" />
          </div>
        </div>

        <div class="form-field">
          <label for="b2bBrief">${isEn ? 'Target On-Air Window & Campaign Objective' : '희망 온에어 시기(월/분기) 및 캠페인 핵심 메시지'}</label>
          <textarea id="b2bBrief" name="brief" class="form-control" required placeholder="${
            isEn ? 'Share target launch month, key product USP, or any statutory ad review timeline...' : '희망 집행 월/분기, 핵심 제품 메시지, KOFIA 등 사전 심의 일정이 있다면 함께 남겨주세요...'
          }"></textarea>
        </div>

        <label class="form-checkbox-row">
          <input type="checkbox" name="pipaConsent" required />
          <span>${
            isEn
              ? '[Required] I consent to KNMIR INC. (Tyler Media) collecting contact details to review and respond to this partnership inquiry.'
              : '[필수] (주)큰미르(KNMIR INC.)가 협업 문의 검토 및 회신을 위해 성함·직함·소속·이메일·연락처를 수집·이용하는 것에 동의합니다.'
          }</span>
        </label>

        <button type="submit" class="btn-paper-solid full-width">${isEn ? 'Submit Partnership & Rate Card Inquiry →' : '협업 · 공식 단가표 문의 접수하기 →'}</button>
        <div class="inline-feedback paper-feedback" id="b2bBriefFeedback" hidden></div>
      </form>

      <div class="tally-alt-strip">
        <span>${isEn ? 'Need to attach RFP decks (up to 5 files × 10MB)?' : '기획안·제안서 파일 첨부(최대 5개·10MB)가 필요하신가요?'}</span>
        <a href="https://tally.so/r/aO9kAE" target="_blank" rel="noopener noreferrer">${isEn ? 'Open RFP File-Attachment Form ↗' : '제안서 파일 첨부 전용 양식으로 열기 ↗'}</a>
      </div>
    `;

    openModal(
      isEn ? 'TYLER MEDIA · PARTNERSHIP DESK' : '타일러 미디어 · 파트너십 본부',
      isEn ? 'Partnership & Rate Card Inquiry' : '협업 · 공식 단가표 문의',
      html
    );

    const form = document.getElementById('b2bBriefForm');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      await handleInboundSubmission('b2b', Object.fromEntries(fd.entries()), {
        submitBtn: form.querySelector('button[type="submit"]'),
        feedbackEl: document.getElementById('b2bBriefFeedback'),
        successMsg: isEn
          ? 'Partnership inquiry received! Our team will reply with the official Rate Card & tailored proposal within 1–3 business days.'
          : '협업 문의가 정상 접수되었습니다! 담당 본부 검토 후 영업일 기준 1~3일 내에 공식 단가표 및 맞춤 제안으로 회신드리겠습니다.',
        mailtoSubject: `[1BWS Partnership] ${fd.get('clientBrand') || ''}`,
      });
      trackEvent('b2b_inquiry_submit', { format: fd.get('format'), budget: fd.get('budgetTier') });
    });
  }

  /* --- Modal 8: Editorial Standards & AI Disclosure Policy --- */
  function openEthicsModal() {
    const isEn = currentLang === 'en';
    const html = isEn
      ? `
        <p class="modal-intro">One Big World Show (1BWS) operates under transparent journalistic governance overseen by <strong>Main Host Tyler Rasch</strong> and <strong>Executive Producer Young PD (Tyler Media)</strong>.</p>
        <h4 style="font-family:var(--font-serif);margin:0 0 6px;">1. Primary-Source Cross-Verification</h4>
        <p style="font-size:0.88rem;color:#3F4E46;line-height:1.68;margin:0 0 14px;">Every quantitative claim and statutory interpretation is cross-checked against original government bills, central bank publications, multilateral datasets, or peer-reviewed scholarship and indexed in MLA format.</p>
        <h4 style="font-family:var(--font-serif);margin:0 0 6px;">2. Transparent AI Assistance Disclosure</h4>
        <p style="font-size:0.88rem;color:#3F4E46;line-height:1.68;margin:0 0 14px;">AI tools are utilized strictly as productivity aids for multilingual document indexing, translation triage, and motion-graphic prototyping. Final factual verification, narrative judgment, and editorial responsibility rest 100% with human editors and panelists.</p>
        <h4 style="font-family:var(--font-serif);margin:0 0 6px;">3. Editorial Integrity &amp; Brand Safety</h4>
        <p style="font-size:0.88rem;color:#3F4E46;line-height:1.68;margin:0;">All programming remains strictly non-partisan and brand-safe, and all commercial partnerships adhere to transparent disclosure and statutory ad review standards (including KOFIA).</p>
      `
      : `
        <p class="modal-intro">원빅월드쇼(1BWS)는 <strong>메인 호스트 타일러 라쉬</strong>와 <strong>타일러 미디어 총괄 프로듀서 영PD</strong>의 에디토리얼 거버넌스 아래 다음 3대 원칙을 준수합니다.</p>
        <h4 style="font-family:var(--font-serif);margin:0 0 6px;">1. 1차 사료 교차 검증 및 MLA 인용 원칙</h4>
        <p style="font-size:0.88rem;color:#3F4E46;line-height:1.68;margin:0 0 14px;">방송과 심층 리포트에 인용되는 모든 핵심 통계와 법령 해석은 정부·의회 원문, 중앙은행 보고서, 국제기구 데이터 등 1차 사료 대조를 거치며 MLA 표준 출처를 공개합니다.</p>
        <h4 style="font-family:var(--font-serif);margin:0 0 6px;">2. AI 리서치 보조 투명성 고지</h4>
        <p style="font-size:0.88rem;color:#3F4E46;line-height:1.68;margin:0 0 14px;">AI는 다국어 문헌 색인, 번역 초벌 검토, 시각 자료 프로토타이핑 등 보조 도구로만 활용되며, 최종 사실 검증과 논지 결정 및 편집 책임은 전적으로 편집부와 패널리스트에게 있습니다.</p>
        <h4 style="font-family:var(--font-serif);margin:0 0 6px;">3. 비당파적 브랜드 세이프티 및 법정 심의 준수</h4>
        <p style="font-size:0.88rem;color:#3F4E46;line-height:1.68;margin:0;">모든 콘텐츠는 정치적 중립성과 Brand-Safe 기준을 유지하며, 모든 브랜드 협업은 유료·후원 표기 및 금융투자협회(KOFIA) 등 법정 심의 규정을 철저히 준수합니다.</p>
      `;

    openModal('EDITORIAL GOVERNANCE', isEn ? 'Editorial Standards & AI Disclosure Policy' : '편집 원칙 · 1차 사료 검증 & AI 윤리 정책', html);
  }

  /* ------------------------------------------------------------------------
     13. NON-SILENT AWAITED INBOUND SUBMISSION ENGINE
     ------------------------------------------------------------------------ */
  async function handleInboundSubmission(desk, data, { submitBtn, feedbackEl, successMsg, mailtoSubject, extraHtml = '' }) {
    const isEn = currentLang === 'en';
    const originalText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = isEn ? 'Submitting...' : '접수 중...';
    }

    const contactEmail = desk === 'b2b' || desk === 'media-kit' ? 'contact@tylerrasch.com' : 'request@tylerrasch.com';
    const mailBody = encodeURIComponent(Object.entries(data).map(([k, v]) => `${k}: ${v}`).join('\n'));
    const mailtoHref = `mailto:${contactEmail}?subject=${encodeURIComponent(mailtoSubject)}&body=${mailBody}`;

    try {
      const res = await fetch('/api/1bws-inbound', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ desk, data: { ...data, lang: currentLang } }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.error || 'Inbound desk error');

      if (feedbackEl) {
        feedbackEl.hidden = false;
        feedbackEl.classList.remove('is-error');
        const directBackupNote = !json.forwarded
          ? `<div style="margin-top:8px;font-size:0.8rem;">${
              isEn
                ? `Need urgent confirmation? <a href="${mailtoHref}">Send copy directly via email →</a>`
                : `긴급 회신이 필요하신가요? <a href="${mailtoHref}">이메일(${contactEmail})로 즉시 사본 발송 →</a>`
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
          ? `<strong>Temporary network issue.</strong> Send directly with one click: <a href="${mailtoHref}">Email ${contactEmail} →</a>`
          : `<strong>일시적인 통신 지연이 발생했습니다.</strong> 누락 방지를 위해 바로 발송해 주세요: <a href="${mailtoHref}">${contactEmail} 으로 바로 보내기 →</a>`;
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
     14. LANGUAGE ENGINE, LIVE AUTO-FEED HYDRATION & HELPERS
     ------------------------------------------------------------------------ */
  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'ko';
    document.documentElement.lang = currentLang;

    const dict = I18N[currentLang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) {
        if (key === 'hero_h1') el.innerHTML = dict[key];
        else el.textContent = dict[key];
      }
    });

    const nlInput = document.getElementById('newsletterEmail');
    if (nlInput && dict.newsletter_placeholder) nlInput.placeholder = dict.newsletter_placeholder;

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      const act = btn.dataset.lang === currentLang;
      btn.classList.toggle('active', act);
      btn.setAttribute('aria-pressed', String(act));
    });

    applyLiveStatsToDOM();
    document.body.classList.toggle('lang-en', currentLang === 'en');
    document.title =
      currentLang === 'en'
        ? 'One Big World Show (1BWS) | Primary-Source Global Explanatory Journalism'
        : '원빅월드쇼 (One Big World Show · 1BWS) | 1차 사료 기반 글로벌 설명 저널리즘';
    renderHeroLeadDispatch(currentPillarKey);
    renderFeaturedEpisode(currentFeaturedEpId, false, 0);
    renderEpisodeGrid();
    renderDossiers();
    renderPanelsAndMasthead();
    renderPressRoom();
    renderStore();
    renderCommercialSuite();
    if (activeArchiveType) renderArchiveLibrary();
  }

  function jumpAndPlayEpisode(epId) {
    document.getElementById('media-hub')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => renderFeaturedEpisode(epId, true, 0), 300);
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

  function mergeLiveVideos(liveItems) {
    const byId = new Map();
    // Seed with curated metadata first
    EPISODES.forEach((ep) => byId.set(ep.youtubeId, ep));

    const fmtLabels = {
      main: { ko: '심층 본편', en: 'MAIN BROADCAST' },
      podcast: { ko: '라운지 팟캐스트', en: 'LOUNGE PODCAST' },
      clip: { ko: '핵심 클립', en: 'KEY CLIP' },
    };

    // Merge fresh RSS items (updates view counts, dates, durations, format & adds any brand-new uploads automatically!)
    liveItems.forEach((raw) => {
      const existing = byId.get(raw.youtubeId);
      const liveFmt = raw.format || 'main';
      if (existing) {
        existing.publishedAt = raw.publishedAt || existing.publishedAt;
        existing.date = raw.date || existing.date;
        if (raw.viewsRaw > 0) {
          existing.views = { ko: raw.viewsKo, en: raw.viewsEn };
        }
        if (raw.durationSec > 0 && raw.duration) {
          existing.duration = raw.duration;
        }
        if (raw.format) {
          existing.format = liveFmt;
          existing.formatLabel = fmtLabels[liveFmt] || fmtLabels.main;
          existing.accent = liveFmt === 'podcast' ? '#90D4B2' : liveFmt === 'clip' ? '#E8762D' : '#63B08A';
        }
      } else {
        const descSnippet = String(raw.description || '')
          .split(/\n+/)
          .map((s) => s.trim())
          .filter((s) => s.length > 18 && !s.startsWith('#') && !s.includes('youtube.com/@'))
          .slice(0, 2);

        byId.set(raw.youtubeId, {
          id: `ep-${raw.youtubeId.slice(0, 6).toLowerCase()}`,
          youtubeId: raw.youtubeId,
          format: liveFmt,
          formatLabel: fmtLabels[liveFmt] || fmtLabels.main,
          publishedAt: raw.publishedAt,
          date: raw.date,
          duration: raw.duration || '',
          views: { ko: raw.viewsKo, en: raw.viewsEn },
          accent: liveFmt === 'podcast' ? '#90D4B2' : liveFmt === 'clip' ? '#E8762D' : '#63B08A',
          metricTag: liveFmt === 'podcast' ? 'LATEST PODCAST' : liveFmt === 'clip' ? 'LATEST CLIP' : 'NEW BROADCAST',
          relatedDossierId: 'brief-ep23',
          title: { ko: raw.title, en: raw.title },
          summary: {
            ko: descSnippet.length ? descSnippet : ['원빅월드쇼(@1bigworldshow) 공식 유튜브 채널 최신 업로드 브리핑입니다.'],
            en: descSnippet.length ? descSnippet : ['Latest official briefing synced automatically from the @1bigworldshow YouTube channel.'],
          },
          keywords: {
            ko: ['원빅월드쇼', '최신 업로드', '1BWS'],
            en: ['1BWS', 'Latest Upload', 'YouTube'],
          },
          chapters: [{ time: '00:00', sec: 0, ko: '처음부터 재생', en: 'Play from Start' }],
        });
      }
    });

    // Strict newest-first sort!
    EPISODES = Array.from(byId.values()).sort((a, b) =>
      String(b.publishedAt || '').localeCompare(String(a.publishedAt || ''))
    );
    assignRomanNumerals(EPISODES);

    // Automatically spotlight the newest long-form episode
    const newestLong = EPISODES.find((e) => e.format !== 'clip') || EPISODES[0];
    if (newestLong) currentFeaturedEpId = newestLong.id;

    renderFeaturedEpisode(currentFeaturedEpId, false, 0);
    renderEpisodeGrid();
    if (activeArchiveType === 'videos') renderArchiveLibrary();
  }

  function mergeDossierLinkedVideos(items) {
    if (!Array.isArray(items) || items.length === 0) return;
    const byYt = new Map();
    EPISODES.forEach((ep) => {
      if (ep.youtubeId) byYt.set(ep.youtubeId, ep);
    });

    const grouped = new Map();
    items.forEach((d) => {
      const yt = String(d.linkedYoutubeId || '').trim();
      if (!yt) return;
      const rec = grouped.get(yt) || { yt, ko: null, en: null };
      if (d.lang === 'en') rec.en = d;
      else rec.ko = d;
      grouped.set(yt, rec);
    });

    let added = false;
    grouped.forEach((rec, yt) => {
      const koDoc = rec.ko || rec.en;
      const enDoc = rec.en || rec.ko;
      if (byYt.has(yt)) {
        const ex = byYt.get(yt);
        if (koDoc?.dossierNo && (!ex.relatedDossierId || ex.relatedDossierId === 'brief-ep23')) {
          ex.relatedDossierId = koDoc.dossierNo;
        }
        return;
      }
      const isoDate = String(koDoc?.date || '2026.08.01').replace(/\./g, '-');
      byYt.set(yt, {
        id: `ep-${yt.slice(0, 6).toLowerCase()}`,
        youtubeId: yt,
        episodeCode: koDoc?.episodeCode || '',
        format: 'main',
        formatLabel: { ko: '심층 본편', en: 'MAIN BROADCAST' },
        publishedAt: `${isoDate}T09:00:00Z`,
        date: String(koDoc?.date || isoDate.replace(/-/g, '.')),
        duration: koDoc?.episodeCode || 'MAIN',
        views: { ko: '1BWS 본편', en: '1BWS Episode' },
        accent: '#63B08A',
        metricTag: koDoc?.episodeCode || 'ARCHIVE',
        relatedDossierId: koDoc?.dossierNo || koDoc?.id || 'brief-ep23',
        title: { ko: koDoc?.title || '', en: enDoc?.title || koDoc?.title || '' },
        summary: {
          ko: [koDoc?.summary || koDoc?.thesis || '1차 사료 교차 검증 기반 원빅월드쇼 심층 본편입니다.'],
          en: [enDoc?.summary || enDoc?.thesis || 'Primary-source verified One Big World Show main broadcast.'],
        },
        keywords: {
          ko: [koDoc?.episodeCode || '원빅월드쇼', koDoc?.topicLabel?.ko || '글로벌 분석'],
          en: [enDoc?.episodeCode || '1BWS', enDoc?.topicLabel?.en || 'Global Analysis'],
        },
        chapters: [{ time: '00:00', sec: 0, ko: '처음부터 재생', en: 'Play from Start' }],
      });
      added = true;
    });

    if (added) {
      EPISODES = Array.from(byYt.values()).sort((a, b) =>
        String(b.publishedAt || '').localeCompare(String(a.publishedAt || ''))
      );
      assignRomanNumerals(EPISODES);
      renderEpisodeGrid();
      if (activeArchiveType === 'videos') renderArchiveLibrary();
    }
  }

  async function hydrateLiveAPIs() {
    const urlParams = new URLSearchParams(window.location.search || '');

    // 1. Auto-Synced Latest-First YouTube Feed
    fetch('/api/1bws-videos')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.ok && Array.isArray(data.items) && data.items.length > 0) {
          mergeLiveVideos(data.items);
        }
        if (urlParams.get('archive') === 'videos') openArchiveLibrary('videos');
      })
      .catch(() => {});

    // 2. Live Channel Stats
    fetch('/api/1bws-stats')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !data.ok) return;
        if (data.subscribers?.ko) liveStats.subscribers.ko = data.subscribers.ko;
        if (data.subscribers?.en) liveStats.subscribers.en = data.subscribers.en;
        if (data.kpis?.views90d?.ko) liveStats.views90d.ko = data.kpis.views90d.ko;
        if (data.kpis?.views90d?.en) liveStats.views90d.en = data.kpis.views90d.en;
        applyLiveStatsToDOM();
      })
      .catch(() => {});

    // 3. Live Sanity Dossiers (supports Unlisted / Draft preview even when 0 published dossiers exist)
    const dossierParam = urlParams.get('dossier') || '';
    const previewParam = urlParams.get('preview') || urlParams.get('token') || '';
    const langQuery = urlParams.get('lang') || '';
    const dossierApiUrl =
      dossierParam && previewParam
        ? `/api/1bws-dossiers?dossier=${encodeURIComponent(dossierParam)}&preview=${encodeURIComponent(previewParam)}${langQuery ? `&lang=${encodeURIComponent(langQuery)}` : ''}`
        : '/api/1bws-dossiers';

    fetch(dossierApiUrl, previewParam ? { cache: 'no-store' } : undefined)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !data.ok) return;
        if (Array.isArray(data.items) && data.items.length > 0) {
          liveSanityDossiers = data.items;
          mergeDossierLinkedVideos(data.items);
          renderDossiers();
          if (activeArchiveType === 'dossiers') renderArchiveLibrary();
        }
        handleDossierDeepLink(data.previewItem || null);
        if (urlParams.get('archive') === 'dossiers') openArchiveLibrary('dossiers');
      })
      .catch(() => {});

    // 4. Live Sanity Press (WITH HERO PHOTOS & FULL BODY BLOCKS FROM Sanity CMS)
    fetch('/api/1bws-press')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.ok && Array.isArray(data.items) && data.items.length > 0) {
          liveSanityPress = data.items;
          renderPressRoom();
          if (activeArchiveType === 'press') renderArchiveLibrary();
          handlePressDeepLink();
          if (urlParams.get('archive') === 'press') openArchiveLibrary('press');
        }
      })
      .catch(() => {});
  }

  function handleDossierDeepLink(previewItem) {
    const params = new URLSearchParams(window.location.search || '');
    const dossierNo = params.get('dossier');
    const langParam = (params.get('lang') || '').toLowerCase();
    if (langParam === 'ko' || langParam === 'en') {
      if (langParam !== currentLang && typeof applyLanguage === 'function') applyLanguage(langParam);
    }

    if (previewItem) {
      const mapped = mapSanityDossier(previewItem);
      if (mapped.lang && mapped.lang !== currentLang && typeof applyLanguage === 'function') {
        applyLanguage(mapped.lang);
      }
      openDossierDrawer(mapped);
      return;
    }

    if (dossierNo) {
      const matched = getAllDossiers().find((d) => d.dossierNo === dossierNo || d.id === dossierNo);
      if (matched) openDossierDrawer(matched);
    }
  }

  function handlePressDeepLink() {
    const path = window.location.pathname || '';
    const m = path.match(/^\/(ko|en)\/press(?:\/([^/]+))?\/?$/i);
    const params = new URLSearchParams(window.location.search || '');
    const draftId = params.get('draft');
    const previewToken = params.get('token');
    const querySlug = params.get('press');
    if (!m && !querySlug && !draftId) return;

    const targetLang = m ? m[1].toLowerCase() : null;
    const targetSlug = (m && m[2]) ? decodeURIComponent(m[2]) : querySlug;

    if (targetLang && targetLang !== currentLang && typeof applyLanguage === 'function') {
      applyLanguage(targetLang);
    }

    if (draftId && previewToken) {
      fetch(`/api/1bws-press?draft=${encodeURIComponent(draftId)}&token=${encodeURIComponent(previewToken)}`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data && data.ok && data.item) {
            if (data.item.lang && data.item.lang !== currentLang && typeof applyLanguage === 'function') {
              applyLanguage(data.item.lang);
            }
            openPressReleaseModal(data.item);
          }
        })
        .catch(() => {});
      return;
    }

    if (targetSlug) {
      const found = liveSanityPress.find((it) => it.slug === targetSlug);
      if (found) {
        openPressReleaseModal(found);
        return;
      }
    }

    const pressSection = document.getElementById('press-room');
    if (pressSection) {
      pressSection.scrollIntoView({ behavior: 'smooth' });
    }
  }

  /* ------------------------------------------------------------------------
     15. EVENT WIRING & BOOTSTRAP
     ------------------------------------------------------------------------ */
  function bindEvents() {
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
    });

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

    // Hero Pillar Tabs
    document.querySelectorAll('.pillar-tab').forEach((tab) => {
      tab.addEventListener('click', () => renderHeroLeadDispatch(tab.dataset.pillar));
    });
    document.getElementById('leadDispatchPlayBtn')?.addEventListener('click', (e) => {
      jumpAndPlayEpisode(e.currentTarget.dataset.episodeId);
    });
    document.getElementById('leadDispatchDossierBtn')?.addEventListener('click', (e) => {
      openDossierDrawer(e.currentTarget.dataset.dossierId);
    });

    // Media Hub Tabs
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

    document.getElementById('featuredOpenDossierBtn')?.addEventListener('click', (e) => {
      openDossierDrawer(e.currentTarget.dataset.dossierId);
    });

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

    // Dossier Drawer
    document.getElementById('closeDossierDrawerBtn')?.addEventListener('click', closeDossierDrawer);
    document.getElementById('dossierBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'dossierBackdrop') closeDossierDrawer();
    });
    document.getElementById('drawerScrollContainer')?.addEventListener('scroll', updateDrawerProgress, { passive: true });
    document.getElementById('copyDossierLinkBtn')?.addEventListener('click', () => {
      const url = `${window.location.origin}${window.location.pathname}#dossier=${activeDrawerDossier?.id || ''}`;
      navigator.clipboard?.writeText(url);
      showToast(currentLang === 'en' ? 'Dossier link copied.' : '심층 리포트 링크가 복사되었습니다.');
    });

    const drawerNlForm = document.getElementById('drawerNewsletterForm');
    drawerNlForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('drawerNewsletterEmail')?.value.trim();
      const privacyEl = document.getElementById('drawerNlConsentPrivacy');
      const mktEl = document.getElementById('drawerNlConsentMarketing');
      const fb = document.getElementById('drawerNewsletterFeedback');
      if (!email || !email.includes('@')) return;
      if (privacyEl && !privacyEl.checked) {
        if (fb) {
          fb.hidden = false;
          fb.classList.add('is-error');
          fb.textContent = currentLang === 'en'
            ? 'Please check the required privacy consent box.'
            : '필수 개인정보(이메일) 수집·이용 동의에 체크해 주세요.';
        }
        return;
      }
      await handleInboundSubmission('newsletter', {
        email,
        lang: currentLang === 'en' ? 'en' : 'ko',
        consentPrivacy: true,
        consentMarketing: Boolean(mktEl?.checked),
        consentTimestamp: new Date().toISOString(),
        pageUrl: window.location.href,
        sourceDossier: activeDrawerDossier?.code || '',
      }, {
        submitBtn: drawerNlForm.querySelector('button[type="submit"]'),
        feedbackEl: fb,
        successMsg:
          currentLang === 'en'
            ? 'Subscribed! Watch your inbox next Tuesday at 07:00 KST.'
            : '구독 신청이 완료되었습니다. 다음 화요일 아침 7시에 보내드립니다.',
        mailtoSubject: '[1BWS Weekly Dispatch Subscription]',
      });
    });

    // Weekly Dispatch Newsletter Form
    const nlForm = document.getElementById('newsletterForm');
    nlForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('newsletterEmail');
      const email = emailInput?.value.trim();
      const privacyEl = document.getElementById('nlConsentPrivacy');
      const mktEl = document.getElementById('nlConsentMarketing');
      const fb = document.getElementById('newsletterFeedback');
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (fb) {
          fb.hidden = false;
          fb.classList.add('is-error');
          fb.textContent = currentLang === 'en' ? 'Please enter a valid email address.' : '올바른 이메일 주소를 입력해 주세요.';
        }
        emailInput?.focus();
        return;
      }
      if (privacyEl && !privacyEl.checked) {
        if (fb) {
          fb.hidden = false;
          fb.classList.add('is-error');
          fb.textContent = currentLang === 'en'
            ? 'Please check the required privacy consent box to subscribe.'
            : '구독을 위해 [필수] 개인정보(이메일) 수집·이용 동의에 체크해 주세요.';
        }
        privacyEl.focus();
        return;
      }
      const ok = await handleInboundSubmission('newsletter', {
        email,
        lang: currentLang === 'en' ? 'en' : 'ko',
        consentPrivacy: true,
        consentMarketing: Boolean(mktEl?.checked),
        consentTimestamp: new Date().toISOString(),
        pageUrl: window.location.href,
      }, {
        submitBtn: document.getElementById('newsletterSubmitBtn'),
        feedbackEl: fb,
        successMsg:
          currentLang === 'en'
            ? 'Subscribed! You will receive the Tuesday 07:00 KST Intelligence Dispatch.'
            : '구독이 완료되었습니다! 매주 화요일 아침 7시 1BWS 위클리 디스패치를 보내드립니다.',
        mailtoSubject: '[1BWS Weekly Dispatch Subscription]',
      });
      if (ok && emailInput) emailInput.value = '';
    });

    // Modal Triggers
    document.getElementById('openSampleDispatchBtn')?.addEventListener('click', openSampleDispatchModal);
    document.getElementById('openPressKitModalBtn')?.addEventListener('click', openPressKitModal);
    document.getElementById('storeWaitlistAllBtn')?.addEventListener('click', () => openStoreQuickViewModal(null));
    document.getElementById('openTipsModalBtn')?.addEventListener('click', openTipsModal);
    document.getElementById('openCareersModalBtn')?.addEventListener('click', openGuestHostModal);
    document.getElementById('openEthicsModalBtn')?.addEventListener('click', openEthicsModal);

    // Full Archive Library Overlay
    document.getElementById('closeArchiveOverlayBtn')?.addEventListener('click', closeArchiveLibrary);
    document.getElementById('archiveOverlayBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'archiveOverlayBackdrop') closeArchiveLibrary();
    });
    const archSearchInput = document.getElementById('archiveSearchInput');
    const archSearchClear = document.getElementById('archiveSearchClearBtn');
    archSearchInput?.addEventListener('input', (e) => {
      archiveSearchQuery = e.target.value || '';
      if (archSearchClear) archSearchClear.hidden = archiveSearchQuery.length === 0;
      renderArchiveLibrary();
    });
    archSearchClear?.addEventListener('click', () => {
      archiveSearchQuery = '';
      if (archSearchInput) {
        archSearchInput.value = '';
        archSearchInput.focus();
      }
      archSearchClear.hidden = true;
      renderArchiveLibrary();
    });

    // Modal Close
    document.getElementById('closeEditorialModalBtn')?.addEventListener('click', closeModal);
    document.getElementById('editorialModalBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'editorialModalBackdrop') closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!document.getElementById('editorialModalBackdrop')?.hidden) {
          closeModal();
        } else if (!document.getElementById('dossierBackdrop')?.hidden) {
          closeDossierDrawer();
        } else if (!document.getElementById('archiveOverlayBackdrop')?.hidden) {
          closeArchiveLibrary();
        }
      }
    });

    // Floating Seal Auto-Hide over Footer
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
        () => sealBtn.classList.toggle('is-visible', window.scrollY > 520 && !footerInView),
        { passive: true }
      );
    }

    // Active Nav Highlight
    const navLinks = Array.from(document.querySelectorAll('.primary-nav .nav-link:not([hidden])'));
    const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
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
