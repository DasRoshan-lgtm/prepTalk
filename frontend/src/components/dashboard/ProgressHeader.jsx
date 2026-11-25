import React from 'react';
import { Award, GraduationCap } from 'lucide-react';

const LEVEL_THRESHOLDS = [0, 500, 1200, 2500, 4500, 7000, 10000];
function getLevel(xp) {
  let level = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) level = i + 1;
  }
  return level;
}
function xpToNextLevel(xp) {
  const level = getLevel(xp);
  const next = LEVEL_THRESHOLDS[level] || LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
  const prev = LEVEL_THRESHOLDS[level - 1] || 0;
  return { next, prev, percent: Math.min(((xp - prev) / (next - prev)) * 100, 100), level };
}

export const ProgressHeader = ({ userName = 'Scholar', xp = 0, totalToday = 0, completedToday = 0 }) => {
  const { percent, level } = xpToNextLevel(xp);

  return (
    <div className="rounded-xl bg-[#121212] border border-[#27272A] p-6 md:p-8 text-white shadow-card text-left">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
            <span className="text-[11px] font-bold tracking-widest uppercase text-stone-400">
              Academic Term 2026 · {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight leading-tight text-white">
            Welcome back, {userName.split(' ')[0]}
          </h1>
          <p className="text-stone-300 mt-2 text-sm max-w-lg leading-relaxed">
            Your daily study allocation is calibrated. Today you have{' '}
            <span className="font-semibold text-white underline decoration-orange-500 underline-offset-4">
              {totalToday} scheduled study topics
            </span>{' '}
            ({completedToday} marked complete).
          </p>
        </div>

        {/* Level & XP Capsule */}
        <div className="flex items-center gap-4 bg-[#18181B] border border-[#27272A] p-4 rounded-lg flex-shrink-0">
          <div className="w-11 h-11 rounded-lg bg-orange-600 text-white flex items-center justify-center shadow-sm">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-stone-400 uppercase tracking-wider font-semibold">Scholar Rank</span>
              <span className="text-xs text-orange-400 font-bold">Lvl {level}</span>
            </div>
            <p className="text-base font-extrabold text-white mt-0.5">{xp.toLocaleString()} XP</p>
            <div className="w-32 h-1 rounded-full bg-stone-800 mt-2 overflow-hidden">
              <div
                className="h-full bg-orange-500 transition-all duration-500"
                style={{ width: `${percent}%` }}
              />
            </div>
            <p className="text-[10px] text-stone-400 mt-1">{Math.round(percent)}% to Level {level + 1}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressHeader;
