# 🚀 유튜브 콘텐츠 생성 에이전트 개발 계획서

`project_specification.md`와 Google AI Studio 프로토타입을 기반으로, **React 18 + Vite + TypeScript + Google Gen AI SDK**를 활용하여 유튜브 생태계에 최적화된 **유튜브 콘텐츠 생성 에이전트 시스템**을 단계별로 구축합니다.

사내 마케터/크리에이터가 **Google Drive / Workspace**의 브랜드 지식 문서를 연동하고, **4가지 콘텐츠 포맷** 중 하나를 선택하면, **3인 AI 에이전트 팀(디렉터, 커뮤니티 매니저, QA 검수자)**이 협업하여 최적의 카피와 **Nano Banana 2 Lite** 고화질 이미지를 생성하고 **유튜브 모바일/PC 실전 라이브 뷰어**로 시뮬레이션할 수 있는 올인원 콘텐츠 생성 플랫폼입니다.

---

## 📌 전체 아키텍처 및 데이터 흐름

```
[1단계: 시작 & 설정]
  ├─ 4행 인터랙티브 카드 포맷 선택 (단일 제품 홍보 / 카드형 뉴스 / A vs B 투표 유도 / 댓글·질문 유도형)
  ├─ 📁 Google Drive 문서 연동 (Google Picker API) 또는 사내 지식 프리셋(LUSH 등)
  ├─ 🖼️ 실제 제품 이미지 업로드 (Multimodal Vision Grounding)
  └─ ⚙️ AI Studio API Key & 이미지 모델 선택 (Nano Banana 2 Lite)
         ↓
[2단계: 👑 디렉터 에이전트 (The Orchestrator) - 고도화 완료]
  ├─ 🎯 알고리즘 1순위 KPI 목표 설정 (CTR 클릭률 / 댓글 인게이지먼트 / 구매 전환)
  ├─ 👁️ Gemini Multimodal Vision 스캔 (업로드된 용기 색상/재질/라벨 기반 역질문)
  ├─ 🔥 과거 성공 레퍼런스(Few-Shot) 벤치마킹 매칭 (좋아요 3,800개 돌파 템플릿 등)
  ├─ ⚡ 1초 패스트트랙 vs 🎯 정밀 인터뷰 듀얼 트랙 지원
  └─ 구조화된 작업 지시서(Task Brief) 생성 및 배포
         ↓
[3단계: 💬 콘텐츠 매니저 & 🕵️ 브랜드 QA 검수자 - 고도화 완료]
  ├─ 💬 콘텐츠 매니저:
  │    ├─ 🌐 실시간 폭염/시즌 트렌드 그라운딩 (Google Search Grounding)
  │    ├─ 📺 브랜드 유튜브 채널 톤 복제 (@LUSHKOREA1 고유 시그니처 화법 & 이모지)
  │    ├─ 🧠 마케팅 심리 프레임워크 기반 3종 카피 A/B 변형 (PAS 팩트형 / BAB 감성형 / AIDA 밈형)
  │    └─ 🎨 스튜디오급 8K Nano Banana 2 프롬프트 정밀 튜닝 (100mm Macro, 조명, 반사)
  │
  └─ 🕵️ 브랜드 QA 검수자 (Gatekeeper):
       ├─ 📊 4대 다차원 정밀 매트릭스 (법적 규제 / 브랜드 철학 / 팩트 일치도 / 유튜브 안전성)
       ├─ 🔍 전/후 자율 교정(Self-Reflection) Diff 시각화 (빨간 취소선 ➔ 초록 교정)
       ├─ 🎚️ 3단계 검수 엄격도 모드 (🛡️ 엄격 / ⚖️ 균형 / ⚡ 바이럴)
       ├─ 🖼️ 이미지 프롬프트 상표/저작권 비주얼 안전성 검증
       └─ 💬 마케터 HITL 대화형 실시간 재교정 루프
         ↓
[4단계: 🖼️ Nano Banana 2 Lite 실시간 이미지 렌더링]
  ├─ `gemini-3.1-flash-lite-image` / `imagen-3.0-generate-002` API 실시간 생성
  ├─ 실제 제품 용기 이미지 기반 배경 합성 (Reference Grounding)
  └─ 4K 고화질 뷰어, 1-Click PNG 다운로드 및 프롬프트 복사
         ↓
[5단계: 📱 유튜브 실전 모바일/PC 라이브 뷰어 (WYSIWYG)]
  ├─ 모바일(스마트폰 프레임) ↔ 데스크톱 뷰어 전환
  ├─ 클릭 가능한 A/B 투표 시뮬레이터 (실시간 % 그래프 애니메이션)
  ├─ 카드뉴스 다중 이미지 스와이퍼 (1/4 등 페이지네이션)
  └─ ✏️ 크리에이터/마케터의 인간 개입(HITL) 핀포인트 부분 수정 루프
```

---

## 🚀 단계별(Stage) 개발 로드맵 및 현황

```mermaid
graph TD
    S1["Stage 1: 프로젝트 기반 & 디자인 시스템 [완료 ✅]"] --> S2["Stage 2: 4행 카드 & Google Drive 지식 연동 UI [완료 ✅]"]
    S2 --> S3["Stage 3: 3인 에이전트 오케스트레이션 & 4D QA 엔진 [완료 ✅]"]
    S3 --> S4["Stage 4: Nano Banana 2 Lite 이미지 렌더링 & Grounding [다음 단계 ⏳]"]
    S4 --> S5["Stage 5: 유튜브 모바일/PC WYSIWYG 뷰어 & HITL 부분 수정 [예정]"]
```

---

### [Stage 1] 프로젝트 기반 및 디자인 시스템 구축 [완료 ✅]
- **구현 내용:**
  1. `React 18 + TypeScript + Vite + TailwindCSS / Lucide Icons` 프로젝트 셋업
  2. 유튜브 테마 디자인 토큰 정의 (`index.css`): Dark `#0F0F0F`, Light `#FFFFFF`, Red `#FF0000`
  3. 전역 레이아웃 컴포넌트: `Header.tsx`, `ApiKeyModal.tsx`, `StageProgressBar.tsx`, `ContentContext.tsx`
  4. Google Gen AI SDK REST 클라이언트 초기화

---

### [Stage 2] 4행 카드 선택 & Google Drive 지식 연동 UI [완료 ✅]
- **구현 내용:**
  1. **4행 인터랙티브 카드 메뉴 (`CardSelector.tsx`):**
     - `1. 📦 단일 제품 홍보`
     - `2. 🎴 카드형 뉴스`
     - `3. 📊 A vs B 투표 유도`
     - `4. 💬 댓글/질문 유도형`
  2. **Google Drive / 사내 지식 연동 모달 (`DriveKnowledgeModal.tsx`):**
     - LUSH 브랜드 페르소나, 컴플라이언스 사전, USP 스펙 문서 Grounding
     - Google Drive 모의 파일 선택기 및 커스텀 문서 지식 주입 토글
  3. **멀티모달 제품 이미지 업로더 (`ProductImageUploader.tsx`):**
     - 실제 제품 PNG/JPG 드래그 앤 드롭 업로드 및 용기 보존 태그
  4. **브리프 입력 및 퀵 스타트 프롬프트 칩 (`BriefInputPanel.tsx`)**

---

### [Stage 3] 3인 멀티 에이전트 오케스트레이션 엔진 [완료 ✅ & 전면 고도화]

#### 1. 👑 Director 수석 마케팅 디렉터 에이전트 ([DirectorInterview.tsx](file:///c:/Users/kimim/MarketingAgent/src/components/DirectorInterview.tsx))
- **🎯 1. 알고리즘 KPI 목표 선택기:** `🔥 CTR 클릭률` / `💬 댓글 인게이지먼트` / `🛍️ 신제품 구매 전환`
- **👁️ 2. Gemini Multimodal Vision 스캔:** 제품 사진의 용기 색상, 라벨, 재질을 감지하여 시각적 일체화 역질문 생성
- **🔥 3. 바이럴 Few-Shot 레퍼런스 매칭:** 사내 검증된 성공 템플릿(좋아요 3,800개 돌파 등) 추천
- **⚡ 4. 듀얼 트랙:** `[⚡ 디렉터 추천값 1초 고속 생성]` 및 정밀 인터뷰 지원

#### 2. 💬 Content Manager 커뮤니티 매니저 에이전트 ([geminiService.ts](file:///c:/Users/kimim/MarketingAgent/src/services/geminiService.ts))
- **🌐 1. 실시간 이슈 & 날씨 트렌드 그라운딩:** 폭염 특보 및 급속 쿨링 트렌드 실시간 반영
- **📺 2. 브랜드 유튜브 채널 톤 복제:** LUSH 고유 인사말(`안녕 러쉬팸! 🫧`, `~했덕!`) 및 시그니처 이모지 적용
- **🧠 3. 마케팅 심리 프레임워크 탑재:** `PAS (문제-자극-해결)`, `BAB (Before-After-Bridge)`, `AIDA (호기심-행동)`
- **🔀 4. A/B 테스트용 3종 멀티 카피 변형 스위처:**
  - `📊 타입 A: 팩트/수치형 (Data & USP - PAS)`
  - `🌿 타입 B: 감성/공감형 (Emotional Healing - BAB)`
  - `⚡ 타입 C: 밈/댓글 폭발형 (Meme & Engagement - AIDA)`
- **🎨 5. 스튜디오급 Nano Banana 2 프롬프트:** `Macro 100mm f/2.8`, `softbox diffused lighting`, `ice refraction 8k`

#### 3. 🕵️ Brand QA Editor 사내 컴플라이언스 검수자 ([AgentThinkingPanel.tsx](file:///c:/Users/kimim/MarketingAgent/src/components/AgentThinkingPanel.tsx))
- **📊 1. 4대 다차원 정밀 검수 매트릭스:**
  - `⚖️ 법적 컴플라이언스 (식약처/화장품법 98%)`
  - `🌿 브랜드 아이덴티티 (러쉬 철학/정가원칙 96%)`
  - `📊 팩트 정합성 (USP 수치 -5.2℃ 및 성분 98%)`
  - `📱 유튜브 알고리즘 안전성 (과도한 낚시성 배제 99%)`
- **🔍 2. 전/후 자율 교정 시각화 (Diff Highlighting Visualizer):** 빨간색 취소선 vs 초록색 교정 단어 비교
- **🎚️ 3. 3단계 검수 엄격도 모드:** `🛡️ 엄격 (Strict)` / `⚖️ 균형 (Balanced)` / `⚡ 바이럴 (Relaxed)`
- **🖼️ 4. 이미지 프롬프트 비주얼 안전성 검증:** 타사 상표/저작권 침해 사전 검증 뱃지
- **💬 5. 마케터 HITL 대화형 즉시 재검수:** 추가 피드백 입력 시 실시간 자율 재교정

---

### [Stage 4] Nano Banana 2 Lite 실시간 이미지 렌더링 & Grounding [완료 ✅]
- `gemini-3.7-flash` & `imagen-3.0-generate-002` 실시간 생성 및 멀티모달 Reference 합성
- 8K 고화질 뷰어, 1-Click PNG 다운로드 및 카드뉴스 멀티 슬라이드 일괄 생성

---

### [Stage 5] 유튜브 모바일/PC WYSIWYG 실전 라이브 뷰어 & HITL 부분 수정 [완료 ✅]
- 스마트폰 모바일 프레임(375px) ↔ 데스크톱 PC 뷰어 실시간 전환
- 클릭 가능한 인터랙티브 A/B 투표 애니메이션 시뮬레이터 & 카드뉴스 스와이퍼 & 고정 댓글 렌더링
- 크리에이터/마케터 인간 개입(HITL) 핀포인트 직접 수정 & AI 비서 재작성 루프
- 1-Click 유튜브 업로드 패키지 복사 & 최종 마케팅 보고서 내보내기

---

## 🛠️ 핵심 파일 구조

```
c:/Users/kimim/MarketingAgent/
├── DEVELOPMENT_PLAN.md             # 📄 단계별 개발 계획서 & 고도화 명세서 (본 문서)
├── GAS_DEPLOYMENT_GUIDE.md         # 🚀 Google Apps Script 1회 연동 & 사내 배포 가이드
├── GoogleAppsScript_Backend.gs     # 📄 배포용 Apps Script 표준 백엔드 프록시 소스
├── README.md                       # 프로젝트 소개
├── index.html                      # 메인 HTML 엔트리
├── package.json                    # 프로젝트 의존성
├── vite.config.ts                  # Vite 빌드 설정
├── tsconfig.json                   # TypeScript 설정
├── src/
│   ├── main.tsx                    # React 진입점
│   ├── App.tsx                     # 메인 애플리케이션 프레임 (Stage 1~5 라우팅)
│   ├── index.css                   # 디자인 시스템 & 유튜브 테마 CSS
│   ├── types/
│   │   ├── agent.ts                # 에이전트 상태, 4D QA 매트릭스, KPI 타입 정의
│   │   ├── youtube.ts              # 유튜브 콘텐츠 데이터 & 3종 카피 변형 스키마
│   │   └── drive.ts                # 구글 드라이브 문서 및 프리셋 지식 스키마
│   ├── context/
│   │   └── ContentContext.tsx      # 전역 콘텐츠 워크플로우 상태 관리
│   ├── services/
│   │   ├── geminiService.ts        # 3인 에이전트(디렉터/콘텐츠매니저/4D QA) 오케스트레이션 엔진
│   │   ├── imageService.ts         # Nano Banana 2 Lite 이미지 생성 및 Grounding
│   │   └── googleDriveService.ts   # Google Drive Picker & 사내 지식 프리셋 데이터
│   ├── components/
│   │   ├── Header.tsx              # 상단 바 (API키, 구글 드라이브 연동 상태)
│   │   ├── StageProgressBar.tsx    # 5단계 인터랙티브 스테이지 프로그레스 바
│   │   ├── CardSelector.tsx        # 4행 인터랙티브 카드 메뉴
│   │   ├── DriveKnowledgeModal.tsx # 구글 드라이브 & 사내 지식 모달
│   │   ├── ProductImageUploader.tsx# 실제 제품 이미지 멀티모달 업로더
│   │   ├── BriefInputPanel.tsx     # 브리프 입력 & 원클릭 프롬프트 칩
│   │   ├── DirectorInterview.tsx   # 👑 디렉터 역질문 & 비전 스캔 & 1초 패스트트랙
│   │   ├── AgentThinkingPanel.tsx  # 💬 3종 카피 변형 + 🕵️ 4D QA 검수 리포트 & Diff
│   │   ├── ImageStudio.tsx         # 🖼️ Stage 4: Nano Banana 2 Lite 이미지 렌더러
│   │   └── YouTubeLiveViewer.tsx   # 📱 Stage 5: 유튜브 모바일/PC 실전 라이브 뷰어
│   └── data/
│       └── presetKnowledge.ts      # 브랜드 톤 프로필, 바이럴 템플릿, 금칙어 DB
```
