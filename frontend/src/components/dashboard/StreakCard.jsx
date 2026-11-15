import React from 'react';
import { Flame, Trophy, Award } from 'lucide-react';

export const StreakCard = ({ currentStreak = 0, longestStreak = 0, xp = 0 }) => {
  return (
    <div className="p-5 rounded-3xl bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-lg relative overflow-hidden">
      <div className="absolute -right-3 -top-3 opacity-20 pointer-events-none">
        <Flame className="w-24 h-24" />
      </div>
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-orange-100 flex items-center gap-1">
            <Flame className="w-4 h-4 fill-white text-white" /> Learning Streak
          </span>
          <span className="text-xs bg-white/20 backdrop-blur-md px-2.5 py-0.5 rounded-full font-bold">
            Best: {longestStreak}d
          </span>
        </div>
        <p className="text-4xl font-black tracking-tight">{currentStreak} <span className="text-xl font-bold">Days</span></p>
        <p className="text-xs text-orange-100 mt-1 font-medium">
          {currentStreak > 0
            ? '🔥 Great consistency! Study today to keep your streak alive.'
            : 'Start studying today to ignite your streak!'}
        </p>
      </div>
    </div>
  );
};

export default StreakCard;
