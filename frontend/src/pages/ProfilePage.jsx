import React, { useEffect, useState } from 'react';
import { User, Zap, Flame, Star, Shield, Settings, Save, Camera, Trophy, CheckCircle } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import axiosClient from '../api/axiosClient.js';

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
  const next = LEVEL_THRESHOLDS[level] ?? LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
  const prev = LEVEL_THRESHOLDS[level - 1] ?? 0;
  return { next, prev, percent: Math.min(((xp - prev) / (next - prev)) * 100, 100), level };
}

export default function ProfilePage() {
  const { user, fetchProfile, updateUserGamification } = useAuthStore();
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [studentClass, setStudentClass] = useState(user?.profile?.studentClass || 'MCA');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const xp = user?.gamification?.xp ?? 0;
  const streak = user?.gamification?.currentStreak ?? 0;
  const longestStreak = user?.gamification?.longestStreak ?? 0;
  const badges = user?.gamification?.badges ?? [];
  const { level, percent, next } = xpToNextLevel(xp);

  useEffect(() => {
    fetchProfile?.();
    if (user?.profile?.studentClass) setStudentClass(user.profile.studentClass);
    if (user?.name) setName(user.name);
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await axiosClient.patch('/auth/me', { name, studentClass });
      await fetchProfile?.();
      setMsg('Profile updated!');
      setEditMode(false);
      setTimeout(() => setMsg(''), 3000);
    } catch {
      setMsg('Failed to update. Please try again.');
    }
    setSaving(false);
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
        <User className="w-6 h-6 text-indigo-500" /> My Profile
      </h1>

      {msg && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
          <CheckCircle className="w-4 h-4" />{msg}
        </div>
      )}

      {/* Profile Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Header gradient */}
        <div className="h-24 mesh-gradient-header" />
        <div className="px-6 pb-6">
          {/* Avatar */}
          <div className="relative -mt-12 mb-4 w-fit">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-400 to-indigo-600 flex items-center justify-center text-white text-3xl font-extrabold border-4 border-white shadow-lg">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-white border border-slate-200 flex items-center justify-center">
              <div className={`w-3 h-3 rounded-full ${user ? 'bg-emerald-500' : 'bg-slate-300'}`} />
            </div>
          </div>

          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              {editMode ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="text-2xl font-bold text-slate-800 border-b-2 border-indigo-400 focus:outline-none bg-transparent w-full"
                    placeholder="Full Name"
                  />
                  <div>
                    <label className="text-xs font-semibold text-slate-500 block mb-1">Class / Degree Program:</label>
                    <select
                      value={studentClass}
                      onChange={e => setStudentClass(e.target.value)}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                    >
                      <option value="MCA">MCA (Master of Computer Applications)</option>
                      <option value="BCA">BCA (Bachelor of Computer Applications)</option>
                      <option value="B.TECH">B.TECH (Computer Science & Engg)</option>
                      <option value="M.TECH">M.TECH (Computer Science / AI)</option>
                      <option value="B.SC CS">B.SC (Computer Science / IT)</option>
                      <option value="M.SC IT">M.SC (Information Technology)</option>
                      <option value="MBA">MBA (Systems / Analytics)</option>
                      <option value="Diploma">Diploma in Engineering</option>
                      <option value="Other">Other Academic Program</option>
                    </select>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-slate-800">{user?.name}</h2>
                  <p className="text-slate-500 text-sm mt-0.5">{user?.email}</p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold capitalize">{user?.role}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-800 text-xs font-bold uppercase tracking-wider">
                      🎓 {user?.profile?.studentClass || studentClass || 'MCA'}
                    </span>
                  </div>
                </>
              )}
            </div>

            {!editMode ? (
              <button onClick={() => setEditMode(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors">
                <Settings className="w-3.5 h-3.5" /> Edit
              </button>
            ) : (
              <div className="flex gap-2">
                <button onClick={() => setEditMode(false)} className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors">Cancel</button>
                <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50">
                  <Save className="w-3.5 h-3.5" />{saving ? 'Saving…' : 'Save'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* XP & Level */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><Zap className="w-4 h-4 text-indigo-500" />XP & Level</h3>
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex flex-col items-center justify-center text-white shadow-lg">
            <span className="text-xl font-extrabold leading-none">{level}</span>
            <span className="text-xs opacity-70">Level</span>
          </div>
          <div className="flex-1">
            <div className="flex justify-between text-sm mb-1.5">
              <span className="font-semibold text-slate-700">{xp.toLocaleString()} XP</span>
              <span className="text-slate-400">{next.toLocaleString()} XP for Level {level + 1}</span>
            </div>
            <div className="h-3 rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-700" style={{ width: `${percent}%` }} />
            </div>
            <p className="text-xs text-slate-400 mt-1">{Math.round(percent)}% to next level</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 text-center">
          <Flame className="w-6 h-6 text-orange-500 mx-auto mb-1" />
          <p className="text-2xl font-extrabold text-slate-800">{streak}</p>
          <p className="text-xs text-slate-500 mt-0.5">Current Streak</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 text-center">
          <Trophy className="w-6 h-6 text-amber-500 mx-auto mb-1" />
          <p className="text-2xl font-extrabold text-slate-800">{longestStreak}</p>
          <p className="text-xs text-slate-500 mt-0.5">Best Streak</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 text-center">
          <Star className="w-6 h-6 text-yellow-400 fill-yellow-400 mx-auto mb-1" />
          <p className="text-2xl font-extrabold text-slate-800">{badges.length}</p>
          <p className="text-xs text-slate-500 mt-0.5">Badges Earned</p>
        </div>
      </div>

      {/* Badges */}
      {badges.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><Shield className="w-4 h-4 text-indigo-500" />Achievements</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {badges.map((b, i) => (
              <div key={i} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-100">
                <span className="text-3xl">{b.icon || '🏅'}</span>
                <div className="text-center">
                  <p className="text-xs font-bold text-indigo-700">{b.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{b.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
