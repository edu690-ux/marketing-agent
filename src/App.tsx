import React from 'react';
import { useContent } from './context/ContentContext';
import { Header } from './components/Header';
import { StageProgressBar } from './components/StageProgressBar';
import { ApiKeyModal } from './components/ApiKeyModal';
import { DriveKnowledgeModal } from './components/DriveKnowledgeModal';
import { CardSelector } from './components/CardSelector';
import { DirectorChatStudio } from './components/DirectorChatStudio';
import { ProductImageUploader } from './components/ProductImageUploader';
import { AgentThinkingPanel } from './components/AgentThinkingPanel';
import { ImageStudio } from './components/ImageStudio';
import { YouTubeLiveViewer } from './components/YouTubeLiveViewer';
import { 
  Sparkles, 
  ArrowRight, 
  Zap, 
  Play, 
  ArrowLeft,
  FolderSync
} from 'lucide-react';

export const App: React.FC = () => {
  const { 
    currentStage, 
    setCurrentStage, 
    apiKey, 
    setIsApiKeyModalOpen, 
    selectedBrandDocs,
    setIsDriveModalOpen,
    postData,
    setPostData,
    setQaReport,
    includeImage
  } = useContent();

  const handleStartAgentDraft = () => {
    setPostData(null);
    setQaReport(null);
    setCurrentStage(3);
  };

  const handleProceedToImageGen = () => {
    if (includeImage) {
      setCurrentStage(4);
    } else {
      if (postData?.primaryImageUrl) {
        setPostData({ ...postData, primaryImageUrl: undefined });
      }
      setCurrentStage(5);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-yt-darkBg text-neutral-900 dark:text-neutral-100 flex flex-col transition-colors duration-200">
      {/* Top Header */}
      <Header />

      {/* Stage Step Progress Navigation */}
      <StageProgressBar />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Stage 1: Foundation Overview & Architecture Status */}
        {currentStage === 1 && (
          <div className="space-y-8 animate-fade-in">
            {/* Hero Banner - Eyes Friendly Calm Slate */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-neutral-900 to-zinc-900 p-8 sm:p-12 text-white shadow-xl border border-neutral-800">
              <div className="relative z-10 max-w-3xl space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold text-neutral-200">
                  <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                  유튜브 멀티 에이전트 스튜디오
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white">
                  유튜브 콘텐츠 생성 멀티 에이전트 스튜디오
                </h1>
                <p className="text-sm sm:text-base text-neutral-300 leading-relaxed font-normal">
                  Google Workspace / Drive의 사내 브랜드 문서를 실시간으로 연동하고, 3인의 특화 AI 에이전트(디렉터, 콘텐츠 매니저, QA 검수자)가 협업하여 고화질 <strong>Nano Banana 2 Lite</strong> 이미지와 <strong>유튜브 실전 라이브 뷰어</strong>를 자동 생성합니다.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-3">
                  <button
                    onClick={() => {
                      if (!apiKey) {
                        setIsApiKeyModalOpen(true);
                      } else {
                        setCurrentStage(2);
                      }
                    }}
                    className="px-6 py-3 rounded-xl bg-white text-neutral-900 font-bold text-xs shadow-md hover:bg-neutral-100 transition-all flex items-center gap-2 active:scale-95"
                  >
                    <Play className="w-3.5 h-3.5 fill-current text-blue-600" />
                    Stage 2 시작하기 (디렉터 대화형 기획)
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  {!apiKey && (
                    <button
                      onClick={() => setIsApiKeyModalOpen(true)}
                      className="px-4 py-3 rounded-xl bg-neutral-800/80 hover:bg-neutral-700 backdrop-blur-md text-neutral-300 font-semibold text-xs border border-neutral-700 transition-all flex items-center gap-1.5"
                    >
                      <Zap className="w-3.5 h-3.5 text-amber-300" />
                      Google AI Studio API Key 등록
                    </button>
                  )}
                </div>
              </div>

              {/* Subtle Ambient Glow */}
              <div className="absolute -right-20 -bottom-20 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
            </div>

          </div>
        )}

        {/* Stage 2: Conversational Director Studio & Multi-Asset Grounding */}
        {currentStage === 2 && (
          <div className="space-y-5 animate-fade-in">
            {/* Stage Header Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 dark:border-yt-darkBorder pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">
                  <span>Stage 02</span>
                  <span>•</span>
                  <span>디렉터 1:1 대화형 기획 스튜디오</span>
                </div>
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white tracking-tight">
                  수석 마케팅 디렉터(CMO)와 실시간 기획 미팅
                </h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  포맷을 선택하고 디렉터 AI와 대화하며 최적의 콘텐츠 소구점과 카피 스타일을 설계하세요.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {postData && (
                  <button
                    onClick={() => setCurrentStage(5)}
                    className="yt-btn-secondary text-xs px-3.5 py-2 text-blue-600 dark:text-blue-400"
                  >
                    <span>기존 생성 결과 보기 (Stage 5)</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={() => setCurrentStage(1)}
                  className="yt-btn-secondary text-xs px-3.5 py-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  개요 보기
                </button>
              </div>
            </div>

            {/* 1. Compact 4-Row Card Selector */}
            <CardSelector />

            {/* 2. Knowledge Grounding Bar + Product Photo Reference */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Knowledge Grounding Status Bar */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between gap-2.5 text-xs shadow-sm transition-colors">
                <div className="flex items-center gap-2 overflow-hidden flex-1">
                  <div className="flex items-center gap-1.5 text-neutral-500 shrink-0">
                    <FolderSync className="w-4 h-4 text-blue-500" />
                    <span>연동 지식:</span>
                  </div>
                  {selectedBrandDocs.length === 0 ? (
                    <span className="text-neutral-400 dark:text-neutral-500 text-[11px] truncate">
                      미연동 (기본 AI 지식 적용)
                    </span>
                  ) : (
                    <div className="flex items-center gap-1.5 overflow-hidden flex-1">
                      <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 shrink-0">
                        {selectedBrandDocs.length}개
                      </span>
                      <span className="text-blue-700 dark:text-blue-300 font-medium text-[11px] truncate">
                        {selectedBrandDocs.map(d => d.title.replace(/^[📄📁☁️]\s*/, '')).join(', ')}
                      </span>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setIsDriveModalOpen(true)}
                  className="px-3 py-1.5 rounded-xl text-[11px] font-semibold bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 transition-colors shrink-0"
                >
                  지식 관리
                </button>
              </div>

              {/* Product Photo Reference Uploader Bar */}
              <ProductImageUploader />
            </div>

            {/* 3. Main Conversational Director Studio Canvas */}
            <DirectorChatStudio onStartAgentDraft={handleStartAgentDraft} />
          </div>
        )}

        {/* Stage 3: 3-Agent Collaborative Content Generation & Brand QA Audit */}
        {currentStage === 3 && (
          <div className="animate-fade-in">
            <AgentThinkingPanel onProceedToImageGen={handleProceedToImageGen} />
          </div>
        )}

        {/* Stage 4: Nano Banana 2 Lite Real-time Image Rendering & Grounding */}
        {currentStage === 4 && (
          <div className="animate-fade-in">
            <ImageStudio onProceedToLiveViewer={() => setCurrentStage(5)} />
          </div>
        )}

        {/* Stage 5: YouTube Live WYSIWYG Viewer & HITL Refinement Loop */}
        {currentStage === 5 && (
          <div className="animate-fade-in">
            <YouTubeLiveViewer />
          </div>
        )}

      </main>

      {/* Global Modals */}
      <ApiKeyModal />
      <DriveKnowledgeModal />

      {/* Footer */}
      <footer className="border-t border-neutral-200 dark:border-yt-darkBorder py-4 text-center text-xs text-neutral-500 dark:text-neutral-500">
        YouTube Content Generation Multi-Agent Studio • Powered by Google Gemini 3.7 Flash & Nano Banana 2 Lite
      </footer>
    </div>
  );
};
