import React, { useState } from 'react';
import { useContent } from '../context/ContentContext';
import { 
  Smartphone, 
  Monitor, 
  ThumbsUp, 
  ThumbsDown, 
  MessageSquare, 
  Share2, 
  MoreVertical, 
  CheckCircle, 
  Sparkles, 
  Copy, 
  Check, 
  Download, 
  Edit3, 
  Send, 
  RotateCcw, 
  ArrowLeft, 
  Heart, 
  Pin,
  ChevronLeft,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { refinePostWithFeedback } from '../services/geminiService';

export const YouTubeLiveViewer: React.FC = () => {
  const { 
    postData, 
    setPostData, 
    selectedFormat, 
    setCurrentStage, 
    apiKey, 
    resetWorkflow,
    includeImage
  } = useContent();

  // Viewport mode: 'mobile' (375px) | 'desktop'
  const [viewportMode, setViewportMode] = useState<'mobile' | 'desktop'>('mobile');
  
  // Interactive Simulator States
  const [userLiked, setUserLiked] = useState<boolean>(false);
  const [likesCount, setLikesCount] = useState<number>(postData?.likesCount || 1240);
  const [selectedPollOption, setSelectedPollOption] = useState<string | null>(null);
  const [pollVotes] = useState<Record<string, number>>({
    opt_1: 68,
    opt_2: 32,
    opt_3: 15
  });
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  // HITL Pinpoint Editing States
  const [isInlineEditMode, setIsInlineEditMode] = useState<boolean>(false);
  const [editedHeadline, setEditedHeadline] = useState<string>(postData?.headline || '');
  const [editedBodyText, setEditedBodyText] = useState<string>(postData?.bodyText || '');
  const [editedHashtags, setEditedHashtags] = useState<string>(postData?.hashtags?.join(' ') || '');
  
  // AI HITL Feedback Prompt
  const [hitlPrompt, setHitlPrompt] = useState<string>('');
  const [isAiRefining, setIsAiRefining] = useState<boolean>(false);
  const [copyToast, setCopyToast] = useState<string | null>(null);

  if (!postData) {
    return (
      <div className="p-12 text-center rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
        <Sparkles className="w-10 h-10 text-blue-500 mx-auto animate-pulse" />
        <h3 className="text-base font-bold text-neutral-900 dark:text-white">생성된 콘텐츠 데이터가 없습니다.</h3>
        <p className="text-xs text-neutral-500">Stage 3 에이전트 생성 단계로 이동하여 콘텐츠를 생성해 주세요.</p>
        <button onClick={() => setCurrentStage(3)} className="yt-btn-primary text-xs px-4 py-2">
          Stage 3으로 이동
        </button>
      </div>
    );
  }

  // Handle Likes Toggle
  const handleToggleLike = () => {
    if (userLiked) {
      setUserLiked(false);
      setLikesCount(prev => prev - 1);
    } else {
      setUserLiked(true);
      setLikesCount(prev => prev + 1);
    }
  };

  // Handle Poll Vote
  const handleVotePoll = (optId: string) => {
    setSelectedPollOption(optId);
  };

  // HITL Multi-turn Revision History Stack
  interface HistoryEntry {
    id: string;
    timestamp: string;
    summary: string;
    post: typeof postData;
  }

  const [historyStack, setHistoryStack] = useState<HistoryEntry[]>([
    {
      id: 'init_v1',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      summary: 'v1. 에이전트 초안',
      post: postData
    }
  ]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  const pushHistory = (newPost: typeof postData, summary: string) => {
    const newEntry: HistoryEntry = {
      id: `rev_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      summary: `v${historyStack.length + 1}. ${summary}`,
      post: newPost
    };
    const updated = [...historyStack.slice(0, historyIndex + 1), newEntry];
    setHistoryStack(updated);
    setHistoryIndex(updated.length - 1);
  };

  const handleRestoreVersion = (index: number) => {
    if (index < 0 || index >= historyStack.length) return;
    const target = historyStack[index];
    setPostData(target.post);
    setEditedHeadline(target.post.headline);
    setEditedBodyText(target.post.bodyText);
    setEditedHashtags(target.post.hashtags.join(' '));
    setHistoryIndex(index);
    triggerToast(`[${target.summary}] 버전으로 복원되었습니다.`);
  };

  // Save Direct Inline Edits
  const handleSaveInlineEdits = () => {
    const updatedHashtags = editedHashtags
      .split(' ')
      .map(t => t.trim())
      .filter(t => t.length > 0)
      .map(t => t.startsWith('#') ? t : `#${t}`);

    const updated = {
      ...postData,
      headline: editedHeadline,
      bodyText: editedBodyText,
      hashtags: updatedHashtags
    };
    setPostData(updated);
    setIsInlineEditMode(false);
    pushHistory(updated, '직접 수정');
    triggerToast('수정 내용이 실시간 반영되었습니다.');
  };

  // AI HITL Pinpoint Refine
  const handleAiRefine = async (customPrompt?: string) => {
    const query = customPrompt || hitlPrompt;
    if (!query.trim()) return;

    setIsAiRefining(true);
    try {
      const refined = await refinePostWithFeedback(postData, query.trim(), apiKey);
      setPostData(refined);
      setEditedHeadline(refined.headline);
      setEditedBodyText(refined.bodyText);
      setEditedHashtags(refined.hashtags.join(' '));
      setHitlPrompt('');
      pushHistory(refined, `AI: "${query.length > 10 ? query.slice(0, 10) + '...' : query}"`);
      triggerToast('AI 핀포인트 수정이 완료되었습니다.');
    } catch (err) {
      console.error(err);
      triggerToast('수정 처리 중 오류가 발생했습니다.');
    } finally {
      setIsAiRefining(false);
    }
  };

  // Copy Whole Post Text for YouTube
  const handleCopyPostText = async () => {
    const fullText = `${postData.headline}\n\n${postData.bodyText}\n\n${postData.hashtags.join(' ')}`;
    try {
      await navigator.clipboard.writeText(fullText);
      triggerToast('📋 유튜브 커뮤니티 텍스트가 복사되었습니다!');
    } catch (err) {
      console.error(err);
    }
  };

  // Download Current Image
  const handleDownloadImage = () => {
    const activeImg = postData.cardSlides?.[activeSlideIndex]?.imageUrl || postData.primaryImageUrl;
    if (!activeImg) return;
    const link = document.createElement('a');
    link.href = activeImg;
    link.download = `youtube-post-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast('💾 고화질 이미지가 다운로드되었습니다.');
  };

  const triggerToast = (msg: string) => {
    setCopyToast(msg);
    setTimeout(() => setCopyToast(null), 3000);
  };

  const slides = postData.cardSlides || [
    {
      slideIndex: 1,
      title: '01. 급속 쿨링 솔루션',
      caption: '체감 온도 즉각 -5.2℃ 하강',
      imagePrompt: '',
      imageUrl: postData.primaryImageUrl
    }
  ];

  return (
    <div className="animate-fade-in space-y-4 pb-12">
      
      {/* Sleek Top Navigation */}
      <div className="flex items-center justify-between border-b border-neutral-200/80 dark:border-neutral-800 pb-3">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-[11px] font-bold">
            Stage 5
          </span>
          <h2 className="text-base font-bold text-neutral-900 dark:text-white">
            유튜브 라이브 뷰어 & AI 에디터
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="https://studio.youtube.com"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs active:scale-95"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>유튜브로 이동</span>
          </a>
          <button
            onClick={() => setCurrentStage(includeImage ? 4 : 3)}
            className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-1.5 transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{includeImage ? '이전 (이미지 스튜디오)' : '이전 (기획 초안)'}</span>
          </button>
          <button
            onClick={resetWorkflow}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 flex items-center gap-1 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>새 기획 시작</span>
          </button>
        </div>
      </div>

      {/* 2-Column Clean Workspace: Left (Editor + AI Assistant) / Right (Live Viewer) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* ========================================================
            LEFT COLUMN (5 Cols): Content Text Editor & AI Refinement Assistant
           ======================================================== */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* 1. Content Text Editor Card */}
          <div className="p-5 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
              <span className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                <Edit3 className="w-3.5 h-3.5 text-blue-500" />
                콘텐츠 텍스트 에디터
              </span>
              <button
                onClick={() => {
                  if (isInlineEditMode) handleSaveInlineEdits();
                  else setIsInlineEditMode(true);
                }}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                  isInlineEditMode
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200'
                }`}
              >
                {isInlineEditMode ? '✓ 저장하기' : '✏️ 편집 모드'}
              </button>
            </div>

            {isInlineEditMode ? (
              /* Inline Editable Inputs */
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase">헤드라인</label>
                  <input
                    type="text"
                    value={editedHeadline}
                    onChange={(e) => setEditedHeadline(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase">본문 내용</label>
                  <textarea
                    rows={6}
                    value={editedBodyText}
                    onChange={(e) => setEditedBodyText(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-white leading-relaxed resize-none focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase">해시태그</label>
                  <input
                    type="text"
                    value={editedHashtags}
                    onChange={(e) => setEditedHashtags(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            ) : (
              /* Clean Document Reading View */
              <div className="space-y-3 text-xs">
                <div className="font-bold text-sm text-neutral-900 dark:text-white leading-snug">
                  {postData.headline}
                </div>
                <div className="text-neutral-700 dark:text-neutral-300 leading-relaxed whitespace-pre-line text-[11px] bg-neutral-50/70 dark:bg-neutral-950/40 p-3.5 rounded-2xl border border-neutral-100 dark:border-neutral-800">
                  {postData.bodyText}
                </div>
                <div className="font-mono text-[11px] text-blue-500 font-semibold flex flex-wrap gap-1.5">
                  {postData.hashtags.map((h, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-lg bg-blue-50/60 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40">
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 2. AI Refinement Assistant Card */}
          <div className="p-5 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-neutral-900 dark:text-white">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                AI 수정 비서
              </span>
              <span className="text-[10px] text-neutral-400 font-normal">무제한 대화형 수정</span>
            </div>

            {/* Quick Prompt Suggestion Chips */}
            <div className="flex flex-wrap gap-1">
              {[
                '🔥 헤드라인 더 임팩트 있게',
                '💬 댓글 참여 질문 추가',
                '🌿 비건 성분 강조',
                '⚡ 밈/유튜브 톤'
              ].map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAiRefine(chip)}
                  disabled={isAiRefining}
                  className="px-2.5 py-1 rounded-full bg-neutral-50 dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-700 border border-neutral-200/80 dark:border-neutral-700 text-[10px] font-semibold text-neutral-700 dark:text-neutral-300 transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* AI Refinement Prompt Bar */}
            <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus-within:ring-2 focus-within:ring-blue-500/30">
              <input
                type="text"
                value={hitlPrompt}
                onChange={(e) => setHitlPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAiRefine();
                  }
                }}
                placeholder="예: 첫 문장을 더 시원하고 위트 있게 바꿔줘"
                className="flex-1 bg-transparent px-2.5 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none"
              />
              <button
                onClick={() => handleAiRefine()}
                disabled={isAiRefining || !hitlPrompt.trim()}
                className="w-7 h-7 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 flex items-center justify-center disabled:opacity-30 hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-all shrink-0 shadow-xs"
              >
                <Send className={`w-3.5 h-3.5 ${isAiRefining ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {/* Version History Stack & Undo */}
            {historyStack.length > 1 && (
              <div className="flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-neutral-800 text-[10px]">
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                  {historyStack.map((entry, idx) => (
                    <button
                      key={entry.id}
                      onClick={() => handleRestoreVersion(idx)}
                      className={`px-2 py-0.5 rounded-full font-bold whitespace-nowrap transition-all ${
                        historyIndex === idx
                          ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 shadow-xs'
                          : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500 hover:bg-neutral-200'
                      }`}
                    >
                      {entry.summary}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => handleRestoreVersion(historyIndex - 1)}
                  disabled={historyIndex === 0}
                  className="px-2 py-0.5 rounded text-[10px] font-semibold text-blue-500 hover:underline disabled:opacity-30 shrink-0"
                >
                  ↩ 되돌리기
                </button>
              </div>
            )}
          </div>

        </div>

        {/* ========================================================
            RIGHT COLUMN (7 Cols): YouTube Live Viewer
           ======================================================== */}
        <div className="lg:col-span-7 flex flex-col items-center space-y-4">
          
          {/* Viewport Switcher Pill */}
          <div className="flex items-center gap-1 p-1 rounded-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800">
            <button
              onClick={() => setViewportMode('mobile')}
              className={`flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold transition-all ${
                viewportMode === 'mobile'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>모바일 (375px)</span>
            </button>
            <button
              onClick={() => setViewportMode('desktop')}
              className={`flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold transition-all ${
                viewportMode === 'desktop'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>데스크톱 PC</span>
            </button>
          </div>

          {/* Canvas: Mobile 375px or Desktop */}
          {viewportMode === 'mobile' ? (
            /* Sleek Smartphone Frame (375px) */
            <div className="w-[375px] bg-[#121214] rounded-[44px] p-3 shadow-2xl ring-1 ring-neutral-800 border-4 border-neutral-800 transition-all">
              
              {/* Screen Inner Frame */}
              <div className="w-full bg-[#0F0F0F] text-white rounded-[34px] overflow-hidden flex flex-col min-h-[640px]">
                
                {/* Mobile Status Bar */}
                <div className="pt-2 px-6 pb-1 flex items-center justify-between text-[11px] font-semibold text-neutral-300">
                  <span>9:41</span>
                  {/* Dynamic Island Notch */}
                  <div className="w-20 h-4 bg-black rounded-full mx-auto" />
                  <div className="flex items-center gap-1 text-[10px]">
                    <span>5G</span>
                    <div className="w-4 h-2 border border-neutral-400 rounded-sm p-0.5">
                      <div className="w-full h-full bg-neutral-300" />
                    </div>
                  </div>
                </div>

                {/* YouTube App Header Bar */}
                <div className="px-4 py-2 flex items-center justify-between border-b border-neutral-800/80">
                  <div className="flex items-center gap-1 font-black text-xs tracking-tighter">
                    <span className="w-4 h-3 bg-red-600 rounded-sm flex items-center justify-center text-[8px] text-white">▶</span>
                    <span>YouTube</span>
                  </div>
                  <div className="flex items-center gap-3 text-neutral-400 text-xs">
                    <span>🔍</span>
                    <MoreVertical className="w-4 h-4 cursor-pointer" />
                  </div>
                </div>

                {/* Post Content Body */}
                <div className="p-3.5 space-y-3 flex-1 overflow-y-auto no-scrollbar text-xs">
                  
                  {/* Channel Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img 
                        src={postData.channelAvatar} 
                        alt="Avatar" 
                        className="w-8 h-8 rounded-full ring-1 ring-neutral-700 object-cover" 
                      />
                      <div>
                        <div className="flex items-center gap-1 font-bold text-xs text-white">
                          <span>{postData.channelName}</span>
                          <CheckCircle className="w-3 h-3 text-neutral-400 fill-neutral-400 text-black" />
                        </div>
                        <div className="text-[10px] text-neutral-400">
                          {postData.channelHandle} • {postData.publishedAt}
                        </div>
                      </div>
                    </div>
                    <button className="px-2.5 py-1 rounded-full bg-white text-black font-bold text-[10px]">
                      구독
                    </button>
                  </div>

                  {/* Copy Headline & Text Body */}
                  <div className="space-y-1.5 text-xs">
                    <div className="font-bold text-white leading-snug">
                      {postData.headline}
                    </div>
                    <div className="text-neutral-200 leading-relaxed text-[11px] whitespace-pre-line">
                      {isExpanded ? postData.bodyText : `${postData.bodyText.slice(0, 95)}...`}
                      {postData.bodyText.length > 95 && (
                        <button
                          onClick={() => setIsExpanded(!isExpanded)}
                          className="text-neutral-400 ml-1 font-bold hover:text-white"
                        >
                          {isExpanded ? '간략히' : '...자세히'}
                        </button>
                      )}
                    </div>

                    {/* Hashtags */}
                    <div className="text-blue-400 text-[11px] font-medium flex flex-wrap gap-1">
                      {postData.hashtags.map((h, i) => (
                        <span key={i}>{h}</span>
                      ))}
                    </div>
                  </div>

                  {/* Format Visual Rendering */}
                  {selectedFormat === 'card_news' && slides.length > 0 && postData.primaryImageUrl ? (
                    /* Card News Carousel */
                    <div className="space-y-1.5">
                      <div className="relative rounded-2xl overflow-hidden aspect-square bg-neutral-900 border border-neutral-800">
                        <img 
                          src={slides[activeSlideIndex]?.imageUrl || postData.primaryImageUrl} 
                          alt="Card Slide" 
                          className="w-full h-full object-cover" 
                        />
                        <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/70 text-[10px] font-bold text-white backdrop-blur-sm">
                          {activeSlideIndex + 1}/{slides.length}
                        </div>
                        {activeSlideIndex > 0 && (
                          <button 
                            onClick={() => setActiveSlideIndex(p => p - 1)}
                            className="absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center text-xs"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                        )}
                        {activeSlideIndex < slides.length - 1 && (
                          <button 
                            onClick={() => setActiveSlideIndex(p => p + 1)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center text-xs"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <div className="flex justify-center gap-1">
                        {slides.map((_, i) => (
                          <div 
                            key={i} 
                            onClick={() => setActiveSlideIndex(i)}
                            className={`h-1 rounded-full cursor-pointer transition-all ${
                              activeSlideIndex === i ? 'w-4 bg-white' : 'w-1 bg-neutral-600'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  ) : selectedFormat === 'ab_poll' ? (
                    /* Interactive Clickable A/B Poll */
                    <div className="space-y-2 pt-1">
                      {postData.pollOptions?.map((opt) => {
                        const isVoted = selectedPollOption === opt.id;
                        const pct = pollVotes[opt.id] || 50;
                        return (
                          <button
                            key={opt.id}
                            onClick={() => handleVotePoll(opt.id)}
                            className={`w-full relative overflow-hidden rounded-xl border p-2.5 text-left transition-all ${
                              isVoted
                                ? 'border-blue-500 bg-blue-950/30'
                                : 'border-neutral-700 bg-neutral-900/80 hover:border-neutral-500'
                            }`}
                          >
                            {selectedPollOption && (
                              <div
                                className="absolute inset-y-0 left-0 bg-neutral-800/70 transition-all duration-500"
                                style={{ width: `${pct}%` }}
                              />
                            )}
                            <div className="relative z-10 flex items-center justify-between text-xs">
                              <span className="font-semibold text-white">{opt.text}</span>
                              {selectedPollOption && (
                                <span className="font-bold text-neutral-300">{pct}%</span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                      <div className="text-[10px] text-neutral-400 text-right">
                        총 3,412표 • {selectedPollOption ? '투표 완료' : '선택하여 투표해보세요'}
                      </div>
                    </div>
                  ) : postData.primaryImageUrl ? (
                    /* Single Product 8K High-Res Canvas */
                    <div className="rounded-2xl overflow-hidden aspect-square bg-neutral-900 border border-neutral-800 shadow-md">
                      <img 
                        src={postData.primaryImageUrl} 
                        alt="Product visual" 
                        className="w-full h-full object-cover" 
                      />
                    </div>
                  ) : null}

                  {/* Pinned Engagement Comment */}
                  {postData.pinnedComment && (
                    <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800 text-[11px] space-y-1">
                      <div className="flex items-center justify-between text-neutral-400 text-[10px]">
                        <span className="flex items-center gap-1 font-bold text-neutral-300">
                          <Pin className="w-3 h-3 text-blue-400" />
                          {postData.channelName}님이 고정함
                        </span>
                        <span className="text-rose-400 flex items-center gap-0.5">
                          <Heart className="w-3 h-3 fill-rose-500 text-rose-500" />
                          245
                        </span>
                      </div>
                      <p className="text-neutral-200">{postData.pinnedComment}</p>
                    </div>
                  )}

                  {/* YouTube Action Buttons */}
                  <div className="flex items-center justify-between pt-2 border-t border-neutral-800 text-xs text-neutral-300">
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={handleToggleLike}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-full transition-colors ${
                          userLiked ? 'text-blue-400 bg-blue-950/40 font-bold' : 'hover:bg-neutral-800'
                        }`}
                      >
                        <ThumbsUp className={`w-3.5 h-3.5 ${userLiked ? 'fill-current' : ''}`} />
                        <span>{likesCount.toLocaleString()}</span>
                      </button>
                      <button className="flex items-center gap-1 px-2.5 py-1 rounded-full hover:bg-neutral-800">
                        <ThumbsDown className="w-3.5 h-3.5" />
                      </button>
                      <button className="flex items-center gap-1 px-2.5 py-1 rounded-full hover:bg-neutral-800">
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{postData.commentsCount || 84}</span>
                      </button>
                    </div>
                    <button className="px-2.5 py-1 rounded-full hover:bg-neutral-800">
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                </div>

                {/* Bottom App Bar Simulation */}
                <div className="h-10 border-t border-neutral-800 px-6 flex items-center justify-between text-[9px] text-neutral-400 bg-[#0F0F0F]">
                  <span>홈</span>
                  <span>Shorts</span>
                  <div className="w-6 h-6 rounded-full border border-white flex items-center justify-center text-white text-xs font-bold">+</div>
                  <span className="text-white font-bold">구독</span>
                  <span>보관함</span>
                </div>

              </div>
            </div>
          ) : (
            /* Desktop Web Community Feed View */
            <div className="w-full max-w-xl bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-200/80 dark:border-neutral-800 overflow-hidden shadow-xl text-xs">
              
              {/* Channel Banner Mockup */}
              <div className="h-24 bg-gradient-to-r from-neutral-800 via-neutral-900 to-black p-4 flex items-end justify-between text-white relative">
                <div className="flex items-center gap-2.5">
                  <img 
                    src={postData.channelAvatar} 
                    alt="Channel Avatar" 
                    className="w-12 h-12 rounded-full ring-2 ring-white object-cover" 
                  />
                  <div>
                    <h2 className="text-sm font-bold flex items-center gap-1">
                      {postData.channelName}
                      <CheckCircle className="w-3.5 h-3.5 text-neutral-400 fill-neutral-400 text-black" />
                    </h2>
                    <p className="text-[10px] text-neutral-400">{postData.channelHandle} • 구독자 48.2만명</p>
                  </div>
                </div>
                <button className="px-3 py-1 rounded-full bg-white text-neutral-900 font-bold text-[10px]">
                  구독중
                </button>
              </div>

              {/* Desktop Channel Community Tab */}
              <div className="px-5 border-b border-neutral-200/80 dark:border-neutral-800 flex items-center gap-5 text-[11px] font-semibold text-neutral-500">
                <span className="py-2.5">홈</span>
                <span className="py-2.5 text-neutral-900 dark:text-white border-b-2 border-neutral-900 dark:border-white font-bold">
                  커뮤니티
                </span>
                <span className="py-2.5">동영상</span>
              </div>

              {/* Desktop Post Body */}
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between text-neutral-500 text-[11px]">
                  <div className="flex items-center gap-1.5 font-bold text-neutral-900 dark:text-white">
                    <span>{postData.channelName}</span>
                    <span>•</span>
                    <span className="font-normal text-neutral-400">{postData.publishedAt}</span>
                  </div>
                  <MoreVertical className="w-3.5 h-3.5 cursor-pointer" />
                </div>

                <div className="font-bold text-neutral-900 dark:text-white leading-snug">
                  {postData.headline}
                </div>
                <div className="text-neutral-700 dark:text-neutral-300 leading-relaxed whitespace-pre-line text-[11px]">
                  {postData.bodyText}
                </div>
                <div className="text-blue-500 font-semibold flex flex-wrap gap-1">
                  {postData.hashtags.map((h, i) => (
                    <span key={i}>{h}</span>
                  ))}
                </div>

                {postData.primaryImageUrl && (
                  <div className="rounded-2xl overflow-hidden max-h-80 bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-sm">
                    <img src={postData.primaryImageUrl} alt="Primary visual" className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="flex items-center gap-4 pt-2 border-t border-neutral-100 dark:border-neutral-800 text-xs">
                  <button onClick={handleToggleLike} className="flex items-center gap-1 font-bold">
                    <ThumbsUp className={`w-3.5 h-3.5 ${userLiked ? 'text-blue-500 fill-current' : ''}`} />
                    <span>{likesCount.toLocaleString()}</span>
                  </button>
                  <button className="flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{postData.commentsCount || 84}</span>
                  </button>
                  <button className="flex items-center gap-1">
                    <Share2 className="w-3.5 h-3.5" />
                    <span>공유</span>
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* Simple Bottom Action Bar (Copy text, download image, jump to YouTube) */}
          <div className="flex items-center justify-center gap-2 p-1.5 rounded-full bg-neutral-900/90 dark:bg-neutral-800/90 backdrop-blur-md border border-neutral-700 text-white shadow-xl">
            <button
              onClick={handleCopyPostText}
              className="px-4 py-2 rounded-full bg-white text-neutral-900 font-bold text-xs hover:bg-neutral-100 flex items-center gap-1.5 transition-all active:scale-95 shadow-xs"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>텍스트 전체 복사</span>
            </button>
            {postData.primaryImageUrl && (
              <button
                onClick={handleDownloadImage}
                className="px-4 py-2 rounded-full bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span>8K 이미지 다운로드</span>
              </button>
            )}
            <a
              href="https://studio.youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95 shadow-xs"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>유튜브로 이동</span>
            </a>
          </div>

        </div>

      </div>

      {/* Floating Toast Notification */}
      {copyToast && (
        <div className="fixed bottom-6 right-6 z-50 p-3.5 rounded-2xl bg-neutral-900 text-white shadow-2xl border border-neutral-700 flex items-center gap-2.5 animate-bounce">
          <Check className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold">{copyToast}</span>
        </div>
      )}

    </div>
  );
};
