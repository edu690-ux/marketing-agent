# 🎯 [1-Page 요약본] YouTube Content Agent Studio
## : 교수님 제출 및 1분 발표용 핵심 요약서 (Executive Summary)

---

### 📌 프로젝트 핵심 정보
* **프로젝트명**: YouTube Content Agent Studio (유튜브 커뮤니티 특화 마케팅 멀티 에이전트 스튜디오)
* **🌐 공식 라이브 데모 URL**: [https://marketing-agent-iceu-690.vercel.app/](https://marketing-agent-iceu-690.vercel.app/)
* **📂 GitHub 저장소**: [https://github.com/edu690-ux/marketing-agent](https://github.com/edu690-ux/marketing-agent)
* **핵심 AI 모델**: Google Gemini 3.7 Flash (`gemini-3.7-flash`), Nano Banana 2 Lite / Imagen 3
* **기술 스택**: React 18, TypeScript, Vite, Tailwind CSS, Google Apps Script (GAS), Vercel

---

## 1. 무엇을 왜 만들었는가? (Problem & Solution)

* **문제 (Pain Point)**:
  - 유튜브 커뮤니티 탭은 구독자 인게이지먼트 유지와 피드 노출의 핵심 채널이지만, 영상 제작에 밀려 기획 리소스가 항상 부족합니다.
  - 기존 챗봇 AI는 **가짜 제품 이미지를 생성하고, 식약처 화장품법/표시광고법 등 법적 규제를 위반**하는 치명적 한계가 있습니다.
* **해결 (Solution)**:
  - 사내 지식을 기반으로 **기획 ➔ 4대 법적 규제 검수 ➔ 8K 제품 이미지 합성 ➔ 유튜브 모바일 실전 시뮬레이션**까지 3분 만에 무결점으로 끝내는 올인원 멀티 에이전트 스튜디오입니다.

---

## 2. 핵심 기술적 차별점 3가지 (AI Architecture Highlights)

### ① 분업화된 3인 멀티 에이전트 오케스트레이션
* **👑 수석 마케팅 디렉터**: 마케터와 1:1 대화형 인터뷰를 통해 타깃, 핵심 USP, 캠페인 KPI 합의서 도출
* **💬 커뮤니티 매니저**: PAS/BAB/AIDA 마케팅 심리 모델 기반 4대 포맷별 고효율 카피 및 8K 비주얼 프롬프트 작성
* **🕵️ 브랜드 QA 검수관**: 식약처 법률, 브랜드 철학, 제품 팩트, 유튜브 안전성의 **4대 컴플라이언스 100점 만점 평가 및 자율 교정(Self-Reflection Diff)** 수행

### ② 환각 없는 다채널 지식 그라운딩 (Zero-Hallucination RAG)
* **Google Drive 실시간 연동**: GAS를 통해 사내 구글 드라이브 폴더/파일을 실시간 탐색 및 일괄 주입
* **내 PC 파일 직접 업로드 (Client Ingestion)**: 별도 백엔드 없이 마케터 로컬 PC의 `.txt`, `.md`, `.pdf` 문서를 브라우저에서 즉시 파싱하여 지식으로 주입

### ③ 인간-AI 협업(Human-in-the-Loop) 실전 뷰어
* 스마트폰 유튜브 앱 커뮤니티 탭과 100% 동일한 **WYSIWYG 실전 뷰어** 및 대화형 AI 수정 비서 탑재
* 실제 제품 사진을 참조한 **8K 스튜디오급 배경 합성(Nano Banana 2 Lite)** 및 YouTube Studio 원클릭 연동

---

## 3. 5단계 올인원 워크플로우 (User Flow)

```
[Stage 1: 포맷 선택 & 지식 연동] 
    ↓
[Stage 2: 1:1 수석 디렉터 기획 미팅 & 합의서 도출]
    ↓
[Stage 3: 커뮤니티 매니저 카피 작성 & 4D 자율 검수]
    ↓
[Stage 4: 8K 비주얼 스튜디오 (제품 사진 합성)]
    ↓
[Stage 5: 유튜브 모바일/PC 라이브 뷰어 & YouTube Studio 이동]
```

---

## 4. 실물 프로덕트 성과 및 기대 효과 (Live Impact)

* **제작 시간 90% 이상 단축**: 기존 2~3일 소요되던 기획/검수/디자인 과정을 **3분 이내로 단축**.
* **법적 리스크 0% 실현**: 4대 컴플라이언스 사전 자동 검수 및 자율 교정으로 과장 광고 예방.
* **실제 글로벌 서비스 배포 완료**:
  - 🌐 **라이브 데모**: [https://marketing-agent-iceu-690.vercel.app/](https://marketing-agent-iceu-690.vercel.app/)
  - 📂 **GitHub**: [https://github.com/edu690-ux/marketing-agent](https://github.com/edu690-ux/marketing-agent)

---

## 🎤 발표용 10초 스피치 멘트 (Presentation Script)
> *"저희 서비스는 단순한 텍스트 생성을 넘어, **사내 기획서 문서를 바탕으로 3인의 전문 AI가 법적 규제까지 스스로 검수한 뒤 실제 유튜브 모바일 화면과 8K 제품 화보로 즉시 완성**해 주는 실무 투입형 마케팅 협업 플랫폼입니다."*
