import React from 'react';
import { useContent } from '../context/ContentContext';
import { CONTENT_FORMATS } from '../data/presetKnowledge';
import { ContentFormatId } from '../types/agent';
import { 
  Sparkles, 
  Layers, 
  BarChart2, 
  MessageSquare, 
  Check 
} from 'lucide-react';

export const CardSelector: React.FC = () => {
  const { selectedFormat, setSelectedFormat } = useContent();

  const getFormatIcon = (formatId: ContentFormatId) => {
    switch (formatId) {
      case 'single_product':
        return <Sparkles className="w-4 h-4 text-amber-500" />;
      case 'card_news':
        return <Layers className="w-4 h-4 text-blue-500" />;
      case 'ab_poll':
        return <BarChart2 className="w-4 h-4 text-emerald-500" />;
      case 'engagement_qa':
        return <MessageSquare className="w-4 h-4 text-purple-500" />;
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-neutral-900 dark:text-white uppercase tracking-wider">
          콘텐츠 포맷 선택
        </h3>
        <span className="text-xs text-blue-600 dark:text-blue-400 font-bold">
          {CONTENT_FORMATS.find(f => f.id === selectedFormat)?.title.split(' (')[0]}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {CONTENT_FORMATS.map((format) => {
          const isSelected = selectedFormat === format.id;

          return (
            <button
              key={format.id}
              type="button"
              onClick={() => setSelectedFormat(format.id)}
              className={`relative p-3 rounded-2xl border cursor-pointer transition-all duration-150 text-left flex items-center justify-between gap-2 ${
                isSelected
                  ? 'border-neutral-900 dark:border-white bg-neutral-100/90 dark:bg-neutral-800 text-neutral-900 dark:text-white ring-1 ring-neutral-900 dark:ring-white shadow-sm font-bold'
                  : 'border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 text-neutral-700 dark:text-neutral-300 hover:border-neutral-300 dark:hover:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800/40'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className={`p-1.5 rounded-lg shrink-0 ${
                  isSelected 
                    ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950' 
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300'
                }`}>
                  {isSelected ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : getFormatIcon(format.id)}
                </div>
                <span className="text-xs font-bold truncate">
                  {format.title.split(' (')[0]}
                </span>
              </div>
              <span className="text-[10px] font-mono text-neutral-400 shrink-0">
                {format.recommendedAspect}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

