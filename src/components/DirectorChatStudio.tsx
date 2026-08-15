import React, { useState, useEffect, useRef } from 'react';
import { useContent } from '../context/ContentContext';
import { chatWithDirector } from '../services/geminiService';
import { DirectorChatMessage, AgreedCampaignPlan } from '../types/agent';
import { CONTENT_FORMATS } from '../data/presetKnowledge';
import { 
  Bot, 
  Send, 
  Sparkles, 
  ArrowRight, 
  RotateCcw, 
  Zap, 
  User, 
  Target, 
  CheckCircle2, 
  MessageSquareQuote
} from 'lucide-react';

interface DirectorChatStudioProps {
  onStartAgentDraft: () => void;
}

export const DirectorChatStudio: React.FC<DirectorChatStudioProps> = ({ onStartAgentDraft }) => {
  const { 
    selectedFormat, 
    selectedBrandDoc, 
    uploadedProductImage, 
    apiKey,
    setBriefText,
    setDirectorAnswer,
    setTaskBrief
  } = useContent();

  const currentFormatObj = CONTENT_FORMATS.find(f => f.id === selectedFormat);

  // Suggested starter prompts based on format
  const getFormatStarterChips = () => {
    switch (selectedFormat) {
      case 'single_product':
        return [
          '여름철 지친 피부를 위한 아이스 브리즈 쿨링 수분크림 런칭',
          '도포 즉시 -5.2도 급속 쿨링 효과와 모공 수축 강조',
          '민감성 피부를 위한 저자극 수분 진정 젤 크림 티징'
        ];
      case 'card_news':
        return [
          '폭염에도 무너지지 않는 여름철 3단계 쿨링 진정 루틴',
          '러쉬 입욕제 거품 200% 풍성하게 터뜨리는 꿀팁 4가지',
          '빙하수와 티트리가 만나 탄생한 비하인드 스토리'
        ];
      case 'ab_poll':
        return [
          '무더운 여름, 당신의 원픽 쿨링 향기는? (더티 vs 트와일라잇)',
          '바다 휴가 vs 시원한 에어컨 룸콕, 당신의 여름 힐링 선택은?',
          '젤 크림 vs 쿨링 미스트, 폭염 속 필수템 투표'
        ];
      case 'engagement_qa':
        return [
          '러쉬 매장 문 열자마자 홀린 듯이 담는 나만의 최애템은?',
          '오늘 하루 고생한 나에게 선물하고 싶은 힐링 루틴 공유하기',
          '신제품 쿨링 크림 체험단 50인 모집! 가장 기대되는 점은?'
        ];
    }
  };

  const initialGreeting: DirectorChatMessage = {
    id: 'msg-init-1',
    sender: 'director',
    text: `안녕하세요! 수석 마케팅 디렉터(CMO) 에이전트입니다. 
선택하신 **[${currentFormatObj?.title.split(' (')[0] || '단일 제품 런칭'}]** 포맷에 맞춰 최고의 성과를 낼 수 있도록 1:1 기획 미팅을 진행하겠습니다.
이번 유튜브 커뮤니티에 올리고 싶은 **핵심 아이디어나 소개할 제품/이벤트**를 편하게 말씀해 주세요!`,
    timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
    suggestedChips: getFormatStarterChips()
  };

  const [messages, setMessages] = useState<DirectorChatMessage[]>([initialGreeting]);
  const [inputText, setInputText] = useState<string>('');
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);
  
  const [agreedPlan, setAgreedPlan] = useState<AgreedCampaignPlan>({
    title: '',
    targetAudience: '2030 스마트 뷰티 컨슈머 & 러쉬 팬덤',
    coreUSP: '도포 즉시 -5.2℃ 쿨링 & 72시간 수분 진정',
    copyStyle: '📊 팩트/수치형 (Data & USP: PAS 모델)',
    visualVibe: '🧊 깨끗한 얼음 & 청량한 물방울 스플래시',
    kpiGoal: '🔥 CTR 클릭률 및 탐색 도달 극대화'
  });

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAiThinking]);

  // Handle format change - reset initial message with new chips if at start
  useEffect(() => {
    if (messages.length <= 1) {
      setMessages([{
        ...initialGreeting,
        suggestedChips: getFormatStarterChips()
      }]);
    }
  }, [selectedFormat]);

  // Send message handler (either typed text or clicked chip)
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isAiThinking) return;

    setInputText('');

    const userMsg: DirectorChatMessage = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      text: text,
      timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setIsAiThinking(true);

    try {
      const response = await chatWithDirector(
        newMessages,
        selectedFormat,
        selectedBrandDoc,
        uploadedProductImage,
        apiKey,
        agreedPlan
      );

      const directorMsg: DirectorChatMessage = {
        id: `msg-dir-${Date.now()}`,
        sender: 'director',
        text: response.replyText,
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
        suggestedChips: response.suggestedChips,
        isPlanSummary: response.isComplete
      };

      setMessages(prev => [...prev, directorMsg]);

      if (response.extractedPlan) {
        setAgreedPlan(prev => ({
          ...prev,
          ...response.extractedPlan,
          title: response.extractedPlan.title || prev.title || text
        }));
      }
    } catch (err) {
      console.error("Director chat error:", err);
    } finally {
      setIsAiThinking(false);
    }
  };

  // Fast-track 1-click completion
  const handleFastTrack = () => {
    const defaultTitle = getFormatStarterChips()[0];
    setAgreedPlan({
      title: defaultTitle,
      targetAudience: '2030 스마트 뷰티 컨슈머 & 러쉬 팬덤',
      coreUSP: '도포 즉시 -5.2℃ 급속 쿨링 & 피부 수분 장벽 케어',
      copyStyle: '📊 팩트/수치형 (Data & USP: PAS 모델)',
      visualVibe: '🧊 깨끗한 얼음 큐브 & 청량한 워터 스플래시',
      kpiGoal: '🔥 CTR 클릭률 및 탐색 도달 극대화'
    });

    const fastTrackMsg: DirectorChatMessage = {
      id: `msg-dir-fast-${Date.now()}`,
      sender: 'director',
      text: `⚡ **추천 기획안이 초고속으로 자동 완성되었습니다!** 
아래 [실시간 합의된 캠페인 기획안]을 확인하시고, [⚡ 이 기획으로 3인 에이전트 제작 시작하기] 버튼을 눌러주세요.`,
      timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
      suggestedChips: ['⚡ 이 기획으로 3인 에이전트 제작 시작하기']
    };

    setMessages(prev => [...prev, fastTrackMsg]);
  };

  // Reset conversation
  const handleResetChat = () => {
    setMessages([initialGreeting]);
    setAgreedPlan({
      title: '',
      targetAudience: '2030 스마트 뷰티 컨슈머 & 러쉬 팬덤',
      coreUSP: '도포 즉시 -5.2℃ 쿨링 & 72시간 수분 진정',
      copyStyle: '📊 팩트/수치형 (Data & USP: PAS 모델)',
      visualVibe: '🧊 깨끗한 얼음 & 청량한 물방울 스플래시',
      kpiGoal: '🔥 CTR 클릭률 및 탐색 도달 극대화'
    });
  };

  // Start generation with agreed plan
  const handleConfirmAndProceed = () => {
    const finalTitle = agreedPlan.title || getFormatStarterChips()[0];
    const finalBriefText = `${finalTitle} / 소구점: ${agreedPlan.coreUSP} / 타겟: ${agreedPlan.targetAudience} / 카피스타일: ${agreedPlan.copyStyle}`;

    setBriefText(finalBriefText);
    setDirectorAnswer('q_copy_style', agreedPlan.copyStyle);
    setDirectorAnswer('q_hook_angle', agreedPlan.coreUSP);
    
    setTaskBrief({
      title: finalTitle,
      targetAudience: agreedPlan.targetAudience,
      coreUSP: agreedPlan.coreUSP,
      keyVisualConcept: agreedPlan.visualVibe,
      selectedFormat: selectedFormat,
      copyStyle: agreedPlan.copyStyle,
      additionalNotes: `디렉터 1:1 대화형 기획 완료 (${agreedPlan.kpiGoal})`
    });

    onStartAgentDraft();
  };

  const hasStartedTopic = Boolean(agreedPlan.title || messages.some(m => m.sender === 'user'));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-fade-in">
      
      {/* 1. Left Chat Canvas (7 Cols) */}
      <div className="lg:col-span-7 flex flex-col h-[580px] sm:h-[620px] rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 shadow-sm overflow-hidden">
        
        {/* Chat Header Bar */}
        <div className="px-5 py-3.5 border-b border-neutral-100 dark:border-neutral-800/80 bg-neutral-50/70 dark:bg-neutral-900 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <div className="w-8 h-8 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 flex items-center justify-center shadow-xs">
                <Bot className="w-4 h-4" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-neutral-900 rounded-full" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h4 className="text-xs font-bold text-neutral-900 dark:text-white">
                  수석 마케팅 디렉터(CMO) AI
                </h4>
                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                  Gemini 3.7 Flash
                </span>
              </div>
              <p className="text-[10px] text-neutral-400 dark:text-neutral-500">
                실시간 1:1 대화로 최적의 기획안을 함께 설계합니다
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleFastTrack}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-900/50 hover:bg-amber-100 transition-colors flex items-center gap-1 shrink-0"
              title="추천 프리셋으로 1초 만에 기획 완성"
            >
              <Zap className="w-3 h-3 text-amber-500 fill-current" />
              <span className="hidden sm:inline">⚡ 1초 추천 완성</span>
            </button>

            <button
              onClick={handleResetChat}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              title="대화 다시 시작"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Message Thread */}
        <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 bg-neutral-50/30 dark:bg-neutral-950/30">
          {messages.map((msg, idx) => {
            const isDirector = msg.sender === 'director';
            const isLastMsg = idx === messages.length - 1;

            return (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${isDirector ? 'justify-start' : 'justify-end'} animate-fade-in`}
              >
                {isDirector && (
                  <div className="w-7 h-7 rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold shadow-xs">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}

                <div className={`max-w-[85%] sm:max-w-[80%] space-y-2`}>
                  {/* Message Bubble */}
                  <div
                    className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                      isDirector
                        ? 'bg-white dark:bg-neutral-800/90 text-neutral-800 dark:text-neutral-100 border border-neutral-200/80 dark:border-neutral-700/70 shadow-xs'
                        : 'bg-neutral-900 dark:bg-blue-600 text-white shadow-xs font-medium'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                    <span className={`block text-[9px] mt-1.5 ${isDirector ? 'text-neutral-400' : 'text-neutral-300 dark:text-blue-200'}`}>
                      {msg.timestamp}
                    </span>
                  </div>

                  {/* Dynamic Quick Reply Chips (Under latest Director message) */}
                  {isDirector && isLastMsg && msg.suggestedChips && msg.suggestedChips.length > 0 && !isAiThinking && (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center gap-1 text-[10px] font-semibold text-neutral-400">
                        <MessageSquareQuote className="w-3 h-3 text-blue-500" />
                        <span>빠른 답변 선택 (1-Click):</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.suggestedChips.map((chip, cIdx) => (
                          <button
                            key={cIdx}
                            onClick={() => {
                              if (chip.includes('제작 시작') || chip.includes('생성 시작')) {
                                handleConfirmAndProceed();
                              } else {
                                handleSendMessage(chip);
                              }
                            }}
                            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-neutral-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-neutral-700 dark:text-neutral-200 hover:text-blue-600 dark:hover:text-blue-300 border border-neutral-200/90 dark:border-neutral-700 hover:border-blue-300 transition-all text-left shadow-2xs active:scale-95 flex items-center gap-1"
                          >
                            <span>+ {chip}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {!isDirector && (
                  <div className="w-7 h-7 rounded-lg bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold shadow-xs">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            );
          })}

          {/* AI Thinking Animation Indicator */}
          {isAiThinking && (
            <div className="flex gap-2.5 justify-start animate-pulse">
              <div className="w-7 h-7 rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 flex items-center justify-center shrink-0 text-xs shadow-xs">
                <Bot className="w-3.5 h-3.5" />
              </div>
              <div className="p-3.5 rounded-2xl bg-white dark:bg-neutral-800/90 border border-neutral-200/80 dark:border-neutral-700/70 text-xs text-neutral-500 dark:text-neutral-400 flex items-center gap-2 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce [animation-delay:0.2s]" />
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce [animation-delay:0.4s]" />
                <span className="text-[11px] font-medium ml-1">디렉터 AI가 기획안을 분석 중입니다...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Chat Input Bar */}
        <div className="p-3 bg-white dark:bg-neutral-900 border-t border-neutral-100 dark:border-neutral-800/80 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="기획 의도, 타겟 고객, 원하는 톤앤매너 등을 자유롭게 입력하세요..."
              disabled={isAiThinking}
              className="flex-1 px-4 py-2.5 rounded-xl text-xs bg-neutral-100/80 dark:bg-neutral-800 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:bg-white dark:focus:bg-neutral-800 border border-transparent transition-all"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isAiThinking}
              className={`p-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center shrink-0 ${
                inputText.trim() && !isAiThinking
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 shadow-sm active:scale-95'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-400 cursor-not-allowed'
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* 2. Right Live Agreed Brief Widget (5 Cols) */}
      <div className="lg:col-span-5 flex flex-col justify-between h-[580px] sm:h-[620px] rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 p-5 shadow-sm space-y-4 overflow-y-auto">
        
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-neutral-100 dark:border-neutral-800/80">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <h3 className="text-xs font-bold text-neutral-900 dark:text-white">
                실시간 합의 기획안
              </h3>
            </div>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${
              hasStartedTopic 
                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400' 
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500'
            }`}>
              <CheckCircle2 className="w-3 h-3" />
              {hasStartedTopic ? '기획안 실시간 빌드업 중' : '대화 대기 중'}
            </span>
          </div>

          {/* Structured Plan Spec Cards */}
          <div className="space-y-2.5 text-xs">
            {/* 1. Campaign Title */}
            <div className="p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/60 dark:border-neutral-700/50 space-y-1">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
                🎯 캠페인 메인 주제
              </span>
              <p className="font-bold text-neutral-900 dark:text-white text-xs leading-snug">
                {agreedPlan.title || '디렉터와 대화를 나누면 주제가 자동으로 요약됩니다.'}
              </p>
            </div>

            {/* 2. Copy Style */}
            <div className="p-3 rounded-2xl bg-blue-50/50 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-900/40 space-y-1">
              <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider block">
                ✍️ 집중 카피라이팅 스타일
              </span>
              <div className="flex items-center justify-between">
                <span className="font-bold text-neutral-900 dark:text-white text-xs">
                  {agreedPlan.copyStyle}
                </span>
                <span className="text-[9px] font-bold bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded">
                  1종 집중
                </span>
              </div>
            </div>

            {/* 3. Core USP */}
            <div className="p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/60 dark:border-neutral-700/50 space-y-1">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
                💎 핵심 소구점 (Core USP)
              </span>
              <p className="text-neutral-700 dark:text-neutral-300 text-xs">
                {agreedPlan.coreUSP}
              </p>
            </div>

            {/* 4. Target Audience & Visual Vibe Grid */}
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/60 dark:border-neutral-700/50 space-y-0.5">
                <span className="text-[9px] font-bold text-neutral-400 uppercase block">
                  👥 타겟층
                </span>
                <p className="text-[11px] font-medium text-neutral-800 dark:text-neutral-200 truncate">
                  {agreedPlan.targetAudience}
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/60 dark:border-neutral-700/50 space-y-0.5">
                <span className="text-[9px] font-bold text-neutral-400 uppercase block">
                  🎨 썸네일 무드
                </span>
                <p className="text-[11px] font-medium text-neutral-800 dark:text-neutral-200 truncate">
                  {agreedPlan.visualVibe}
                </p>
              </div>
            </div>

            {/* 5. Target KPI */}
            <div className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/60 dark:border-neutral-700/50 flex items-center justify-between">
              <span className="text-[10px] font-bold text-neutral-400 flex items-center gap-1">
                <Target className="w-3 h-3 text-blue-500" />
                목표 알고리즘:
              </span>
              <span className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-300">
                {agreedPlan.kpiGoal}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom CTA Action Button */}
        <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800/80 space-y-2">
          <button
            onClick={handleConfirmAndProceed}
            className="w-full py-3.5 px-4 rounded-2xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 font-bold text-xs shadow-md hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-all flex items-center justify-center gap-2 active:scale-98"
          >
            <Bot className="w-4 h-4 text-blue-400 dark:text-blue-600" />
            <span>⚡ 이 기획으로 3인 에이전트 제작 시작하기</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          
          <p className="text-[10px] text-center text-neutral-400">
            클릭 시 콘텐츠 매니저 & 브랜드 QA 검수자가 맞춤 카피를 즉시 제작합니다.
          </p>
        </div>

      </div>

    </div>
  );
};
