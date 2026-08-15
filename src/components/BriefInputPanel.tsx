import React from 'react';
import { useContent } from '../context/ContentContext';
import { ProductImageUploader } from './ProductImageUploader';
import { 
  Bot, 
  Sparkles, 
  ArrowRight, 
  FolderSync,
  Lightbulb
} from 'lucide-react';

interface BriefInputPanelProps {
  onStartDirectorInterview: () => void;
}

export const BriefInputPanel: React.FC<BriefInputPanelProps> = ({ onStartDirectorInterview }) => {
  const { 
    briefText, 
    setBriefText, 
    selectedFormat, 
    selectedBrandDocs,
    setIsDriveModalOpen,
    apiKey,
    setIsApiKeyModalOpen,
    postData,
    setCurrentStage
  } = useContent();

  const getSuggestedPrompts = () => {
    switch (selectedFormat) {
      case 'single_product':
        return [
          '여름철 지친 피부를 위한 신제품 아이스 브리즈 쿨링 수분크림 런칭',
          '도포 즉시 -5.2도 쿨링 효과를 시원한 빙하/얼음 비주얼로 강조',
          '민감성 피부를 위한 저자극 수분 진정 젤 크림 티징'
        ];
      case 'card_news':
        return [
          '폭염에도 무너지지 않는 여름철 3단계 쿨링 진정 스킨케어 루틴',
          '러쉬 입욕제 거품 200% 풍성하게 터뜨리는 비밀 팁 4가지',
          '유기농 티트리와 빙하수가 만나 탄생한 비하인드 스토리'
        ];
      case 'ab_poll':
        return [
          '무더운 여름, 당신의 원픽 쿨링 향기는? (더티 vs 트와일라잇)',
          '바다로 떠나는 여름 휴가 vs 시원한 에어컨 룸콕 힐링, 당신의 선택은?',
          '젤 크림 vs 쿨링 미스트, 폭염 속 필수템 투표'
        ];
      case 'engagement_qa':
        return [
          '러쉬 매장 문 열자마자 홀린 듯이 장바구니에 담는 나만의 최애템은?',
          '오늘 하루 고생한 나에게 선물하고 싶은 힐링 루틴을 댓글로 공유해주세요!',
          '신제품 쿨링 크림 체험단 50인 모집! 가장 기대되는 점을 남겨주세요.'
        ];
    }
  };

  const handleStart = () => {
    if (!briefText.trim()) {
      alert('마케팅 기획 아이디어(브리프)를 한 줄 이상 입력해 주세요.');
      return;
    }
    if (!apiKey) {
      setIsApiKeyModalOpen(true);
      return;
    }
    onStartDirectorInterview();
  };

  return (
    <div className="space-y-4">
      {/* 1. Auxiliary Assets Row: Drive Knowledge Grounding + Product Image Reference */}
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

      {/* 2. Main Star Centerpiece: Campaign Planning Brief Card */}
      <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 shadow-lg shadow-neutral-200/30 dark:shadow-none space-y-4 transition-all">
        
        {/* Card Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-1">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/60 dark:border-blue-900/40">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white tracking-tight flex items-center gap-2">
                캠페인 기획 브리프 (Campaign Brief)
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-900/40">
                  핵심 입력
                </span>
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                마케팅 기획 의도, 핵심 소구점(USP), 타겟 고객층 또는 전달하고 싶은 메시지를 입력해 주세요.
              </p>
            </div>
          </div>
          <span className="text-[11px] text-neutral-400 dark:text-neutral-500 self-end sm:self-auto">
            자유로운 한 줄 아이디어도 OK
          </span>
        </div>

        {/* Spacious Main Textarea */}
        <div className="relative">
          <textarea
            rows={4}
            value={briefText}
            onChange={(e) => setBriefText(e.target.value)}
            placeholder={`예: ${getSuggestedPrompts()[0]}`}
            className="w-full px-4 py-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-700/80 bg-neutral-50/70 dark:bg-neutral-950 text-neutral-900 dark:text-white text-sm leading-relaxed placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all resize-none shadow-inner"
          />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
            <span>추천 브리프 퀵 칩 (클릭 시 자동 입력):</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {getSuggestedPrompts().map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => setBriefText(prompt)}
                className="px-3 py-1.5 rounded-xl text-xs font-medium bg-neutral-100/90 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950/40 dark:hover:text-blue-300 border border-transparent hover:border-blue-200 dark:hover:border-blue-800 transition-all text-left shadow-2xs"
              >
                + {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Bottom CTA Action Button */}
        <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[11px] text-neutral-400 dark:text-neutral-500">
            {postData ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                ✨ 이전에 생성된 기획안이 보존되어 있습니다. 상단 바를 누르거나 바로 이동할 수 있습니다.
              </span>
            ) : (
              <span>💡 입력 후 시작 시 <strong>수석 디렉터 AI</strong>가 브리프를 분석하여 맞춤 역질문을 제안합니다.</span>
            )}
          </p>

          <div className="flex items-center gap-2">
            {postData && (
              <button
                onClick={() => setCurrentStage(5)}
                className="px-4 py-2.5 rounded-2xl bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 active:scale-95 shrink-0"
              >
                <span>기존 생성 결과 보기 (Stage 5)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              onClick={handleStart}
              className="px-6 py-3 rounded-2xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 text-xs font-bold shadow-md hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-all flex items-center justify-center gap-2.5 active:scale-95 shrink-0"
            >
              <Bot className="w-4 h-4 text-blue-400 dark:text-blue-600" />
              <span>{postData ? '새 브리프로 다시 기획하기' : '3인 멀티 에이전트 기획 시작하기'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
