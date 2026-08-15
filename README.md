# 🎬 YouTube Content Agent Studio (유튜브 콘텐츠 생성 멀티 에이전트 스튜디오)

> **사내 브랜드 지식 기반의 3인 멀티 에이전트 협업으로 완성하는 고품질 유튜브 커뮤니티 마케팅 올인원 플랫폼**

[![Vercel Deployment](https://img.shields.io/badge/Vercel-Live_Demo-black?style=for-the-badge&logo=vercel)](https://marketing-agent-iceu-690.vercel.app/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-3.7_Flash-4285F4?style=for-the-badge&logo=google)](https://ai.google.dev/)
[![React](https://img.shields.io/badge/React_18-TypeScript-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)

---

## 🌐 라이브 데모 & 프로젝트 링크

* **🚀 서비스 라이브 데모**: [https://marketing-agent-iceu-690.vercel.app/](https://marketing-agent-iceu-690.vercel.app/)
* **📂 GitHub 저장소**: [https://github.com/edu690-ux/marketing-agent](https://github.com/edu690-ux/marketing-agent)
* **📑 [최종 기획서 및 학술/기술 보고서 (SERVICE_PROPOSAL.md)](./SERVICE_PROPOSAL.md)**
* **📋 [기술 구현 상세 계획서 (DEVELOPMENT_PLAN.md)](./DEVELOPMENT_PLAN.md)**
* **⚙️ [사내 Google Apps Script 연동 가이드 (GAS_DEPLOYMENT_GUIDE.md)](./GAS_DEPLOYMENT_GUIDE.md)**

---

## 🌟 핵심 기능 (Key Features)

### 1. 📚 다채널 지식 연동 (Multi-Knowledge Grounding)
- **Google Drive 실시간 연동**: 사내 GAS 프록시를 통해 드라이브 폴더/파일을 실시간 탐색하고 다중 문서를 일괄 주입.
- **내 PC 파일 직접 업로드 (Client Ingestion)**: 별도 백엔드 없이 마케터 PC의 `TXT, MD, PDF, JSON, CSV` 문서를 드래그앤드롭으로 즉시 파싱하여 지식으로 활용.
- **멀티모달 제품 사진 연동**: 실제 제품 패키징 사진을 Base64로 브라우저에서 즉시 로드.

### 2. 🤖 3인 멀티 에이전트 파이프라인 (Multi-Agent System)
1. **👑 수석 마케팅 디렉터 (CMO Orchestrator)**:
   - 1:1 대화형 인터뷰를 통해 타깃, 핵심 USP, 카피 스타일, 비주얼 톤앤매너, KPI 목표를 실시간 합의서로 정리.
2. **💬 커뮤니티 매니저 (Copywriter)**:
   - 브랜드 고유 어투 복제 및 마케팅 심리 모델(PAS 팩트형, BAB 감성형, AIDA 밈형) 기반 4대 포맷 특화 카피 작성.
3. **🕵️ 브랜드 QA 검수자 (Gatekeeper)**:
   - 식약처 법적 규제, 브랜드 철학, 팩트 정합성, 유튜브 안전성의 **4대 컴플라이언스 정밀 검수** (100점 만점) 및 **자율 교정(Self-Reflection) Diff** 제공.

### 3. 🖥️ 인간-AI 협업 UI/UX (Centered Draft & Side-by-Side Co-Pilot)
- **중앙 집중형 기획 초안**: 생성된 유튜브 커뮤니티 본문을 한눈에 확인하는 메인 뷰.
- **실시간 AI 수정 비서 대화창**: 원클릭 퀵 칩 및 대화형 프롬프트로 초안을 즉시 재작성 및 튜닝.
- **접이식 QA 리포트 아코디언**: 슬림한 점수 바 클릭 시 4대 게이지 및 교정 내역 열람.

### 4. 🎨 8K 비주얼 스튜디오 & 📱 유튜브 실전 라이브 뷰어 (WYSIWYG)
- **Nano Banana 2 Lite / Imagen 3** 고해상도 AI 렌더링 및 실제 제품 사진 합성.
- 스마트폰 모바일 프레임 ↔ 데스크톱 뷰어 실시간 전환.
- 클릭 가능한 A/B 투표 시뮬레이션, 카드뉴스 스와이프, 원클릭 카피 복사 및 **[▶️ 유튜브로 이동]** 동선 완비.

---

## 🛠️ 로컬 실행 방법 (Local Development)

```bash
# 1. 저장소 복제
git clone https://github.com/edu690-ux/marketing-agent.git
cd marketing-agent

# 2. 의존성 패키지 설치
npm install

# 3. 개발 서버 실행
npm run dev

# 4. 프로덕션 빌드
npm run build
```

---

## 🏗️ 시스템 아키텍처

```
[마케터 브리프 & 지식 연동]
  ├─ Google Drive 실시간 폴더/파일 연동 (GAS Proxy)
  ├─ 로컬 기획서 문서 업로드 (TXT/MD/PDF Client Ingestion)
  └─ 제품 사진 Base64 로드
          ↓
[Stage 2: 수석 디렉터 1:1 대화형 기획 미팅] ➔ [캠페인 합의서 Task Brief 도출]
          ↓
[Stage 3: 커뮤니티 매니저 카피 작성] ➔ [브랜드 QA 4대 컴플라이언스 검수 & Diff 교정]
          ↓
[Stage 4: Nano Banana 2 Lite 8K 비주얼 생성 & 제품 합성]
          ↓
[Stage 5: 유튜브 모바일/PC WYSIWYG 실전 뷰어 & YouTube Studio 바로가기]
```
