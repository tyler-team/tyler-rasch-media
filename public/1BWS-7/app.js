/* ==========================================================================
   ONE BIG WORLD SHOW (1BWS-7) — BILINGUAL EDITORIAL APPLICATION
   Live API hydration: /api/1bws-videos, /api/1bws-stats, /api/1bws-dossiers,
   /api/1bws-press, /api/1bws-inbound
   ========================================================================== */

(() => {
  'use strict';

  let currentLang = 'ko';
  let currentFormat = 'all';
  let currentTopic = 'all';
  let currentRegion = 'all';
  let activeVideoId = null;

  let liveStats = {
    subscribers: { ko: '89.1만+', en: '891K+' },
    views90d: { ko: '3,550만+', en: '35.5M+' },
  };

  let liveDossiers = [];
  let livePress = [];

  const I18N = {
    ko: {
      skip_to_content: '본문으로 바로가기',
      nav_broadcast: '브리핑',
      nav_research: '리서치',
      nav_panels: '패널',
      nav_press: '보도자료',
      nav_editions: '에디션',
      nav_partnerships: '파트너십',
      nav_subscribe: '구독하기',
      nav_menu: '메뉴',
      hero_title: '헤드라인 너머, 하나의 세계를 읽다',
      hero_subtitle:
        '타일러 라쉬와 각 대륙의 전문 패널이 정부 1차 사료와 MLA 교차 검증으로 지정학, 거시경제, 기술 패권을 해독합니다.',
      hero_cta: '최신 브리핑 시청하기',
      broadcast_heading: '글로벌 심층 브리핑과 라운지 팟캐스트',
      tab_all: '전체',
      tab_main: '심층 본편',
      tab_podcast: '라운지 팟캐스트',
      research_heading: '1차 사료 리서치 아카이브',
      disc_all: '전체',
      disc_geo: '지정학',
      disc_macro: '거시경제',
      disc_tech: '기술·에너지',
      region_label: '지역 필터',
      reg_all: '전 세계',
      reg_na: '북미',
      reg_eume: '유럽·중동',
      reg_asia: '아시아·한국',
      reg_south: '글로벌 사우스',
      panels_heading: '원빅월드쇼 패널',
      panels_intro:
        '각 지역의 언어와 1차 문헌을 직접 읽고 해석하는 전문가들이 하나의 이슈를 입체적으로 교차 검증합니다.',
      dispatch_heading: '매주 화요일 아침, 글로벌 핵심 브리핑',
      dispatch_desc:
        '이번 주 반드시 알아야 할 지정학과 거시경제의 구조적 변화를 1차 사료 출처와 함께 3분 분량으로 보내드립니다.',
      email_label: '이메일 주소',
      dispatch_cta: '브리핑 구독하기',
      press_heading: '보도자료 및 미디어 키트',
      press_kit_cta: '공식 미디어 키트 및 브랜드 자산 열기 →',
      editions_heading: '원빅월드쇼 오리지널 에디션',
      editions_intro:
        '리서치 단행본부터 스튜디오 에센셜 오브제까지, 지적 일상을 위한 한정 에디션을 준비하고 있습니다.',
      partner_heading: '브랜드 파트너십과 협업',
      partner_desc:
        '엄격한 비당파적 중립성과 1차 사료 검증을 기반으로, 대한민국의 고관여 의사결정층에게 브랜드의 신뢰와 실질적인 전환을 함께 설계합니다.',
      partner_cta: '협업 및 제보 문의하기',
      metric_subs_label: '유튜브 구독자',
      metric_views_label: '최근 90일 조회수',
      metric_demo_label: '25–64세 핵심 의사결정층',
      metric_retention_label: '재방문 시청자 비율',
      footer_produced: 'Produced by Tyler Media (KNMIR Inc.) · Seoul',
      btn_close: '닫기',
      read_dossier: '전문 및 MLA 출처 보기 →',
      read_press: '전문 읽기 →',
      copy_mla: 'MLA 출처 복사',
      copied_mla: 'MLA 출처를 클립보드에 복사했습니다.',
      mla_heading: '1차 사료 및 MLA 검증 출처',
      empty_dossiers: '선택한 조건에 해당하는 리서치가 없습니다.',
      empty_press: '표시할 보도자료가 없습니다.',
      play_video_aria: '유튜브 영상 재생',
      edition_waitlist_cta: '출시 알림 신청하기',
      media_kit_title: '공식 미디어 키트 및 브랜드 자산',
      inquiry_title: '협업 및 제보 문의',
      inquiry_desk_label: '문의 유형',
      inquiry_opt_b2b: '브랜드 파트너십 및 광고 협업',
      inquiry_opt_kit: '미디어 키트 및 단가표 요청',
      inquiry_opt_tips: '취재 제보 및 리서치 제안',
      inquiry_opt_panel: '객원 패널 및 인터뷰 지원',
      inquiry_name: '성함',
      inquiry_org: '소속 (기업 또는 기관)',
      inquiry_email: '이메일',
      inquiry_msg: '문의 내용',
      inquiry_submit: '문의 접수하기',
      submitting: '접수 중입니다...',
      email_invalid: '올바른 이메일 주소를 입력해 주세요.',
      subscribe_ok: '구독 신청이 접수되었습니다. 매주 화요일 아침에 찾아뵙겠습니다.',
      inquiry_ok: '문의가 정상 접수되었습니다. 담당 본부에서 영업일 기준 1~3일 내 회신드립니다.',
      waitlist_ok: '출시 알림이 등록되었습니다. 오픈 시 가장 먼저 안내드리겠습니다.',
      submit_fallback: '일시적 오류가 발생했습니다. contact@tylerrasch.com으로 직접 문의해 주세요.',
    },
    en: {
      skip_to_content: 'Skip to main content',
      nav_broadcast: 'Broadcast',
      nav_research: 'Research',
      nav_panels: 'Panels',
      nav_press: 'Press',
      nav_editions: 'Editions',
      nav_partnerships: 'Partnerships',
      nav_subscribe: 'Subscribe',
      nav_menu: 'Menu',
      hero_title: 'Read one world beyond the headlines',
      hero_subtitle:
        'Tyler Rasch and regional panels decode geopolitics, macroeconomics, and technology through government primary sources and MLA verification.',
      hero_cta: 'Watch latest briefing',
      broadcast_heading: 'Global deep-dive broadcasts and lounge podcasts',
      tab_all: 'All',
      tab_main: 'Main broadcast',
      tab_podcast: 'Lounge podcast',
      research_heading: 'Primary-source research archive',
      disc_all: 'All',
      disc_geo: 'Geopolitics',
      disc_macro: 'Macroeconomics',
      disc_tech: 'Tech & energy',
      region_label: 'Region filter',
      reg_all: 'All regions',
      reg_na: 'North America',
      reg_eume: 'Europe & Middle East',
      reg_asia: 'Asia & Korea',
      reg_south: 'Global South',
      panels_heading: 'One Big World Show panels',
      panels_intro:
        'Regional specialists who read primary documents in their original languages cross-verify every global story.',
      dispatch_heading: 'Weekly global briefing, every Tuesday morning',
      dispatch_desc:
        'Receive the structural shifts in geopolitics and macroeconomics in a three-minute digest backed by primary-source citations.',
      email_label: 'Email address',
      dispatch_cta: 'Subscribe to briefing',
      press_heading: 'Press room and media kit',
      press_kit_cta: 'Open official media kit and brand assets →',
      editions_heading: 'One Big World Show original editions',
      editions_intro:
        'Print monographs and studio desk objects designed for focused reading and daily research.',
      partner_heading: 'Brand partnerships and collaboration',
      partner_desc:
        'Grounded in strict non-partisan neutrality and primary-source verification, we build lasting brand trust with high-engagement decision makers in Korea.',
      partner_cta: 'Inquire or submit a tip',
      metric_subs_label: 'YouTube subscribers',
      metric_views_label: '90-day verified views',
      metric_demo_label: 'Core decision makers (ages 25–64)',
      metric_retention_label: 'Returning viewer retention',
      footer_produced: 'Produced by Tyler Media (KNMIR Inc.) · Seoul',
      btn_close: 'Close',
      read_dossier: 'Read full brief and MLA sources →',
      read_press: 'Read release →',
      copy_mla: 'Copy MLA citations',
      copied_mla: 'MLA citations copied to clipboard.',
      mla_heading: 'Primary sources and MLA citations',
      empty_dossiers: 'No research briefs match the selected filters.',
      empty_press: 'No press releases available.',
      play_video_aria: 'Play YouTube video',
      edition_waitlist_cta: 'Join drop alert waitlist',
      media_kit_title: 'Official media kit and brand assets',
      inquiry_title: 'Partnerships and editorial desk',
      inquiry_desk_label: 'Inquiry type',
      inquiry_opt_b2b: 'Brand partnership and sponsorship',
      inquiry_opt_kit: 'Media kit and rate card request',
      inquiry_opt_tips: 'Story tip or research proposal',
      inquiry_opt_panel: 'Guest panel or interview application',
      inquiry_name: 'Name',
      inquiry_org: 'Organization',
      inquiry_email: 'Email',
      inquiry_msg: 'Message',
      inquiry_submit: 'Submit inquiry',
      submitting: 'Submitting...',
      email_invalid: 'Please enter a valid email address.',
      subscribe_ok: 'Subscribed. Your next briefing arrives Tuesday morning.',
      inquiry_ok: 'Inquiry received. Our desk responds within 1 to 3 business days.',
      waitlist_ok: 'You are on the drop alert list.',
      submit_fallback: 'Temporary connection issue. Please email contact@tylerrasch.com directly.',
    },
  };

  let EPISODES = [
    {
      youtubeId: 'FTc8PGROh1I',
      format: 'main',
      date: '2026.11.23',
      duration: '13:54',
      views: { ko: '11.5만회', en: '115K views' },
      title: {
        ko: '미 빅테크의 AI 규제 요구와 딥시크 추격: 글로벌 AI 패권의 모순',
        en: 'Big Tech AI licensing paradox and the DeepSeek R1 challenge',
      },
      thumbnail: 'https://i.ytimg.com/vi/FTc8PGROh1I/maxresdefault.jpg',
    },
    {
      youtubeId: 'HVZI09C3OBM',
      format: 'podcast',
      date: '2026.11.19',
      duration: '47:17',
      views: { ko: '13.7만회', en: '137K views' },
      title: {
        ko: '캐나다 앨버타 독립 주민투표와 프랑스 시위의 구조적 배경',
        en: 'Alberta referendum dynamics and the roots of French fiscal unrest',
      },
      thumbnail: 'https://i.ytimg.com/vi/HVZI09C3OBM/maxresdefault.jpg',
    },
    {
      youtubeId: 'dUWffWSGPwQ',
      format: 'main',
      date: '2026.11.02',
      duration: '16:28',
      views: { ko: '138만회', en: '1.38M views' },
      title: {
        ko: '방산 킬스위치와 미국 무기 독점의 균열: 소프트웨어 정의 무기 시대의 작전 주권',
        en: 'Defense kill-switches and cracks in U.S. arms dominance',
      },
      thumbnail: 'https://i.ytimg.com/vi/dUWffWSGPwQ/maxresdefault.jpg',
    },
  ];

  const STATIC_DOSSIERS = [
    {
      id: 'brief-ep23',
      topic: 'tech',
      region: 'north-america',
      date: '2026.11.14',
      readTime: { ko: '11분 읽기', en: '11 min read' },
      topicLabel: { ko: '기술·에너지', en: 'Tech & energy' },
      regionLabel: { ko: '북미', en: 'North America' },
      title: {
        ko: 'AI 140주 초고압 변압기 병목: 2나노 반도체를 설계하는 미국이 100년 된 구리 변압기 앞에서 멈춘 이유',
        en: 'The 140-week transformer bottleneck stalling U.S. hyperscale AI data centers',
      },
      thesis: {
        ko: '착공 후 18~24개월이면 완공되는 하이퍼스케일 AI 데이터센터가 평균 128주~144주 납기의 초고압 변압기 병목 앞에서 전원을 켜지 못하고 있습니다.',
        en: 'Hyperscale AI data centers built in 18 to 24 months cannot energize due to 128 to 144 week large power transformer lead times.',
      },
      summary: {
        ko: '미 에너지부 보고서(EXEC-2022-001242), PJM 용량시장 294억 달러 급증 보고서, 미 하원 H.R. 9340 및 무역확장법 232조를 교차 검증했습니다.',
        en: 'Cross-verifying DOE EXEC-2022-001242, PJM capacity cost data, House Bill H.R. 9340, and Section 232 tariff rules.',
      },
      bodyHtml: {
        ko: `
          <h4>물리적 장벽: 18개월 데이터센터와 143주 초고압 변압기</h4>
          <p>미 에너지부 의회 보고서(EXEC-2022-001242)에 따르면 북미 대형 전력 변압기(LPT)의 평균 선령은 설계 수명 한계인 38~40년에 도달했으며, 수작업 구리 권선 공정에 필수적인 숙련 인력 구인난은 89%에 달합니다.</p>
          <h4>정치적 방어벽: PJM 294억 달러 청구서와 H.R. 9340</h4>
          <p>데이터센터 전력 부하 급증으로 북미 최대 전력시장 PJM의 누적 용량시장 비용은 294억 달러 급증했습니다. 미 하원은 가계 전기요금 전가를 막기 위한 법안(H.R. 9340)을 417 대 3으로 가결했습니다.</p>
          <h4>한국 전력기기 3사(38.1조 수주잔고)와 용인 송전망 과제</h4>
          <p>효성중공업, HD현대일렉트릭, LS일렉트릭 등 한국 전력기기 3사는 합산 약 38조 1,000억 원의 수주잔고를 확보하며 북미 전력망의 핵심 파트너로 부상했습니다.</p>
        `,
        en: `
          <h4>The physical wall: 18-month data centers versus 143-week transformers</h4>
          <p>According to U.S. DOE Report EXEC-2022-001242, North America's large power transformer fleet averages 38 to 40 years in age alongside an 89% skilled-labor shortage in precision copper winding.</p>
          <h4>The political wall: PJM's $29.4B capacity surge and H.R. 9340</h4>
          <p>PJM's Independent Market Monitor documented a $29.4B cumulative surge in capacity costs driven by data-center load. The U.S. House passed ratepayer-protection bill H.R. 9340 by 417 to 3.</p>
          <h4>Korea's 38.1T KRW backlog and domestic transmission hurdles</h4>
          <p>Hyosung Heavy Industries, HD Hyundai Electric, and LS Electric have built approximately 38.1 trillion KRW in combined order backlogs across North America while navigating domestic transmission timelines.</p>
        `,
      },
      mlaSources: [
        'U.S. Department of Energy (DOE). "Review of Critical Materials & Large Power Transformer Supply Chain (EXEC-2022-001242)." Report to Congress.',
        'Monitoring Analytics (PJM Independent Market Monitor). "State of the Market Report for PJM: Capacity Market Cost Analysis." 2025-2026.',
        'U.S. Congress. "H.R. 9340" and Federal Energy Regulatory Commission (FERC) "Federal Power Act Section 206 Show-Cause Orders."',
      ],
    },
    {
      id: 'brief-ep25',
      topic: 'geopolitics',
      region: 'europe-me',
      date: '2026.11.02',
      readTime: { ko: '10분 읽기', en: '10 min read' },
      topicLabel: { ko: '지정학', en: 'Geopolitics' },
      regionLabel: { ko: '유럽·중동', en: 'Europe & Middle East' },
      title: {
        ko: '방산 킬스위치와 미국 무기 독점 균열: 소프트웨어 정의 무기 시대의 작전 주권',
        en: 'Defense kill-switches and cracks in U.S. arms dominance',
      },
      thesis: {
        ko: '유럽과 미들파워 국가들이 독자 위성망과 제3국 무기를 도입하는 배경에는 12년 이상의 미 무기 전력화 지연과 소프트웨어 작전 주권 리스크가 있습니다.',
        en: 'Allies investing in sovereign constellations and diversified procurement are responding to 12+ year fielding delays and ITAR software sovereignty risks.',
      },
      summary: {
        ko: '미 회계감사원(GAO-26-108457), 국제무기거래규정(ITAR), EU 집행위 방산 전략 보고서(JOIN(2024) 10 final)를 교차 검증했습니다.',
        en: 'Auditing GAO-26-108457, ITAR (22 CFR 120-130), and EU Commission JOIN(2024) 10 final alongside Korea warm production line advantages.',
      },
      bodyHtml: {
        ko: `
          <h4>물리적 대기열과 5대 프라임 과점</h4>
          <p>미 회계감사원(GAO-26-108457)은 주요 무기체계의 평균 12년 이상 전력화 지연을 경고했습니다. 사상 최대 국방예산에도 요격미사일 증산에는 수년이 소요됩니다.</p>
          <h4>소프트웨어 정의 무기(SDW)와 작전 주권</h4>
          <p>국제무기거래규정(ITAR)과 저궤도 위성 지오펜싱, 임무데이터 업데이트 통제는 하드웨어 소유권과 실제 작전 통제권을 분리시켰습니다. EU가 106억 유로 규모 IRIS² 위성망 구축에 나선 배경입니다.</p>
        `,
        en: `
          <h4>Physical queues and prime contractor consolidation</h4>
          <p>GAO-26-108457 flags 12+ year fielding delays across major weapons programs, exposing surge-capacity limits despite record defense budgets.</p>
          <h4>Software-defined weapons and operational sovereignty</h4>
          <p>ITAR rules, mission-data software updates, and satellite geofencing decouple hardware ownership from operational autonomy, driving Europe's EUR 10.6B IRIS2 sovereign constellation.</p>
        `,
      },
      mlaSources: [
        'U.S. Government Accountability Office (GAO). "Weapon Systems Annual Assessment (GAO-26-108457)." U.S. GAO, 2026.',
        'U.S. Department of State. "International Traffic in Arms Regulations (ITAR), 22 CFR Parts 120-130."',
        'European Commission. "A New European Defence Industrial Strategy (JOIN(2024) 10 final)." 2024.',
      ],
    },
    {
      id: 'brief-ep24',
      topic: 'macro',
      region: 'global-south',
      date: '2026.10.25',
      readTime: { ko: '10분 읽기', en: '10 min read' },
      topicLabel: { ko: '거시경제', en: 'Macroeconomics' },
      regionLabel: { ko: '글로벌 사우스', en: 'Global South' },
      title: {
        ko: '남미 리튬 삼각지대의 국유화 역설과 중국의 오프테이크 전략',
        en: 'Latin America lithium triangle paradox: resource nationalism and IRA FEOC rules',
      },
      thesis: {
        ko: '칠레, 볼리비아, 아르헨티나는 완전히 다른 3개 법제 시장을 운영하며, 한국 배터리 공급망은 IRA FEOC 25% 지분 임계치의 경계선에 서 있습니다.',
        en: 'Chile, Bolivia, and Argentina operate three distinct legal regimes while Korean battery makers navigate the 25% IRA FEOC threshold.',
      },
      summary: {
        ko: 'USGS 2026 광물 통계, 아르헨티나 기본법 제27.742호(RIGI), 미국 IRA 섹션 30D(89 FR 37706)를 원문 기준으로 대조했습니다.',
        en: 'Comparing USGS 2026 mineral statistics, Argentina Law 27.742 (RIGI), and U.S. IRA Section 30D (89 FR 37706).',
      },
      bodyHtml: {
        ko: `
          <h4>칠레, 볼리비아, 아르헨티나 3국 법제 비교</h4>
          <p>칠레는 중앙정부 민관합작을, 볼리비아는 국영 YLB 독점 체제를 유지하는 반면, 아르헨티나는 RIGI 특별 인센티브로 로열티 3% 상한과 법인세 감면을 가동하고 있습니다.</p>
          <h4>23.77%와 25% 사이: IRA FEOC 실질 통제 심사</h4>
          <p>미국 IRA 섹션 30D의 해외우려집단(FEOC) 지분 25% 상한선 앞에서, 칠레 SQM(중국 톈치리튬 지분 23.77%)과의 장기 계약은 법적 경계선 바로 아래에 위치합니다.</p>
        `,
        en: `
          <h4>Three distinct legal regimes, not one cartel</h4>
          <p>Chile mandates central-state joint control and Bolivia enforces state YLB monopoly, while Argentina vests mineral rights in provinces and attracts investment via Law 27.742 (RIGI).</p>
          <h4>23.77% versus 25%: navigating IRA FEOC thresholds</h4>
          <p>Under U.S. IRA Section 30D, the 25% FEOC ownership threshold puts long-term contracts with Chile's SQM (23.77% Tianqi Lithium stake) just below the statutory boundary.</p>
        `,
      },
      mlaSources: [
        'U.S. Geological Survey (USGS). "Mineral Commodity Summaries 2026: Lithium." USGS, 2026.',
        'U.S. Department of the Treasury. "Clean Vehicle Credits Under Section 30D (89 FR 37706)." Federal Register.',
      ],
    },
  ];

  const MAIN_PANEL = {
    name: { ko: '타일러 라쉬', en: 'Tyler Rasch' },
    role: { ko: '메인 패널', en: 'Main Panel' },
    photo: '/1BWS-6/assets/host-tyler.jpg',
    bio: {
      ko: '시카고대학교 국제학 학사와 서울대학교 외교학 석사를 바탕으로, 한국과 글로벌 사회를 잇는 원빅월드쇼의 메인 패널입니다. 복잡한 국제 정치, 경제, 기후 의제를 1차 사료와 균형 잡힌 질문으로 풀어냅니다.',
      en: 'Main Panel of One Big World Show. Educated in International Studies at the University of Chicago and Diplomacy at Seoul National University, translating global primary sources into clear public discourse.',
    },
    creds: {
      ko: [
        '시카고대학교 국제학 학사, 서울대학교 대학원 외교학 석사',
        '주미대한민국대사관 및 미국 상원 법사위원회 근무 경력',
        'WWF(세계자연기금) 한국본부 홍보대사 및 친환경 출판 활동',
      ],
      en: [
        'B.A. International Studies (University of Chicago), M.A. Diplomacy (Seoul National University)',
        'Former staff at the ROK Embassy in Washington and U.S. Senate Judiciary Committee',
        'WWF-Korea Ambassador and sustainable publishing advocate',
      ],
    },
  };

  const REGIONAL_PANELS = [
    {
      name: { ko: '수잔 샤키아', en: 'Sujan Shakya' },
      domain: { ko: '패널 · 남아시아 및 인도 공급망', en: 'Panel · South Asia and India supply chains' },
      photo: '/1BWS-6/assets/cast-sujan.jpg',
      pos: 'center 14%',
      bio: {
        ko: '네팔 출신 글로벌 비즈니스 전문가로, 인도 및 남아시아 제조업 전환과 국경 전력망, 글로벌 사우스 산업 인프라를 현지 시각으로 분석합니다.',
        en: 'Nepal-born international business specialist analyzing South Asian manufacturing shifts, cross-border grids, and Global South infrastructure.',
      },
    },
    {
      name: { ko: '새미 라샤드', en: 'Sammy Rashad' },
      domain: { ko: '패널 · 중동 및 북아프리카 (MENA)', en: 'Panel · Middle East and North Africa' },
      photo: '/1BWS-6/assets/cast-samy.jpg',
      pos: 'center 14%',
      bio: {
        ko: '이집트 아인샴스대와 서울대 대학원에서 수학했으며, 아랍어 1차 사료와 현지 맥락으로 중동 국부펀드와 해협 안보를 해부합니다.',
        en: 'Educated at Ain Shams University and Seoul National University, reading Arabic primary sources directly to unpack Gulf sovereign capital.',
      },
    },
    {
      name: { ko: '이리나 코르군 박사', en: 'Dr. Irina Korgun' },
      domain: { ko: '패널 · 유라시아 및 국제정치경제', en: 'Panel · Eurasia and global political economy' },
      photo: '/1BWS-6/assets/cast-irina.jpg',
      pos: 'center 6%',
      bio: {
        ko: '상트페테르부르크 국립대 세계경제학 박사 및 전 러시아 과학아카데미 아시아센터장 대행. 유라시아 제재, 에너지, 핵심광물 리스크를 분석합니다.',
        en: 'Ph.D. in World Economy and former Acting Director of the Center for Asian Studies (RAS), specializing in Eurasian sanctions, energy, and critical minerals.',
      },
    },
  ];

  const PRODUCTION_LEAD = {
    name: { ko: '영PD', en: 'Young PD' },
    role: { ko: '총괄 프로듀서 · 타일러 미디어 본부장', en: 'Executive Producer · Head of Tyler Media' },
    photo: '/1BWS-6/assets/cast-young.jpg',
    bio: {
      ko: '원빅월드쇼의 에디토리얼 아키텍처, 1차 사료 검증 및 제작 시스템, 그리고 국내외 기관 및 기업 브랜드 파트너십을 총괄합니다.',
      en: 'Leads editorial architecture, primary-source research and production workflows, and institutional and brand partnerships at Tyler Media.',
    },
  };

  const EDITIONS = [
    {
      id: 'sku-report',
      title: { ko: '1BWS 에디토리얼 리포트 (Vol. 01)', en: '1BWS Editorial Report (Vol. 01)' },
      price: '₩38,000',
      img: '/1BWS-6/assets/store-1-report.jpg',
      desc: {
        ko: '매트한 단행본 물성에 1차 사료 인포그래픽과 지정학, 거시경제 핵심 리서치를 집대성한 공식 인쇄 리포트입니다.',
        en: 'Matte softcover monograph compiling flagship geopolitical and macroeconomic dossiers with primary-source infographics.',
      },
      specs: {
        ko: [
          ['판형 및 제본', '152 x 225mm, 매트 소프트커버 무선제본'],
          ['분량 및 용지', '240p, 미색 모조 100g'],
          ['출시 상태', '초판 인쇄 준비 중 (출시 알림 오픈)'],
        ],
        en: [
          ['Format', '152 x 225mm, matte softcover monograph'],
          ['Pages', '240pp, 100gsm uncoated archival stock'],
          ['Availability', 'First printing in preparation'],
        ],
      },
    },
    {
      id: 'sku-crewneck',
      title: { ko: '1BWS 헤비웨이트 크루넥 스웨트셔츠', en: '1BWS Heavyweight Crewneck Sweatshirt' },
      price: '₩69,000',
      img: '/1BWS-6/assets/store-2-crewneck.jpg?v=261201c',
      desc: {
        ko: '520g 고밀도 헤비 코튼 원단에 에메랄드 오비탈 엠블럼을 정교하게 자수 마감한 스튜디오 스웨트셔츠입니다.',
        en: '520gsm heavyweight brushed cotton crewneck with Signal Emerald orbital emblem embroidery.',
      },
      specs: {
        ko: [
          ['원단 및 중량', '코튼 100%, 520g 고밀도 헤비 쭈리'],
          ['사이즈', 'M / L / XL (세미 오버핏)'],
          ['출시 상태', '한정 수량 프리오더 예정'],
        ],
        en: [
          ['Fabric', '100% cotton, 520gsm heavyweight terry'],
          ['Sizing', 'M / L / XL (relaxed studio cut)'],
          ['Availability', 'Limited pre-order batch'],
        ],
      },
    },
    {
      id: 'sku-diary',
      title: { ko: '1BWS 음각 리서치 다이어리', en: '1BWS Debossed Research Diary' },
      price: '₩28,000',
      img: '/1BWS-6/assets/store-3-notebook.jpg',
      desc: {
        ko: '매트 블랙 커버에 로고를 절제된 블라인드 음각으로 새긴 180도 완전 펼침 리서치 노트북입니다.',
        en: 'Matte black hardbound field notebook with blind-debossed cover mark and lay-flat binding.',
      },
      specs: {
        ko: [
          ['커버 가공', '매트 블랙 소프트터치, 블라인드 음각'],
          ['내지 및 제본', 'A5, 192p 도트그리드 120g, 180도 사철 제본'],
          ['출시 상태', '초도 한정판 준비 중'],
        ],
        en: [
          ['Cover', 'Matte black soft-touch, blind debossed'],
          ['Paper', 'A5, 192pp 120gsm dot-grid, lay-flat'],
          ['Availability', 'Limited first edition'],
        ],
      },
    },
    {
      id: 'sku-tumbler',
      title: { ko: '1BWS 포레스트 플립-리드 보온 텀블러', en: '1BWS Forest Flip-Lid Insulated Tumbler' },
      price: '₩36,000',
      img: '/1BWS-6/assets/store-4-tumbler.jpg',
      desc: {
        ko: '다크 포레스트 매트 파우더 코팅과 원터치 푸시오픈 취수구 리드를 적용한 데스크 전용 보온 텀블러입니다.',
        en: 'Dark forest matte powder-coated stainless tumbler engineered with a one-hand push-open flip lid.',
      },
      specs: {
        ko: [
          ['소재 및 용량', '304 스테인리스 이중 진공, 473ml'],
          ['리드 구조', '원터치 푸시오픈 밀폐 취수구'],
          ['출시 상태', '1차 생산 진행 중'],
        ],
        en: [
          ['Material', '304 double-wall vacuum stainless, 473ml'],
          ['Lid', 'Leak-resistant push-open flip sip lid'],
          ['Availability', 'First production run'],
        ],
      },
    },
  ];

  const FALLBACK_PRESS = [
    {
      slug: '1bws-sammy-rashad-middle-east-capital-exodus-261026',
      lang: 'ko',
      date: '2026.10.26',
      title: '원빅월드쇼, 중동 국부펀드 자본 이동과 호르무즈 안보 심층 브리핑 공개',
      excerpt: '새미 라샤드 패널과 함께 아랍어 1차 사료 기반으로 UAE 및 사우디 국부펀드의 전략적 투자 구조를 해부했습니다.',
      bodyBlocks: [
        { type: 'text', text: '원빅월드쇼(1BWS)가 중동 및 북아프리카 전문 새미 라샤드 패널과 함께 UAE와 사우디아라비아 국부펀드의 자본 재편을 다룬 심층 브리핑을 공개했습니다.' },
        { type: 'text', text: '이번 에피소드는 현지 아랍어 1차 문서와 재무 공시를 교차 검증해 글로벌 에너지 및 인프라 투자 지형을 입체적으로 정리했습니다.' },
      ],
    },
    {
      slug: '1bws-sammy-rashad-middle-east-capital-exodus-261026-en',
      lang: 'en',
      date: '2026.10.26',
      title: 'One Big World Show releases primary-source briefing on Gulf sovereign capital shifts',
      excerpt: 'With MENA panelist Sammy Rashad, the episode audits Arabic primary filings behind UAE and Saudi strategic capital allocation.',
      bodyBlocks: [
        { type: 'text', text: 'One Big World Show released a deep-dive briefing with MENA panelist Sammy Rashad analyzing capital reallocation across UAE and Saudi sovereign wealth funds.' },
        { type: 'text', text: 'Grounded in original Arabic filings and regional policy records, the report examines infrastructure corridors and maritime security risks.' },
      ],
    },
  ];

  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || key;
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      el.hidden = true;
    }, 3200);
  }

  function renderCinemaStage(videoId, autoplay) {
    const frame = document.getElementById('cinemaPlayerFrame');
    const captionBar = document.getElementById('cinemaCaptionBar');
    if (!frame || !captionBar) return;

    const ep = EPISODES.find((e) => e.youtubeId === videoId) || EPISODES[0];
    if (!ep) return;
    activeVideoId = ep.youtubeId;

    const titleText = typeof ep.title === 'string' ? ep.title : ep.title[currentLang] || ep.title.ko;
    const viewsText = ep.views ? ep.views[currentLang] || ep.views.ko : '';

    if (autoplay) {
      frame.innerHTML = `<iframe class="cinema-iframe" src="https://www.youtube.com/embed/${esc(ep.youtubeId)}?autoplay=1&rel=0" title="${esc(titleText)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    } else {
      frame.innerHTML = `
        <button type="button" class="cinema-poster-btn" id="playCinemaBtn" aria-label="${esc(t('play_video_aria'))}: ${esc(titleText)}">
          <img src="${esc(ep.thumbnail || `https://i.ytimg.com/vi/${ep.youtubeId}/hqdefault.jpg`)}" alt="${esc(titleText)}" class="cinema-poster-img" />
          <span class="cinema-play-circle" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
          </span>
        </button>
      `;
      const playBtn = document.getElementById('playCinemaBtn');
      if (playBtn) {
        playBtn.addEventListener('click', () => renderCinemaStage(ep.youtubeId, true));
      }
    }

    const metaParts = [ep.date, ep.duration, viewsText].filter(Boolean).join(' · ');
    captionBar.innerHTML = `
      <p class="cinema-caption-title">${esc(titleText)}</p>
      <p class="cinema-caption-meta tabular-num">${esc(metaParts)}</p>
    `;
  }

  function renderEpisodes() {
    const grid = document.getElementById('episodeGrid');
    if (!grid) return;

    const list = EPISODES.filter((ep) => {
      if (ep.format === 'clip') return false;
      if (currentFormat === 'all') return true;
      return ep.format === currentFormat;
    }).slice(0, 6);

    grid.innerHTML = list
      .map((ep) => {
        const titleText = typeof ep.title === 'string' ? ep.title : ep.title[currentLang] || ep.title.ko;
        const viewsText = ep.views ? ep.views[currentLang] || ep.views.ko : '';
        const metaLine = [ep.date, ep.duration, viewsText].filter(Boolean).join(' · ');
        return `
          <article class="episode-item" data-yt="${esc(ep.youtubeId)}" tabindex="0" role="button" aria-label="${esc(titleText)}">
            <div class="episode-thumb-wrap">
              <img src="${esc(ep.thumbnail || `https://i.ytimg.com/vi/${ep.youtubeId}/hqdefault.jpg`)}" alt="${esc(titleText)}" class="episode-thumb" loading="lazy" />
            </div>
            <p class="episode-meta tabular-num">${esc(metaLine)}</p>
            <h3 class="episode-title">${esc(titleText)}</h3>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('.episode-item').forEach((card) => {
      const activate = () => {
        const yt = card.dataset.yt;
        renderCinemaStage(yt, true);
        const stage = document.getElementById('cinemaStage');
        if (stage) stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
      };
      card.addEventListener('click', activate);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      });
    });
  }

  function getMergedDossiers() {
    const normalizedLive = liveDossiers
      .filter((d) => !d.lang || d.lang === currentLang)
      .map((d) => ({
        id: d.id || d.dossierNo,
        topic: d.topic || 'macro',
        region: d.region || 'north-america',
        date: d.date || '',
        readTime: { ko: d.readTime || '8분 읽기', en: d.readTime || '8 min read' },
        topicLabel: d.topicLabel || { ko: '리서치', en: 'Research' },
        regionLabel: d.regionLabel || { ko: '글로벌', en: 'Global' },
        title: { ko: d.title || '', en: d.title || '' },
        thesis: { ko: d.thesis || '', en: d.thesis || '' },
        summary: { ko: d.summary || '', en: d.summary || '' },
        bodyHtml: { ko: d.bodyHtml || '', en: d.bodyHtml || '' },
        mlaSources: Array.isArray(d.mlaSources) ? d.mlaSources : [],
      }));

    return [...normalizedLive, ...STATIC_DOSSIERS];
  }

  function renderDossiers() {
    const container = document.getElementById('dossierIndex');
    if (!container) return;

    const filtered = getMergedDossiers().filter((item) => {
      const matchTopic = currentTopic === 'all' || item.topic === currentTopic;
      const matchRegion = currentRegion === 'all' || item.region === currentRegion;
      return matchTopic && matchRegion;
    });

    if (filtered.length === 0) {
      container.innerHTML = `<p style="padding: 32px 0; color: var(--ink-muted);">${esc(t('empty_dossiers'))}</p>`;
      return;
    }

    container.innerHTML = filtered
      .map((d) => {
        const titleText = d.title[currentLang] || d.title.ko;
        const summaryText = d.summary[currentLang] || d.summary.ko;
        const topicText = d.topicLabel[currentLang] || d.topicLabel.ko;
        const regText = d.regionLabel[currentLang] || d.regionLabel.ko;
        const rtText = d.readTime[currentLang] || d.readTime.ko;
        return `
          <article class="dossier-row">
            <div class="dossier-row-meta tabular-num">
              <span>${esc(d.date)}</span>
              <span>${esc(topicText)} · ${esc(regText)}</span>
              <span>${esc(rtText)}</span>
            </div>
            <div class="dossier-row-content">
              <h3>${esc(titleText)}</h3>
              <p>${esc(summaryText)}</p>
            </div>
            <div>
              <button type="button" class="text-action-btn" data-dossier-id="${esc(d.id)}">${esc(t('read_dossier'))}</button>
            </div>
          </article>
        `;
      })
      .join('');

    container.querySelectorAll('[data-dossier-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = filtered.find((x) => x.id === btn.dataset.dossierId);
        if (found) openDossierReader(found);
      });
    });
  }

  function openDossierReader(d) {
    const backdrop = document.getElementById('readerBackdrop');
    const meta = document.getElementById('readerMeta');
    const body = document.getElementById('readerBody');
    if (!backdrop || !meta || !body) return;

    const titleText = d.title[currentLang] || d.title.ko;
    const thesisText = d.thesis[currentLang] || d.thesis.ko;
    const htmlContent = d.bodyHtml[currentLang] || d.bodyHtml.ko;
    const topicText = d.topicLabel[currentLang] || d.topicLabel.ko;

    meta.textContent = `${d.date} · ${topicText}`;
    const mlaItems = (d.mlaSources || []).map((s) => `<li>${esc(s)}</li>`).join('');

    body.innerHTML = `
      <h2 class="reader-title" id="readerTitle">${esc(titleText)}</h2>
      ${thesisText ? `<p class="reader-thesis">${esc(thesisText)}</p>` : ''}
      <div class="reader-prose">${htmlContent}</div>
      ${
        mlaItems
          ? `
        <div class="mla-block">
          <div class="mla-header">
            <h4>${esc(t('mla_heading'))}</h4>
            <button type="button" class="btn-primary-dark" id="copyMlaBtn">${esc(t('copy_mla'))}</button>
          </div>
          <ol class="mla-list">${mlaItems}</ol>
        </div>
      `
          : ''
      }
    `;

    const copyBtn = document.getElementById('copyMlaBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const plain = (d.mlaSources || []).join('\n');
        if (navigator.clipboard && plain) {
          navigator.clipboard.writeText(plain).then(() => showToast(t('copied_mla'))).catch(() => {});
        }
      });
    }

    backdrop.hidden = false;
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function openPressReader(item) {
    const backdrop = document.getElementById('readerBackdrop');
    const meta = document.getElementById('readerMeta');
    const body = document.getElementById('readerBody');
    if (!backdrop || !meta || !body) return;

    meta.textContent = item.date || '';
    const blocks = (item.bodyBlocks || [])
      .map((b) => {
        if (b.type === 'image' && b.url) {
          return `<figure style="margin:24px 0;"><img src="${esc(b.url)}" alt="${esc(b.alt || item.title)}" style="border-radius:10px;width:100%;" /></figure>`;
        }
        return `<p>${esc(b.text || '')}</p>`;
      })
      .join('');

    body.innerHTML = `
      <h2 class="reader-title" id="readerTitle">${esc(item.title)}</h2>
      ${item.subtitle ? `<p class="reader-thesis">${esc(item.subtitle)}</p>` : ''}
      <div class="reader-prose">${blocks || `<p>${esc(item.excerpt || '')}</p>`}</div>
    `;

    backdrop.hidden = false;
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeReader() {
    const backdrop = document.getElementById('readerBackdrop');
    if (!backdrop) return;
    backdrop.hidden = true;
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function renderPanels() {
    const mainEl = document.getElementById('mainPanelStage');
    const regEl = document.getElementById('regionalPanelsGrid');
    const prodEl = document.getElementById('productionLeadStrip');

    if (mainEl) {
      const creds = MAIN_PANEL.creds[currentLang].map((c) => `<li>${esc(c)}</li>`).join('');
      mainEl.innerHTML = `
        <article class="main-panel-feature">
          <img src="${esc(MAIN_PANEL.photo)}" alt="${esc(MAIN_PANEL.name[currentLang])}" class="panel-portrait-main" loading="lazy" />
          <div>
            <h3 class="panel-name">${esc(MAIN_PANEL.name[currentLang])}</h3>
            <p class="panel-role">${esc(MAIN_PANEL.role[currentLang])}</p>
            <p class="panel-bio">${esc(MAIN_PANEL.bio[currentLang])}</p>
            <ul class="panel-cred-list">${creds}</ul>
          </div>
        </article>
      `;
    }

    if (regEl) {
      regEl.innerHTML = REGIONAL_PANELS.map(
        (p) => `
        <article class="regional-panel-item">
          <img src="${esc(p.photo)}" alt="${esc(p.name[currentLang])}" class="panel-portrait-reg" style="object-position: ${esc(p.pos)};" loading="lazy" />
          <h3>${esc(p.name[currentLang])}</h3>
          <p class="regional-panel-domain">${esc(p.domain[currentLang])}</p>
          <p class="regional-panel-bio">${esc(p.bio[currentLang])}</p>
        </article>
      `
      ).join('');
    }

    if (prodEl) {
      prodEl.innerHTML = `
        <article class="production-strip">
          <img src="${esc(PRODUCTION_LEAD.photo)}" alt="${esc(PRODUCTION_LEAD.name[currentLang])}" class="production-portrait" loading="lazy" />
          <div>
            <h3>${esc(PRODUCTION_LEAD.name[currentLang])}</h3>
            <p class="production-role">${esc(PRODUCTION_LEAD.role[currentLang])}</p>
            <p class="production-bio">${esc(PRODUCTION_LEAD.bio[currentLang])}</p>
          </div>
        </article>
      `;
    }
  }

  function renderPress() {
    const listEl = document.getElementById('pressList');
    if (!listEl) return;

    const source = livePress.length > 0 ? livePress : FALLBACK_PRESS;
    const filtered = source.filter((item) => (item.lang || 'ko') === currentLang).slice(0, 6);

    if (filtered.length === 0) {
      listEl.innerHTML = `<p style="padding: 24px 0; color: var(--ink-muted);">${esc(t('empty_press'))}</p>`;
      return;
    }

    listEl.innerHTML = filtered
      .map(
        (item, idx) => `
        <article class="press-row" data-press-idx="${idx}" tabindex="0" role="button">
          <span class="press-date tabular-num">${esc(item.date || '')}</span>
          <div>
            <h3 class="press-title">${esc(item.title || '')}</h3>
            ${item.excerpt || item.intro5W1H ? `<p class="press-excerpt">${esc(item.excerpt || item.intro5W1H)}</p>` : ''}
          </div>
          <span class="text-action-btn">${esc(t('read_press'))}</span>
        </article>
      `
      )
      .join('');

    listEl.querySelectorAll('.press-row').forEach((row) => {
      const open = () => {
        const item = filtered[Number(row.dataset.pressIdx)];
        if (item) openPressReader(item);
      };
      row.addEventListener('click', open);
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function renderEditions() {
    const grid = document.getElementById('editionsGrid');
    if (!grid) return;

    grid.innerHTML = EDITIONS.map(
      (item) => `
      <article class="edition-item" data-sku="${esc(item.id)}" tabindex="0" role="button">
        <div class="edition-img-wrap">
          <img src="${esc(item.img)}" alt="${esc(item.title[currentLang])}" class="edition-img" loading="lazy" />
        </div>
        <h3 class="edition-title">${esc(item.title[currentLang])}</h3>
        <p class="edition-price tabular-num">${esc(item.price)}</p>
      </article>
    `
    ).join('');

    grid.querySelectorAll('.edition-item').forEach((card) => {
      const open = () => {
        const sku = EDITIONS.find((e) => e.id === card.dataset.sku);
        if (sku) openEditionModal(sku);
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function openModal(title, html) {
    const backdrop = document.getElementById('modalBackdrop');
    const heading = document.getElementById('modalHeading');
    const content = document.getElementById('modalContent');
    if (!backdrop || !heading || !content) return;

    heading.textContent = title;
    content.innerHTML = html;
    backdrop.hidden = false;
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const backdrop = document.getElementById('modalBackdrop');
    if (!backdrop) return;
    backdrop.hidden = true;
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function openMediaKitModal() {
    openModal(
      t('media_kit_title'),
      `
      <div class="kit-links">
        <a class="kit-link-row" href="/assets/docs/TylerRasch_MediaKit_2026_KR.pdf" download>
          2026 Media Partnership Guide (KR PDF)
          <span>PDF ↓</span>
        </a>
        <a class="kit-link-row" href="/assets/docs/TylerRasch_MediaKit_2026_EN.pdf" download>
          2026 Media Partnership Guide (EN PDF)
          <span>PDF ↓</span>
        </a>
        <a class="kit-link-row" href="/1BWS-6/assets/logo-1bws-transparent.png" download="1BWS-Logo-White.png">
          One Big World Show Primary Logo (Transparent PNG)
          <span>PNG ↓</span>
        </a>
        <a class="kit-link-row" href="/1BWS-6/assets/logo-orbital-black.png" download="1BWS-Logo-Light.png">
          One Big World Show Wordmark on Light (PNG)
          <span>PNG ↓</span>
        </a>
        <a class="kit-link-row" href="/1BWS-6/assets/1bws_logo_globe.svg" download="1BWS-Globe.svg">
          One Big World Show Vector Mark (SVG)
          <span>SVG ↓</span>
        </a>
      </div>
    `
    );
  }

  function openEditionModal(sku) {
    const specRows = sku.specs[currentLang]
      .map(([k, v]) => `<div class="spec-row"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)
      .join('');

    openModal(
      sku.title[currentLang],
      `
      <p style="margin:0 0 12px;color:var(--ink-muted);">${esc(sku.desc[currentLang])}</p>
      <p style="margin:0;font-weight:700;" class="tabular-num">${esc(sku.price)}</p>
      <dl class="spec-list">${specRows}</dl>
      <form class="form-stack" id="waitlistForm">
        <div class="field-group">
          <label for="waitlistEmail">${esc(t('email_label'))}</label>
          <input type="email" id="waitlistEmail" class="field-input" placeholder="name@company.com" required />
        </div>
        <button type="submit" class="btn-primary-dark">${esc(t('edition_waitlist_cta'))}</button>
        <p class="form-status" id="waitlistStatus" style="color:var(--accent-on-light);" hidden></p>
      </form>
    `
    );

    const form = document.getElementById('waitlistForm');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('waitlistEmail')?.value.trim() || '';
        const status = document.getElementById('waitlistStatus');
        if (!email.includes('@')) {
          status.textContent = t('email_invalid');
          status.hidden = false;
          return;
        }
        status.textContent = t('submitting');
        status.hidden = false;
        const ok = await submitInbound('store-waitlist', { email, sku: sku.id, lang: currentLang });
        status.textContent = ok ? t('waitlist_ok') : t('submit_fallback');
        if (ok) form.reset();
      });
    }
  }

  function openInquiryModal() {
    openModal(
      t('inquiry_title'),
      `
      <form class="form-stack" id="inquiryForm">
        <div class="field-group">
          <label for="inqDesk">${esc(t('inquiry_desk_label'))}</label>
          <select id="inqDesk" class="field-select">
            <option value="b2b">${esc(t('inquiry_opt_b2b'))}</option>
            <option value="media-kit">${esc(t('inquiry_opt_kit'))}</option>
            <option value="tips">${esc(t('inquiry_opt_tips'))}</option>
            <option value="guest-host">${esc(t('inquiry_opt_panel'))}</option>
          </select>
        </div>
        <div class="field-group">
          <label for="inqName">${esc(t('inquiry_name'))}</label>
          <input type="text" id="inqName" class="field-input" required />
        </div>
        <div class="field-group">
          <label for="inqOrg">${esc(t('inquiry_org'))}</label>
          <input type="text" id="inqOrg" class="field-input" />
        </div>
        <div class="field-group">
          <label for="inqEmail">${esc(t('inquiry_email'))}</label>
          <input type="email" id="inqEmail" class="field-input" required />
        </div>
        <div class="field-group">
          <label for="inqMsg">${esc(t('inquiry_msg'))}</label>
          <textarea id="inqMsg" class="field-textarea" required></textarea>
        </div>
        <button type="submit" class="btn-primary-dark">${esc(t('inquiry_submit'))}</button>
        <p class="form-status" id="inquiryStatus" style="color:var(--accent-on-light);" hidden></p>
      </form>
    `
    );

    const form = document.getElementById('inquiryForm');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const desk = document.getElementById('inqDesk')?.value || 'b2b';
        const name = document.getElementById('inqName')?.value.trim() || '';
        const org = document.getElementById('inqOrg')?.value.trim() || '';
        const email = document.getElementById('inqEmail')?.value.trim() || '';
        const message = document.getElementById('inqMsg')?.value.trim() || '';
        const status = document.getElementById('inquiryStatus');

        if (!email.includes('@')) {
          status.textContent = t('email_invalid');
          status.hidden = false;
          return;
        }
        status.textContent = t('submitting');
        status.hidden = false;
        const ok = await submitInbound(desk, { name, org, email, message, lang: currentLang });
        status.textContent = ok ? t('inquiry_ok') : t('submit_fallback');
        if (ok) form.reset();
      });
    }
  }

  async function submitInbound(desk, data) {
    try {
      const res = await fetch('/api/1bws-inbound', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ desk, data }),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  function applyLiveStats() {
    const subs = document.getElementById('metricSubsValue');
    const views = document.getElementById('metricViewsValue');
    if (subs) subs.textContent = liveStats.subscribers[currentLang] || liveStats.subscribers.ko;
    if (views) views.textContent = liveStats.views90d[currentLang] || liveStats.views90d.ko;
  }

  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'ko';
    document.documentElement.lang = currentLang;

    document.querySelectorAll('.lang-option').forEach((btn) => {
      const active = btn.dataset.lang === currentLang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (I18N[currentLang][key]) {
        el.textContent = I18N[currentLang][key];
      }
    });

    renderCinemaStage(activeVideoId, false);
    renderEpisodes();
    renderDossiers();
    renderPanels();
    renderPress();
    renderEditions();
    applyLiveStats();
  }

  function hydrateLiveAPIs() {
    fetch('/api/1bws-videos')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !data.ok || !Array.isArray(data.items) || data.items.length === 0) return;
        const mapped = data.items
          .filter((item) => item.youtubeId && item.format !== 'clip')
          .map((item) => ({
            youtubeId: item.youtubeId,
            format: item.format || 'main',
            date: item.date || '',
            duration: item.duration || '',
            views: { ko: item.viewsKo || '', en: item.viewsEn || '' },
            title: { ko: item.title || '', en: item.title || '' },
            thumbnail: item.thumbnail || `https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`,
          }));
        if (mapped.length > 0) {
          EPISODES = mapped;
          activeVideoId = EPISODES[0].youtubeId;
          renderCinemaStage(activeVideoId, false);
          renderEpisodes();
        }
      })
      .catch(() => {});

    fetch('/api/1bws-stats')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !data.ok) return;
        if (data.subscribers?.ko) liveStats.subscribers.ko = data.subscribers.ko;
        if (data.subscribers?.en) liveStats.subscribers.en = data.subscribers.en;
        if (data.kpis?.views90d?.ko) liveStats.views90d.ko = data.kpis.views90d.ko;
        if (data.kpis?.views90d?.en) liveStats.views90d.en = data.kpis.views90d.en;
        applyLiveStats();
      })
      .catch(() => {});

    fetch('/api/1bws-dossiers')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.ok && Array.isArray(data.items) && data.items.length > 0) {
          liveDossiers = data.items;
          renderDossiers();
        }
      })
      .catch(() => {});

    fetch('/api/1bws-press')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.ok && Array.isArray(data.items) && data.items.length > 0) {
          livePress = data.items;
          renderPress();
        }
      })
      .catch(() => {});
  }

  function bindEvents() {
    const header = document.getElementById('siteHeader');
    const onScroll = () => {
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    document.querySelectorAll('.lang-option').forEach((btn) => {
      btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
    });

    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mobileNav = document.getElementById('mobileNav');
    if (mobileBtn && mobileNav) {
      mobileBtn.addEventListener('click', () => {
        const open = mobileNav.hidden;
        mobileNav.hidden = !open;
        mobileBtn.setAttribute('aria-expanded', String(open));
      });
      mobileNav.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
          mobileNav.hidden = true;
          mobileBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    const heroWatchBtn = document.getElementById('heroWatchBtn');
    if (heroWatchBtn) {
      heroWatchBtn.addEventListener('click', (e) => {
        e.preventDefault();
        renderCinemaStage(activeVideoId, true);
        const stage = document.getElementById('cinemaStage');
        if (stage) stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }

    document.querySelectorAll('#formatTabs .seg-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        currentFormat = tab.dataset.format;
        document.querySelectorAll('#formatTabs .seg-tab').forEach((el) => {
          const active = el === tab;
          el.classList.toggle('is-active', active);
          el.setAttribute('aria-selected', String(active));
        });
        renderEpisodes();
      });
    });

    document.querySelectorAll('#disciplineTabs .seg-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        currentTopic = tab.dataset.topic;
        document.querySelectorAll('#disciplineTabs .seg-tab').forEach((el) => {
          const active = el === tab;
          el.classList.toggle('is-active', active);
          el.setAttribute('aria-selected', String(active));
        });
        renderDossiers();
      });
    });

    const regionSelect = document.getElementById('regionSelect');
    if (regionSelect) {
      regionSelect.addEventListener('change', () => {
        currentRegion = regionSelect.value;
        renderDossiers();
      });
    }

    const dispatchForm = document.getElementById('dispatchForm');
    if (dispatchForm) {
      dispatchForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('dispatchEmail')?.value.trim() || '';
        const status = document.getElementById('dispatchStatus');
        if (!email.includes('@')) {
          status.textContent = t('email_invalid');
          status.hidden = false;
          return;
        }
        status.textContent = t('submitting');
        status.hidden = false;
        const ok = await submitInbound('newsletter', { email, lang: currentLang });
        status.textContent = ok ? t('subscribe_ok') : t('submit_fallback');
        if (ok) dispatchForm.reset();
      });
    }

    document.getElementById('openMediaKitBtn')?.addEventListener('click', openMediaKitModal);
    document.getElementById('openInquiryModalBtn')?.addEventListener('click', openInquiryModal);
    document.getElementById('closeReaderBtn')?.addEventListener('click', closeReader);
    document.getElementById('closeModalBtn')?.addEventListener('click', closeModal);

    document.getElementById('readerBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'readerBackdrop') closeReader();
    });
    document.getElementById('modalBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'modalBackdrop') closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeReader();
        closeModal();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    applyLanguage('ko');
    hydrateLiveAPIs();
  });
})();
