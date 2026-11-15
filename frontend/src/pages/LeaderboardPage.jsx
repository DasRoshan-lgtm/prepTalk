import React, { useEffect, useState } from 'react';
import { Trophy, Flame, Zap, Star, Crown, Medal } from 'lucide-react';
import axiosClient from '../api/axiosClient.js';
import { useAuthStore } from '../store/useAuthStore.js';

const MEDAL_COLORS = [
  'from-yellow-400 to-amber-500',
  'from-slate-300 to-slate-400',
  'from-orange-400 to-amber-600',
];
const RANK_ICONS = [Crown, Medal, Medal];

function RankBadge({ rank }) {
  if (rank <= 3) {
    const Icon = RANK_ICONS[rank - 1];
    return (
      <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${MEDAL_COLORS[rank - 1]} flex items-center justify-center shadow-md flex-shrink-0`}>
        <Icon className="w-4 h-4 text-white" />
      </div>
    );
  }
  return (
    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
      <span className="text-xs font-bold text-slate-500">#{rank}</span>
    </div>
  );
}

function LeaderboardRow({ entry, rank, isMe }) {
  const xp = entry.xp || entry.xpPoints || entry.gamification?.xp || 0;
  const streak = entry.streak || entry.streakCount || entry.gamification?.currentStreak || 0;

  return (
    <div className={`flex items-center gap-4 px-4 py-3 rounded-2xl transition-all ${
      isMe
        ? 'bg-indigo-50 border border-indigo-200 shadow-sm'
        : 'hover:bg-slate-50'
    }`}>
      <RankBadge rank={rank} />

      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
        {entry.name?.charAt(0)?.toUpperCase() || 'S'}
      </div>

      <div className="flex-1 min-w-0">
        <p className={`font-semibold truncate ${isMe ? 'text-indigo-700' : 'text-slate-800'}`}>
          {entry.name}{isMe ? ' (you)' : ''}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          {streak > 0 && (
            <span className="flex items-center gap-0.5 text-xs text-orange-500">
              <Flame className="w-3 h-3" />{streak}
            </span>
          )}
        </div>
      </div>

      <div className="text-right flex-shrink-0">
        <div className="flex items-center gap-1 text-indigo-600 font-bold">
          <Zap className="w-3.5 h-3.5" />
          <span className="text-sm">{xp.toLocaleString()}</span>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">XP</p>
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
  const rest = data.slice(3);

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Trophy className="w-6 h-6 text-amber-500" /> Leaderboard
        </h1>
        <p className="text-slate-500 mt-1">See how you rank against your classmates</p>
      </div>

      {/* My Rank Card */}
      {myRank && (
        <div className="relative overflow-hidden rounded-2xl mesh-gradient-header p-5 text-white">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute -right-5 -top-5 w-32 h-32 rounded-full bg-white blur-2xl" />
          </div>
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-indigo-200 text-sm">Your Current Rank</p>
              <p className="text-4xl font-extrabold mt-0.5">#{myRank}</p>
            </div>
            <div className="text-right">
              <p className="text-indigo-200 text-sm">Your XP</p>
              <p className="text-2xl font-bold">{(user?.gamification?.xp || 0).toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab Switcher */}
      <div className="flex bg-slate-100 rounded-xl p-1 gap-1">
        {[{ key: 'class', label: '🏫 Class Rank' }, { key: 'global', label: '🌍 Global Rank' }].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-14 rounded-2xl bg-slate-200 animate-pulse" />)}
        </div>
      ) : data.length === 0 ? (
        <div className="text-center py-16">
          <Trophy className="w-14 h-14 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 font-medium">No leaderboard data yet</p>
          <p className="text-slate-400 text-sm mt-1">Join a classroom to compete with your peers</p>
        </div>
      ) : (
        <>
          {/* Podium (Top 3) */}
          {top3.length >= 3 && (
            <div className="flex items-end justify-center gap-3 py-4">
              {/* 2nd */}
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-slate-700 font-bold text-lg shadow-lg">
                  {top3[1]?.name?.charAt(0) || 'S'}
                </div>
                <p className="text-xs font-semibold text-slate-600 truncate max-w-16 text-center">{top3[1]?.name}</p>
                <div className="w-16 h-16 rounded-t-xl bg-gradient-to-b from-slate-200 to-slate-300 flex items-end justify-center pb-2">
                  <span className="text-slate-600 font-bold">2</span>
                </div>
              </div>
              {/* 1st */}
              <div className="flex flex-col items-center gap-2">
                <Crown className="w-6 h-6 text-yellow-500" />
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-yellow-300 to-amber-400 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  {top3[0]?.name?.charAt(0) || 'S'}
                </div>
                <p className="text-xs font-semibold text-slate-800 truncate max-w-20 text-center">{top3[0]?.name}</p>
                <div className="w-16 h-24 rounded-t-xl bg-gradient-to-b from-yellow-400 to-amber-500 flex items-end justify-center pb-2">
                  <span className="text-white font-bold">1</span>
                </div>
              </div>
              {/* 3rd */}
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-200 to-amber-300 flex items-center justify-center text-orange-700 font-bold text-lg shadow-lg">
                  {top3[2]?.name?.charAt(0) || 'S'}
                </div>
                <p className="text-xs font-semibold text-slate-600 truncate max-w-16 text-center">{top3[2]?.name}</p>
                <div className="w-16 h-10 rounded-t-xl bg-gradient-to-b from-orange-300 to-amber-400 flex items-end justify-center pb-2">
                  <span className="text-white font-bold">3</span>
                </div>
              </div>
            </div>
          )}

          {/* Full list */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="divide-y divide-slate-100">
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
