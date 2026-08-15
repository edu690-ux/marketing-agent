import React, { useRef } from 'react';
import { useContent } from '../context/ContentContext';
import { Image, Upload, X, CheckCircle2 } from 'lucide-react';

export const ProductImageUploader: React.FC = () => {
  const { uploadedProductImage, setUploadedProductImage, includeImage, setIncludeImage } = useContent();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('이미지 파일(PNG, JPG, WebP)만 업로드 가능합니다.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedProductImage(reader.result as string);
      setIncludeImage(true);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className={`p-3.5 rounded-2xl border flex items-center justify-between gap-2.5 text-xs shadow-sm transition-all ${
      !includeImage 
        ? 'bg-neutral-100/60 dark:bg-neutral-900/50 border-dashed border-neutral-300 dark:border-neutral-800 opacity-90' 
        : 'bg-white dark:bg-neutral-900 border-neutral-200/80 dark:border-neutral-800'
    }`}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        accept="image/png, image/jpeg, image/webp"
        className="hidden"
      />

      <div className="flex items-center gap-2.5 overflow-hidden">
        <div className="flex items-center gap-1.5 text-neutral-500 shrink-0">
          <Image className={`w-4 h-4 ${includeImage ? 'text-emerald-500' : 'text-neutral-400'}`} />
          <span>이미지 옵션:</span>
        </div>

        {!includeImage ? (
          <span className="text-neutral-600 dark:text-neutral-400 text-[11px] font-medium flex items-center gap-1 truncate">
            📝 텍스트 전용 (이미지 생략)
          </span>
        ) : !uploadedProductImage ? (
          <span className="text-neutral-400 dark:text-neutral-500 text-[11px] truncate">
            순수 AI 8K 이미지 생성
          </span>
        ) : (
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="relative w-6 h-6 rounded-md overflow-hidden border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-black/40 flex-shrink-0 shadow-sm">
              <img
                src={uploadedProductImage}
                alt="Product Preview"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold text-[11px] flex items-center gap-1 truncate">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              실제 제품 사진 연동됨
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {!includeImage ? (
          <button
            onClick={() => setIncludeImage(true)}
            className="px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 transition-colors"
          >
            + 이미지 포함하기
          </button>
        ) : (
          <>
            {!uploadedProductImage ? (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 transition-colors flex items-center gap-1"
              >
                <Upload className="w-3 h-3 text-neutral-500" />
                사진 등록
              </button>
            ) : (
              <>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2 py-1 rounded-lg text-[11px] font-semibold bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 transition-colors"
                >
                  변경
                </button>
                <button
                  onClick={() => setUploadedProductImage(null)}
                  className="p-1 rounded-lg text-neutral-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                  title="사진 제거"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </>
            )}

            <button
              onClick={() => {
                setIncludeImage(false);
                setUploadedProductImage(null);
              }}
              className="px-2 py-1 rounded-lg text-[10px] text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              title="텍스트 전용으로 전환"
            >
              텍스트만
            </button>
          </>
        )}
      </div>
    </div>
  );
};
