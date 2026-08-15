/**
 * ==============================================================================
 * 🚀 YouTube Marketing Agent - Google Apps Script (GAS) Backend Proxy
 * ==============================================================================
 * 
 * 📌 [사내 마케팅팀 1분 배포 가이드]:
 * 1. 구글 드라이브 (drive.google.com) 접속 ➔ [+ 새로 만들기] ➔ [더보기] ➔ [Google Apps Script] 클릭
 * 2. 기존 코드를 모두 지우고 본 파일의 전체 코드를 복사(Ctrl+A -> Ctrl+C)하여 붙여넣기(Ctrl+V)합니다.
 * 3. 좌측 톱니바퀴 [프로젝트 설정] ➔ 맨 아래 [스크립트 속성 추가] 클릭:
 *    - 속성(Key): GEMINI_API_KEY
 *    - 값(Value): AIzaSy... (Google AI Studio에서 발급받은 API Key)
 * 4. 우측 상단 파란색 [배포] ➔ [새 배포] 클릭:
 *    - 유형 선택: 톱니바퀴 클릭 후 [웹 앱] 선택
 *    - 설명: YouTube Agent Backend
 *    - 다음 사용자 권한으로 실행: 나 (your-email@gmail.com)
 *    - 액세스 권한: 모든 사용자 (Anyone)
 *    - [배포] 클릭 ➔ 생성된 [웹 앱 URL] 복사!
 * 5. 마케팅 웹 앱의 [API Key 설정] ➔ [Google Apps Script 연동] 탭에 복사한 URL을 붙여넣으면 끝!
 * ==============================================================================
 */

// 1. HTTP POST 요청 처리 (메인 에이전트 생성 프록시)
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return createJsonResponse({ error: "요청 본문(Body) 데이터가 비어 있습니다." }, 400);
    }

    const payload = JSON.parse(e.postData.contents);
    const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');

    if (!apiKey) {
      return createJsonResponse({ 
        error: "Google Apps Script의 [스크립트 속성]에 'GEMINI_API_KEY'가 설정되지 않았습니다. 프로젝트 설정에서 키를 등록해 주세요." 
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

// JSON 응답 및 CORS 헤더 유틸리티
function createJsonResponse(data, statusCode) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
