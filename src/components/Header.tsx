import React from 'react';
import { useContent } from '../context/ContentContext';
import { 
  Key, 
  FolderSync, 
  Sun, 
  Moon, 
  RotateCcw,
  Sparkles,
  Layers,
  BarChart2,
  MessageSquare,
  CheckCircle2
} from 'lucide-react';
import { CONTENT_FORMATS } from '../data/presetKnowledge';

export const Header: React.FC = () => {
  const { 
    apiKey, 
    gasWebAppUrl,
    setIsApiKeyModalOpen, 
    isDarkMode, 
    toggleTheme, 
    selectedBrandDocs, 
    setIsDriveModalOpen,
    currentStage,
    selectedFormat,
    resetWorkflow
  } = useContent();

  const currentFormatObj = CONTENT_FORMATS.find(f => f.id === selectedFormat);

  const getFormatIcon = (formatId: string) => {
    switch (formatId) {
      case 'single_product': return <Sparkles className="w-3.5 h-3.5 text-amber-500" />;
      case 'card_news': return <Layers className="w-3.5 h-3.5 text-blue-500" />;
      case 'ab_poll': return <BarChart2 className="w-3.5 h-3.5 text-emerald-500" />;
      case 'engagement_qa': return <MessageSquare className="w-3.5 h-3.5 text-purple-500" />;
      default: return null;
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-neutral-200/80 dark:border-neutral-800 bg-white/90 dark:bg-neutral-950/90 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-15 flex items-center justify-between gap-4">
        
        {/* Left: Brand Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 shadow-sm">
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tight text-sm text-neutral-900 dark:text-white">
                YouTube Studio
              </span>
              <span className="px-2 py-0.5 text-[10px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 rounded-full">
                AI Agent
              </span>
            </div>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              콘텐츠 생성 멀티 에이전트 스튜디오
            </p>
          </div>
        </div>

        {/* Center: Stage Indicator Badge & Current Format */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 text-xs">
          <span className="text-neutral-400">포맷:</span>
          <span className="inline-flex items-center gap-1 font-semibold text-neutral-800 dark:text-neutral-200">
            {getFormatIcon(selectedFormat)}
            {currentFormatObj?.title.split(' (')[0]}
          </span>
          <span className="text-neutral-300 dark:text-neutral-700">|</span>
          <span className="text-neutral-400">진행:</span>
          <span className="font-bold text-neutral-900 dark:text-white">
            Stage {currentStage} / 5
          </span>
        </div>

        {/* Right: Actions (Google Drive, API Key, Theme Toggle, Reset) */}
        <div className="flex items-center gap-1.5">
          {/* Google Drive Multi-Doc Status Button */}
          <button
            onClick={() => setIsDriveModalOpen(true)}
            className="yt-chip bg-neutral-100 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200/80 dark:border-neutral-800"
            title="Google Drive 및 브랜드 지식 관리"
          >
            <FolderSync className="w-3.5 h-3.5 text-blue-500" />
            <span className="hidden sm:inline">지식 연동</span>
            <span className="px-1.5 py-0.2 bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 rounded text-[10px] font-bold">
              {selectedBrandDocs.length}개
            </span>
          </button>

          {/* API Key / Apps Script Modal Button */}
          <button
            onClick={() => setIsApiKeyModalOpen(true)}
            className={`yt-chip border ${
              gasWebAppUrl
                ? 'bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-900/50'
                : apiKey
                ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700'
            }`}
            title="Google AI Studio API Key & Apps Script 백엔드 설정"
          >
            {gasWebAppUrl ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />
                <span className="hidden sm:inline">사내 GAS 연동</span>
              </>
            ) : apiKey ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span className="hidden sm:inline">API 연결됨</span>
              </>
            ) : (
              <>
                <Key className="w-3.5 h-3.5 text-neutral-500" />
                <span className="font-semibold">API 키</span>
              </>
            )}
          </button>

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            title={isDarkMode ? "라이트 모드로 전환" : "다크 모드로 전환"}
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-neutral-700" />}
          </button>

          {/* Workflow Reset Button */}
          <button
            onClick={() => {
              if (window.confirm("처음부터 다시 시작하시겠습니까?")) {
                resetWorkflow();
              }
            }}
            className="p-2 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            title="새 작업 시작 (초기화)"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

      </div>
    </header>
  );
};
