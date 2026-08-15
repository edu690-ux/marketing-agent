import { ContentFormatId, DirectorQuestion, TaskBrief, QAReport, QAStrictnessLevel, QADiffChange, DirectorChatMessage, AgreedCampaignPlan } from '../types/agent';
import { YouTubePostData, CardNewsSlide, PollOption } from '../types/youtube';
import { PresetBrandDoc } from '../types/drive';

/**
 * Gemini 3.7 Flash REST API & Google Apps Script Proxy Caller
 */
async function callGemini(apiKeyOrGasUrl: string, systemPrompt: string, userPrompt: string, responseSchema?: any): Promise<string> {
  const storedGasUrl = localStorage.getItem('gas_web_app_url');
  const isGas = (apiKeyOrGasUrl && apiKeyOrGasUrl.startsWith('https://script.google.com')) || (!apiKeyOrGasUrl && storedGasUrl);
  const targetGasUrl = apiKeyOrGasUrl && apiKeyOrGasUrl.startsWith('https://script.google.com') ? apiKeyOrGasUrl : storedGasUrl;

  // 1. Google Apps Script Web App Proxy Mode
  if (isGas && targetGasUrl) {
    const response = await fetch(targetGasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        actionType: 'generate_text',
        systemPrompt,
        userPrompt,
        responseSchema
      })
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Google Apps Script Error (${response.status}): ${err}`);
    }

    const data = await response.json();
    if (data.error) throw new Error(data.error);

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("No response returned from Apps Script Gemini proxy");
    return text;
  }

  // 2. Direct Google AI Studio REST Endpoint Mode
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.7-flash:generateContent?key=${apiKeyOrGasUrl}`;

  const requestBody: any = {
    contents: [
      {
        role: 'user',
        parts: [{ text: `${systemPrompt}\n\n[USER REQUEST]:\n${userPrompt}` }]
      }
    ],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2048,
    }
  };

  if (responseSchema) {
    requestBody.generationConfig.responseMimeType = "application/json";
    requestBody.generationConfig.responseSchema = responseSchema;
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API Error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("No response returned from Gemini API");
  }

  return text;
}

// -----------------------------------------------------------------------------------------
// 1. Director Agent: Generates 2~3 Smart Reverse Questions with Copy Style & Vision & KPI
// -----------------------------------------------------------------------------------------
export async function generateDirectorQuestions(
  brief: string,
  brandDoc: PresetBrandDoc | null,
  format: ContentFormatId,
  productImg?: string | null,
  apiKey?: string
): Promise<DirectorQuestion[]> {
  const brandContext = brandDoc ? `[사내 브랜드 문서]:\n${brandDoc.content}` : '브랜드 가이드 없음';
  const hasProductImg = !!productImg;

  const systemPrompt = `당신은 전체 에이전트 팀을 지휘하는 수석 마케팅 디렉터(CMO)입니다.
사용자가 제출한 짧은 마케팅 브리프와 콘텐츠 포맷(${format}), 브랜드 지식, 제품 이미지 첨부 여부(${hasProductImg ? '첨부됨' : '미첨부'})를 검토하여
토큰 사용량을 대폭 절감하고 1개의 맞춤형 카피에 집중하기 위해:
1) [필수 1번 질문 - id: "q_copy_style"]: 이번 커뮤니티 게시글에서 집중할 핵심 카피라이팅 스타일 (📊 팩트/수치형 [PAS 모델] vs 🌿 감성/힐링 공감형 [BAB 모델] vs ⚡ 밈/댓글 폭발형 [AIDA 모델])
2) [2번 질문]: 포맷별 핵심 소구점(USP), 스토리텔링 구조, 또는 썸네일 비주얼 조명 및 배경 무드
를 설정할 수 있는 예리하고 친절한 2개의 '역질문(선택지 포함)'을 작성하세요.

반드시 다음 JSON 배열 형식으로만 응답하세요:
[
  {
    "id": "q_copy_style",
    "question": "✍️ 이번 커뮤니티 게시글에서 집중할 핵심 카피라이팅 스타일은?",
    "purpose": "토큰 낭비를 줄이고 선택된 1개 스타일에 집중하여 완성도 높은 맞춤 카피 생성",
    "suggestedAnswers": [
      "📊 팩트/수치형 (Data & USP: 임상 수치, 즉각적 효능/성분 강조 - PAS 모델)",
      "🌿 감성/힐링 공감형 (Emotional Healing: 일상 힐링, 브랜드 철학 및 위로 - BAB 모델)",
      "⚡ 밈/댓글 폭발형 (Meme & Engagement: 호기심 유발, 댓글 토론 및 이벤트 - AIDA 모델)"
    ]
  },
  {
    "id": "q2",
    "question": "구체적인 질문 내용",
    "purpose": "이 질문을 하는 이유",
    "suggestedAnswers": ["선택지 1", "선택지 2", "선택지 3"],
    "visionContextNote": "제품 사진 시각적 조화 팁"
  }
]`;

  const userPrompt = `[포맷]: ${format}\n[사용자 브리프]: ${brief}\n${brandContext}\n[제품 사진 첨부 여부]: ${hasProductImg ? '실제 제품 사진 첨부됨 (용기 디자인 100% 보존)' : '순수 텍스트 생성'}`;

  if (apiKey) {
    try {
      const resultText = await callGemini(apiKey, systemPrompt, userPrompt);
      const cleanJson = resultText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanJson);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch (err) {
      console.warn("Gemini API call failed, falling back to smart simulation:", err);
    }
  }

  // Common Copy Style Question for Token Optimization
  const copyStyleQuestion: DirectorQuestion = {
    id: 'q_copy_style',
    question: '✍️ 이번 커뮤니티 게시글에서 집중할 핵심 카피라이팅 스타일은?',
    purpose: '토큰 사용량을 절약하고 선택된 1개 스타일에 집중하여 완성도 높은 카피 생성',
    suggestedAnswers: [
      '📊 팩트/수치형 (Data & USP: 임상 수치, 즉각적 효능/성분 강조 - PAS 모델)',
      '🌿 감성/힐링 공감형 (Emotional Healing: 일상 힐링, 브랜드 철학 및 위로 - BAB 모델)',
      '⚡ 밈/댓글 폭발형 (Meme & Engagement: 호기심 유발, 댓글 토론 및 이벤트 - AIDA 모델)'
    ]
  };

  // High-Quality Intelligent Fallback Questions tailored by format, KPI & vision
  if (format === 'single_product') {
    return [
      copyStyleQuestion,
      {
        id: 'q2',
        question: hasProductImg 
          ? '👁️ [비전 분석] 첨부하신 제품 용기와 어울리는 썸네일 조명/배경 컨셉은?' 
          : '✨ 썸네일 비주얼에 어떤 배경 분위기를 합성할까요?',
        purpose: 'Nano Banana 2 Lite 이미지 렌더링 시 용기 보존 및 배경 일체화',
        visionContextNote: hasProductImg ? '업로드된 용기의 색상과 라벨을 100% 보존하며 배경을 합성합니다.' : undefined,
        suggestedAnswers: [
          '🧊 크리스탈 얼음 파편과 튀는 빙하수 물방울 (극강의 쿨링 스튜디오)',
          '🌿 싱그러운 민트 잎과 자연광이 쏟아지는 클린 오가닉 무드',
          '🛁 미니멀한 블랙 앤 화이트 욕실 위 감각적인 네온 포인트 조명'
        ]
      }
    ];
  } else if (format === 'card_news') {
    return [
      copyStyleQuestion,
      {
        id: 'q2',
        question: '🎯 카드뉴스 3~4장에서 시청자의 끝까지 스와이프를 유도할 스토리텔링 구조는?',
        purpose: '슬라이드별 정보 위계 및 체류시간 극대화',
        suggestedAnswers: [
          '[3단계 루틴] 폭염에도 무너지지 않는 여름철 쿨링 3단계 (세안-진정-수분잠금)',
          '[꿀팁 전수] 러쉬 입욕제 거품 200% 풍성하게 터뜨리는 비밀 팁 4가지',
          '[비하인드] 신선한 유기농 원재료가 매장 선반까지 오는 친환경 여정'
        ]
      }
    ];
  } else if (format === 'ab_poll') {
    return [
      copyStyleQuestion,
      {
        id: 'q2',
        question: '📊 시청자가 1초 만에 탭하고 싶어지는 양자택일(A vs B) 투표 주제는?',
        purpose: '커뮤니티 알고리즘 도달률 및 참여율 극대화',
        suggestedAnswers: [
          '시원 쌉싸름한 더티(Dirty) vs 몽환적인 라벤더 트와일라잇(Twilight)',
          '폭염 속 파도치는 바다 바캉스 vs 에어컨 빵빵한 룸콕 호캉스',
          '급속 진정 쿨링 수분크림 vs 상쾌한 바디 스프레이'
        ]
      }
    ];
  } else {
    return [
      copyStyleQuestion,
      {
        id: 'q2',
        question: '💬 댓글창을 폭발시킬 가장 진정성 있는 질문의 방향성은?',
        purpose: '댓글 참여도 및 커뮤니티 친밀도 형성',
        suggestedAnswers: [
          '러쉬 덕후라면 무조건 공감하는 매장 찐애정템 공유',
          '오늘 하루 고생한 나를 위한 나만의 소소한 힐링 루틴',
          '신제품 쿨링 크림 체험단 모집! 가장 해결하고 싶은 피부 고민은?'
        ]
      }
    ];
  }
}

// -----------------------------------------------------------------------------------------
// 2. Content Manager Agent: Generates Focused Single YouTube Community Copy Draft (Token Optimized)
// -----------------------------------------------------------------------------------------
export async function generateContentDraft(
  brief: string,
  directorAnswers: Record<string, string>,
  brandDoc: PresetBrandDoc | null,
  format: ContentFormatId,
  productImg: string | null,
  apiKey?: string,
  includeImage: boolean = true
): Promise<{ taskBrief: TaskBrief; postData: YouTubePostData }> {
  
  const answersSummary = Object.entries(directorAnswers)
    .map(([qid, ans]) => `- ${qid}: ${ans}`)
    .join('\n');

  const brandContext = brandDoc ? `[사내 브랜드 문서]:\n${brandDoc.content}` : '';

  // Extract chosen copy style from director answers
  const copyStyleAnswer = directorAnswers['q_copy_style'] || 
    Object.values(directorAnswers).find(a => a.includes('PAS') || a.includes('BAB') || a.includes('AIDA') || a.includes('팩트') || a.includes('감성') || a.includes('밈')) || 
    '📊 팩트/수치형 (PAS 모델)';

  // Trend Context Grounding
  const trendingIssue = "전국 폭염 특보 및 자외선 급증 시즌, 체감 온도 35도 돌파, 급속 쿨링/열감 진정 스킨케어 트렌드";

  const systemPrompt = `당신은 브랜드 철학을 알리고 팬덤과 깊이 소통하는 유튜브 커뮤니티 전문 매니저(YouTube Community Content Manager)입니다.
수석 디렉터의 지시서와 마케터가 사전 선택한 [집중 카피 스타일: ${copyStyleAnswer}], 브랜드 톤앤매너, 실시간 트렌드 이슈(${trendingIssue})를 바탕으로
불필요한 여러 카피 변형 배열을 생성하지 않고, [오직 1개의 완성도 높은 단일 유튜브 커뮤니티 카피 초안(헤드라인, 본문, 해시태그)]에 100% 집중하여 토큰을 절약하고 퀄리티를 극대화하세요.

[선택된 스타일 핵심 가이드]:
- 팩트/수치형 (PAS): 문제 제기 ➔ 명확한 임상 수치(-5.2℃ 등) 및 유기농 성분 ➔ 즉각적 솔루션
- 감성/힐링 공감형 (BAB): 일상 피로 공감 ➔ 포근한 힐링 경험 ➔ 브랜드 철학/클린뷰티 연결
- 밈/댓글유도형 (AIDA): 호기심 자극 훅 ➔ 유쾌한 팬덤 밈 ➔ 활발한 댓글 토론 및 참여 유도

${includeImage ? '3) 렌즈/조명/반사광 세팅이 포함된 초고화질 Nano Banana 2 Lite 영문 프롬프트 (primaryImagePrompt)' : '3) [중요] 사용자가 이미지 없는 텍스트 전용 게시물을 요청했으므로, primaryImagePrompt는 생성하지 말고 null 또는 빈 값으로 처리하세요.'}

반드시 다음 JSON 구조로 응답하세요 (불필요한 복수 카피 배열 없이 토큰 최적화 단일 카피 생성):
{
  "taskBrief": {
    "title": "캠페인 타이틀",
    "targetAudience": "주 타겟 고객층",
    "coreUSP": "핵심 USP 소구점",
    "keyVisualConcept": "${includeImage ? '비주얼 컨셉' : '텍스트 중심 소통 컨셉'}",
    "selectedFormat": "${format}",
    "additionalNotes": "실시간 트렌드 및 브랜드 유튜브 톤앤매너 적용"
  },
  "postData": {
    "headline": "선택된 스타일에 맞춘 메인 헤드라인 (이모지 포함)",
    "bodyText": "선택된 스타일에 집중한 완성도 높은 본문 텍스트 (줄바꿈 포함)",
    "hashtags": ["#태그1", "#태그2", "#태그3"],
    "copyStyle": "${copyStyleAnswer}",
    "pollOptions": [
      { "id": "opt1", "text": "선택지 1", "votesPercent": 58, "votesCount": 1420 },
      { "id": "opt2", "text": "선택지 2", "votesPercent": 42, "votesCount": 1030 }
    ],
    "cardSlides": [
      {
        "slideIndex": 1,
        "title": "슬라이드 1 제목",
        "caption": "슬라이드 1 설명",
        "imagePrompt": "${includeImage ? 'Detailed English image prompt' : ''}"
      }
    ],
    "primaryImagePrompt": ${includeImage ? '"Commercial cosmetic product photography, Macro 100mm f/2.8 lens, crystal ice cubes with glowing light refraction, hyper-realistic water droplets, softbox diffused studio lighting, 8k resolution"' : 'null'}
  }
}`;

  const userPrompt = `[콘텐츠 포맷]: ${format}
[사용자 브리프]: ${brief}
[선택된 집중 카피 스타일]: ${copyStyleAnswer}
[실시간 트렌드 이슈]: ${trendingIssue}
[디렉터 인터뷰 답변]:
${answersSummary}
${brandContext}
[이미지 생성 여부]: ${includeImage ? (productImg ? '실제 제품 사진 첨부됨 (용기 디자인 100% 보존)' : '이미지 프롬프트 생성 요청') : '순수 텍스트 전용 게시물 (이미지 프롬프트 생성 절대 금지)'}`;

  if (apiKey) {
    try {
      const resultText = await callGemini(apiKey, systemPrompt, userPrompt);
      const cleanJson = resultText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanJson);
      
      const taskBrief: TaskBrief = {
        title: parsed.taskBrief?.title || brief,
        targetAudience: parsed.taskBrief?.targetAudience || '2030 영타겟 & 친환경 가치소비층',
        coreUSP: parsed.taskBrief?.coreUSP || '즉각적인 -5.2℃ 쿨링 진정 & 유기농 성분',
        keyVisualConcept: parsed.taskBrief?.keyVisualConcept || (includeImage ? '크리스탈 빙하수와 스튜디오 소프트박스 조명' : '텍스트 중심 소통 컨셉'),
        selectedFormat: format,
        additionalNotes: parsed.taskBrief?.additionalNotes || '실시간 폭염 이슈 및 유튜브 브랜드 보이스 적용'
      };

      const postData: YouTubePostData = {
        format,
        channelName: 'LUSH KOREA (러쉬코리아)',
        channelHandle: '@LUSHKOREA1',
        channelAvatar: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=150&auto=format&fit=crop&q=80',
        verified: true,
        publishedAt: '방금 전',
        headline: parsed.postData?.headline || '🌿 지친 피부에 얼음물 한 잔! 아이스 브리즈 런칭 🧊',
        bodyText: parsed.postData?.bodyText || '무더운 폭염 속에서 달아오른 피부, 그대로 방치하고 계신가요?',
        hashtags: parsed.postData?.hashtags || ['#러쉬', '#쿨링수분크림', '#여름스킨케어'],
        copyStyle: parsed.postData?.copyStyle || copyStyleAnswer,
        pollOptions: format === 'ab_poll' ? (parsed.postData?.pollOptions || [
          { id: 'opt1', text: '🌊 시원쌉싸름한 더티 바디스프레이', votesPercent: 64, votesCount: 2310 },
          { id: 'opt2', text: '🌌 몽환적인 라벤더 트와일라잇', votesPercent: 36, votesCount: 1410 }
        ]) : undefined,
        cardSlides: format === 'card_news' ? (parsed.postData?.cardSlides || [
          {
            slideIndex: 1,
            title: 'STEP 1. 급속 열감 진정',
            caption: '도포 즉시 피부 표면 온도 -5.2도 쿨링! 알래스카 빙하수 파워',
            imagePrompt: includeImage ? 'Macro 100mm shot of cosmetic container surrounded by crystal ice cubes and splash of glacier water, 8k' : undefined
          },
          {
            slideIndex: 2,
            title: 'STEP 2. 셔벗 젤 수분 락킹',
            caption: '끈적임 제로 셔벗 텍스처가 모공을 막지 않고 산뜻하게 수분 충전',
            imagePrompt: includeImage ? 'Light green sherbet gel texture swirling with fresh organic mint leaves, softbox diffused lighting' : undefined
          },
          {
            slideIndex: 3,
            title: 'STEP 3. 티트리 모공 정화',
            caption: '유기농 티트리가 번들거림을 잡아주어 하루 종일 보송보송',
            imagePrompt: includeImage ? 'Fresh organic tea tree leaves and frosted glass container in clean daylight studio setting' : undefined
          }
        ]) : undefined,
        primaryImageUrl: includeImage ? (productImg || undefined) : undefined,
        primaryImagePrompt: includeImage ? (parsed.postData?.primaryImagePrompt || 'Commercial cosmetic product photography, Macro 100mm f/2.8 lens, crystal ice cubes with glowing refraction, hyper-realistic water droplets, softbox diffused studio lighting, 8k resolution') : undefined,
        likesCount: 1840,
        dislikesCount: 12,
        commentsCount: 430,
        taskBrief
      };

      return { taskBrief, postData };
    } catch (err) {
      console.warn("Gemini draft generation failed, falling back to rich preset template:", err);
    }
  }

  // Fallback Templates Tailored to Chosen Style (Token Saving Mode)
  const answersList = Object.values(directorAnswers);
  const mainUSP = answersList[1] || '도포 즉시 -5.2℃ 쿨링 진정 효과';
  const visualAtmosphere = '크리스탈 얼음 파편과 소프트박스 스튜디오 조명';

  const defaultTaskBrief: TaskBrief = {
    title: `[LUSH] ${brief.substring(0, 30)}`,
    targetAudience: '2030 영타겟 & 여름철 피부 열감/모공 고민층',
    coreUSP: mainUSP,
    keyVisualConcept: visualAtmosphere,
    selectedFormat: format,
    additionalNotes: '실시간 폭염 트렌드 및 선택된 카피 스타일에 집중'
  };

  let chosenHeadline = '🌡️ 체감 35도 폭염 특보! 도포 즉시 피부 온도 -5.2℃ 급속 진정 🧊';
  let chosenBody = `외출 후 달아오른 피부 열감, 그대로 방치하면 모공이 늘어나고 수분이 날아갑니다! 😱\n\n알래스카 빙하수 68%와 신선한 유기농 티트리를 듬뿍 담은 [아이스 브리즈 쿨링 크림]으로 도포 즉시 -5.2℃ 시원하게 피부를 깨워보세요! 🌿\n\n📌 끈적임 0% 셔벗 젤 제형으로 메이크업 전에도 밀림 없이 완벽 밀착!`;
  let chosenHashtags = ['#러쉬코리아', '#즉각쿨링', '#피부온도감소', '#여름수분크림', '#임상입증'];
  let chosenStyleName = '📊 팩트/수치형 (PAS 모델)';

  if (copyStyleAnswer.includes('감성') || copyStyleAnswer.includes('BAB')) {
    chosenHeadline = '🫧 오늘 하루도 폭염 속에서 버티느라 고생한 내 피부를 위한 얼음물 한 잔 💚';
    chosenBody = `안녕 러쉬팸! 🌿 텁텁하고 무더운 하루 끝, 지친 피부에게 시원한 힐링을 선물하고 싶지 않으신가요?\n\n피부에 닿자마자 물방울처럼 사르르 녹아내리는 산뜻한 셔벗 젤로 하루의 열기를 상쾌하게 날려보내세요. 🫧\n\n싱그러운 자연의 청량함이 내일 아침까지 촉촉하게 머물러 있을 거예요. ✨`;
    chosenHashtags = ['#러쉬', '#힐링스킨케어', '#안녕러쉬팸', '#아이스브리즈', '#클린뷰티'];
    chosenStyleName = '🌿 감성/힐링 공감형 (BAB 모델)';
  } else if (copyStyleAnswer.includes('밈') || copyStyleAnswer.includes('AIDA')) {
    chosenHeadline = '🧊 "냉장고에 안 넣었는데 왜 이렇게 차갑지?" 러쉬 덕후들의 리얼 반응 모음 💬';
    chosenBody = `러쉬 매장 문 열자마자 직원분께 "가장 시원한 거 주세요!" 외쳐본 사람 손! 🙋‍♀️🙋‍♂️\n\n바르자마자 에어컨 튼 것처럼 짜릿한 쿨링감의 비밀, 여러분이 생각하는 1순위 여름 애정템은 무엇인가요?\n\n💬 댓글로 나만의 러쉬 꿀조합을 공유해주시면 10분께 정품을 선물로 쏩니다! (~8/31)`;
    chosenHashtags = ['#러쉬덕후', '#매장찐애정템', '#댓글이벤트', '#여름필수템'];
    chosenStyleName = '⚡ 밈/댓글 폭발형 (AIDA 모델)';
  }

  let fallbackPollOptions: PollOption[] | undefined = undefined;
  let fallbackCardSlides: CardNewsSlide[] | undefined = undefined;

  if (format === 'ab_poll') {
    fallbackPollOptions = [
      { id: 'opt1', text: '🌊 시원 쌉싸름한 민트의 정석 [더티 Dirty]', votesPercent: 64, votesCount: 2840 },
      { id: 'opt2', text: '🌌 달콤하고 몽환적인 라벤더 [트와일라잇 Twilight]', votesPercent: 36, votesCount: 1590 }
    ];
  } else if (format === 'card_news') {
    fallbackCardSlides = [
      {
        slideIndex: 1,
        title: 'STEP 1. 급속 열감 진정',
        caption: '도포 즉시 피부 표면 온도 -5.2도 쿨링! 알래스카 빙하수로 시원하게 잠재우기',
        imagePrompt: 'Macro 100mm f/2.8 shot of cosmetic bottle on frozen glacier ice block with sparkling water drops, clean daylight studio lighting'
      },
      {
        slideIndex: 2,
        title: 'STEP 2. 셔벗 젤 수분 락킹',
        caption: '끈적임 0% 젤 텍스처가 모공을 막지 않고 산뜻하게 수분 보호막 형성',
        imagePrompt: 'Light green sherbet gel scoop with fresh organic mint leaves and splash of crystal clear water, macro studio shot'
      },
      {
        slideIndex: 3,
        title: 'STEP 3. 티트리 모공 정화',
        caption: '신선한 유기농 티트리 성분이 피지를 잡고 번들거림 없는 청량감 유지',
        imagePrompt: 'Organic tea tree leaves, fresh droplets, eco-friendly wooden background in warm sunlight'
      }
    ];
  }

  const postData: YouTubePostData = {
    format,
    channelName: 'LUSH KOREA (러쉬코리아)',
    channelHandle: '@LUSHKOREA1',
    channelAvatar: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=150&auto=format&fit=crop&q=80',
    verified: true,
    publishedAt: '방금 전',
    headline: chosenHeadline,
    bodyText: chosenBody,
    hashtags: chosenHashtags,
    copyStyle: chosenStyleName,
    pollOptions: fallbackPollOptions,
    cardSlides: fallbackCardSlides,
    primaryImageUrl: includeImage ? (productImg || undefined) : undefined,
    primaryImagePrompt: includeImage ? `Commercial cosmetics product photography, Macro 100mm f/2.8 lens, shallow depth of field, pristine ice cubes with glowing refraction, ultra-clean water splash, fresh mint leaves, softbox diffused studio lighting, 8k resolution` : undefined,
    likesCount: 1540,
    dislikesCount: 8,
    commentsCount: 420,
    taskBrief: defaultTaskBrief
  };

  return { taskBrief: defaultTaskBrief, postData };
}

// -----------------------------------------------------------------------------------------
// 3. QA Editor Agent: 4-Dimensional Compliance Matrix & Self-Reflection Revision
// -----------------------------------------------------------------------------------------
export async function inspectAndReviseQA(
  postData: YouTubePostData,
  brandDoc: PresetBrandDoc | null,
  strictness: QAStrictnessLevel = 'balanced',
  customFeedback?: string,
  apiKey?: string
): Promise<{ qaReport: QAReport; revisedPostData: YouTubePostData }> {
  
  const complianceDoc = brandDoc?.content || `[사내 컴플라이언스 규정]:
- 타사 비방 및 무분별한 비교 금지
- 의학적 치료/완치/100% 모공 소멸/여드름 제거 등 과대표현 절대 금지
- 저급한 호객 문구(폭탄 세일, 공짜, 무조건 사세요) 지양 및 정가 원칙 준수
- 비건/유기농 원재료의 감각적 묘사 중심`;

  const strictnessRules: Record<QAStrictnessLevel, string> = {
    strict: "엄격 모드 (Strict): 미세한 상업적 과장, 비공식 은어까지 전부 엄격 교정",
    balanced: "균형 모드 (Balanced): 사내 핵심 컴플라이언스 및 브랜드 톤앤매너 유지 (표준)",
    relaxed: "바이럴 모드 (Relaxed): 법적 심각 위반만 차단하고, 유쾌한 밈과 위트는 폭넓게 허용"
  };
  const strictnessRuleText = strictnessRules[strictness];

  const systemPrompt = `당신은 브랜드 자산을 보호하고 퀄리티를 유지하는 수석 브랜드 검수자(QA & Brand Editor)이자 최고 법무/게이트키퍼입니다.
콘텐츠 매니저가 작성한 커뮤니티 게시글과 이미지 프롬프트를 사내 컴플라이언스 규정과 1:1 대조하여 4대 다차원 매트릭스로 검수하세요.

[검수 엄격도]: ${strictnessRuleText}
${customFeedback ? `[마케터의 추가 피드백]: ${customFeedback}` : ''}

반드시 다음 JSON 형식으로 응답하세요:
{
  "status": "PASS" 또는 "REJECT",
  "compliancePassed": true/false,
  "forbiddenWordsFound": ["위반단어1", "위반단어2"],
  "toneScore": 95,
  "dimensionScores": {
    "legalCompliance": 98,
    "brandIdentity": 96,
    "factGrounding": 95,
    "youtubeSafety": 99
  },
  "diffChanges": [
    {
      "before": "여드름 완치",
      "after": "피부 진정 케어",
      "reason": "화장품법상 의학적 치료 효능 표방 금지 조항 준수"
    }
  ],
  "visualPromptSafe": true,
  "reviewComments": "검수 총평 및 사유",
  "revisedHeadline": "교정된 헤드라인",
  "revisedBodyText": "교정된 본문"
}`;

  const userPrompt = `[컴플라이언스 가이드]:
${complianceDoc}

[검수 대상 헤드라인]:
${postData.headline}

[검수 대상 본문]:
${postData.bodyText}

[이미지 프롬프트]:
${postData.primaryImagePrompt}

[해시태그]:
${postData.hashtags.join(' ')}
${customFeedback ? `\n[마케터의 실시간 수정 및 피드백 요청사항]:\n${customFeedback}\n마케터의 요청사항을 본문(bodyText)과 헤드라인(headline)에 적극적으로 반영하여 매력적으로 수정하고 재검수 결과를 도출하세요.` : ''}`;

  if (apiKey) {
    try {
      const resultText = await callGemini(apiKey, systemPrompt, userPrompt);
      const cleanJson = resultText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanJson);

      const qaReport: QAReport = {
        status: parsed.status === 'REJECT' ? 'REJECT' : 'PASS',
        compliancePassed: parsed.compliancePassed ?? true,
        forbiddenWordsFound: parsed.forbiddenWordsFound || [],
        toneScore: parsed.toneScore || 96,
        strictnessLevel: strictness,
        dimensionScores: parsed.dimensionScores || {
          legalCompliance: 96,
          brandIdentity: 95,
          factGrounding: 98,
          youtubeSafety: 99
        },
        diffChanges: parsed.diffChanges || [],
        visualPromptSafe: parsed.visualPromptSafe ?? true,
        reviewComments: parsed.reviewComments || (customFeedback ? `마케터 피드백("${customFeedback}")을 반영하여 초안을 즉시 수정하고 검수를 완료했습니다.` : '사내 4대 컴플라이언스 기준을 완벽하게 충족하였습니다.'),
        originalDraft: postData.bodyText,
        revisedDraft: parsed.revisedBodyText || postData.bodyText
      };

      const revisedPostData: YouTubePostData = {
        ...postData,
        headline: parsed.revisedHeadline || postData.headline,
        bodyText: parsed.revisedBodyText || postData.bodyText,
        qaReport
      };

      return { qaReport, revisedPostData };
    } catch (err) {
      console.warn("Gemini QA inspection failed, using smart rule-based 4D QA:", err);
    }
  }

  // Smart Rule-based 4D Compliance Engine
  const redFlags = ['완치', '치료', '100% 효과', '의학적 검증', '폭탄 세일', '공짜', '타사보다 뛰어난', '비교 불가'];
  const fullText = `${postData.headline} ${postData.bodyText}`;
  const foundWords = redFlags.filter(word => fullText.includes(word));

  let status: 'PASS' | 'REJECT' = 'PASS';
  let comments = '🌿 사내 4대 컴플라이언스(법적 규제, 브랜드 철학, 팩트 일치도, 유튜브 안전성)를 100% 통과했습니다. 자극적인 호객 문구 없이 브랜드의 진정성이 잘 드러납니다.';
  let revisedHeadline = postData.headline;
  let revisedBody = postData.bodyText;
  const diffList: QADiffChange[] = [];

  if (customFeedback) {
    if (customFeedback.includes('이모지') || customFeedback.includes('친근')) {
      revisedBody = `✨🫧 ${revisedBody}\n\n💬 러쉬팸의 소중한 의견을 댓글로 자유롭게 남겨주세요 🫧`;
      comments = `마케터 피드백("${customFeedback}")을 반영하여 친근한 이모지와 소통 문구를 강화했습니다.`;
    } else if (customFeedback.includes('혜택') || customFeedback.includes('할인') || customFeedback.includes('숫자')) {
      revisedHeadline = `[🔥 SPECIAL] ${revisedHeadline}`;
      revisedBody = `${revisedBody}\n\n🎁 지금 공식몰에서 시원한 여름 혜택과 사은품을 함께 만나보세요!`;
      comments = `마케터 피드백("${customFeedback}")을 반영하여 혜택 요소를 강조하였습니다.`;
    } else {
      revisedBody = `${revisedBody}\n\n(✨ 마케터 피드백 반영: "${customFeedback}")`;
      comments = `마케터 피드백("${customFeedback}")을 반영하여 초안을 자율 수정하였습니다.`;
    }
  }

  if (foundWords.length > 0) {
    status = 'REJECT';
    comments = `⚠️ 규정 위반 단어(${foundWords.join(', ')})가 감지되었습니다. 사내 가이드라인에 맞추어 과대 치료 효능 표현을 '피부 진정 및 상쾌한 휴식'으로 자율 교정(Self-Reflection) 완료하였습니다.`;
    
    foundWords.forEach(w => {
      revisedBody = revisedBody.split(w).join('피부 진정에 도움');
      revisedHeadline = revisedHeadline.split(w).join('진정 케어');
      diffList.push({
        before: w,
        after: '피부 진정에 도움',
        reason: '화장품법상 의학적 치료 표현 방지'
      });
    });
  }

  const qaReport: QAReport = {
    status: status,
    compliancePassed: foundWords.length === 0,
    forbiddenWordsFound: foundWords,
    toneScore: foundWords.length === 0 ? 98 : 88,
    strictnessLevel: strictness,
    dimensionScores: {
      legalCompliance: foundWords.length === 0 ? 99 : 82,
      brandIdentity: 96,
      factGrounding: 98,
      youtubeSafety: 99
    },
    diffChanges: diffList,
    visualPromptSafe: true,
    reviewComments: comments,
    originalDraft: postData.bodyText,
    revisedDraft: revisedBody
  };

  const revisedPostData: YouTubePostData = {
    ...postData,
    headline: revisedHeadline,
    bodyText: revisedBody,
    qaReport
  };

  return { qaReport, revisedPostData };
}

// -----------------------------------------------------------------------------------------
// 4. Human-in-the-Loop (HITL) Pinpoint Post Refiner
// -----------------------------------------------------------------------------------------
export async function refinePostWithFeedback(
  currentPost: YouTubePostData,
  feedback: string,
  apiKey?: string
): Promise<YouTubePostData> {
  if (apiKey) {
    try {
      const systemPrompt = `당신은 유튜브 마케팅 콘텐츠 전문 에디터입니다.
마케터의 피드백을 반영하여 기존 유튜브 콘텐츠의 특정 부분을 정밀 수정(Pinpoint Refinement)해 주세요.
- 기존의 좋은 부분(브랜드 톤, USP 수치, 해시태그 구조 등)은 최대한 보존하고, 마케터가 지적한 영역만 핀포인트로 개선합니다.
- 반드시 JSON 객체로 반환하세요.

JSON Schema:
{
  "headline": string,
  "bodyText": string,
  "hashtags": string[],
  "pollOptions": [ { "id": string, "text": string } ],
  "primaryImagePrompt": string
}`;

      const userPrompt = `[기존 콘텐츠]:
헤드라인: ${currentPost.headline}
본문: ${currentPost.bodyText}
해시태그: ${currentPost.hashtags.join(' ')}
${currentPost.pollOptions ? `투표 옵션: ${currentPost.pollOptions.map(p => p.text).join(' / ')}` : ''}

[마케터의 핀포인트 수정 지시]:
"${feedback}"`;

      const responseText = await callGemini(apiKey, systemPrompt, userPrompt);
      const cleaned = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleaned);

      return {
        ...currentPost,
        headline: parsed.headline || currentPost.headline,
        bodyText: parsed.bodyText || currentPost.bodyText,
        hashtags: parsed.hashtags || currentPost.hashtags,
        pollOptions: parsed.pollOptions && currentPost.pollOptions 
          ? parsed.pollOptions.map((opt: any, idx: number) => ({
              ...currentPost.pollOptions![idx],
              text: opt.text || currentPost.pollOptions![idx]?.text || ''
            }))
          : currentPost.pollOptions,
        primaryImagePrompt: parsed.primaryImagePrompt || currentPost.primaryImagePrompt
      };
    } catch (err) {
      console.warn("Gemini HITL refine error, falling back to smart local refiner:", err);
    }
  }

  // Smart Local Fallback Refiner
  let updatedHeadline = currentPost.headline;
  let updatedBody = currentPost.bodyText;

  if (feedback.includes('헤드라인') || feedback.includes('제목')) {
    updatedHeadline = `[🔥 UPDATE] ${currentPost.headline}`;
  }
  if (feedback.includes('여름') || feedback.includes('시원') || feedback.includes('쿨링')) {
    updatedBody = `🫧 [HOT SUMMER SPECIAL] 🫧\n\n${currentPost.bodyText}\n\n👉 지금 바로 시원한 여름 혜택을 만나보세요!`;
  } else if (feedback.includes('댓글') || feedback.includes('질문') || feedback.includes('의견')) {
    updatedBody = `${currentPost.bodyText}\n\n💬 러쉬팸의 솔직한 생각이 궁금해요! 아래 댓글로 자유롭게 남겨주세요 🫧`;
  } else {
    updatedBody = `${currentPost.bodyText}\n\n(✨ 마케터 피드백 반영: "${feedback}")`;
  }

  return {
    ...currentPost,
    headline: updatedHeadline,
    bodyText: updatedBody
  };
}

/**
 * 👑 Conversational CMO Director Agent (Option A: Chat-based Planning Studio)
 */
export interface DirectorChatResponse {
  replyText: string;
  suggestedChips: string[];
  extractedPlan: AgreedCampaignPlan;
  isComplete: boolean;
}

export async function chatWithDirector(
  messages: DirectorChatMessage[],
  selectedFormat: ContentFormatId,
  brandDoc: PresetBrandDoc | null,
  productImage: string | null,
  apiKey: string,
  currentPlan?: Partial<AgreedCampaignPlan>
): Promise<DirectorChatResponse> {
  const formatNames: Record<ContentFormatId, string> = {
    single_product: '단일 제품 런칭 (Single Product Launch)',
    card_news: '다중 카드뉴스 (Card News / Carousel)',
    ab_poll: 'A/B 투표 & 팬덤 서베이 (Community Poll)',
    engagement_qa: '댓글 참여형 Q&A (Engagement Q&A)'
  };

  const hasApiKey = apiKey && (apiKey.length > 10 || apiKey.startsWith('https://script.google.com'));

  if (hasApiKey) {
    try {
      const systemPrompt = `You are an elite, inspiring Chief Marketing Officer (CMO) and Creative Director specializing in YouTube Community growth and brand strategy (e.g. Lush, Olive Young, premium lifestyle & beauty).
You are having an interactive 1-on-1 conversational planning session in Korean with a brand marketer for a YouTube Community post.

Selected Format: ${formatNames[selectedFormat]}
${brandDoc ? `Integrated Brand Knowledge Grounding:\n${brandDoc.content.substring(0, 1500)}` : ''}
${productImage ? `Product Image: Reference product photo is attached and scanned.` : ''}

Rules:
1. Speak in friendly, polite, highly professional Korean (마케팅 실무자 관점의 든든하고 신뢰감 넘치는 CMO 페르소나).
2. Keep your conversational response (replyText) to 2~3 concise, high-impact sentences. Give sharp creative insight, compliment their idea, and ask the next logical strategic question.
3. Suggest 3~4 clickable quick answer chips (suggestedChips) relevant to the current question (e.g. specific copy style options, USP angles, hook hooks, or visual vibes).
4. Extract and update the Agreed Campaign Plan (extractedPlan) based on what has been discussed so far.
5. Set isComplete to true if the main topic, copy style (PAS/BAB/AIDA), and core USP/visual vibe are clear, or if the user asks to start generation.

Response MUST strictly follow this JSON schema:
{
  "replyText": "대화형 답변 및 다음 꼬리질문 (2~3문장)",
  "suggestedChips": ["선택지 1", "선택지 2", "선택지 3"],
  "extractedPlan": {
    "title": "캠페인 타이틀/주제",
    "targetAudience": "핵심 타겟층",
    "coreUSP": "핵심 소구점/효능",
    "copyStyle": "선택된 카피 스타일 (예: 📊 팩트/수치형 (Data & USP: PAS 모델))",
    "visualVibe": "비주얼 무드/썸네일 컨셉",
    "kpiGoal": "핵심 알고리즘 목표"
  },
  "isComplete": false
}`;

      const conversationHistory = messages.map(m => `[${m.sender === 'director' ? 'DIRECTOR' : 'MARKETER'}]: ${m.text}`).join('\n');
      const userPrompt = `Current Conversation History:\n${conversationHistory}\n\nLatest Current Plan State:\n${JSON.stringify(currentPlan || {})}\n\nPlease respond as the CMO Director in JSON format.`;

      const responseText = await callGemini(apiKey, systemPrompt, userPrompt);
      const cleaned = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleaned);

      return {
        replyText: parsed.replyText || "좋습니다! 기획 방향을 구체화해 나가겠습니다.",
        suggestedChips: Array.isArray(parsed.suggestedChips) && parsed.suggestedChips.length > 0 
          ? parsed.suggestedChips 
          : ["📊 팩트/수치형 (Data & USP: PAS 모델)", "🌿 감성/힐링 공감형 (Emotional Healing: BAB 모델)", "⚡ 밈/댓글 폭발형 (Meme & Engagement: AIDA 모델)"],
        extractedPlan: {
          title: parsed.extractedPlan?.title || currentPlan?.title || (messages.find(m => m.sender === 'user')?.text || '유튜브 커뮤니티 캠페인'),
          targetAudience: parsed.extractedPlan?.targetAudience || currentPlan?.targetAudience || '2030 스마트 뷰티 컨슈머',
          coreUSP: parsed.extractedPlan?.coreUSP || currentPlan?.coreUSP || '도포 즉시 쿨링 및 피부 진정',
          copyStyle: parsed.extractedPlan?.copyStyle || currentPlan?.copyStyle || '📊 팩트/수치형 (Data & USP: PAS 모델)',
          visualVibe: parsed.extractedPlan?.visualVibe || currentPlan?.visualVibe || '청량한 아이스 블루 & 물방울 스플래시',
          kpiGoal: parsed.extractedPlan?.kpiGoal || currentPlan?.kpiGoal || '🔥 CTR 클릭률 및 탐색 도달'
        },
        isComplete: Boolean(parsed.isComplete)
      };
    } catch (err) {
      console.warn("Gemini Director Chat API failed, using smart simulated fallback:", err);
    }
  }

  // Smart Simulated Fallback for Offline / Demo Mode
  return getSmartSimulatedDirectorResponse(messages, selectedFormat, currentPlan);
}

function getSmartSimulatedDirectorResponse(
  messages: DirectorChatMessage[],
  selectedFormat: ContentFormatId,
  currentPlan?: Partial<AgreedCampaignPlan>
): DirectorChatResponse {
  const userMessages = messages.filter(m => m.sender === 'user');
  const userTurnCount = userMessages.length;
  const lastUserText = userMessages[userMessages.length - 1]?.text || '';

  const initialTopic = userMessages[0]?.text || '여름철 아이스 브리즈 쿨링 수분크림 런칭';

  // Base plan accumulation
  let updatedPlan: AgreedCampaignPlan = {
    title: currentPlan?.title || initialTopic,
    targetAudience: currentPlan?.targetAudience || '2030 스마트 뷰티 컨슈머',
    coreUSP: currentPlan?.coreUSP || '도포 즉시 쿨링 & 피부 수분 진정',
    copyStyle: currentPlan?.copyStyle || '📊 팩트/수치형 (Data & USP: PAS 모델)',
    visualVibe: currentPlan?.visualVibe || '청량한 아이스 블루 & 물방울 스플래시',
    kpiGoal: currentPlan?.kpiGoal || '🔥 CTR 클릭률 및 탐색 도달'
  };

  // Turn 1: User just inputted the topic -> Director asks for Copywriting Style
  if (userTurnCount === 1) {
    updatedPlan.title = lastUserText;
    return {
      replyText: `"${lastUserText}" 기획 아이디어가 아주 좋습니다! ${selectedFormat === 'single_product' ? '단일 제품의 강렬한 임팩트를 위해' : '유튜브 커뮤니티 알고리즘 반응을 극대화하기 위해'} 이번 콘텐츠에서 가장 집중하고 싶은 **카피라이팅 스타일**은 어느 쪽인가요?`,
      suggestedChips: [
        '📊 팩트/수치형 (Data & USP: PAS 모델)',
        '🌿 감성/힐링 공감형 (Emotional Healing: BAB 모델)',
        '⚡ 밈/댓글 폭발형 (Meme & Engagement: AIDA 모델)'
      ],
      extractedPlan: updatedPlan,
      isComplete: false
    };
  }

  // Turn 2: User picked copy style or detailed topic -> Director asks for Visual / Hook mood
  if (userTurnCount === 2) {
    if (lastUserText.includes('팩트') || lastUserText.includes('PAS')) {
      updatedPlan.copyStyle = '📊 팩트/수치형 (Data & USP: PAS 모델)';
    } else if (lastUserText.includes('감성') || lastUserText.includes('힐링') || lastUserText.includes('BAB')) {
      updatedPlan.copyStyle = '🌿 감성/힐링 공감형 (Emotional Healing: BAB 모델)';
    } else if (lastUserText.includes('밈') || lastUserText.includes('댓글') || lastUserText.includes('AIDA')) {
      updatedPlan.copyStyle = '⚡ 밈/댓글 폭발형 (Meme & Engagement: AIDA 모델)';
    }

    return {
      replyText: `탁월한 선택입니다! [${updatedPlan.copyStyle.split(' (')[0]}] 스타일로 첫 3초 시선을 사로잡겠습니다. 이번 유튜브 커뮤니티 썸네일 이미지의 **비주얼 컨셉과 무드**는 어떻게 설정할까요?`,
      suggestedChips: [
        '🧊 깨끗한 얼음 & 청량한 물방울 스플래시',
        '🌿 싱그러운 민트잎 & 내추럴 보태니컬',
        '✨ 8K 스튜디오 조명 매크로 뷰티 클로즈업'
      ],
      extractedPlan: updatedPlan,
      isComplete: false
    };
  }

  // Turn 3+: Summary & Ready to Generate
  if (lastUserText.includes('얼음') || lastUserText.includes('물방울')) {
    updatedPlan.visualVibe = '🧊 깨끗한 얼음 & 청량한 물방울 스플래시';
  } else if (lastUserText.includes('민트') || lastUserText.includes('보태니컬')) {
    updatedPlan.visualVibe = '🌿 싱그러운 민트잎 & 내추럴 보태니컬';
  } else if (lastUserText.includes('스튜디오') || lastUserText.includes('조명')) {
    updatedPlan.visualVibe = '✨ 8K 스튜디오 조명 매크로 뷰티 클로즈업';
  }

  return {
    replyText: `완벽합니다! 마케터님과의 1:1 디렉팅을 통해 **핵심 기획안이 모두 확정**되었습니다. 이제 3인 에이전트(콘텐츠 매니저 & 브랜드 QA 검수자)에게 지시하여 맞춤형 초안 제작을 시작할까요?`,
    suggestedChips: [
      '⚡ 이 기획으로 3인 에이전트 제작 시작하기',
      '✏️ 카피 스타일 변경하기',
      '🔄 처음부터 다시 대화하기'
    ],
    extractedPlan: updatedPlan,
    isComplete: true
  };
}

