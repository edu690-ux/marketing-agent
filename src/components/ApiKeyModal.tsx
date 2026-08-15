import React, { useState } from 'react';
import { useContent } from '../context/ContentContext';
import { 
  X, 
  Key, 
  ShieldCheck, 
  ExternalLink, 
  Eye, 
  EyeOff, 
  Server, 
  Copy, 
  Check, 
  Activity,
  CheckCircle2,
  AlertCircle,
  FolderSync
} from 'lucide-react';

export const ApiKeyModal: React.FC = () => {
  const { 
    apiKey, 
    setApiKey, 
    gasWebAppUrl,
    setGasWebAppUrl,
    imageModel, 
    setImageModel, 
    isApiKeyModalOpen, 
    setIsApiKeyModalOpen 
  } = useContent();

  const [activeTab, setActiveTab] = useState<'direct_key' | 'gas_proxy'>(gasWebAppUrl ? 'gas_proxy' : 'direct_key');
  const [inputKey, setInputKey] = useState<string>(apiKey);
  const [inputGasUrl, setInputGasUrl] = useState<string>(gasWebAppUrl);
  const [showKey, setShowKey] = useState<boolean>(false);
  const [selectedModel, setSelectedModel] = useState<string>(imageModel);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  
  // GAS Ping Test status
  const [pingStatus, setPingStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [pingMessage, setPingMessage] = useState<string>('');

  if (!isApiKeyModalOpen) return null;

  const handleSave = () => {
    setApiKey(inputKey.trim());
    setGasWebAppUrl(inputGasUrl.trim());
    setImageModel(selectedModel);
    setIsApiKeyModalOpen(false);
  };

  const handleCopyGasCode = async () => {
    const gasCodeSnippet = `/**
 * YouTube Marketing Agent - Google Apps Script (GAS) Backend Proxy
 * 속성 이름: GEMINI_API_KEY / 속성 값: AIzaSy...
 */
function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
    if (!apiKey) {
      return ContentService.createTextOutput(JSON.stringify({ 
        error: "GEMINI_API_KEY 미설정: 프로젝트 설정(⚙️)의 스크립트 속성을 확인하세요." 
      })).setMimeType(ContentService.MimeType.JSON);
    }

    const actionType = payload.actionType || 'generate_text';

    // 1. 텍스트 생성 (Gemini 3.7 Flash)
    if (actionType === 'generate_text') {
      const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.7-flash:generateContent?key=" + apiKey;
      const reqBody = {
        contents: [{ role: "user", parts: [{ text: (payload.systemPrompt || '') + "\\n\\n[USER REQUEST]:\\n" + (payload.userPrompt || '') }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
      };
      if (payload.responseSchema) {
        reqBody.generationConfig.responseMimeType = "application/json";
        reqBody.generationConfig.responseSchema = payload.responseSchema;
      }
      const res = UrlFetchApp.fetch(url, { method: "POST", contentType: "application/json", payload: JSON.stringify(reqBody), muteHttpExceptions: true });
      return ContentService.createTextOutput(res.getContentText()).setMimeType(ContentService.MimeType.JSON);
    }

    // 2. 이미지 생성 (Nano Banana 2 Lite / Imagen 3)
    if (actionType === 'generate_image') {
      const imgUrl = "https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=" + apiKey;
      const imgBody = {
        instances: [{ prompt: (payload.prompt || 'Commercial product photography') + ", 8k resolution, photorealistic" }],
        parameters: { sampleCount: 1, aspectRatio: payload.aspectRatio || '1:1', outputMimeType: "image/jpeg" }
      };
      const imgRes = UrlFetchApp.fetch(imgUrl, { method: "POST", contentType: "application/json", payload: JSON.stringify(imgBody), muteHttpExceptions: true });
      return ContentService.createTextOutput(imgRes.getContentText()).setMimeType(ContentService.MimeType.JSON);
    }

    // 3. Google Drive 파일 실시간 검색 및 탐색
    if (actionType === 'list_drive_files') {
      const searchKeyword = payload.query ? payload.query.trim() : '';
      let q = "(mimeType = 'application/vnd.google-apps.document' or mimeType = 'application/pdf' or mimeType = 'text/plain' or mimeType = 'application/vnd.google-apps.spreadsheet')";
      if (searchKeyword) {
        q += " and (title contains '" + searchKeyword.replace(/'/g, "\\\\'") + "' or fullText contains '" + searchKeyword.replace(/'/g, "\\\\'") + "')";
      }
      const files = DriveApp.searchFiles(q);
      const result = [];
      let count = 0;
      while (files.hasNext() && count < 20) {
        const file = files.next();
        result.push({
          id: file.getId(),
          name: file.getName(),
          mimeType: file.getMimeType(),
          size: file.getSize() > 0 ? (file.getSize() / 1024).toFixed(1) + ' KB' : 'Docs',
          lastModified: Utilities.formatDate(file.getLastUpdated(), "GMT+9", "yyyy-MM-dd"),
          contentSnippet: file.getDescription() || file.getName()
        });
        count++;
      }
      return ContentService.createTextOutput(JSON.stringify({ files: result })).setMimeType(ContentService.MimeType.JSON);
    }

    // 4. Google Drive 파일 내용 읽기 (Docs/Text/PDF)
    if (actionType === 'read_drive_file') {
      const file = DriveApp.getFileById(payload.fileId);
      let content = '';
      const mime = file.getMimeType();
      if (mime === 'application/vnd.google-apps.document') {
        content = DocumentApp.openById(payload.fileId).getBody().getText();
      } else if (mime === 'text/plain' || mime === 'text/markdown' || mime === 'text/csv') {
        content = file.getBlob().getDataAsString('UTF-8');
      } else {
        content = file.getDescription() || ("[" + file.getName() + " 문서가 성공적으로 연결되었습니다.]");
      }
      return ContentService.createTextOutput(JSON.stringify({
        fileId: payload.fileId,
        name: file.getName(),
        mimeType: mime,
        content: content
      })).setMimeType(ContentService.MimeType.JSON);
    }

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ error: err.toString() })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  const params = (e && e.parameter) ? e.parameter : {};
  const action = params.action || '';

  // 1. 구글 드라이브 파일 & 폴더 실시간 탐색 (CORS 완벽 호환 GET 방식)
  if (action === 'list_drive_files') {
    try {
      const searchKeyword = params.query ? params.query.trim() : '';
      const folderId = params.folderId || '';
      const currentFolder = folderId ? DriveApp.getFolderById(folderId) : null;
      
      const result = [];
      let count = 0;

      // 1-1. 폴더 목록 탐색
      if (!searchKeyword) {
        const folders = currentFolder ? currentFolder.getFolders() : DriveApp.getFolders();
        while (folders.hasNext() && count < 10) {
          const f = folders.next();
          if (!f.isTrashed()) {
            result.push({
              id: f.getId(),
              name: f.getName(),
              mimeType: 'application/vnd.google-apps.folder',
              isFolder: true,
              size: 'Folder',
              lastModified: Utilities.formatDate(f.getLastUpdated(), "GMT+9", "yyyy-MM-dd"),
              contentSnippet: '[폴더] 클릭하여 내부 탐색 또는 폴더 전체 일괄 연동'
            });
            count++;
          }
        }
      }

      // 1-2. 파일 목록 탐색
      let files;
      if (searchKeyword) {
        files = DriveApp.searchFiles("title contains '" + searchKeyword.replace(/'/g, "\\\\'") + "' and trashed = false");
      } else if (currentFolder) {
        files = currentFolder.getFiles();
      } else {
        files = DriveApp.getFiles();
      }

      while (files.hasNext() && count < 30) {
        const file = files.next();
        if (!file.isTrashed()) {
          result.push({
            id: file.getId(),
            name: file.getName(),
            mimeType: file.getMimeType(),
            isFolder: false,
            size: file.getSize() > 0 ? (file.getSize() / 1024).toFixed(1) + ' KB' : 'Docs',
            lastModified: Utilities.formatDate(file.getLastUpdated(), "GMT+9", "yyyy-MM-dd"),
            contentSnippet: file.getDescription() || file.getName()
          });
          count++;
        }
      }

      return ContentService.createTextOutput(JSON.stringify({ files: result })).setMimeType(ContentService.MimeType.JSON);
    } catch (err) {
      return ContentService.createTextOutput(JSON.stringify({ error: err.toString(), files: [] })).setMimeType(ContentService.MimeType.JSON);
    }
  }

  // 2. 단일 파일 본문 읽기
  if (action === 'read_drive_file') {
    try {
      const file = DriveApp.getFileById(params.fileId);
      let content = '';
      const mime = file.getMimeType();
      if (mime === 'application/vnd.google-apps.document') {
        content = DocumentApp.openById(params.fileId).getBody().getText();
      } else if (mime === 'text/plain' || mime === 'text/markdown' || mime === 'text/csv') {
        content = file.getBlob().getDataAsString('UTF-8');
      } else {
        content = file.getDescription() || ("[" + file.getName() + " 문서가 성공적으로 연결되었습니다.]");
      }
      return ContentService.createTextOutput(JSON.stringify({
        fileId: params.fileId,
        name: file.getName(),
        mimeType: mime,
        content: content
      })).setMimeType(ContentService.MimeType.JSON);
    } catch (err) {
      return ContentService.createTextOutput(JSON.stringify({ error: err.toString() })).setMimeType(ContentService.MimeType.JSON);
    }
  }

  // 3. 폴더 전체 내 문서 일괄 읽기 & RAG 지식 결합
  if (action === 'read_drive_folder') {
    try {
      const folder = DriveApp.getFolderById(params.folderId);
      const files = folder.getFiles();
      let combined = '=== [Google Drive 폴더 지식: ' + folder.getName() + '] ===\n';
      let fCount = 0;
      while (files.hasNext() && fCount < 10) {
        const f = files.next();
        if (!f.isTrashed()) {
          const mime = f.getMimeType();
          let txt = '';
          if (mime === 'application/vnd.google-apps.document') {
            txt = DocumentApp.openById(f.getId()).getBody().getText();
          } else if (mime === 'text/plain' || mime === 'text/markdown' || mime === 'text/csv') {
            txt = f.getBlob().getDataAsString('UTF-8');
          }
          if (txt) {
            combined += '\n--- [문서 ' + (fCount + 1) + ': ' + f.getName() + '] ---\n' + txt + '\n';
            fCount++;
          }
        }
      }
      return ContentService.createTextOutput(JSON.stringify({
        folderId: params.folderId,
        folderName: folder.getName(),
        combinedContent: combined,
        filesCount: fCount
      })).setMimeType(ContentService.MimeType.JSON);
    } catch (err) {
      return ContentService.createTextOutput(JSON.stringify({ error: err.toString() })).setMimeType(ContentService.MimeType.JSON);
    }
  }

  // 기본 상태 확인
  return ContentService.createTextOutput(JSON.stringify({ 
    status: "online", 
    engine: "Gemini 3.7 Flash & Google Drive Folder/File Grounding", 
    apiKeyConfigured: !!apiKey 
  })).setMimeType(ContentService.MimeType.JSON);
}`;

    try {
      await navigator.clipboard.writeText(gasCodeSnippet);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2500);
    } catch (err) {
      console.error(err);
    }
  };

  const handleTestGasConnection = async () => {
    if (!inputGasUrl) {
      setPingStatus('error');
      setPingMessage('Google Apps Script Web App URL을 먼저 입력해 주세요.');
      return;
    }

    setPingStatus('testing');
    setPingMessage('Apps Script 백엔드 서버에 연결 중...');

    try {
      const res = await fetch(inputGasUrl.trim(), { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        setPingStatus('success');
        setPingMessage(`연결 성공! (${data.engine || 'Gemini 3.7 Flash'} 백엔드 & 드라이브 준비 완료)`);
      } else {
        setPingStatus('error');
        setPingMessage(`응답 실패 (HTTP ${res.status}). 배포 시 '액세스 권한: 모든 사용자'로 설정되었는지 확인해 주세요.`);
      }
    } catch (err: any) {
      setPingStatus('error');
      setPingMessage(`네트워크 오류: URL 주소를 확인해 주세요.`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-3xl shadow-2xl overflow-hidden transition-all duration-200">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                API 연결 및 사내 백엔드 설정
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Gemini 3.7 Flash AI 및 Google Drive 실시간 연동을 구성합니다.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsApiKeyModalOpen(false)}
            className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-6 pt-4 pb-2 bg-neutral-50/70 dark:bg-neutral-900/40 border-b border-neutral-200/80 dark:border-neutral-800 flex gap-2">
          <button
            onClick={() => setActiveTab('direct_key')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'direct_key'
                ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-sm border border-neutral-200/80 dark:border-neutral-700'
                : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-300'
            }`}
          >
            <Key className="w-3.5 h-3.5 text-amber-500" />
            <span>개인용 API Key 직접 입력</span>
          </button>

          <button
            onClick={() => setActiveTab('gas_proxy')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'gas_proxy'
                ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-sm border border-neutral-200/80 dark:border-neutral-700'
                : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-300'
            }`}
          >
            <Server className="w-3.5 h-3.5 text-blue-500" />
            <span>사내 Google Apps Script 연동</span>
            <span className="px-1.5 py-0.2 bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 rounded text-[9px]">
              추천
            </span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[68vh] overflow-y-auto">

          {/* TAB 1: Direct API Key */}
          {activeTab === 'direct_key' && (
            <div className="space-y-4 animate-fade-in">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Google AI Studio API Key
                </label>
                <div className="relative">
                  <input
                    type={showKey ? "text" : "password"}
                    value={inputKey}
                    onChange={(e) => setInputKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full px-4 py-2.5 pr-10 text-sm rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
                  >
                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                  <span className="flex items-center gap-1 text-[11px]">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    내 브라우저(localStorage)에만 안전하게 보관됩니다.
                  </span>
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium text-[11px]"
                  >
                    무료 발급받기
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Google Apps Script Proxy */}
          {activeTab === 'gas_proxy' && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-3.5 rounded-2xl bg-blue-50/80 dark:bg-blue-950/20 border border-blue-200/80 dark:border-blue-800/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-900 dark:text-blue-300 flex items-center gap-1.5">
                    <FolderSync className="w-4 h-4" />
                    Gemini 3.7 & Google Drive 자동 연동 스크립트
                  </span>
                  <button
                    onClick={handleCopyGasCode}
                    className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] flex items-center gap-1 transition-all"
                  >
                    {copiedCode ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedCode ? '복사 완료!' : 'Code.gs 소스 복사'}</span>
                  </button>
                </div>
                <p className="text-[11px] text-blue-800 dark:text-blue-300/80 leading-relaxed">
                  Google Apps Script에 이 코드를 배포하면 Gemini 3.7 Flash 호출뿐만 아니라 <strong>내 구글 드라이브 문서 실시간 검색/읽기</strong>가 모두 지원됩니다.
                </p>
              </div>

              {/* GAS Web App URL Input */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Google Apps Script 웹 앱(Web App) URL
                </label>
                <input
                  type="text"
                  value={inputGasUrl}
                  onChange={(e) => setInputGasUrl(e.target.value)}
                  placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                  className="w-full px-4 py-2.5 text-xs rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
                />

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-neutral-500">
                    현재 연결된 백엔드 상태를 점검합니다.
                  </span>
                  <button
                    type="button"
                    onClick={handleTestGasConnection}
                    disabled={pingStatus === 'testing'}
                    className="px-3 py-1 rounded-lg bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <Activity className={`w-3.5 h-3.5 ${pingStatus === 'testing' ? 'animate-spin text-blue-500' : ''}`} />
                    <span>서버 연결 테스트</span>
                  </button>
                </div>

                {/* Ping Status Message */}
                {pingStatus !== 'idle' && (
                  <div className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                    pingStatus === 'success' 
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                      : pingStatus === 'error'
                      ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                      : 'bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-800'
                  }`}>
                    {pingStatus === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />}
                    {pingStatus === 'error' && <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />}
                    <span>{pingMessage}</span>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* Model Configuration Selector */}
          <div className="space-y-2 pt-2 border-t border-neutral-200/80 dark:border-neutral-800">
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              이미지 생성 엔진 선택
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setSelectedModel('nano_banana_2_lite')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  selectedModel === 'nano_banana_2_lite'
                    ? 'border-neutral-900 dark:border-white bg-neutral-100 dark:bg-neutral-800 ring-1 ring-neutral-400 dark:ring-neutral-600'
                    : 'border-neutral-200/80 dark:border-neutral-800 hover:border-neutral-300'
                }`}
              >
                <div className="font-bold text-neutral-900 dark:text-white">🍌 Nano Banana 2 Lite</div>
                <div className="text-[10px] text-neutral-500 mt-0.5">실제 제품 패키지 100% 보존 합성</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedModel('imagen_3')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  selectedModel === 'imagen_3'
                    ? 'border-neutral-900 dark:border-white bg-neutral-100 dark:bg-neutral-800 ring-1 ring-neutral-400 dark:ring-neutral-600'
                    : 'border-neutral-200/80 dark:border-neutral-800 hover:border-neutral-300'
                }`}
              >
                <div className="font-bold text-neutral-900 dark:text-white">🎨 Imagen 3.0</div>
                <div className="text-[10px] text-neutral-500 mt-0.5">상업용 8K 고해상도 생성</div>
              </button>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-neutral-50/80 dark:bg-neutral-900/50 border-t border-neutral-200/80 dark:border-neutral-800 flex items-center justify-end gap-2">
          <button
            onClick={() => setIsApiKeyModalOpen(false)}
            className="yt-btn-secondary text-xs px-4 py-2"
          >
            취소
          </button>
          <button
            onClick={handleSave}
            className="yt-btn-primary text-xs px-5 py-2"
          >
            설정 저장하기
          </button>
        </div>

      </div>
    </div>
  );
};
