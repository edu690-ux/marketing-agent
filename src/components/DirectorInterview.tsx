import React, { useEffect, useState } from 'react';
import { useContent } from '../context/ContentContext';
import { generateDirectorQuestions } from '../services/geminiService';
import { 
  Bot, 
  Sparkles, 
  ArrowRight, 
  HelpCircle, 
  CheckCircle2, 
  Loader2, 
  ArrowLeft,
  Flame,
  Zap,
  Eye,
  Target
} from 'lucide-react';
import { CONTENT_FORMATS, VIRAL_BENCHMARK_TEMPLATES } from '../data/presetKnowledge';
import { TargetKPI } from '../types/agent';

interface DirectorInterviewProps {
  onCompleteInterview: () => void;
}

export const DirectorInterview: React.FC<DirectorInterviewProps> = ({ onCompleteInterview }) => {
  const { 
    briefText, 
    selectedFormat, 
    selectedBrandDoc, 
    uploadedProductImage, 
    apiKey,
    directorQuestions, 
    setDirectorQuestions,
    directorAnswers,
    setDirectorAnswer,
    setCurrentStage
  } = useContent();

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedKPI, setSelectedKPI] = useState<TargetKPI>('ctr_reach');
  const [appliedTemplateId, setAppliedTemplateId] = useState<string | null>(null);

  const currentFormatObj = CONTENT_FORMATS.find(f => f.id === selectedFormat);
  const matchingViralTemplate = VIRAL_BENCHMARK_TEMPLATES.find(t => t.format === selectedFormat);

  // Fetch director questions on mount or when missing q_copy_style
  useEffect(() => {
    async function loadQuestions() {
      const hasCopyStyleQ = directorQuestions.some(q => q.id === 'q_copy_style');
      if (directorQuestions.length === 0 || !hasCopyStyleQ) {
        setIsLoading(true);
        try {
          const qs = await generateDirectorQuestions(
            briefText, 
            selectedBrandDoc, 
            selectedFormat, 
            uploadedProductImage, 
            apiKey
          );
          setDirectorQuestions(qs);
          // Auto select first suggested answer by default
          qs.forEach(q => {
            if (q.suggestedAnswers && q.suggestedAnswers.length > 0 && !directorAnswers[q.id]) {
              setDirectorAnswer(q.id, q.suggestedAnswers[0]);
            }
          });
        } catch (err) {
          console.error("Failed to load director questions:", err);
        } finally {
          setIsLoading(false);
        }
      }
    }
    loadQuestions();
  }, [briefText, selectedFormat, selectedBrandDoc, uploadedProductImage, apiKey]);

  // Fast Track: Auto-fills best answers and immediately proceeds
  const handleFastTrack = () => {
    directorQuestions.forEach(q => {
      if (q.suggestedAnswers && q.suggestedAnswers.length > 0) {
        setDirectorAnswer(q.id, q.suggestedAnswers[0]);
      }
    });
    onCompleteInterview();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
      
      {/* Top Header Breadcrumb */}
      <div className="flex items-center justify-between border-b border-neutral-200/80 dark:border-neutral-800 pb-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500">
          <span>Stage 02 브리프</span>
          <ArrowRight className="w-3 h-3" />
          <span className="text-blue-600 dark:text-blue-400 font-bold">Stage 03 👑 디렉터 지능형 역질문 & 비전 디렉팅</span>
        </div>
        <button
          onClick={() => setCurrentStage(2)}
          className="yt-btn-secondary text-xs px-3 py-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          브리프 수정하기
        </button>
      </div>

      {/* Director Persona Greeting Card with Vision Status */}
      <div className="p-5 rounded-3xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 flex flex-col md:flex-row items-start justify-between gap-4 shadow-sm">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 flex items-center justify-center flex-shrink-0 shadow-sm">
            <Bot className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                수석 마케팅 디렉터(CMO) 에이전트
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                Gemini 3.7 Flash Vision
              </span>
              {uploadedProductImage && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-300/60 flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  제품 사진 비전 스캔 완료
                </span>
              )}
            </div>
            <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
              "작성해주신 <strong>[{currentFormatObj?.title.split(' (')[0]}]</strong> 브리프를 분석했습니다. 에이전트 팀이 디테일한 유튜브 커뮤니티 카피와 썸네일 이미지를 작성할 수 있도록, 아래 <strong>핵심 목표와 질문</strong>을 확인해 주세요!"
            </p>
          </div>
        </div>

        {/* Fast-Track 1-Click Button */}
        <button
          onClick={handleFastTrack}
          className="w-full md:w-auto px-4 py-2 rounded-xl bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-bold text-xs border border-neutral-200 dark:border-neutral-700 shadow-sm hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-all flex items-center justify-center gap-1.5 flex-shrink-0"
        >
          <Zap className="w-3.5 h-3.5 text-amber-500 fill-current" />
          <span>⚡ 추천값 1초 고속 생성</span>
        </button>
      </div>

      {/* 1. Target KPI Objective Selector */}
      <div className="p-4 rounded-2xl bg-white dark:bg-neutral-900/60 border border-neutral-200/80 dark:border-neutral-800 shadow-sm space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
            <Target className="w-4 h-4 text-blue-500" />
            1. 이번 콘텐츠의 1순위 알고리즘 KPI 목표 설정
          </span>
          <span className="text-[11px] text-neutral-400">목표에 따라 첫 3초 훅(Hook) 구조가 달라집니다.</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            onClick={() => setSelectedKPI('ctr_reach')}
            className={`p-3 rounded-xl text-left border transition-all ${
              selectedKPI === 'ctr_reach'
                ? 'border-neutral-900 dark:border-white bg-neutral-100/80 dark:bg-neutral-800 text-neutral-900 dark:text-white font-bold shadow-sm ring-1 ring-neutral-900 dark:ring-white'
                : 'border-neutral-200/80 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800/60'
            }`}
          >
            <div className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1">
              🔥 CTR 클릭률 & 탐색 도달
            </div>
            <div className="text-[11px] text-neutral-500 mt-0.5">강렬한 수치 훅과 시각적 호기심 유발</div>
          </button>

          <button
            onClick={() => setSelectedKPI('engagement_comments')}
            className={`p-3 rounded-xl text-left border transition-all ${
              selectedKPI === 'engagement_comments'
                ? 'border-neutral-900 dark:border-white bg-neutral-100/80 dark:bg-neutral-800 text-neutral-900 dark:text-white font-bold shadow-sm ring-1 ring-neutral-900 dark:ring-white'
                : 'border-neutral-200/80 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800/60'
            }`}
          >
            <div className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1">
              💬 댓글 & 팬덤 인게이지먼트
            </div>
            <div className="text-[11px] text-neutral-500 mt-0.5">댓글 500개 이상 유도하는 질문</div>
          </button>

          <button
            onClick={() => setSelectedKPI('conversion_sales')}
            className={`p-3 rounded-xl text-left border transition-all ${
              selectedKPI === 'conversion_sales'
                ? 'border-neutral-900 dark:border-white bg-neutral-100/80 dark:bg-neutral-800 text-neutral-900 dark:text-white font-bold shadow-sm ring-1 ring-neutral-900 dark:ring-white'
                : 'border-neutral-200/80 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800/60'
            }`}
          >
            <div className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1">
              🛍️ 신제품 구매 전환 (ROAS)
            </div>
            <div className="text-[11px] text-neutral-500 mt-0.5">핵심 USP 제형감과 혜택 강조</div>
          </button>
        </div>
      </div>

      {/* 2. Viral Benchmark Template Recommendation Banner */}
      {matchingViralTemplate && (
        <div className={`p-4 rounded-2xl border transition-all ${
          appliedTemplateId === matchingViralTemplate.id
            ? 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800/60 ring-1 ring-amber-400/50'
            : 'bg-white dark:bg-neutral-900/60 border-neutral-200/80 dark:border-neutral-800'
        }`}>
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-500 fill-current" />
                <span className="text-xs font-bold text-neutral-900 dark:text-white">
                  과거 성공 레퍼런스(Few-Shot) 벤치마킹 추천
                </span>
                <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                  성공 공식 매칭
                </span>
              </div>
              <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                {matchingViralTemplate.title}
              </p>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                👉 <strong>전략:</strong> {matchingViralTemplate.hookStrategy}
              </p>
            </div>

            <button
              onClick={() => setAppliedTemplateId(prev => prev === matchingViralTemplate.id ? null : matchingViralTemplate.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 flex-shrink-0 ${
                appliedTemplateId === matchingViralTemplate.id
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200'
              }`}
            >
              {appliedTemplateId === matchingViralTemplate.id ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  템플릿 적용됨
                </>
              ) : (
                '이 성공 템플릿 적용하기'
              )}
            </button>
          </div>
        </div>
      )}

      {/* 3. Deep-Dive Questions List */}
      {isLoading ? (
        <div className="p-12 text-center rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 space-y-3">
          <Loader2 className="w-7 h-7 text-neutral-800 dark:text-white animate-spin mx-auto" />
          <p className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
            디렉터 에이전트가 브리프 및 제품 이미지를 분석하고 역질문을 작성 중입니다...
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {directorQuestions.map((q, idx) => {
            const currentAnswer = directorAnswers[q.id] || '';

            return (
              <div
                key={q.id}
                className="p-4 rounded-2xl bg-white dark:bg-neutral-900/60 border border-neutral-200/80 dark:border-neutral-800 shadow-sm space-y-2.5 transition-all hover:border-neutral-300 dark:hover:border-neutral-700"
              >
                {/* Question Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-bold text-[11px] flex-shrink-0 mt-0.5">
                      Q{idx + 1}
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-neutral-900 dark:text-white leading-snug">
                        {q.question}
                      </h4>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 flex items-center gap-1 mt-0.5">
                        <HelpCircle className="w-3 h-3 text-neutral-400" />
                        {q.purpose}
                      </p>
                      {q.visionContextNote && (
                        <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-[10px] text-emerald-700 dark:text-emerald-300 font-semibold">
                          <Eye className="w-3 h-3" />
                          {q.visionContextNote}
                        </div>
                      )}
                    </div>
                  </div>

                  {currentAnswer && (
                    <span className="hidden sm:flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full flex-shrink-0">
                      <CheckCircle2 className="w-3 h-3" />
                      선택 완료
                    </span>
                  )}
                </div>

                {/* Suggested Answer Chips */}
                {q.suggestedAnswers && q.suggestedAnswers.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <span className="text-[10px] font-semibold text-neutral-400">
                      추천 답변:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {q.suggestedAnswers.map((sug, sIdx) => {
                        const isSelected = currentAnswer === sug;
                        return (
                          <button
                            key={sIdx}
                            onClick={() => setDirectorAnswer(q.id, sug)}
                            className={`text-left px-3 py-1.5 rounded-xl text-xs transition-all flex items-center gap-1.5 ${
                              isSelected
                                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 font-semibold shadow-sm'
                                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                            }`}
                          >
                            <Sparkles className={`w-3 h-3 flex-shrink-0 ${isSelected ? 'text-amber-400' : 'text-neutral-400'}`} />
                            <span>{sug}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Custom Answer Input */}
                <div className="pt-1">
                  <input
                    type="text"
                    value={currentAnswer}
                    onChange={(e) => setDirectorAnswer(q.id, e.target.value)}
                    placeholder="또는 원하는 답변을 직접 입력하세요..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-neutral-400"
                  />
                </div>
              </div>
            );
          })}

          {/* Action Button */}
          <div className="p-5 rounded-3xl bg-neutral-900 dark:bg-neutral-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg border border-neutral-800">
            <div className="space-y-0.5 text-center sm:text-left">
              <div className="font-bold text-xs flex items-center justify-center sm:justify-start gap-1.5 text-white">
                <Target className="w-3.5 h-3.5 text-blue-400" />
                선택된 KPI ({selectedKPI.toUpperCase()}) 및 답변이 준비되었습니다.
              </div>
              <p className="text-[11px] text-neutral-400">
                디렉터가 기획서를 확정하고 콘텐츠 생성 및 QA 검수를 시작합니다.
              </p>
            </div>

            <button
              onClick={onCompleteInterview}
              className="yt-btn-primary px-6 py-3 text-xs font-bold active:scale-95 flex-shrink-0"
            >
              <span>에이전트 오케스트레이션 실행 (생성 & QA)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
