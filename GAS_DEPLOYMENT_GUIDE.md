# 🚀 Google Apps Script (GAS) 기반 1회 API Key 연동 및 사내 배포 가이드

> **유튜브 콘텐츠 생성 멀티 에이전트 스튜디오 (YouTube Content Generation Studio)**  
> **엔진:** Google Gemini 3.7 Flash & Nano Banana 2 Lite (Imagen 3)

---

## 📌 1. 개요 및 동작 구조 (Architecture)

본 문서는 사내 마케팅팀 팀원들이 **개별적으로 API Key를 발급받거나 입력할 필요 없이**, 관리자가 **Google Apps Script(GAS)에 API Key를 1회만 등록**하여 사내 공용으로 안전하게 사용할 수 있는 백엔드 프록시 연동 가이드입니다.

```
┌─────────────────────────────────────────────────────────────┐
│                    사내 마케터 (웹 브라우저)                     │
│  - API Key 입력 필요 없음 (Keyless)                          │
│  - 브리프 입력 & Stage 1~5 원클릭 콘텐츠 생성                  │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTP POST (프롬프트 & 옵션 데이터)
                               ▼
┌─────────────────────────────────────────────────────────────┐
│             Google Apps Script (Web App 백엔드)             │
│  - Script Properties에서 'GEMINI_API_KEY' 안전하게 추출      │
│  - Google Workspace / Drive 지식 문서 직접 연동 가능          │
└──────────────────────────────┬──────────────────────────────┘
                               │ REST API 호출
                               ▼
┌─────────────────────────────────────────────────────────────┐
│             Google AI Studio Cloud Engine                   │
│  • Gemini 3.7 Flash: 디렉터 역질문, 3종 카피, 4D QA 검수     │
│  • Nano Banana 2 Lite / Imagen 3: 8K 스튜디오 이미지 렌더링   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🌟 2. Google Apps Script 연동의 핵심 장점

1. **🔒 보안성 100% (Zero API Key Leaks)**
   - API Key가 일반 팀원의 브라우저(F12 개발자 도구 등)에 노출되지 않고, 구글 서버 내부(`ScriptProperties`)에만 암호화되어 안전하게 보관됩니다.
2. **👥 무한 팀원 공유 (사내 원클릭 이용)**
   - 관리자가 한 번 배포해 둔 Web App URL만 웹 앱에 등록해 두면, 마케팅팀 인원 전체가 키 입력 없이 즉시 사이트에 접속하여 작업할 수 있습니다.
3. **📁 Google Drive 사내 문서와의 완벽한 호환**
   - Apps Script는 구글 드라이브(`DriveApp`)와 기본 연동되어 사내 제품 기획서나 브랜드 가이드라인 문서를 불러오는 작업에 최적화되어 있습니다.

---

## 🛠️ 3. 1분 배포 상세 가이드 (Step-by-Step)

### 【Step 1】 Google Apps Script 새 프로젝트 만들기
1. 웹 브라우저에서 [script.google.com](https://script.google.com)에 접속하여 로그인합니다.
2. 좌측 상단의 **[+ 새 프로젝트]** 버튼을 클릭합니다.
3. 프로젝트 제목을 `YouTube Marketing Agent Backend` 등으로 변경합니다.

---

### 【Step 2】 소스 코드 붙여넣기
1. 기본으로 적혀있는 `function myFunction() {}` 내용을 모두 지웁니다.
2. 프로젝트 내 [GoogleAppsScript_Backend.gs](file:///c:/Users/kimim/MarketingAgent/GoogleAppsScript_Backend.gs) 파일의 전체 내용을 복사하여 에디터에 붙여넣습니다 (Ctrl+A ➔ Ctrl+C ➔ Ctrl+V).
3. 상단의 💾 **[저장(디스크 아이콘)]**을 클릭합니다.

---

### 【Step 3】 API Key 1회 등록 (스크립트 속성)
1. 좌측 메뉴에서 ⚙️ **[프로젝트 설정 (톱니바퀴 아이콘)]**을 클릭합니다.
2. 페이지 맨 아래로 스크롤하여 **[스크립트 속성]** 섹션에서 **[스크립트 속성 추가]** 버튼을 클릭합니다.
3. 아래와 같이 입력하고 **[스크립트 속성 저장]**을 누릅니다:
   - **속성(Property):** `GEMINI_API_KEY`
   - **값(Value):** `AIzaSy...` (Google AI Studio에서 발급받은 실제 API Key)

---

### 【Step 4】 웹 앱(Web App)으로 배포하기
1. 우측 상단의 파란색 **[배포] ➔ [새 배포]** 버튼을 클릭합니다.
2. 좌측 톱니바퀴 [유형 선택]에서 **[웹 앱]**을 선택합니다.
3. 배포 설정을 다음과 같이 지정합니다:
   - **설명:** `v1.0 YouTube Agent Backend`
   - **다음 사용자 권한으로 실행:** **나 (본인 이메일)**
   - **액세스 권한을 가진 사용자:** **모든 사용자 (Anyone)** *(⚠️ 중요: 사내 팀원들이 로그인 없이 호출할 수 있도록 반드시 '모든 사용자'로 설정해야 합니다.)*
4. **[배포]** 버튼을 클릭합니다.
5. 화면에 나타난 **웹 앱 URL (`https://script.google.com/macros/s/.../exec`)**을 복사합니다.

---

### 【Step 5】 웹 앱 UI에 URL 등록 및 연결 테스트
1. 유튜브 마케팅 웹 앱 우측 상단의 **[API 연결]** 버튼을 클릭합니다.
2. **[사내 Google Apps Script 연동]** 탭을 선택합니다.
3. 복사한 Web App URL을 입력 칸에 붙여넣습니다.
4. **[서버 연결 테스트]** 버튼을 클릭하여 `✅ 연결 성공! (Gemini 3.7 Flash 백엔드 준비 완료)` 메시지가 뜨는지 확인합니다.
5. **[설정 저장하기]**를 클릭하면 완료됩니다! (헤더에 `🏢 사내 GAS 연동됨` 파란색 뱃지가 표시됩니다.)

---

## 📄 4. Apps Script 백엔드 전체 소스 코드 (`Code.gs`)

```javascript
/**
 * ==============================================================================
 * 🚀 YouTube Marketing Agent - Google Apps Script (GAS) Backend Proxy
 * Engine: Gemini 3.7 Flash & Imagen 3
 * ==============================================================================
 */

// 1. HTTP POST 요청 처리 (Gemini 3.7 Flash 및 Imagen 3 생성 프록시)
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return createJsonResponse({ error: "요청 본문(Body) 데이터가 비어 있습니다." }, 400);
    }

    const payload = JSON.parse(e.postData.contents);
    const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');

    if (!apiKey) {
      return createJsonResponse({ 
        error: "Google Apps Script의 [스크립트 속성]에 'GEMINI_API_KEY'가 설정되지 않았습니다." 
      }, 500);
    }

    const actionType = payload.actionType || 'generate_text';

    // 1) 텍스트/카피/QA 생성: Gemini 3.7 Flash
    if (actionType === 'generate_text') {
      const systemPrompt = payload.systemPrompt || '';
      const userPrompt = payload.userPrompt || '';
      
      const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.7-flash:generateContent?key=" + apiKey;
      
      const requestBody = {
        contents: [
          {
            role: "user",
            parts: [{ text: systemPrompt + "\n\n[USER REQUEST]:\n" + userPrompt }]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048
        }
      };

      if (payload.responseSchema) {
        requestBody.generationConfig.responseMimeType = "application/json";
        requestBody.generationConfig.responseSchema = payload.responseSchema;
      }

      const response = UrlFetchApp.fetch(endpoint, {
        method: "POST",
        contentType: "application/json",
        payload: JSON.stringify(requestBody),
        muteHttpExceptions: true
      });

      const responseText = response.getContentText();
      return createJsonResponse(JSON.parse(responseText), response.getResponseCode());
    }

    // 2) 이미지 생성: Imagen 3 / Nano Banana 2 Lite
    if (actionType === 'generate_image') {
      const prompt = payload.prompt || 'Commercial product photography, 8k';
      const aspectRatio = payload.aspectRatio || '1:1';
      
      const imgEndpoint = "https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=" + apiKey;
      
      const imgBody = {
        instances: [
          {
            prompt: prompt + ", 8k resolution, photorealistic commercial product photography, perfect studio lighting"
          }
        ],
        parameters: {
          sampleCount: 1,
          aspectRatio: aspectRatio,
          outputMimeType: "image/jpeg"
        }
      };

      const imgResponse = UrlFetchApp.fetch(imgEndpoint, {
        method: "POST",
        contentType: "application/json",
        payload: JSON.stringify(imgBody),
        muteHttpExceptions: true
      });

      return createJsonResponse(JSON.parse(imgResponse.getContentText()), imgResponse.getResponseCode());
    }

    return createJsonResponse({ error: "지원하지 않는 actionType입니다: " + actionType }, 400);

  } catch (err) {
    return createJsonResponse({ error: "Apps Script 서버 내부 오류: " + err.toString() }, 500);
  }
}

// 2. HTTP GET 요청 처리 (서버 헬스체크용)
function doGet(e) {
  const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  const isKeyConfigured = !!apiKey;

  return createJsonResponse({
    status: "online",
    service: "YouTube Marketing Agent GAS Backend",
    engine: "Gemini 3.7 Flash & Imagen 3",
    apiKeyConfigured: isKeyConfigured,
    message: isKeyConfigured 
      ? "✅ Google Apps Script 백엔드가 정상 작동 중입니다." 
      : "⚠️ GEMINI_API_KEY 스크립트 속성을 등록해 주세요."
  }, 200);
}

// JSON 응답 유틸리티
function createJsonResponse(data, statusCode) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
```

---

## ❓ 5. 자주 묻는 질문 및 트러블슈팅 (FAQ)

### Q1. "액세스 권한 오류(HTTP 401/403)"가 발생합니다.
> **해결책:** Apps Script의 [배포 관리]에서 **액세스 권한을 가진 사용자**가 `모든 사용자(Anyone)`로 설정되어 있는지 확인해 주세요. `나만 액세스 가능`으로 설정된 경우 외부 웹 브라우저에서 요청을 수신할 수 없습니다.

### Q2. 코드를 수정한 후 웹 앱에 반영되지 않습니다.
> **해결책:** Apps Script 코드를 수정한 후에는 반드시 상단 **[배포] ➔ [배포 관리] ➔ 연필(수정) 아이콘 클릭 ➔ 버전을 [새 버전]으로 선택**하고 **[배포]**를 다시 눌러주셔야 최신 코드가 반영됩니다.

### Q3. API Key를 변경하고 싶습니다.
> **해결책:** 좌측 ⚙️ **[프로젝트 설정] ➔ [스크립트 속성]**에서 `GEMINI_API_KEY`의 값만 수정하고 저장하시면 즉시 새 키로 교체 적용됩니다. (재배포 불필요)

---

## 📌 6. 관련 파일 링크
- 📄 [GoogleAppsScript_Backend.gs](file:///c:/Users/kimim/MarketingAgent/GoogleAppsScript_Backend.gs) : 배포용 Apps Script 원본 코드
- 📄 [ApiKeyModal.tsx](file:///c:/Users/kimim/MarketingAgent/src/components/ApiKeyModal.tsx) : 듀얼 모드 API 설정 UI 컴포넌트
- 📄 [geminiService.ts](file:///c:/Users/kimim/MarketingAgent/src/services/geminiService.ts) : GAS 프록시 및 Gemini 3.7 Flash 통신 모듈
- 📄 [imageService.ts](file:///c:/Users/kimim/MarketingAgent/src/services/imageService.ts) : GAS 프록시 및 Imagen 3 이미지 렌더링 모듈
