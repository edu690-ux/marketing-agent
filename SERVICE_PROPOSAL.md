# 📑 [최종 기획서] YouTube Content Agent Studio
## : 유튜브 커뮤니티 특화 3인 멀티 에이전트 마케팅 협업 플랫폼

---

### 📌 프로젝트 정보 요약
* **프로젝트명**: YouTube Content Agent Studio (유튜브 콘텐츠 생성 멀티 에이전트 스튜디오)
* **공식 배포 URL**: [https://marketing-agent-iceu-690.vercel.app/](https://marketing-agent-iceu-690.vercel.app/)
* **GitHub Repository**: [https://github.com/edu690-ux/marketing-agent](https://github.com/edu690-ux/marketing-agent)
* **핵심 AI 모델**: Google Gemini 3.7 Flash (`gemini-3.7-flash`), Imagen 3 / Nano Banana 2 Lite
* **주요 기술 스택**: React 18, TypeScript, Vite, Tailwind CSS, Google Apps Script (GAS), Vercel

---

## 1. 문제 정의 (Problem Definition)

### 1.1 현황 및 배경 (As-Is)
- 유튜브 커뮤니티 탭은 영상 제작 공백기 동안 구독자 인게이지먼트를 유지하고 채널 피드 노출을 극대화하는 핵심 채널입니다.
- 그러나 마케터가 일반 LLM 챗봇을 활용할 경우 브랜드 맥락과 다른 모호한 문구만 도출되며, 실제 제품이 아닌 가짜 AI 이미지가 생성되거나 사전 검증이 불가능하여 실무 즉시 투입에 한계가 존재합니다.

### 1.2 핵심 문제점 (Pain Points)
1. **가짜 AI 제품 이미지 문제**: 브랜드의 실제 제품 패키지와 완전히 다른 가상의 이미지만 렌더링되어 실무 에셋으로 활용 불가.
2. **사전 검증 뷰어의 부재**: 줄바꿈이나 투표 선택지가 실제 모바일 유튜브 화면에서 어떻게 보일지 사전 검증 불가.
3. **불명확한 브리프 시 품질 하락**: 단편적인 프롬프트만으로는 브랜드 특성과 소구점을 살리지 못함.
4. **엄격한 법적 컴플라이언스 위반 리스크**: 식약처 화장품법, 표시광고법, 과장 광고 표현(`100% 보장` 등) 필터링 리소스 발생.

### 1.3 해결 목표 (To-Be)
- **실제 제품 이미지 합성 (Reference Grounding)**: 실제 제품 패키지를 유지한 맞춤형 8K 배경 합성.
- **유튜브 모바일/PC 라이브 뷰어**: 실제 유튜브 커뮤니티 탭과 100% 동일한 WYSIWYG 시뮬레이터 제공.
- **4행 카드 포맷 인터페이스**: 목적별 최적화된 포맷 제공.
- **역질문 인터뷰 기반 아이디어 구체화**: 수석 디렉터의 1:1 대화형 미팅.
- **4D 자동 자율 검수**: 4대 컴플라이언스 실시간 평가 및 Self-Reflection Diff 교정.

---

## 2. 사용자와 상황 (Who & When)
- **사용자**: 기업 마케팅 실무자 (콘텐츠/퍼포먼스 마케터, 브랜드 매니저, 1인 크리에이터)
- **상황**: 신제품 출시, 프로모션 기획, 팬덤 소통 등 유튜브 커뮤니티 콘텐츠를 빠르고 안전하게 기획·발행해야 할 때.
- **마음가짐**: 사내 규정과 제품 진정성을 100% 지키며, 실전 모바일 뷰어 검증을 거친 고품질 콘텐츠를 3분 만에 도출하고 싶어 함.

---

## 3. 핵심 가치 제안 (Core Value Proposition)

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                   CORE VALUE PROPOSITION                              │
├───────────────────────┬───────────────────────────────┬────────────────────────────────┤
│   🎯 Zero-Hallucination│   🛡️ Automated 4D Compliance │   📱 WYSIWYG Live Simulation  │
│   사내 드라이브/PC 기획서 │   식약처 법률·브랜드 철학·    │   유튜브 실전 모바일/PC 뷰어   │
│   멀티 지식 그라운딩 주입 │   팩트 정합성·유튜브 안전 검수│   즉시 복사 및 원클릭 이동    │
└───────────────────────┴───────────────────────────────┴────────────────────────────────┘
```

1. **🎯 환각 없는 사내 지식 그라운딩 (Zero-Hallucination RAG):**
   - 사내 Google Drive 및 마케터 PC의 로컬 기획서(TXT/MD/PDF)를 브라우저에서 직접 주입하여, 검증된 팩트와 브랜드 페르소나만을 100% 반영한 무결점 콘텐츠 생성.
2. **🛡️ 법적 리스크를 0%로 만드는 4D 자율 검수 (Automated Compliance):**
   - 브랜드 QA 게이트키퍼가 ①식약처 법적 규제, ②브랜드 철학, ③팩트 정합성, ④유튜브 안전성을 실시간 심의하고, 위반 문구를 스스로 안전하게 고쳐주는 자율 교정(Self-Reflection Diff) 수행.
3. **🤝 3인 멀티 에이전트 전문 분업 & 인간 협업 (Human-in-the-Loop):**
   - 수석 디렉터(1:1 기획) ➔ 커뮤니티 매니저(카피/비주얼) ➔ 브랜드 검수자(심의)로 이어지는 전문 분업 및 마케터 실시간 조율 파이프라인.
4. **📱 분절 없는 올인원 실전 워크플로우 (Seamless Production):**
   - 8K 제품 배경 합성, 유튜브 모바일/PC WYSIWYG 실전 뷰어, YouTube Studio 원클릭 이동까지 단일 플랫폼에서 완성하여 **콘텐츠 기획·발행 시간 90% 이상 단축(3분 완성)**.

---

## 4. 3인 멀티 에이전트 상세 역할 설계 (Multi-Agent System)

| 에이전트 | 페르소나 및 역할 | 핵심 기술 및 수행 작업 |
| :--- | :--- | :--- |
| **👑 1. 수석 마케팅 디렉터 (CMO)** | 캠페인 총괄 오케스트레이터 | • 마케터와 1:1 대화형 인터뷰 진행<br/>• 캠페인 KPI 목표 설정 (CTR / 인게이지먼트 / 전환)<br/>• 제품 사진 색상/재질 인식 비전 스캔<br/>• 작업 지시서(Agreed Task Brief) 실시간 합의 도출 |
| **💬 2. 커뮤니티 매니저 (Writer)** | 유튜브 전문 카피라이터 | • 브랜드 고유의 유튜브 보이스 및 시그니처 화법 복제<br/>• 심리 프레임워크 기반 3종 카피 생성 (PAS 팩트형 / BAB 감성형 / AIDA 밈형)<br/>• 4대 포맷(단일 제품/카드뉴스/투표/Q&A) 구조화<br/>• 8K 스튜디오급 비주얼 프롬프트 생성 |
| **🕵️ 3. 브랜드 QA 검수자 (Gatekeeper)** | 사내 컴플라이언스 심의관 | • **4대 다차원 검수 매트릭스** 실시간 평가 (100점 만점)<br/>  ① 식약처 화장품법 & 법적 규제 준수<br/>  ② 브랜드 철학 & 에토스 일치도<br/>  ③ 제품 스펙 & 팩트 정합성<br/>  ④ 유튜브 커뮤니티 가이드라인 안전성<br/>• **Self-Reflection 자율 교정 Diff 시각화**<br/>• 3단계 엄격도 조절 (🛡️ 엄격 / ⚖️ 균형 / ⚡ 바이럴) |

---

## 5. 시스템 아키텍처 및 5단계 워크플로우

```mermaid
graph TD
    User["👤 마케터 / 크리에이터"] --> UI["🖥️ React 18 + Vite SPA Frontend"]
    
    subgraph KnowledgeLayer ["📚 다채널 지식 연동 계층 (Knowledge Grounding)"]
        GDrive["📁 Google Drive (GAS Web App Proxy)"]
        LocalFile["💻 내 PC 로컬 문서 (TXT/MD/PDF Client Ingestion)"]
        Preset["📄 사내 브랜드 사전/가이드라인 프리셋"]
    end
    
    UI <--> KnowledgeLayer
    
    subgraph MultiAgentCore ["🤖 3인 멀티 에이전트 오케스트레이션 코어"]
        Director["👑 1. 수석 마케팅 디렉터 (CMO)<br/>대화형 미팅 / KPI 수립 / Task Brief 합의서"]
        Writer["💬 2. 유튜브 커뮤니티 매니저<br/>PAS·BAB 마케팅 카피 / 8K 비주얼 프롬프트"]
        QA["🕵️ 3. 브랜드 QA 게이트키퍼<br/>4대 다차원 검수 / 자율 교정 Diff / 엄격도 조절"]
    end
    
    KnowledgeLayer --> MultiAgentCore
    MultiAgentCore --> Gemini["⚡ Google Gemini 3.7 Flash API"]
    MultiAgentCore --> Imagen["🎨 Nano Banana 2 Lite / Imagen 3 API"]
    
    subgraph OutputLayer ["📱 프로덕션 렌더링 & 배포 계층"]
        LiveViewer["📺 유튜브 WYSIWYG 라이브 시뮬레이터"]
        YouTubeStudio["▶️ YouTube Studio 직접 이동"]
        VercelCDN["🌐 Vercel Global Edge CDN"]
    end
    
    Gemini --> OutputLayer
    Imagen --> OutputLayer
    UI --> VercelCDN
```

---

## 6. 시스템 시연 및 링크

* **🌐 서비스 실시간 체험**: [https://marketing-agent-iceu-690.vercel.app/](https://marketing-agent-iceu-690.vercel.app/)
* **💻 소스 코드 저장소**: [https://github.com/edu690-ux/marketing-agent](https://github.com/edu690-ux/marketing-agent)
* **🎬 기술 스택**: Google Gemini 3.7 Flash, React 18, TypeScript, Vite, Tailwind CSS, Vercel
