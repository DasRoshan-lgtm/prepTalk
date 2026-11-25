import React, { useEffect, useState } from 'react';
import { User, Zap, Flame, Star, Shield, Settings, Save, Trophy, CheckCircle, GraduationCap } from 'lucide-react';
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
  const { user, fetchProfile } = useAuthStore();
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
      <div>
        <h1 className="text-2xl font-bold text-stone-900 flex items-center gap-2">
          <User className="w-6 h-6 text-orange-600" /> My Profile
        </h1>
        <p className="text-stone-500 text-sm mt-0.5">Manage your academic profile, degree program, and learning milestones</p>
      </div>

      {msg && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{msg}</span>
        </div>
      )}

      {/* Profile Card */}
      <div className="bg-white rounded-xl border border-stone-200/90 shadow-card overflow-hidden">
        {/* Matte dark charcoal header banner */}
        <div className="h-28 bg-stone-950 border-b border-stone-800 relative">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#EA580C_1px,transparent_1px)] [background-size:16px_16px]" />
        </div>
        <div className="px-6 pb-6">
          {/* Avatar */}
          <div className="relative -mt-12 mb-4 w-fit">
            <div className="w-20 h-20 rounded-full bg-stone-900 border-4 border-white flex items-center justify-center text-orange-500 text-3xl font-bold shadow-md">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-white border border-stone-200 flex items-center justify-center">
              <div className={`w-3 h-3 rounded-full ${user ? 'bg-emerald-500' : 'bg-stone-300'}`} />
            </div>
          </div>

          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              {editMode ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="text-2xl font-bold text-stone-900 border-b-2 border-orange-500 focus:outline-none bg-transparent w-full"
                    placeholder="Full Name"
                  />
                  <div>
                    <label className="text-xs font-semibold text-stone-500 block mb-1">Class / Degree Program:</label>
                    <select
                      value={studentClass}
                      onChange={e => setStudentClass(e.target.value)}
                      className="px-3 py-1.5 rounded-lg border border-stone-300 text-xs font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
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
                  <h2 className="text-2xl font-bold text-stone-900">{user?.name}</h2>
                  <p className="text-stone-500 text-sm mt-0.5">{user?.email}</p>
                  <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-md bg-stone-100 text-stone-800 text-xs font-semibold capitalize border border-stone-200">
                      {user?.role}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-orange-50 text-orange-800 text-xs font-bold uppercase tracking-wider border border-orange-200/80 flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-orange-600" />
                      {user?.profile?.studentClass || studentClass || 'MCA'}
                    </span>
                  </div>
                </>
              )}
            </div>

            {!editMode ? (
              <button
                onClick={() => setEditMode(true)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-stone-300 text-stone-700 text-xs font-semibold hover:bg-stone-50 transition-colors"
              >
                <Settings className="w-3.5 h-3.5" /> Edit Profile
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => setEditMode(false)}
                  className="px-3.5 py-1.5 rounded-lg border border-stone-300 text-stone-700 text-xs font-semibold hover:bg-stone-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-orange-600 text-white text-xs font-bold hover:bg-orange-700 transition-colors disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* XP & Level */}
      <div className="bg-white rounded-xl border border-stone-200/90 shadow-card p-5">
        <h3 className="font-bold text-stone-900 mb-4 flex items-center gap-2">
          <Zap className="w-4 h-4 text-orange-600" /> Academic XP & Level
        </h3>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-xl bg-stone-900 border border-stone-800 flex flex-col items-center justify-center text-orange-500 shadow-sm flex-shrink-0">
            <span className="text-xl font-bold leading-none">{level}</span>
            <span className="text-[10px] uppercase font-bold text-stone-400 mt-1">Level</span>
          </div>
          <div className="flex-1">
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-stone-900">{xp.toLocaleString()} XP Total</span>
              <span className="text-stone-500">{next.toLocaleString()} XP for Level {level + 1}</span>
            </div>
            <div className="h-2.5 rounded-full bg-stone-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-orange-600 transition-all duration-700"
                style={{ width: `${percent}%` }}
              />
            </div>
            <p className="text-[11px] text-stone-400 mt-1.5">{Math.round(percent)}% progress toward next tier</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-stone-200/90 shadow-card p-4 text-center">
          <Flame className="w-5 h-5 text-orange-600 mx-auto mb-1" />
          <p className="text-2xl font-bold text-stone-900">{streak}</p>
          <p className="text-xs text-stone-500 mt-0.5">Current Streak</p>
        </div>
        <div className="bg-white rounded-xl border border-stone-200/90 shadow-card p-4 text-center">
          <Trophy className="w-5 h-5 text-stone-800 mx-auto mb-1" />
          <p className="text-2xl font-bold text-stone-900">{longestStreak}</p>
          <p className="text-xs text-stone-500 mt-0.5">Best Streak</p>
        </div>
        <div className="bg-white rounded-xl border border-stone-200/90 shadow-card p-4 text-center">
          <Star className="w-5 h-5 text-amber-500 fill-amber-500 mx-auto mb-1" />
          <p className="text-2xl font-bold text-stone-900">{badges.length}</p>
          <p className="text-xs text-stone-500 mt-0.5">Badges Earned</p>
        </div>
      </div>

      {/* Badges */}
      {badges.length > 0 && (
        <div className="bg-white rounded-xl border border-stone-200/90 shadow-card p-5">
          <h3 className="font-bold text-stone-900 mb-4 flex items-center gap-2">
            <Shield className="w-4 h-4 text-orange-600" /> Academic Achievements
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {badges.map((b, i) => (
              <div
                key={i}
                className="flex flex-col items-center gap-2 p-3.5 rounded-lg bg-stone-50 border border-stone-200/80"
              >
                <div className="w-8 h-8 rounded-full bg-white border border-stone-200 flex items-center justify-center text-xs font-bold text-stone-800">
                  {i + 1}
                </div>
                <div className="text-center">
                  <p className="text-xs font-bold text-stone-900">{b.title}</p>
                  <p className="text-[11px] text-stone-500 mt-0.5">{b.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
