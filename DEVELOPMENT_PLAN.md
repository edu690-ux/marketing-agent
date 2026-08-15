# 🚀 유튜브 콘텐츠 생성 에이전트 개발 계획 및 완료 보고서

본 문서는 **React 18 + Vite + TypeScript + Google Gemini 3.7 Flash**를 활용하여 유튜브 생태계에 최적화된 **유튜브 콘텐츠 생성 멀티 에이전트 시스템**의 개발 계획 및 구현 완료 내역을 정리한 문서입니다.

* **공식 서비스 라이브 URL**: [https://marketing-agent-iceu-690.vercel.app/](https://marketing-agent-iceu-690.vercel.app/)
* **공식 기획서 전문**: [SERVICE_PROPOSAL.md](./SERVICE_PROPOSAL.md)

---

## 📌 전체 아키텍처 및 데이터 흐름

```
[1단계: 시작 & 다채널 지식 연동]
  ├─ 4행 인터랙티브 카드 포맷 선택 (단일 제품 홍보 / 카드형 뉴스 / A vs B 투표 / 참여형 Q&A)
  ├─ 📁 Google Drive 실시간 폴더/파일 연동 (Google Apps Script Web App)
  ├─ 💻 내 PC 로컬 문서 연동 (TXT/MD/PDF/JSON/CSV Client Ingestion)
  ├─ 🖼️ 실제 제품 이미지 업로드 (Multimodal Vision Grounding)
  └─ ⚙️ Gemini 3.7 Flash API Key & Nano Banana 2 Lite 모델 세팅
         ↓
[2단계: 👑 수석 마케팅 디렉터 에이전트 (The Orchestrator) - 대화형 스튜디오]
  ├─ 🎯 알고리즘 1순위 KPI 목표 설정 (CTR 클릭률 / 댓글 인게이지먼트 / 구매 전환)
  ├─ 👁️ Gemini Multimodal Vision 스캔 (업로드된 용기 색상/재질/라벨 기반 역질문)
  ├─ 💬 마케터와 1:1 대화형 인터뷰 및 캠페인 방향성 정교화
  ├─ ⚡ 1초 패스트트랙 vs 🎯 1:1 심층 인터뷰 듀얼 트랙 지원
  └─ 구조화된 작업 지시서(Task Brief) 실시간 합의 도출
         ↓
[3단계: 💬 콘텐츠 매니저 & 🕵️ 브랜드 QA 검수자 - 실시간 협업 & 검수]
  ├─ 💬 콘텐츠 매니저:
  │    ├─ 📺 브랜드 유튜브 채널 톤 복제 (고유 시그니처 화법 & 이모지)
  │    ├─ 🧠 마케팅 심리 프레임워크 기반 3종 카피 생성 (PAS 팩트형 / BAB 감성형 / AIDA 밈형)
  │    └─ 🎨 스튜디오급 8K Nano Banana 2 프롬프트 정밀 튜닝
  │
  └─ 🕵️ 브랜드 QA 검수자 (Gatekeeper):
       ├─ 📊 4대 다차원 정밀 매트릭스 (①식약처 법적 규제 / ②브랜드 철학 / ③제품 팩트 / ④유튜브 안전성)
       ├─ 🔍 전/후 자율 교정(Self-Reflection) Diff 시각화
       ├─ 🎚️ 3단계 검수 엄격도 모드 (🛡️ 엄격 / ⚖️ 균형 / ⚡ 바이럴)
       └─ 💬 마케터 HITL 대화형 실시간 재교정 루프
         ↓
[4단계: 🖼️ Nano Banana 2 Lite 실시간 이미지 렌더링]
  ├─ `gemini-3.1-flash-lite-image` / `imagen-3.0-generate-002` API 실시간 생성
  ├─ 실제 제품 용기 이미지 기반 배경 합성 (Reference Grounding)
  └─ 4K 고화질 뷰어, 1-Click PNG 다운로드 및 프롬프트 복사
         ↓
[5단계: 📱 유튜브 실전 모바일/PC 라이브 뷰어 & YouTube Studio 연동]
  ├─ 모바일(스마트폰 프레임) ↔ 데스크톱 뷰어 전환
  ├─ 클릭 가능한 A/B 투표 시뮬레이터 (실시간 % 그래프 애니메이션)
  ├─ 카드뉴스 다중 이미지 스와이퍼 (1/4 등 페이지네이션)
  ├─ 📋 본문 전체 마크다운 복사 & 💾 8K 이미지 다운로드
  └─ ▶️ YouTube Studio 원클릭 바로가기 연동
```

---

## 🚀 단계별(Stage) 개발 현황

| 단계 | 주요 기능 | 개발 상태 |
| :--- | :--- | :---: |
| **Stage 1** | 디자인 시스템, 4대 포맷 카드, Google Drive 및 로컬 파일 지식 연동 | **완료 (100% ✅)** |
| **Stage 2** | 1:1 수석 디렉터 대화형 기획 미팅 & 실시간 합의서 도출 | **완료 (100% ✅)** |
| **Stage 3** | 기획 초안 센터피스, 실시간 AI 수정 비서 대화창, 접이식 브랜드 4대 QA 리포트 | **완료 (100% ✅)** |
| **Stage 4** | 8K 비주얼 스튜디오 (Nano Banana 2 Lite 생성 및 제품 사진 등록) | **완료 (100% ✅)** |
| **Stage 5** | 유튜브 WYSIWYG 모바일/PC 라이브 뷰어, 마크다운 복사, [▶️ 유튜브로 이동] | **완료 (100% ✅)** |
| **인프라** | Vercel 글로벌 배포 및 GitHub 자동 CI/CD 파이프라인 연동 | **완료 (100% ✅)** |
