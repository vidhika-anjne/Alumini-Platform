import React from 'react';
import { ConnectionSuggestion } from '../../services/suggestionService';
import { SuggestionCarousel } from './SuggestionCarousel';

interface SuggestionSectionProps {
  suggestions: ConnectionSuggestion[];
  onConnect: (userId: string) => void;
  onDismiss: (userId: string) => void;
  title?: string;
  loading?: boolean;
}

export const SuggestionSection: React.FC<SuggestionSectionProps> = ({
  suggestions,
  onConnect,
  onDismiss,
  title = "People you may know",
  loading = false,
}) => {
  if (!loading && suggestions.length === 0) {
    return null;
  }

  return (
    <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-slate-850 dark:text-slate-100">
          {title}
        </h3>
        <button className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors">
          See all
        </button>
      </div>

      {loading ? (
        <div className="flex items-center gap-4 overflow-x-hidden py-2 px-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="w-[180px] h-[260px] bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-750 rounded-xl flex-shrink-0 animate-pulse flex flex-col items-center justify-between p-4"
            >
              <div className="w-16 h-16 rounded-full bg-slate-200 dark:bg-slate-700 mt-6" />
              <div className="flex-1 w-full space-y-2.5 mt-4 flex flex-col items-center">
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-2/3 mt-2" />
              </div>
              <div className="h-7 bg-slate-200 dark:bg-slate-700 rounded-full w-full mt-4" />
            </div>
          ))}
        </div>
      ) : (
        <SuggestionCarousel
          suggestions={suggestions}
          onConnect={onConnect}
          onDismiss={onDismiss}
        />
      )}
    </div>
  );
};

export default SuggestionSection;
