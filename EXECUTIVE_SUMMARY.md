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

### 🛠️ 5. 어려웠던 점 및 문제 해결 과정 (Challenges & Problem Solving)

* **① [기획 범위 조정] 숏폼 영상 제작 ➔ 유튜브 커뮤니티 올인원 에이전트로의 범위 최적화**
  - **어려웠던 점**: 초기 기획은 숏폼(Shorts) 영상 자동 생성 에이전트였으나, 비디오 생성 AI의 **막대한 API 비용, 긴 렌더링 지연 시간(Latency), 토큰 한도 제약**으로 인해 실시간 대화형 서비스 적용에 인프라 한계 봉착.
  - **해결 과정**: 영상 못지않게 구독자 인게이지먼트와 피드 도달률이 높으면서 실시간 인터랙션이 가능한 **'유튜브 커뮤니티 탭' 마케팅 에이전트로 서비스 범위를 재설정**하여 실무 유용성과 응답 속도를 극대화함.

* **② [비주얼 생성] 경량 이미지 모델(Nano Banana)의 API 한도 및 퀄리티 편차 극복**
  - **어려웠던 점**: Nano Banana 2 Lite(`gemini-3.1-flash-lite-image`) 연동 시 **무료/경량 API의 호출 한도(Rate Limit)와 해상도 표현력 한계**로 인해 상용 화보 수준의 일관된 제품 퀄리티 유지에 어려움 발생.
  - **해결 과정**: 8K 정밀 프롬프트 튜닝과 함께, AI 생성 이미지를 넘어 마케터가 보유한 **실제 고화질 제품 사진을 직접 등록·합성**하거나 **텍스트 전용 모드**로 유연하게 전환할 수 있는 **하이브리드 비주얼 선택권(HITL UX)**을 구현하여 품질 리스크를 완벽히 헷지함.

* **③ [배포 및 연동] YouTube API 보안·할당량 장벽 및 오발행 리스크 방지**
  - **어려웠던 점**: 유튜브 커뮤니티 자동 업로드는 **YouTube Data API v3의 엄격한 권한 심사(OAuth 2.0 Scope), 앱 인증 장벽, 일일 할당량(Quota) 비용**이 크며, 마케터의 최종 검토 없는 완전 자동 배포는 **브랜드 오발행 위험**을 초래함.
  - **해결 과정**: 실제 모바일/PC 화면과 100% 동일한 **WYSIWYG 라이브 뷰어로 사전 검증**을 거친 후, `[📋 본문 복사]`와 `[▶️ 유튜브 스튜디오로 이동]`을 통해 **단 5초 만에 안전하고 무마찰로 발행할 수 있는 인간-AI 협업 워크플로우**를 완성함.

---

### 📊 6. 기대 효과 및 정량적·정성적 성과 (Expected Impact)

* **⏳ 제작 시간 90% 이상 단축**: 기존 2~3일 소요되던 기획/디자인/검수 워크플로우를 **3분 이내로 단축**.
* **🛡️ 법적·브랜드 리스크 0% 실현**: 4대 컴플라이언스 사전 자동 검수로 과장 광고 및 식약처 제재 사전 예방.
* **🚀 실물 프로덕트 클라우드 글로벌 배포 완료**: 이론적 기획에 그치지 않고 **Vercel 프로덕션 배포**를 완료하여 즉시 접속 및 시연 가능.
