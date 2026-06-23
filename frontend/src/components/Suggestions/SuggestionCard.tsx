import React from 'react';
import { ConnectionSuggestion } from '../../services/suggestionService';

interface SuggestionCardProps {
  suggestion: ConnectionSuggestion;
  onConnect: (userId: string) => void;
  onDismiss: (userId: string) => void;
}

export const SuggestionCard: React.FC<SuggestionCardProps> = ({
  suggestion,
  onConnect,
  onDismiss,
}) => {
  const { userId, name, profilePhoto, branch, graduationYear, mutualConnections } = suggestion;

  const getInitials = (fullName: string) => {
    if (!fullName) return 'U';
    const parts = fullName.trim().split(' ');
    return parts.slice(0, 2).map(part => part[0]?.toUpperCase() || '').join('');
  };

  return (
    <div className="relative flex flex-col items-center w-[180px] h-[260px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 group flex-shrink-0">
      
      {/* Dismiss Button */}
      <button
        onClick={() => onDismiss(userId)}
        className="absolute top-2 right-2 z-10 flex items-center justify-center w-6 h-6 rounded-full bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 text-slate-600 dark:text-slate-300 transition-colors"
        aria-label="Dismiss suggestion"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>

      {/* Decorative Banner Background */}
      <div className="w-full h-14 bg-gradient-to-r from-blue-50 to-indigo-100 dark:from-slate-800 dark:to-slate-850" />

      {/* Avatar Container */}
      <div className="relative -mt-8 flex justify-center">
        {profilePhoto ? (
          <img
            src={profilePhoto}
            alt={name}
            className="w-16 h-16 rounded-full border-2 border-white dark:border-slate-950 object-cover shadow-sm"
          />
        ) : (
          <div className="w-16 h-16 rounded-full border-2 border-white dark:border-slate-950 bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold text-lg flex items-center justify-center shadow-sm">
            {getInitials(name)}
          </div>
        )}
      </div>

      {/* Profile Details */}
      <div className="flex-1 flex flex-col items-center text-center px-3 pt-2 w-full">
        <h4 className="font-semibold text-slate-850 dark:text-slate-100 text-sm leading-tight hover:underline cursor-pointer truncate w-full">
          {name}
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate w-full">
          {branch} • {graduationYear}
        </p>
        
        {/* Mutual Connections */}
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-auto mb-3 flex items-center gap-1">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
          </svg>
          {mutualConnections > 0 ? (
            <span>{mutualConnections} Mutual{mutualConnections > 1 ? 's' : ''}</span>
          ) : (
            <span>No mutuals</span>
          )}
        </p>
      </div>

      {/* Action Button */}
      <div className="w-full px-3 pb-3">
        <button
          onClick={() => onConnect(userId)}
          className="w-full py-1 px-3 border border-indigo-600 dark:border-indigo-400 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 active:bg-indigo-100 rounded-full text-xs font-semibold transition-all duration-200"
        >
          Connect
        </button>
      </div>
    </div>
  );
};
