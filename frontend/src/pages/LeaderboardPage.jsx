import React, { useEffect, useState } from 'react';
import { Trophy, Flame, Zap, Crown, Award } from 'lucide-react';
import axiosClient from '../api/axiosClient.js';
import { useAuthStore } from '../store/useAuthStore.js';

function RankBadge({ rank }) {
  if (rank === 1) {
    return (
      <div className="w-7 h-7 rounded-md bg-orange-600 text-white flex items-center justify-center font-bold text-xs shadow-sm flex-shrink-0">
        1
      </div>
    );
  }
  if (rank === 2) {
    return (
      <div className="w-7 h-7 rounded-md bg-stone-800 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
        2
      </div>
    );
  }
  if (rank === 3) {
    return (
      <div className="w-7 h-7 rounded-md bg-stone-700 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
        3
      </div>
    );
  }
  return (
    <div className="w-7 h-7 rounded-md bg-stone-100 text-stone-600 flex items-center justify-center font-mono text-xs font-semibold flex-shrink-0">
      #{rank}
    </div>
  );
}

function LeaderboardRow({ entry, rank, isMe }) {
  const xp = entry.xp || entry.xpPoints || entry.gamification?.xp || 0;
  const streak = entry.streak || entry.streakCount || entry.gamification?.currentStreak || 0;

  return (
    <div className={`flex items-center gap-4 px-4 py-3 transition-colors text-left ${
      isMe
        ? 'bg-orange-50/60 font-semibold'
        : 'hover:bg-stone-50'
    }`}>
      <RankBadge rank={rank} />

      <div className="w-8 h-8 rounded-md bg-stone-900 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
        {entry.name?.charAt(0)?.toUpperCase() || 'S'}
      </div>

      <div className="flex-1 min-w-0">
        <p className={`text-xs sm:text-sm truncate ${isMe ? 'text-orange-950 font-bold' : 'text-stone-900 font-medium'}`}>
          {entry.name}{isMe ? ' (You)' : ''}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          {streak > 0 && (
            <span className="flex items-center gap-1 text-[11px] text-stone-500 font-medium">
              <Flame className="w-3 h-3 text-orange-600" />
              <span>{streak}d continuity</span>
            </span>
          )}
        </div>
      </div>

      <div className="text-right flex-shrink-0">
        <div className="flex items-center gap-1 text-stone-900 font-mono font-bold text-xs sm:text-sm">
          <span>{xp.toLocaleString()}</span>
          <span className="text-[10px] text-stone-500 font-sans">XP</span>
        </div>
      </div>
    </div>
  );
}

export default function LeaderboardPage() {
  const { user } = useAuthStore();
  const [tab, setTab] = useState('class'); // class | global
  const [data, setData] = useState([]);
  const [myRank, setMyRank] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const endpoint = tab === 'class' ? '/gamification/leaderboard?limit=30' : '/gamification/leaderboard?limit=50&global=true';
        const res = await axiosClient.get(endpoint);
        setData(res.data?.leaderboard ?? []);
        setMyRank(res.data?.myRank ?? null);
      } catch {
        setData([]);
      }
      setLoading(false);
    };
    fetch();
  }, [tab]);

  const top3 = data.slice(0, 3);

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-4xl mx-auto space-y-6 text-left">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <span className="w-2 h-2 rounded-full bg-orange-600" />
          <span className="text-xs font-bold uppercase tracking-widest text-stone-500">
            Cohort Roster
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-stone-950 tracking-tight">
          Academic Standing & Leaderboard
        </h1>
        <p className="text-stone-600 text-xs sm:text-sm mt-1">
          Peer rankings based on verified topic completion velocity and diagnostic mock scores.
        </p>
      </div>

      {/* My Rank Summary Card */}
      {myRank && (
        <div className="rounded-xl bg-[#121212] border border-[#27272A] p-5 text-white flex items-center justify-between shadow-card">
          <div>
            <p className="text-xs uppercase tracking-wider font-bold text-stone-400">Your Current Placement</p>
            <p className="text-3xl font-black text-white mt-0.5">#{myRank}</p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-wider font-bold text-stone-400">Total Verified XP</p>
            <p className="text-2xl font-black text-orange-500 font-mono mt-0.5">
              {(user?.gamification?.xp || 0).toLocaleString()}
            </p>
          </div>
        </div>
      )}

      {/* Tab Switcher (No emojis) */}
      <div className="flex bg-stone-100 p-1 rounded-lg border border-stone-200/80 max-w-xs">
        {[
          { key: 'class', label: 'Classroom Cohort' },
          { key: 'global', label: 'University Global' }
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold tracking-tight transition-colors cursor-pointer ${
              tab === key
                ? 'bg-white text-stone-950 shadow-subtle border border-stone-200'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-12 rounded-lg bg-stone-100 animate-pulse" />)}
        </div>
      ) : data.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-dashed border-stone-200">
          <Trophy className="w-10 h-10 text-stone-300 mx-auto mb-3" />
          <p className="text-stone-700 font-bold text-sm">No leaderboard data found</p>
          <p className="text-stone-500 text-xs mt-1">Join a classroom code or complete a mock quiz to establish your standing.</p>
        </div>
      ) : (
        <>
          {/* Top 3 Focus Podium (Artisan, clean architectural columns) */}
          {top3.length >= 3 && (
            <div className="grid grid-cols-3 gap-3 pt-2">
              {/* 2nd */}
              <div className="p-4 rounded-xl bg-white border border-stone-200 text-center flex flex-col justify-between shadow-subtle">
                <div>
                  <span className="text-[10px] font-mono font-bold text-stone-500 uppercase">Rank 02</span>
                  <p className="text-sm font-bold text-stone-900 mt-1 truncate">{top3[1]?.name}</p>
                </div>
                <p className="text-xs font-mono font-bold text-stone-600 mt-2">
                  {(top3[1]?.xp || top3[1]?.xpPoints || 0).toLocaleString()} XP
                </p>
              </div>

              {/* 1st - Bright Orange Highlight Focal Point */}
              <div className="p-4 rounded-xl bg-stone-950 text-white border border-stone-900 text-center flex flex-col justify-between shadow-card">
                <div>
                  <span className="text-[10px] font-mono font-bold text-orange-400 uppercase tracking-wider">Top Scholar · 01</span>
                  <p className="text-sm font-black text-white mt-1 truncate">{top3[0]?.name}</p>
                </div>
                <p className="text-sm font-mono font-black text-orange-400 mt-2">
                  {(top3[0]?.xp || top3[0]?.xpPoints || 0).toLocaleString()} XP
                </p>
              </div>

              {/* 3rd */}
              <div className="p-4 rounded-xl bg-white border border-stone-200 text-center flex flex-col justify-between shadow-subtle">
                <div>
                  <span className="text-[10px] font-mono font-bold text-stone-500 uppercase">Rank 03</span>
                  <p className="text-sm font-bold text-stone-900 mt-1 truncate">{top3[2]?.name}</p>
                </div>
                <p className="text-xs font-mono font-bold text-stone-600 mt-2">
                  {(top3[2]?.xp || top3[2]?.xpPoints || 0).toLocaleString()} XP
                </p>
              </div>
            </div>
          )}

          {/* Full List */}
          <div className="bg-white rounded-xl border border-stone-200 shadow-subtle overflow-hidden">
            <div className="divide-y divide-stone-100">
              {data.map((entry, i) => {
                const isMe = entry._id === user?._id || entry.userId === user?._id;
                return <LeaderboardRow key={entry._id || i} entry={entry} rank={i + 1} isMe={isMe} />;
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
