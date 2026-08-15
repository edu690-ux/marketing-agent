import React, { useEffect, useState } from 'react';
import { useContent } from '../context/ContentContext';
import { generateNanoBananaImage, generateCardNewsImages } from '../services/imageService';
import { 
  Sparkles, 
  Download, 
  Copy, 
  Check, 
  RotateCw, 
  ArrowRight, 
  ArrowLeft, 
  Maximize2, 
  Layers, 
  Zap, 
  Eye, 
  Sliders, 
  Loader2,
  Ratio
} from 'lucide-react';
import { CONTENT_FORMATS } from '../data/presetKnowledge';

interface ImageStudioProps {
  onProceedToLiveViewer: () => void;
}

export const ImageStudio: React.FC<ImageStudioProps> = ({ onProceedToLiveViewer }) => {
  const { 
    postData, 
    setPostData, 
    uploadedProductImage, 
    apiKey, 
    selectedFormat,
    setCurrentStage,
    setIncludeImage
  } = useContent();

  const [activePrompt, setActivePrompt] = useState<string>(postData?.primaryImagePrompt || '');
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '16:9' | '9:16'>('1:1');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [selectedSlideIdx, setSelectedSlideIdx] = useState<number>(0);
  const [zoomModalOpen, setZoomModalOpen] = useState<boolean>(false);
  const [generationMeta, setGenerationMeta] = useState<{
    model: string;
    timeSec: number;
    isGrounded: boolean;
  }>({
    model: 'Nano Banana 2 Lite (gemini-3.1-flash-lite-image)',
    timeSec: 1.2,
    isGrounded: !!uploadedProductImage
  });

  const currentFormatObj = CONTENT_FORMATS.find(f => f.id === selectedFormat);

  // Initial render generation
  useEffect(() => {
    async function initImage() {
      if (postData && !postData.primaryImageUrl) {
        setIsGenerating(true);
        try {
          if (selectedFormat === 'card_news' && postData.cardSlides) {
            const prompts = postData.cardSlides.map(s => s.imagePrompt);
            const urls = await generateCardNewsImages(prompts, apiKey);
            
            const updatedSlides = postData.cardSlides.map((slide, idx) => ({
              ...slide,
              imageUrl: urls[idx] || urls[0]
            }));

            setPostData({
              ...postData,
              primaryImageUrl: urls[0],
              cardSlides: updatedSlides
            });
          } else {
            const res = await generateNanoBananaImage(
              activePrompt || 'Commercial cosmetic product shot, pristine ice cubes with glowing refraction, 8k',
              aspectRatio,
              uploadedProductImage,
              apiKey
            );
            setPostData({
              ...postData,
              primaryImageUrl: res.imageUrl
            });
            setGenerationMeta({
              model: res.modelUsed,
              timeSec: res.generationTimeSec,
              isGrounded: res.isMultimodalGrounded
            });
          }
        } catch (err) {
          console.error("Image generation failed:", err);
        } finally {
          setIsGenerating(false);
        }
      }
    }
    initImage();
  }, []);

  // Handle regeneration
  const handleRegenerate = async () => {
    if (!postData) return;
    setIsGenerating(true);

    try {
      if (selectedFormat === 'card_news' && postData.cardSlides) {
        // Regenerate specific slide
        const targetPrompt = postData.cardSlides[selectedSlideIdx]?.imagePrompt || activePrompt;
        const res = await generateNanoBananaImage(targetPrompt, aspectRatio, null, apiKey);
        
        const updatedSlides = [...postData.cardSlides];
        updatedSlides[selectedSlideIdx] = {
          ...updatedSlides[selectedSlideIdx],
          imageUrl: res.imageUrl
        };

        setPostData({
          ...postData,
          primaryImageUrl: selectedSlideIdx === 0 ? res.imageUrl : postData.primaryImageUrl,
          cardSlides: updatedSlides
        });
        setGenerationMeta({
          model: res.modelUsed,
          timeSec: res.generationTimeSec,
          isGrounded: res.isMultimodalGrounded
        });
      } else {
        const res = await generateNanoBananaImage(activePrompt, aspectRatio, uploadedProductImage, apiKey);
        setPostData({
          ...postData,
          primaryImageUrl: res.imageUrl,
          primaryImagePrompt: activePrompt
        });
        setGenerationMeta({
          model: res.modelUsed,
          timeSec: res.generationTimeSec,
          isGrounded: res.isMultimodalGrounded
        });
      }
    } catch (err) {
      console.error("Regeneration failed:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(activePrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const currentUrl = (selectedFormat === 'card_news' && postData?.cardSlides)
      ? postData.cardSlides[selectedSlideIdx]?.imageUrl || postData?.primaryImageUrl
      : postData?.primaryImageUrl;

    if (!currentUrl) return;

    const link = document.createElement('a');
    link.href = currentUrl;
    link.download = `youtube-community-post-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Current display image URL
  const currentDisplayImage = (selectedFormat === 'card_news' && postData?.cardSlides)
    ? postData.cardSlides[selectedSlideIdx]?.imageUrl || postData?.primaryImageUrl
    : postData?.primaryImageUrl;

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fade-in">
      
      {/* Top Header Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200/80 dark:border-neutral-800 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">
            <span>Stage 04</span>
            <span>•</span>
            <span>Google AI Studio Nano Banana 2 Lite Studio</span>
          </div>
          <h2 className="text-xl font-bold text-neutral-900 dark:text-white tracking-tight flex items-center gap-2">
            <span>Nano Banana 2 Lite 고화질 렌더링</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 font-bold">
              8K Photorealistic
            </span>
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Gemini 3.7 Flash 비전 프롬프트 기반 8K 상업용 이미지 합성 & 멀티모달 용기 보존
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentStage(3)}
            className="yt-btn-secondary text-xs px-3.5 py-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            카피/QA 수정
          </button>
          <button
            onClick={onProceedToLiveViewer}
            className="yt-btn-primary text-xs px-4 py-2"
          >
            <span>유튜브 라이브 뷰어</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Multimodal Grounding Status Card */}
      {generationMeta.isGrounded && (
        <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-300/80 dark:border-emerald-800/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm">
              <Eye className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-emerald-950 dark:text-emerald-200">
                멀티모달 실제 제품 사진 Reference Grounding 적용됨
              </h4>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                실제 업로드하신 제품의 용기 형태와 라벨을 원본 그대로 유지한 채 스튜디오 배경 조명을 합성했습니다.
              </p>
            </div>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-200/80 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200">
            용기 디자인 100% 보존
          </span>
        </div>
      )}

      {/* Main Studio Grid: Left Canvas, Right Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left: 8K High-Res Canvas */}
        <div className="lg:col-span-7 space-y-3">
          <div className="relative rounded-3xl overflow-hidden bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-lg group aspect-square flex items-center justify-center">
            
            {isGenerating ? (
              <div className="flex flex-col items-center justify-center gap-3 p-8 text-center text-white">
                <Loader2 className="w-10 h-10 text-neutral-300 animate-spin" />
                <div className="space-y-1">
                  <p className="text-xs font-bold">
                    Nano Banana 2 Lite 엔진이 8K 이미지를 렌더링 중입니다...
                  </p>
                  <p className="text-[11px] text-neutral-400">
                    Macro 100mm 렌즈 광학 굴절 및 스튜디오 조명 합성 중
                  </p>
                </div>
              </div>
            ) : currentDisplayImage ? (
              <>
                <img
                  src={currentDisplayImage}
                  alt="Generated Studio Asset"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.01]"
                />

                {/* Floating Top Badge */}
                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white font-semibold text-[10px] flex items-center gap-1.5 shadow-lg border border-white/20">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    {generationMeta.model.split(' (')[0]}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-neutral-200 font-mono text-[10px] flex items-center gap-1 border border-white/10">
                    <Zap className="w-3 h-3 text-amber-400 fill-current" />
                    {generationMeta.timeSec}s
                  </span>
                </div>

                {/* Floating Action Buttons */}
                <div className="absolute bottom-4 right-4 flex items-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setZoomModalOpen(true)}
                    className="p-2.5 rounded-xl bg-black/70 backdrop-blur-md text-white hover:bg-black border border-white/20 shadow-lg transition-all"
                    title="전체화면 확대"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={handleDownload}
                    className="px-3.5 py-2 rounded-xl bg-white text-neutral-900 font-bold text-xs hover:bg-neutral-100 shadow-lg flex items-center gap-1.5 transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PNG 다운로드</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="text-neutral-500 text-xs">이미지가 아직 생성되지 않았습니다.</div>
            )}

          </div>

          {/* Card News Slide Selector (if format is card_news) */}
          {selectedFormat === 'card_news' && postData?.cardSlides && (
            <div className="p-3 rounded-2xl bg-white dark:bg-neutral-900/60 border border-neutral-200/80 dark:border-neutral-800 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-neutral-700 dark:text-neutral-300">
                <span className="flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-blue-500" />
                  카드뉴스 슬라이드별 이미지 ({postData.cardSlides.length}장):
                </span>
                <span className="text-[11px] text-neutral-400">클릭 시 해당 슬라이드 편집</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {postData.cardSlides.map((slide, idx) => (
                  <button
                    key={slide.slideIndex}
                    onClick={() => {
                      setSelectedSlideIdx(idx);
                      setActivePrompt(slide.imagePrompt);
                    }}
                    className={`p-2 rounded-xl border text-left transition-all ${
                      selectedSlideIdx === idx
                        ? 'border-neutral-900 dark:border-white bg-neutral-100/80 dark:bg-neutral-800 ring-1 ring-neutral-900 dark:ring-white'
                        : 'border-neutral-200/80 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <div className="w-full aspect-square rounded-lg overflow-hidden bg-neutral-900 mb-1.5">
                      {slide.imageUrl ? (
                        <img src={slide.imageUrl} alt={slide.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-neutral-500">슬라이드 {idx + 1}</div>
                      )}
                    </div>
                    <div className="text-[11px] font-bold truncate text-neutral-900 dark:text-white">
                      {slide.title}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right: Prompt Editor & Generation Parameters */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-3xl bg-white dark:bg-neutral-900/60 border border-neutral-200/80 dark:border-neutral-800 shadow-sm space-y-4">
            
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
              <span className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-blue-500" />
                렌더링 파라미터 & 프롬프트 튜닝
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                {currentFormatObj?.title.split(' (')[0]}
              </span>
            </div>

            {/* Aspect Ratio Selector */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-300 flex items-center gap-1">
                <Ratio className="w-3 h-3 text-neutral-400" />
                종횡비 (Aspect Ratio)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: '1:1', label: '1:1 정방형', desc: '커뮤니티 기본' },
                  { id: '16:9', label: '16:9 와이드', desc: '유튜브 썸네일' },
                  { id: '9:16', label: '9:16 세로형', desc: '쇼츠 썸네일' }
                ].map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setAspectRatio(r.id as any)}
                    className={`p-2 rounded-xl text-center border text-xs transition-all ${
                      aspectRatio === r.id
                        ? 'border-neutral-900 dark:border-white bg-neutral-100/80 dark:bg-neutral-800 text-neutral-900 dark:text-white font-bold ring-1 ring-neutral-900 dark:ring-white'
                        : 'border-neutral-200/80 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <div className="font-bold">{r.label}</div>
                    <div className="text-[10px] opacity-70">{r.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Prompt Editor */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-300">
                  영문 이미지 프롬프트 (Nano Banana 2 Lite)
                </label>
                <button
                  onClick={handleCopyPrompt}
                  className="text-[11px] text-neutral-500 hover:text-neutral-900 dark:hover:text-white font-semibold flex items-center gap-1"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? '복사됨!' : '프롬프트 복사'}
                </button>
              </div>

              <textarea
                value={activePrompt}
                onChange={(e) => setActivePrompt(e.target.value)}
                rows={4}
                className="w-full p-3 text-xs font-mono rounded-2xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-200 leading-relaxed focus:outline-none focus:ring-1 focus:ring-neutral-400"
                placeholder="상세 영문 프롬프트를 입력하세요..."
              />
            </div>

            {/* Quick Keyword Add Chips */}
            <div className="space-y-1">
              <span className="text-[10px] font-semibold text-neutral-400">1-Click 비주얼 효과 추가:</span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  '+ Macro 100mm f/2.8 lens',
                  '+ Softbox rim light',
                  '+ Glacier ice refraction',
                  '+ Hyper-realistic water drops',
                  '+ Fresh mint garnish'
                ].map((tag, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActivePrompt(prev => `${prev}, ${tag.replace('+ ', '')}`)}
                    className="px-2 py-1 rounded-lg text-[10px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Regenerate Button */}
            <button
              onClick={handleRegenerate}
              disabled={isGenerating || !activePrompt.trim()}
              className="w-full py-2.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 font-bold text-xs shadow-sm hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>8K 렌더링 중...</span>
                </>
              ) : (
                <>
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>프롬프트 수정 후 실시간 재렌더링</span>
                </>
              )}
            </button>

            {/* Proceed to Stage 5 Final Button & Skip Image Option */}
            <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 space-y-2">
              <button
                onClick={onProceedToLiveViewer}
                className="w-full yt-btn-primary py-3 text-xs font-bold active:scale-95 flex items-center justify-center gap-2"
              >
                <span>이 이미지로 Stage 5 라이브 뷰어 진행</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => {
                  setIncludeImage(false);
                  if (postData) {
                    setPostData({ ...postData, primaryImageUrl: undefined });
                  }
                  onProceedToLiveViewer();
                }}
                className="w-full py-2 rounded-xl text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 text-xs font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800/60 transition-all flex items-center justify-center gap-1.5"
              >
                <span>⏩ 이미지 없이 텍스트만 발행하기 (이미지 생략)</span>
              </button>
            </div>

          </div>
        </div>

      </div>

      {/* Fullscreen Zoom Modal */}
      {zoomModalOpen && currentDisplayImage && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-6 animate-fade-in"
          onClick={() => setZoomModalOpen(false)}
        >
          <div className="relative max-w-4xl max-h-[90vh] rounded-3xl overflow-hidden shadow-2xl border border-white/20">
            <img src={currentDisplayImage} alt="Full Zoom Preview" className="max-w-full max-h-[85vh] object-contain" />
            <button
              onClick={() => setZoomModalOpen(false)}
              className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-black/70 text-white font-bold text-xs hover:bg-black"
            >
              닫기 ✕
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
