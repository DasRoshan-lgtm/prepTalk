import React from 'react';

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
  const { percent, level, next } = xpToNextLevel(xp);

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-6 md:p-8 text-white shadow-xl">
      <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-20 pointer-events-none">
        <div className="w-96 h-96 rounded-full bg-indigo-500 blur-3xl absolute -right-20 -top-20" />
      </div>

      <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6 z-10">
        <div>
          <span className="text-xs font-bold bg-white/15 px-3 py-1 rounded-full text-indigo-200 uppercase tracking-wider inline-block mb-3">
            Academic Term 2026 · {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight leading-tight">
            Welcome back, {userName.split(' ')[0]}!
          </h1>
          <p className="text-indigo-200 mt-2 text-sm md:text-base max-w-md">
            Stay on track with your adaptive timetable. Today you have{' '}
            <span className="font-bold text-white">{totalToday} scheduled study topics</span>{' '}
            ({completedToday} completed).
          </p>
        </div>

        <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-2xl shadow-lg">
            🎓
          </div>
          <div>
            <p className="text-xs text-indigo-200 font-medium">Scholar Level {level}</p>
            <p className="text-lg font-extrabold">{xp.toLocaleString()} XP</p>
            <div className="w-28 h-1.5 rounded-full bg-white/20 mt-1">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 transition-all duration-700"
                style={{ width: `${percent}%` }}
              />
            </div>
            <p className="text-[10px] text-indigo-200/80 mt-1">{Math.round(percent)}% to Level {level + 1}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressHeader;
