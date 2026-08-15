import React, { useEffect, useState } from 'react';
import { useContent } from '../context/ContentContext';
import { generateContentDraft, inspectAndReviseQA } from '../services/geminiService';
import { 
  Bot, 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  Loader2, 
  ArrowRight, 
  Layers, 
  BarChart2, 
  RotateCcw,
  SlidersHorizontal,
  Send,
  Eye,
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  MessageSquare
} from 'lucide-react';
import { CONTENT_FORMATS } from '../data/presetKnowledge';
import { QAStrictnessLevel } from '../types/agent';

interface AgentThinkingPanelProps {
  onProceedToImageGen: () => void;
}

export const AgentThinkingPanel: React.FC<AgentThinkingPanelProps> = ({ onProceedToImageGen }) => {
  const { 
    briefText, 
    directorAnswers, 
    selectedFormat, 
    selectedBrandDoc, 
    uploadedProductImage, 
    apiKey,
    setTaskBrief, 
    setPostData, 
    postData, 
    setQaReport, 
    qaReport,
    setCurrentStage,
    includeImage
  } = useContent();

  const [stepPhase, setStepPhase] = useState<'director' | 'content_manager' | 'qa_editor' | 'completed'>('director');
  const [strictness, setStrictness] = useState<QAStrictnessLevel>('balanced');
  const [customFeedback, setCustomFeedback] = useState<string>('');
  const [isReevaluating, setIsReevaluating] = useState<boolean>(false);
  const [isQaAccordionOpen, setIsQaAccordionOpen] = useState<boolean>(false);

  const currentFormatObj = CONTENT_FORMATS.find(f => f.id === selectedFormat);

  const addLog = (log: string) => {
    console.log(`[AgentOrchestration] ${log}`);
  };

  const runReInspection = async (feedbackText?: string, newStrictness?: QAStrictnessLevel) => {
    if (!postData) return;
    setIsReevaluating(true);
    const targetStrictness = newStrictness || strictness;
    addLog(`🕵️ [브랜드 QA 검수자]: 검수 설정 변경 (${targetStrictness}) 및 재교정 실행 중...`);

    try {
      const { qaReport: newReport, revisedPostData } = await inspectAndReviseQA(
        postData,
        selectedBrandDoc,
        targetStrictness,
        feedbackText,
        apiKey
      );
      setQaReport(newReport);
      setPostData(revisedPostData);
      addLog(`🕵️ [브랜드 QA 검수자]: 재검수 완료! 종합 적합도: ${newReport.toneScore}점`);
      setCustomFeedback('');
    } catch (err) {
      console.error("Re-inspection error:", err);
      addLog(`❌ 재검수 오류: ${String(err)}`);
    } finally {
      setIsReevaluating(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function runOrchestration() {
      if (postData && qaReport) {
        setStepPhase('completed');
        return;
      }

      try {
        // Step 1: Director Task Brief
        setStepPhase('director');
        addLog('👑 [디렉터 에이전트]: 브리프 및 인터뷰 답변 분석 중...');
        await new Promise(r => setTimeout(r, 600));

        if (!isMounted) return;
        addLog('👑 [디렉터 에이전트]: 캠페인 Task Brief 작성 완료. 커뮤니티 매니저에게 작업 위임.');

        // Step 2: Content Manager
        setStepPhase('content_manager');
        const chosenStyle = directorAnswers['q_copy_style'] || '📊 팩트/수치형 (PAS 모델)';
        addLog(`💬 [커뮤니티 매니저]: 선택된 [${chosenStyle.split(' (')[0]}] 스타일에 집중하여 단일 맞춤 초안${includeImage ? ' 및 스튜디오 프롬프트' : ''} 작성 중... (토큰 절약 모드)`);
        
        const { taskBrief: newBrief, postData: draftPost } = await generateContentDraft(
          briefText,
          directorAnswers,
          selectedBrandDoc,
          selectedFormat,
          uploadedProductImage,
          apiKey,
          includeImage
        );

        if (!isMounted) return;
        setTaskBrief(newBrief);
        addLog(`💬 [커뮤니티 매니저]: [${chosenStyle.split(' (')[0]}] 맞춤 단일 초안 작성 완료! 브랜드 검수자에게 4대 매트릭스 검수 요청.`);

        // Step 3: QA Editor
        setStepPhase('qa_editor');
        addLog('🕵️ [브랜드 QA 검수자]: 4대 다차원 컴플라이언스(법적 규제/브랜드 철학/팩트/유튜브 안전성) 1:1 대조 검수 중...');
        await new Promise(r => setTimeout(r, 800));

        const { qaReport: report, revisedPostData } = await inspectAndReviseQA(
          draftPost,
          selectedBrandDoc,
          strictness,
          undefined,
          apiKey
        );

        if (!isMounted) return;
        setQaReport(report);
        setPostData(revisedPostData);
        
        if (report.status === 'PASS') {
          addLog('🕵️ [브랜드 QA 검수자]: ✅ 사내 4대 컴플라이언스 100% 통과! (최종 승인)');
        } else {
          addLog(`🕵️ [브랜드 QA 검수자]: ⚠️ 금칙어 감지 및 자율 교정(Self-Reflection) 완료! (${report.forbiddenWordsFound.join(', ')})`);
        }

        setStepPhase('completed');
      } catch (err) {
        console.error("Orchestration error:", err);
        addLog(`❌ 오류 발생: ${String(err)}`);
        setStepPhase('completed');
      }
    }

    runOrchestration();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200/80 dark:border-neutral-800 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">
            <span>Stage 03</span>
            <span>•</span>
            <span>3인 에이전트 협업 제작 & 브랜드 QA 검수</span>
          </div>
          <h2 className="text-xl font-bold text-neutral-900 dark:text-white tracking-tight">
            3인 에이전트 맞춤 제작 & 실시간 검수
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            콘텐츠 매니저가 기획안에 맞춰 초안을 제작하고, 브랜드 QA 검수자가 사내 규정을 실시간 대조 검수합니다.
          </p>
        </div>

        <button
          onClick={() => setCurrentStage(2)}
          className="yt-btn-secondary text-xs px-3.5 py-2"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          처음부터 다시 기획
        </button>
      </div>

      {/* 3 Agents Pipeline Stepper */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Agent 1: Director */}
        <div className={`p-3.5 rounded-2xl border transition-all ${
          stepPhase === 'director'
            ? 'border-neutral-900 dark:border-white bg-neutral-100/80 dark:bg-neutral-800 ring-1 ring-neutral-900 dark:ring-white shadow-xs'
            : 'border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900/60'
        }`}>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 flex items-center justify-center font-bold text-xs shadow-xs">
                👑
              </div>
              <div>
                <h4 className="text-xs font-bold text-neutral-900 dark:text-white">
                  1. 수석 디렉터
                </h4>
                <span className="text-[10px] text-neutral-500">기획 총괄 & Brief 수립</span>
              </div>
            </div>
            {stepPhase === 'director' ? (
              <Loader2 className="w-4 h-4 text-neutral-900 dark:text-white animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            )}
          </div>
          <p className="text-[10px] text-neutral-500 dark:text-neutral-400">
            마케터와 1:1 대화 합의 기획안 및 카피 스타일 지시 완료
          </p>
        </div>

        {/* Agent 2: Content Manager */}
        <div className={`p-3.5 rounded-2xl border transition-all ${
          stepPhase === 'content_manager'
            ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 ring-1 ring-blue-500 shadow-xs'
            : 'border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900/60'
        }`}>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                💬
              </div>
              <div>
                <h4 className="text-xs font-bold text-neutral-900 dark:text-white">
                  2. 커뮤니티 매니저
                </h4>
                <span className="text-[10px] text-neutral-500">1종 집중 초안 제작</span>
              </div>
            </div>
            {stepPhase === 'content_manager' ? (
              <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
            ) : stepPhase === 'director' ? (
              <span className="w-2 h-2 rounded-full bg-neutral-300 dark:bg-neutral-700" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            )}
          </div>
          <p className="text-[10px] text-neutral-500 dark:text-neutral-400">
            선택된 카피 스타일에 집중하여 단일 완성 초안 정밀 제작
          </p>
        </div>

        {/* Agent 3: QA Editor */}
        <div className={`p-3.5 rounded-2xl border transition-all ${
          stepPhase === 'qa_editor' || isReevaluating
            ? 'border-purple-500 bg-purple-50/50 dark:bg-purple-950/30 ring-1 ring-purple-500 shadow-xs'
            : 'border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900/60'
        }`}>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-purple-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                🕵️
              </div>
              <div>
                <h4 className="text-xs font-bold text-neutral-900 dark:text-white">
                  3. 브랜드 QA 검수자
                </h4>
                <span className="text-[10px] text-neutral-500">4대 매트릭스 & 자가교정</span>
              </div>
            </div>
            {stepPhase === 'qa_editor' || isReevaluating ? (
              <Loader2 className="w-4 h-4 text-purple-500 animate-spin" />
            ) : stepPhase === 'completed' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            ) : (
              <span className="w-2 h-2 rounded-full bg-neutral-300 dark:bg-neutral-700" />
            )}
          </div>
          <p className="text-[10px] text-neutral-500 dark:text-neutral-400">
            법적 규제/브랜드 철학 4대 대조 및 Self-Reflection 자율 교정
          </p>
        </div>
      </div>

      {/* Main Content & Side-by-Side Workshop Layout */}
      {stepPhase === 'completed' && postData && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* ========================================================
              LEFT COLUMN (7 Cols): Draft Canvas Centerpiece ONLY
             ======================================================== */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Primary YouTube Community Draft Card */}
            <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-sm space-y-5">
              
              {/* Draft Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-3.5">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-blue-600 text-white">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-neutral-900 dark:text-white tracking-tight">
                      생성된 유튜브 커뮤니티 기획 초안
                    </h3>
                    <span className="text-[10px] text-neutral-400">
                      유튜브 피드 최적화 레이아웃 & 실시간 렌더링
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-900/40">
                    {currentFormatObj?.title.split(' (')[0]}
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-900/40 flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    1종 집중 완성
                  </span>
                </div>
              </div>

              {/* Focused Style Info Banner */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200/70 dark:border-neutral-700/60 text-xs">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <span className="text-neutral-500 dark:text-neutral-400 text-[11px]">적용된 카피 스타일:</span>
                  <span className="font-bold text-neutral-900 dark:text-white">
                    {postData.copyStyle || directorAnswers['q_copy_style'] || '📊 팩트/수치형 (Data & USP: PAS 모델)'}
                  </span>
                </div>
                {isReevaluating && (
                  <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 flex items-center gap-1 animate-pulse">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    수정 중...
                  </span>
                )}
              </div>

              {/* Headline Block */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider block">
                  📢 메인 헤드라인 (첫 3초 시선 훅)
                </label>
                <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950/70 border border-neutral-200/80 dark:border-neutral-800 font-extrabold text-sm sm:text-base text-neutral-900 dark:text-white leading-snug">
                  {postData.headline}
                </div>
              </div>

              {/* Body Text Block */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider block">
                  📄 커뮤니티 본문 텍스트
                </label>
                <div className="p-4 sm:p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-950/70 border border-neutral-200/80 dark:border-neutral-800 text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed whitespace-pre-wrap font-normal">
                  {postData.bodyText}
                </div>
              </div>

              {/* Hashtags */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider block">
                  🏷️ 추천 태그
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {postData.hashtags.map((tag, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-blue-50/70 dark:bg-neutral-800 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-neutral-700">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Specific Widget Specs (A/B Poll or Card News) */}
              {selectedFormat === 'ab_poll' && postData.pollOptions && (
                <div className="space-y-2 p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950/60 border border-neutral-200/80 dark:border-neutral-800">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-900 dark:text-white">
                    <BarChart2 className="w-4 h-4 text-emerald-500" />
                    A/B 투표 문항 설계
                  </div>
                  <div className="space-y-1.5">
                    {postData.pollOptions.map((opt, idx) => (
                      <div key={opt.id} className="p-2.5 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200/80 dark:border-neutral-700 text-xs font-medium text-neutral-800 dark:text-neutral-200 flex items-center justify-between">
                        <span>{idx + 1}. {opt.text}</span>
                        <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">{opt.votesPercent}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedFormat === 'card_news' && postData.cardSlides && (
                <div className="space-y-2 p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950/60 border border-neutral-200/80 dark:border-neutral-800">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-900 dark:text-white">
                    <Layers className="w-4 h-4 text-blue-500" />
                    카드뉴스 스토리보드 ({postData.cardSlides.length}장)
                  </div>
                  <div className="space-y-1.5">
                    {postData.cardSlides.map((slide) => (
                      <div key={slide.slideIndex} className="p-2.5 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200/80 dark:border-neutral-700 text-xs">
                        <div className="font-bold text-neutral-900 dark:text-white">{slide.title}</div>
                        <div className="text-[11px] text-neutral-500 dark:text-neutral-400">{slide.caption}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {includeImage && postData.primaryImagePrompt && (
                <div className="space-y-1.5 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-neutral-600 dark:text-neutral-400 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      Nano Banana 2 Lite 이미지 프롬프트 (Stage 4 자동 렌더링용)
                    </label>
                    {qaReport?.visualPromptSafe && (
                      <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        비주얼 안전성 검증 완료
                      </span>
                    )}
                  </div>
                  <div className="p-3.5 rounded-2xl bg-neutral-900 text-neutral-300 font-mono text-xs leading-relaxed break-words border border-neutral-800">
                    {postData.primaryImagePrompt}
                  </div>
                </div>
              )}

            </div>

          </div>

          {/* ========================================================
              RIGHT COLUMN (5 Cols): Refinement Chat -> QA Report -> CTA
             ======================================================== */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* 1. Marketer AI Refinement Chat Window */}
            <div className="p-5 rounded-3xl bg-white dark:bg-neutral-900 border border-purple-200/80 dark:border-purple-900/60 shadow-sm space-y-3.5">
              
              <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center font-bold">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-neutral-900 dark:text-white">
                      초안 수정을 위한 대화 창
                    </h4>
                    <span className="text-[10px] text-neutral-400">
                      AI와 실시간으로 대화하며 즉시 수정
                    </span>
                  </div>
                </div>

                {isReevaluating && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center gap-1 animate-pulse">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    수정 중
                  </span>
                )}
              </div>

              {/* Fast 1-Click Suggestion Chips */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
                  ⚡ 1초 원클릭 추천 수정
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    '✨ 이모지 & 톤앤매너 더 친근하게',
                    '🔥 여름 프로모션 혜택 문구 강조',
                    '💬 댓글 유도 질문 추가',
                    '🌿 브랜드 철학과 성분 스토리 보강'
                  ].map((chip, cIdx) => (
                    <button
                      key={cIdx}
                      onClick={() => runReInspection(chip)}
                      disabled={isReevaluating}
                      className="px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-neutral-50 dark:bg-neutral-800 hover:bg-purple-50 dark:hover:bg-purple-950/50 text-neutral-700 dark:text-neutral-300 hover:text-purple-700 dark:hover:text-purple-300 border border-neutral-200/80 dark:border-neutral-700 hover:border-purple-300 transition-all text-left shadow-2xs active:scale-95 disabled:opacity-50"
                    >
                      + {chip}
                    </button>
                  ))}
                </div>
              </div>

              {/* Refinement Prompt Bar */}
              <div className="space-y-1.5 pt-1">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
                  💬 자유 피드백 입력
                </label>
                <div className="space-y-2">
                  <textarea
                    rows={3}
                    value={customFeedback}
                    onChange={(e) => setCustomFeedback(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey && customFeedback.trim() && !isReevaluating) {
                        e.preventDefault();
                        runReInspection(customFeedback);
                      }
                    }}
                    disabled={isReevaluating}
                    placeholder="예: 첫 문장에 시원한 얼음 이모지를 넣고, 가격 혜택을 1줄 추가해줘... (Enter로 전송)"
                    className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40 resize-none leading-relaxed transition-all"
                  />
                  <button
                    onClick={() => runReInspection(customFeedback)}
                    disabled={!customFeedback.trim() || isReevaluating}
                    className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold disabled:opacity-40 transition-all flex items-center justify-center gap-1.5 shadow-xs active:scale-95"
                  >
                    <Send className={`w-3.5 h-3.5 ${isReevaluating ? 'animate-spin' : ''}`} />
                    <span>초안 수정 및 자율 재검수 요청</span>
                  </button>
                </div>
              </div>

            </div>

            {/* 2. Brand QA 4-Dimensional Compliance Review (Positioned Directly Below the Modification Chat Window) */}
            <div className="rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-sm overflow-hidden transition-all">
              
              {/* Accordion Header Toggle */}
              <button
                onClick={() => setIsQaAccordionOpen(!isQaAccordionOpen)}
                className="w-full p-4 flex items-center justify-between text-left hover:bg-neutral-50/70 dark:hover:bg-neutral-800/40 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-purple-50 dark:bg-purple-950/40 border border-purple-200/60 dark:border-purple-800/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-neutral-900 dark:text-white">
                        사내 브랜드 QA 검수 리포트
                      </h4>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        qaReport?.status === 'PASS'
                          ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-300/60'
                          : 'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border border-amber-300/60'
                      }`}>
                        {qaReport?.status === 'PASS' ? '✅ 통과' : '⚠️ 자율 교정'}
                      </span>
                    </div>
                    <span className="text-[10px] text-neutral-400">
                      종합 적합도: <strong className="text-emerald-600 dark:text-emerald-400">{qaReport?.toneScore || 95}점</strong>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] font-semibold text-purple-600 dark:text-purple-400">
                    {isQaAccordionOpen ? '접기' : '펼치기'}
                  </span>
                  <div className="p-1 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-500">
                    {isQaAccordionOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </div>
                </div>
              </button>

              {/* Accordion Expanded Details */}
              {isQaAccordionOpen && (
                <div className="p-4 pt-0 border-t border-neutral-100 dark:border-neutral-800 space-y-3.5 animate-fade-in text-xs">
                  
                  {/* Strictness Mode Switcher & Overall Score Bar */}
                  <div className="space-y-2 pt-2.5">
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/60 dark:border-neutral-700/50">
                      <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300">종합 적합도:</span>
                      <span className="font-extrabold text-sm text-emerald-600 dark:text-emerald-400">
                        {qaReport?.toneScore || 95} / 100점
                      </span>
                    </div>

                    <div className="p-2 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/60 dark:border-neutral-700/50 flex items-center justify-between">
                      <span className="font-semibold text-neutral-600 dark:text-neutral-400 flex items-center gap-1 text-[10px]">
                        <SlidersHorizontal className="w-3 h-3" />
                        엄격도:
                      </span>
                      <div className="flex gap-1">
                        {(['strict', 'balanced', 'relaxed'] as QAStrictnessLevel[]).map((mode) => (
                          <button
                            key={mode}
                            onClick={() => {
                              setStrictness(mode);
                              runReInspection(undefined, mode);
                            }}
                            className={`px-2 py-0.5 rounded-lg text-[9px] font-bold transition-all ${
                              strictness === mode
                                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 shadow-xs'
                                : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200'
                            }`}
                          >
                            {mode === 'strict' ? '🛡️ 엄격' : mode === 'balanced' ? '⚖️ 균형' : '⚡ 바이럴'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 4 Dimension Progress Bars */}
                  <div className="space-y-2 pt-0.5">
                    {/* 1. Legal Compliance */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-neutral-500">
                        <span>⚖️ 법적 컴플라이언스</span>
                        <strong className="text-emerald-600 dark:text-emerald-400">{qaReport?.dimensionScores?.legalCompliance || 98}%</strong>
                      </div>
                      <div className="w-full h-1.5 bg-neutral-200 dark:bg-neutral-700 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${qaReport?.dimensionScores?.legalCompliance || 98}%` }} />
                      </div>
                    </div>

                    {/* 2. Brand Identity */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-neutral-500">
                        <span>🌿 브랜드 철학 & 톤앤매너</span>
                        <strong className="text-teal-600 dark:text-teal-400">{qaReport?.dimensionScores?.brandIdentity || 96}%</strong>
                      </div>
                      <div className="w-full h-1.5 bg-neutral-200 dark:bg-neutral-700 rounded-full overflow-hidden">
                        <div className="h-full bg-teal-500 rounded-full" style={{ width: `${qaReport?.dimensionScores?.brandIdentity || 96}%` }} />
                      </div>
                    </div>

                    {/* 3. Fact Grounding */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-neutral-500">
                        <span>📊 팩트 정합성</span>
                        <strong className="text-blue-600 dark:text-blue-400">{qaReport?.dimensionScores?.factGrounding || 98}%</strong>
                      </div>
                      <div className="w-full h-1.5 bg-neutral-200 dark:bg-neutral-700 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${qaReport?.dimensionScores?.factGrounding || 98}%` }} />
                      </div>
                    </div>

                    {/* 4. YouTube Safety */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-neutral-500">
                        <span>📱 유튜브 안전성</span>
                        <strong className="text-purple-600 dark:text-purple-400">{qaReport?.dimensionScores?.youtubeSafety || 99}%</strong>
                      </div>
                      <div className="w-full h-1.5 bg-neutral-200 dark:bg-neutral-700 rounded-full overflow-hidden">
                        <div className="h-full bg-purple-500 rounded-full" style={{ width: `${qaReport?.dimensionScores?.youtubeSafety || 99}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* Diff Changes Visualizer (if any) */}
                  {qaReport?.diffChanges && qaReport.diffChanges.length > 0 && (
                    <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60 space-y-1">
                      <div className="flex items-center gap-1 text-[10px] font-bold text-amber-900 dark:text-amber-300">
                        <AlertTriangle className="w-3 h-3 text-amber-600" />
                        Self-Reflection 자율 교정 내역
                      </div>
                      <div className="space-y-1">
                        {qaReport.diffChanges.map((diff, i) => (
                          <div key={i} className="p-1.5 rounded-lg bg-white dark:bg-neutral-900 text-[9px] space-y-0.5 border border-amber-200/70 dark:border-amber-900/40">
                            <div className="flex items-center gap-1">
                              <span className="line-through text-neutral-400 font-semibold">{diff.before}</span>
                              <span>➔</span>
                              <span className="text-emerald-600 dark:text-emerald-400 font-bold">{diff.after}</span>
                            </div>
                            <p className="text-[8px] text-neutral-400">{diff.reason}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* QA Review Comments */}
                  <div className="space-y-1 text-xs">
                    <span className="font-semibold text-neutral-700 dark:text-neutral-300 text-[10px]">
                      검수 총평:
                    </span>
                    <p className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 text-neutral-700 dark:text-neutral-300 text-[10px] leading-relaxed border border-neutral-100 dark:border-neutral-800">
                      {qaReport?.reviewComments}
                    </p>
                  </div>

                </div>
              )}

            </div>

            {/* 3. Next Stage Progression CTA Card */}
            <div className="p-5 rounded-3xl bg-neutral-900 dark:bg-neutral-800 text-white shadow-md space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold">초안 확정 및 다음 단계</span>
              </div>
              <p className="text-[11px] text-neutral-300 leading-relaxed">
                초안이 마음에 드시면 다음 단계로 이동하여 고화질 비주얼 제작 또는 최종 라이브 뷰어를 확인하세요.
              </p>
              <button
                onClick={onProceedToImageGen}
                className="w-full py-3.5 rounded-2xl bg-white hover:bg-neutral-100 text-neutral-950 text-xs font-extrabold shadow-sm active:scale-95 flex items-center justify-center gap-2 transition-all"
              >
                <span>{includeImage ? 'Stage 4 이미지 스튜디오 진행' : 'Stage 5 라이브 뷰어 바로가기'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
