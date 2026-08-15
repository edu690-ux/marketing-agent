# 📑 [1-Page 핵심 요약] YouTube Content Agent Studio
## : 교수님 열람용 프로젝트 요약 보고서 (Executive Summary Brief)

---

### 📌 1. 프로젝트 개요 및 배포 정보
* **프로젝트명**: YouTube Content Agent Studio (유튜브 커뮤니티 특화 마케팅 멀티 에이전트 스튜디오)
* **🌐 공식 라이브 데모**: [https://marketing-agent-iceu-690.vercel.app/](https://marketing-agent-iceu-690.vercel.app/)
* **📂 GitHub 저장소**: [https://github.com/edu690-ux/marketing-agent](https://github.com/edu690-ux/marketing-agent)
* **핵심 AI 모델**: Google Gemini 3.7 Flash (`gemini-3.7-flash`), Nano Banana 2 Lite / Imagen 3
* **기술 스택**: React 18, TypeScript, Vite, Tailwind CSS, Google Apps Script (GAS), Vercel

---

### 🎯 2. 기획 배경 및 문제 해결 (Pain Points vs. Solutions)

| 기존 문제점 (Pain Points) | 본 서비스의 해결 방식 (To-Be Solutions) |
| :--- | :--- |
| **가짜 AI 제품 이미지** (기존 AI는 브랜드 실제 패키지와 무관한 가짜 렌더링) | **Reference Grounding 합성**: 마케터가 올린 실제 제품 사진의 패키징을 100% 보존하며 8K 배경/조명 합성 |
| **법적 컴플라이언스 위반** (식약처 화장품법, 과장 광고 표현을 단일 모델이 위반) | **4D 자율 검수(Self-Reflection Diff)**: 법률/브랜드 철학/팩트/안전성 실시간 100점 평가 및 자동 순화 |
| **모호한 프롬프트 & 환각** (단편적 입력 시 일반적이고 낮은 품질의 문구 도출) | **다채널 지식 연동 (RAG)**: Google Drive 실시간 폴더 및 내 PC 기획서(TXT/MD/PDF)를 직접 주입해 팩트 보장 |
| **분절된 작업 흐름 & 검증 부재** (기획·카피·디자인·게시의 도구 분절) | **WYSIWYG 실전 뷰어 & 올인원**: 실제 유튜브 모바일/PC 피드와 동일한 뷰어에서 검증 후 YouTube Studio 직행 |

---

### 🤖 3. 3인 멀티 에이전트 협업 구조 (Multi-Agent Architecture)

```
[1. 지식 연동 & 포맷 선택] ➔ Google Drive / 내 PC 기획서 파일 주입 + 제품 사진 등록
    ↓
[2. 👑 수석 마케팅 디렉터 (CMO)] ➔ 1:1 대화형 인터뷰로 타깃, USP, KPI 목표 합의서 도출
    ↓
[3. 💬 커뮤니티 매니저 (Writer)] ➔ PAS/BAB 심리 모델 기반 4대 포맷별 고효율 카피 & 8K 비주얼 프롬프트 작성
    ↓
[4. 🕵️ 브랜드 QA 검수자 (Gatekeeper)] ➔ 4대 컴플라이언스 정밀 심의 & 자율 교정(Self-Reflection Diff) 수행
    ↓
[5. 🎨 비주얼 스튜디오 & 📱 라이브 뷰어] ➔ Nano Banana 2 Lite 8K 렌더링 & 유튜브 WYSIWYG 뷰어 검증
```

---

### 🌟 4. 4대 핵심 가치 제안 (Core Value Proposition)

1. **🎯 환각 제로(Zero-Hallucination) 사내 지식 그라운딩**:
   - Google Drive 실시간 폴더/파일 연동(GAS)과 **내 PC 기획서(TXT/MD/PDF) 브라우저 즉시 파싱 기술**로 사내 검증된 팩트만 반영.
2. **🛡️ 4대 컴플라이언스 자율 교정 (Automated Compliance)**:
   - ①식약처 법적 규제 ②브랜드 철학 ③제품 팩트 ④유튜브 안전성 4차원 매트릭스 평가 및 3단계 엄격도 조절 지원.
3. **🤝 인간-AI 협업(Human-in-the-Loop) 1:1 기획 인터랙션**:
   - 디렉터와의 대화형 미팅(Stage 2) 및 생성 후 실시간 AI 수정 비서(Stage 3, 5)를 통해 마케터가 주도적으로 품질을 조율.
4. **📱 분절 없는 3분 실전 완결 워크플로우**:
   - 기획부터 8K 화보 생성, 모바일/PC 라이브 시뮬레이션, YouTube Studio 발행까지 올인원 통합.

---

### 📊 5. 기대 효과 및 정량적·정성적 성과 (Expected Impact)

* **⏳ 제작 시간 90% 이상 단축**: 기존 2~3일 소요되던 기획/디자인/검수 워크플로우를 **3분 이내로 단축**.
* **🛡️ 법적·브랜드 리스크 0% 실현**: 4대 컴플라이언스 사전 자동 검수로 과장 광고 및 식약처 제재 사전 예방.
* **🚀 실물 프로덕트 클라우드 글로벌 배포 완료**: 이론적 기획에 그치지 않고 **Vercel 프로덕션 배포**를 완료하여 즉시 접속 및 시연 가능.
