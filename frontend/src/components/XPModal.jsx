import React from 'react';
import { useAuth } from '../context/AuthContext';
import { FiGift, FiLock, FiCheckCircle } from 'react-icons/fi';

export default function XPModal({ isOpen, onClose }) {
  const { user } = useAuth();
  
  if (!isOpen) return null;

  // Calculate level based on XP (every 500 XP is a level)
  const xp = user?.xp || 0;
  const level = Math.floor(xp / 500) + 1;
  const xpInLevel = xp % 500;
  const progressPercent = (xpInLevel / 500) * 100;

  const rewards = [
    { threshold: 500, title: 'Network Starter', badge: '🌱', level: 1 },
    { threshold: 1000, title: 'Engagement Expert', badge: '⭐', level: 2 },
    { threshold: 2500, title: 'Community Mentor', badge: '🤝', level: 5 },
    { threshold: 5000, title: 'Elite Alumni', badge: '👑', level: 10 },
  ];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative h-32 flex-shrink-0 bg-gradient-to-br from-indigo-600 to-purple-700 p-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">Your Career Path</h2>
            <p className="text-indigo-100 opacity-90">Level {level} Professional</p>
          </div>
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md text-3xl shadow-inner border border-white/30">
            {level >= 10 ? '👑' : (level >= 5 ? '🤝' : '🏅')}
          </div>
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* XP Progress Section */}
          <div className="space-y-3">
            <div className="flex justify-between text-sm font-medium">
              <span className="text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider text-xs">Overall Progress</span>
              <span className="text-indigo-600 dark:text-indigo-400 font-bold">{xp} XP Total</span>
            </div>
            <div className="relative h-6 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-1">
              <div 
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 shadow-[0_0_15px_rgba(99,102,241,0.4)] transition-all duration-1000 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
              <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-slate-900 dark:text-white mix-blend-difference">
                {Math.round(progressPercent)}% TO NEXT LEVEL
              </div>
            </div>
            <p className="text-center text-[11px] text-slate-500 font-medium">
              Reach 500 XP to level up. Currently at {xpInLevel} XP in Level {level}.
            </p>
          </div>

          {/* Rewards Section */}
          <div className="space-y-4">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <FiGift className="text-indigo-500" /> Milestone Rewards
            </h3>
            
            <div className="grid gap-3">
              {rewards.map((reward, i) => {
                const isUnlocked = xp >= reward.threshold;
                return (
                  <div 
                    key={i}
                    className={`flex items-center gap-4 rounded-xl border p-4 transition-all ${
                      isUnlocked 
                        ? 'bg-indigo-50/50 border-indigo-200 dark:bg-indigo-500/10 dark:border-indigo-500/30' 
                        : 'bg-slate-50 border-slate-100 opacity-60 dark:bg-slate-800/40 dark:border-slate-800'
                    }`}
                  >
                    <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl text-2xl shadow-sm ${
                      isUnlocked ? 'bg-white dark:bg-slate-900' : 'bg-slate-200 dark:bg-slate-800'
                    }`}>
                      {isUnlocked ? reward.badge : <FiLock className="text-slate-400 text-lg" />}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className={`text-sm font-bold ${isUnlocked ? 'text-indigo-900 dark:text-indigo-100' : 'text-slate-500'}`}>
                          {reward.title}
                        </p>
                        {isUnlocked && <FiCheckCircle className="text-emerald-500" />}
                      </div>
                      <p className="text-[10px] font-medium text-slate-400">
                        Required: {reward.threshold} XP • Level {reward.level}
                      </p>
                    </div>

                    {!isUnlocked && (
                       <div className="text-[10px] font-black text-indigo-500 dark:text-indigo-400">
                         {reward.threshold - xp} XP LEFT
                       </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Quick Tips */}
          <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 p-5 text-white shadow-xl shadow-indigo-500/10">
            <h4 className="text-xs font-black uppercase tracking-widest text-indigo-300 mb-2">How to earn XP?</h4>
            <ul className="space-y-2 text-[11px] font-medium text-indigo-100/80">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Post insights to the community (+20 XP)
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Help a junior with a query (+50 XP)
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                Maintain a daily login streak (Bonus Multiplier)
              </li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 p-4 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800">
          <button 
            onClick={onClose}
            className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700"
          >
            Cool! Keep Hustling
          </button>
        </div>
      </div>
    </div>
  );
}