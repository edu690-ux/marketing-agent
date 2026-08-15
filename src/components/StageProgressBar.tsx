import React from 'react';
import { useContent } from '../context/ContentContext';
import { Check } from 'lucide-react';

export const StageProgressBar: React.FC = () => {
  const { currentStage, setCurrentStage, maxReachedStage, postData } = useContent();

  const stages = [
    { number: 1, title: '개요' },
    { number: 2, title: '디렉터 대화형 기획' },
    { number: 3, title: '3인 에이전트 제작' },
    { number: 4, title: '8K 이미지 스튜디오' },
    { number: 5, title: '라이브 뷰어' },
  ];

  return (
    <div className="w-full bg-white/80 dark:bg-neutral-950/80 backdrop-blur-md border-b border-neutral-200/80 dark:border-neutral-800 px-4 sm:px-8 py-2.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-1 overflow-x-auto no-scrollbar">
        {stages.map((stage, idx) => {
          const isActive = currentStage === stage.number;
          const isUnlocked = stage.number <= maxReachedStage;
          const isCompleted = stage.number < maxReachedStage || (postData !== null && stage.number < 5);
          const isClickable = isUnlocked;

          return (
            <React.Fragment key={stage.number}>
              <button
                onClick={() => {
                  if (isClickable) setCurrentStage(stage.number);
                }}
                disabled={!isClickable}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 shadow-sm'
                    : isCompleted
                    ? 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                    : 'text-neutral-400 dark:text-neutral-600 opacity-40 cursor-not-allowed'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : isCompleted
                      ? 'bg-emerald-500 text-white'
                      : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-500'
                  }`}
                >
                  {isCompleted ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : stage.number}
                </span>
                <span>{stage.title}</span>
              </button>

              {idx < stages.length - 1 && (
                <div
                  className={`flex-1 min-w-4 max-w-10 h-[1.5px] transition-colors ${
                    isCompleted ? 'bg-emerald-500/70' : 'bg-neutral-200 dark:bg-neutral-800'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
