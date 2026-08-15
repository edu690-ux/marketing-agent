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

## 1. 기획 배경 및 문제 정의 (Background & Problem)

### 1.1 시장 배경: 유튜브 커뮤니티 탭의 알고리즘적 중요성
- 유튜브 플랫폼에서 **커뮤니티 탭(Community Post)**은 동영상 업로드 사이의 공백기 동안 구독자 인게이지먼트를 유지하고, 비구독자 피드에 노출되어 채널 유입을 극대화하는 핵심 알고리즘 채널로 부상하였습니다.
- 그러나 많은 브랜드와 크리에이터는 영상 제작에 자원이 집중되어, 커뮤니티 포스트의 전략적 기획 및 지속적 발행에 어려움을 겪고 있습니다.

### 1.2 기존 생성형 AI의 한계 (Pain Points)
1. **단순 프롬프트 입력의 한계 (환각 및 브랜드 괴리)**:
   - 일반 LLM에 단순 텍스트를 요청할 경우, 브랜드 고유의 페르소나, 어투, 제품의 실제 스펙(성분, 임상 수치 등)이 누락되거나 환각(Hallucination)이 발생합니다.
2. **법적 컴플라이언스 및 과장 광고 리스크**:
   - 뷰티, 헬스케어, 소비재 마케팅의 경우 **식약처 화장품법, 표시광고법, 타사 비방 금지** 등의 엄격한 규제가 적용되나, 기존 AI는 이를 검증하지 못합니다.
3. **분절된 작업 흐름 (Workflow Fragmentation)**:
   - 기획(텍스트 LLM) ➔ 이미지 생성(이미지 AI) ➔ 피드 시뮬레이션 ➔ 게시(유튜브 스튜디오)가 모두 분리되어 있어 마케터의 리소스가 낭비됩니다.

---

## 2. 서비스 목표 및 핵심 가치 (Goals & Core Value)

본 프로젝트는 **사내 지식(Google Drive/로컬 문서)**과 **3인 AI 멀티 에이전트 시스템**을 결합하여, 마케터가 1:1 대화만으로 사내 규정을 100% 준수한 고품질 유튜브 커뮤니티 게시물을 즉시 기획·검수·제작·시뮬레이션할 수 있는 **올인원 에이전트 스튜디오**를 구축하는 것을 목표로 합니다.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                   CORE VALUE PROPOSITION                              │
├───────────────────────┬───────────────────────────────┬────────────────────────────────┤
│   🎯 Zero-Hallucination│   🛡️ Automated 4D Compliance │   📱 WYSIWYG Live Simulation  │
│   사내 드라이브/PC 기획서 │   식약처 법률·브랜드 철학·    │   유튜브 실전 모바일/PC 뷰어   │
│   멀티 지식 그라운딩 주입 │   팩트 정합성·유튜브 안전 검수│   즉시 복사 및 원클릭 이동    │
└───────────────────────┴───────────────────────────────┴────────────────────────────────┘
```

---

## 3. 시스템 아키텍처 및 기술 스택 (System Architecture)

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

## 4. 3인 멀티 에이전트 상세 역할 설계 (Multi-Agent System)

본 플랫폼은 역할을 세분화한 **3인 AI 에이전트 협업 파이프라인**으로 작동합니다.

| 에이전트 | 페르소나 및 역할 | 핵심 기술 및 수행 작업 |
| :--- | :--- | :--- |
| **👑 1. 수석 마케팅 디렉터 (CMO)** | 캠페인 총괄 오케스트레이터 | • 마케터와 1:1 대화형 인터뷰 진행<br/>• 캠페인 KPI 목표 설정 (CTR 클릭률 / 인게이지먼트 / 전환)<br/>• 멀티모달 비전 스캔(제품 사진 색상/재질 인식)<br/>• 작업 지시서(Agreed Task Brief) 실시간 합의 도출 |
| **💬 2. 커뮤니티 매니저 (Writer)** | 유튜브 전문 카피라이터 | • 브랜드 고유의 유튜브 보이스 및 시그니처 화법 복제<br/>• 마케팅 심리 프레임워크 기반 3종 카피 생성 (PAS 팩트형 / BAB 감성형 / AIDA 밈형)<br/>• 4대 포맷(단일 제품/카드뉴스/투표/Q&A) 구조화<br/>• 8K 스튜디오급 비주얼 프롬프트 생성 |
| **🕵️ 3. 브랜드 QA 검수자 (Gatekeeper)** | 사내 컴플라이언스 심의관 | • **4대 다차원 검수 매트릭스** 실시간 평가 (100점 만점)<br/>  ① 식약처 화장품법 & 법적 규제 준수<br/>  ② 브랜드 철학 & 에토스 일치도<br/>  ③ 제품 스펙 & 팩트 정합성<br/>  ④ 유튜브 커뮤니티 가이드라인 안전성<br/>• **Self-Reflection 자율 교정 Diff 시각화**<br/>• 3단계 엄격도 조절 (🛡️ 엄격 / ⚖️ 균형 / ⚡ 바이럴) |

---

## 5. 5단계 인터랙션 워크플로우 (User Interaction Workflow)

```
[Stage 1: 포맷 & 지식 연동] ➔ [Stage 2: 1:1 디렉터 기획 미팅] ➔ [Stage 3: 초안 & 실시간 AI 검수] ➔ [Stage 4: 비주얼 스튜디오] ➔ [Stage 5: 유튜브 라이브 뷰어]
```

### 1️⃣ Stage 1: 포맷 선택 & 다채널 지식 연동
- **4대 콘텐츠 포맷**: 📦 단일 제품 홍보, 🎴 카드형 뉴스, 📊 A vs B 투표 유도, 💬 참여형 Q&A.
- **다채널 지식 연동 모달**:
  - **Google Drive 연동**: 사내 GAS URL을 통해 드라이브 내 폴더/파일을 실시간 탐색 및 일괄 주입.
  - **내 PC 파일 직접 업로드 (신규)**: 드래그앤드롭으로 로컬 PC의 `.txt`, `.md`, `.pdf` 문서를 브라우저에서 즉시 파싱하여 AI 지식으로 주입.
- **실제 제품 사진 등록**: Base64 멀티모달 이미지 연동.

### 2️⃣ Stage 2: 1:1 대화형 수석 마케팅 디렉터 기획 미팅
- 사용자가 핵심 키워드나 제품 특징을 입력하면, 디렉터 에이전트가 역질문을 던지며 캠페인 방향성을 정교화.
- 타깃층, 핵심 USP, 카피 스타일, 비주얼 톤앤매너, KPI가 정리된 **캠페인 기획 합의서(Agreed Plan)**가 우측 패널에 실시간으로 완성됨.

### 3️⃣ Stage 3: 기획 초안 센터피스 & 사이드바이사이드 AI 수정·검수
- **좌측 메인 (7열)**: 생성된 **유튜브 커뮤니티 기획 초안**을 중앙에 집중 배치하여 가독성 극대화.
- **우측 사이드 (5열)**:
  - **AI 수정 비서 대화창**: 원클릭 퀵 칩 또는 자연어 피드백을 통해 초안을 실시간 즉시 재작성.
  - **브랜드 QA 4대 검수 리포트 (접이식 아코디언)**: 슬림한 종합 점수 바 클릭 시 4대 게이지 바 및 자율 교정 Diff 내역 표시.
  - **초안 확정 CTA 카드**: 다음 단계 원클릭 이동.

### 4️⃣ Stage 4: 8K 비주얼 스튜디오 (AI 생성 및 제품 합성)
- Nano Banana 2 Lite / Imagen 3 모델을 통한 8K급 고해상도 비주얼 렌더링.
- 실제 등록된 제품 사진과의 합성 및 프롬프트 커스텀 튜닝 지원.

### 5️⃣ Stage 5: 유튜브 커뮤니티 실전 라이브 뷰어 & 배포
- 모바일(스마트폰 프레임) 및 데스크톱 유튜브 피드 실시간 WYSIWYG 뷰어.
- 인터랙티브 투표 시뮬레이션 (% 애니메이션) 및 카드뉴스 스와이프 미리보기.
- 텍스트 전체 복사, 고화질 이미지 다운로드, **[▶️ 유튜브로 이동]** 원클릭 연동.

---

## 6. 기대 효과 및 학술적/실무적 의의 (Expected Impact)

1. **콘텐츠 제작 생산성 극대화 (90% 이상 시간 단축)**:
   - 기획부터 카피 작성, 컴플라이언스 검수, 비주얼 생성, 유튜브 게시까지 소요되던 시간을 2~3일에서 **3분 이내**로 단축.
2. **법적 리스크 및 환각 제로화**:
   - 4대 컴플라이언스 자동 검수 및 사내 지식 그라운딩을 통해 허위/과장 광고 및 브랜드 이미지 훼손을 사전에 100% 방지.
3. **인간-AI 협업(HITL: Human-in-the-Loop)의 완성**:
   - AI가 일방적으로 결과를 내놓는 것이 아닌, 기획 단계(Stage 2)와 수정 단계(Stage 3, 5)에서 마케터가 실시간으로 개입하여 최적의 결과물을 함께 완성하는 인터랙션 모델 제시.
4. **엔터프라이즈 확장성**:
   - 서버리스 및 클라이언트 사이드 아키텍처로 인프라 비용 제로, 사내 Google Workspace와의 유연한 연동 구조 확보.

---

## 7. 시스템 시연 및 링크

* **🌐 서비스 실시간 체험**: [https://marketing-agent-iceu-690.vercel.app/](https://marketing-agent-iceu-690.vercel.app/)
* **💻 소스 코드 저장소**: [https://github.com/edu690-ux/marketing-agent](https://github.com/edu690-ux/marketing-agent)
* **🎬 기술 스택**: Google Gemini 3.7 Flash, React 18, TypeScript, Vite, Tailwind CSS, Vercel
