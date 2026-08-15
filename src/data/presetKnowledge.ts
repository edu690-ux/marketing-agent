import { PresetBrandDoc } from '../types/drive';
import { ContentFormatOption } from '../types/agent';

export const CONTENT_FORMATS: ContentFormatOption[] = [
  {
    id: 'single_product',
    title: '단일 제품 홍보 (Single Product)',
    badge: '추천: 신제품 / 베스트셀러',
    subtitle: '시선을 강탈하는 고화질 1컷 비주얼과 매력적인 USP 카피',
    icon: 'Sparkles',
    description: '실제 제품 용기 디자인을 그대로 유지하며 시원하거나 몽환적인 배경과 합성된 1컷 고화질 비주얼 및 핵심 효능을 전달합니다.',
    recommendedAspect: '1:1',
    examples: ['신제품 쿨링 수분크림 런칭', '베스트셀러 바디스프레이 시즌 한정']
  },
  {
    id: 'card_news',
    title: '카드형 뉴스 (Card Storytelling)',
    badge: '추천: 꿀팁 / 브랜드 스토리',
    subtitle: '3~4장의 슬라이드로 이어지는 스토리텔링과 비주얼 여정',
    icon: 'Layers',
    description: '여러 장의 이미지를 넘겨보는 슬라이더 형태로, 제품 사용 꿀팁, 탄생 스토리, 비하인드를 전달하여 높은 체류시간을 유도합니다.',
    recommendedAspect: '1:1',
    examples: ['여름철 쿨링 3단계 루틴', '러쉬 입욕제 거품 폭발 팁 4가지']
  },
  {
    id: 'ab_poll',
    title: 'A vs B 투표 유도 (Interactive Poll)',
    badge: '추천: 알고리즘 폭발 / 팬덤 참여',
    subtitle: '시청자가 1초 만에 탭하고 참여하는 양자택일 인터랙티브 투표',
    icon: 'BarChart2',
    description: '호불호 갈리는 취향이나 신제품 향 선호도를 묻는 투표 위젯을 생성하여 커뮤니티 알고리즘 도달률을 극대화합니다.',
    recommendedAspect: '1:1',
    examples: ['더티 vs 트와일라잇 최애 향 투표', '여름 휴가 때 챙길 단 하나의 아이템']
  },
  {
    id: 'engagement_qa',
    title: '댓글·질문 유도형 (Q&A Engagement)',
    badge: '추천: 팬덤 소통 / 댓글 활성화',
    subtitle: '구독자의 목소리를 직접 듣는 진정성 있는 질문과 고정 댓글',
    icon: 'MessageSquare',
    description: '호기심을 자극하는 질문과 함께 마케터의 고정 댓글(Pinned Comment)을 기획하여 시청자들의 활발한 댓글 토론을 유도합니다.',
    recommendedAspect: '16:9',
    examples: ['러쉬 매장 가면 무조건 사는 템은?', '지친 일상, 나만의 힐링 루틴 공유']
  }
];

export const PRESET_BRAND_DOCS: PresetBrandDoc[] = [
  {
    id: 'lush_brand_persona',
    title: '🌿 LUSH 브랜드 페르소나 & 톤앤매너 가이드',
    category: 'persona',
    description: '지구와 동물을 사랑하는 친근하고 재치 넘치는 다정한 행동가의 화법',
    tags: ['브랜드가이드', '톤앤매너', '이모지스타일'],
    content: `[LUSH 브랜드 페르소나 가이드]
1. 브랜드 철학: 우리는 신선한 유기농 과일과 채소, 최상의 에센셜 오일을 사용하여 손으로 직접 만듭니다. 동물 실험을 반대하며, 포장을 최소화하여 지구를 숨쉬게 합니다.
2. 톤앤매너(Tone of Voice):
   - 다정하고 유쾌하며 재치 넘치는 2030 행동가의 어투
   - 딱딱한 설명조가 아닌, 친구에게 최애템을 속삭이듯 진정성 있는 어투
   - 감각적인 묘사 (향기, 텍스처, 거품 소리, 피부에 닿는 시원한 온도감)
3. 권장 이모지: 🌿 🫧 🧼 🍋 🛁 ✨ 💚 🌎`
  },
  {
    id: 'lush_compliance_rules',
    title: '⚖️ LUSH 사내 금칙어 및 컴플라이언스 사전',
    category: 'compliance',
    description: '타사 비방 금지, 과대/의학적 치료 효능 표현 차단, 필수 법적 고지',
    tags: ['금칙어', '법적고지', '컴플라이언스'],
    content: `[사내 컴플라이언스 및 금칙어 규정]
1. 절대 금지 단어 (Red Flags):
   - 경쟁사 비방 및 타사 직접 비교 (예: "A사보다 뛰어난", "타사 제품과 비교 불가")
   - 의학적/치료 효능 오인 표현 (예: "여드름 완치", "아토피 치료", "100% 모공 소멸", "의학적 검증")
   - 저급한 상업적 호객 문구 남발 (예: "역대급 폭탄 세일", "공짜", "무조건 사세요", "마지막 기회")
2. 권장 대체 표현:
   - "치료" ➔ "피부 진정에 도움", "지친 피부에 상쾌한 휴식"
   - "최고의 효과" ➔ "많은 러쉬 팬들의 검증된 애정템"
3. 법적 필수 표기 준수: 화장품법 준수 문구`
  },
  {
    id: 'lush_product_cooling_cream',
    title: '🧊 [신제품 USP] 아이스 브리즈 쿨링 수분 크림 스펙',
    category: 'product_spec',
    description: '피부 온도 -5.2도 즉각 쿨링, 빙하수 & 티트리 추출물 함유',
    tags: ['제품스펙', 'USP', '임상데이터'],
    content: `[제품 USP 명세서: LUSH 아이스 브리즈 쿨링 크림]
- 핵심 성분: 알래스카 빙하수 68%, 티트리 잎 오일, 페퍼민트 추출물
- 임상 테스트: 도포 즉시 피부 표면 온도 -5.2℃ 즉각 쿨링 효과 입증
- 타겟 페인포인트: 여름철 마스크 및 자외선으로 달아오른 피부 열감, 끈적임 없는 산뜻한 수분 충전
- 용량/가격: 100g / 38,000원`
  }
];

export const VIRAL_BENCHMARK_TEMPLATES = [
  {
    id: 'cool_challenge_viral',
    title: '🔥 [좋아요 3,800개 돌파] 여름철 -5.2도 쿨링 챌린지 템플릿',
    format: 'single_product' as const,
    kpi: 'ctr_reach' as const,
    hookStrategy: '온도계 이모지와 즉각적인 온도 하강 수치(-5.2℃)로 1초 만에 시선 고정',
    provenStructure: '충격적인 수치 훅 ➔ 제형의 시원함 묘사 ➔ 유튜브 단독 프로모션 CTA'
  },
  {
    id: 'perfume_battle_viral',
    title: '📊 [투표 12,000표 달성] 취향 대격돌 더티 vs 트와일라잇 템플릿',
    format: 'ab_poll' as const,
    kpi: 'engagement_comments' as const,
    hookStrategy: '호불호 확실한 두 최애 향의 감각적인 형용사 대비로 팬덤 댓글 토론 유도',
    provenStructure: '양자택일 투표 ➔ 향기별 성향 묘사 ➔ 댓글 추첨 본품 증정 이벤트'
  },
  {
    id: 'skincare_routine_viral',
    title: '🎴 [공유 1,500회 기록] 폭염 극복 3단계 쿨링 루틴 템플릿',
    format: 'card_news' as const,
    kpi: 'engagement_comments' as const,
    hookStrategy: '번호 매기기와 직관적인 슬라이더 화살표로 끝까지 스와이프 유도',
    provenStructure: '피부 고민 공감 ➔ 3단계 해결 솔루션 ➔ 친구 태그 및 저장 CTA'
  }
];

export const BRAND_YOUTUBE_TONE_PROFILES = {
  lush: {
    handle: '@LUSHKOREA1',
    channelName: 'LUSH KOREA (러쉬코리아)',
    greetings: ['안녕 러쉬팸! 🫧', '러쉬 덕후 여러분 💚', '반가워요 향기 러버들! 🌿'],
    signatureEmojis: ['🫧', '🌿', '🛁', '🧊', '✨', '💚'],
    endings: ['~했덕!', '~해볼까덕?', '댓글로 마구마구 알려주세요! 💬'],
    toneRules: '지구와 동물을 사랑하는 유쾌하고 다정한 행동가 화법, 상업적인 할인 표현 배제, 원재료의 감각적 묘사'
  }
};


