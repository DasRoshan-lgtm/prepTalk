import React from 'react';
import { Flame } from 'lucide-react';

export const StreakCard = ({ currentStreak = 0, longestStreak = 0, xp = 0 }) => {
  return (
    <div className="p-5 rounded-xl bg-white border border-stone-200/90 shadow-subtle text-left flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-stone-100">
          <span className="text-xs font-bold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-orange-600" />
            Study Continuity
          </span>
          <span className="text-[11px] bg-stone-100 px-2 py-0.5 rounded font-mono font-semibold text-stone-800">
            Record: {longestStreak}d
          </span>
        </div>
        <p className="text-3xl font-black text-stone-950 tracking-tight">
          {currentStreak} <span className="text-base font-normal text-stone-700">Days</span>
        </p>
        <p className="text-xs text-stone-700 mt-2 leading-relaxed">
          {currentStreak > 0
            ? 'Continuous active recall verified. Mark today\'s scheduled tasks complete to sustain your momentum.'
            : 'Complete your first topic today to establish your consistency baseline.'}
        </p>
      </div>

      <div className="pt-3 mt-4 border-t border-stone-100 flex items-center justify-between text-xs text-stone-700">
        <span>Accumulated XP</span>
        <span className="font-bold text-stone-900">{xp.toLocaleString()} pts</span>
      </div>
    </div>
  );
};

export default StreakCard;
