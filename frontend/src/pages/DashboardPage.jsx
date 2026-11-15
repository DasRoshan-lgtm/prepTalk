import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Zap, Flame, Trophy, BookOpen, CalendarDays, ClipboardList,
  CheckCircle, Clock, ArrowRight, Sparkles, GraduationCap,
  Bell, ChevronRight, Check, BarChart3, Layers, MessageSquare,
  AlertTriangle, HelpCircle
} from 'lucide-react';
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
  const next = LEVEL_THRESHOLDS[level] || LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
  const prev = LEVEL_THRESHOLDS[level - 1] || 0;
  return { next, prev, percent: Math.min(((xp - prev) / (next - prev)) * 100, 100) };
}

function StatCard({ icon: Icon, label, value, sub, colorClass = "border-slate-200" }) {
  return (
    <div className={`p-5 rounded-3xl bg-white border ${colorClass} shadow-sm hover:shadow-md transition-all relative overflow-hidden`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</span>
        <div className="w-9 h-9 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
          <Icon className="w-4.5 h-4.5" />
        </div>
      </div>
      <p className="text-3xl font-extrabold text-slate-900 tracking-tight">{value}</p>
      {sub && <p className="text-xs text-slate-500 mt-1 font-medium">{sub}</p>}
    </div>
  );
}

function TodayTask({ task, onToggle }) {
  const isDone = task.completed || task.status === 'completed';
  const [done, setDone] = useState(isDone);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    if (loading) return;
    setLoading(true);
    const newStatus = !done;
    setDone(newStatus);
    try {
      await axiosClient.patch('/planner/toggle-task', { taskId: task._id || task.taskId });
      if (onToggle) onToggle(task._id || task.taskId, newStatus);
    } catch {
      setDone(done);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`flex items-start gap-3 p-3.5 rounded-2xl transition-all border ${
        done
          ? 'bg-slate-50/60 border-slate-200 opacity-60'
          : 'bg-white border-slate-200 hover:border-indigo-200 hover:shadow-sm'
      }`}
    >
      <button
        onClick={toggle}
        disabled={loading}
        className={`mt-0.5 w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
          done
            ? 'bg-emerald-500 border-emerald-500'
            : 'border-slate-300 hover:border-indigo-500 hover:bg-indigo-50'
        }`}
      >
        {done && <Check className="w-3.5 h-3.5 text-white" />}
      </button>

      <div className="flex-1 min-w-0">
        <p className={`text-sm font-bold ${done ? 'line-through text-slate-400' : 'text-slate-800'}`}>
          {task.topicName || task.title}
        </p>
        <p className="text-xs text-slate-500 mt-0.5">
          {task.subjectName || task.subject || 'General'} · {task.estimatedMinutes || 60} mins
        </p>
      </div>

      {!done && (
        <span className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full font-bold flex-shrink-0">
          +50 XP
        </span>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [todayTasks, setTodayTasks] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [enrolledSubjects, setEnrolledSubjects] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const xp = user?.gamification?.xp ?? 0;
  const streak = user?.gamification?.currentStreak ?? 0;
  const level = getLevel(xp);
  const { percent } = xpToNextLevel(xp);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [planRes, lbRes, fullPlanRes, analyticsRes] = await Promise.allSettled([
          axiosClient.get('/planner/today'),
          axiosClient.get('/gamification/leaderboard?limit=5'),
          axiosClient.get('/planner'),
          axiosClient.get('/ai/analytics')
        ]);

        if (planRes.status === 'fulfilled') {
          setTodayTasks(planRes.value.data?.tasks ?? []);
        }

        if (lbRes.status === 'fulfilled') {
          setLeaderboard(lbRes.value.data?.leaderboard ?? []);
        }

        if (analyticsRes.status === 'fulfilled') {
          setAnalytics(analyticsRes.value.data?.analytics || null);
        }

        if (fullPlanRes.status === 'fulfilled' && fullPlanRes.value.data?.planner) {
          const subjects = fullPlanRes.value.data.planner.subjects || [];
          setEnrolledSubjects(subjects.length > 0 ? subjects : [
            { subjectName: 'Data Structures & Algorithms', completedTopicsCount: 8, totalTopicsCount: 16 },
            { subjectName: 'Computer Networks', completedTopicsCount: 5, totalTopicsCount: 12 },
            { subjectName: 'Operating Systems Core', completedTopicsCount: 6, totalTopicsCount: 14 }
          ]);
        } else {
          setEnrolledSubjects([
            { subjectName: 'Data Structures & Algorithms', completedTopicsCount: 8, totalTopicsCount: 16 },
            { subjectName: 'Computer Networks', completedTopicsCount: 5, totalTopicsCount: 12 }
          ]);
        }
      } catch { /* no-op */ }
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleTaskToggle = (taskId, newStatus) => {
    setTodayTasks(prev =>
      prev.map(t => (t._id === taskId || t.taskId === taskId) ? { ...t, completed: newStatus } : t)
    );
  };

  const completedToday = todayTasks.filter(t => t.completed || t.status === 'completed').length;
  const totalToday = todayTasks.length;

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* HERO BANNER (Matching Screenshot 2026-09-19 090201.png) */}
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
              Welcome back, {user?.name?.split(' ')[0] || 'Scholar'}!
            </h1>
            <p className="text-indigo-200 mt-2 text-sm md:text-base max-w-md">
              Always stay updated in your student portal. Today you have{' '}
              <span className="font-bold text-white">{totalToday} scheduled study topics</span>.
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
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-yellow-300"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* STAT CARDS ROW */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={CalendarDays}
          label="Today's Topics"
          value={`${completedToday}/${totalToday}`}
          sub={totalToday > 0 && completedToday === totalToday ? 'All completed! 🎉' : `${totalToday - completedToday} pending`}
          colorClass="border-indigo-100"
        />
        <StatCard
          icon={Flame}
          label="Active Streak"
          value={`${streak} Days`}
          sub="Consistent daily learning"
          colorClass="border-orange-100"
        />
        <StatCard
          icon={Zap}
          label="XP Points"
          value={xp.toLocaleString()}
          sub={`Level ${level} Scholar`}
          colorClass="border-amber-100"
        />
        <StatCard
          icon={BarChart3}
          label="Recent Mock Score"
          value={analytics?.recentScore !== undefined && analytics?.recentScore !== null ? `${analytics.recentScore}%` : 'N/A'}
          sub={analytics?.totalTestsAttempted ? `${analytics.totalTestsAttempted} tests attempted` : 'Take your first test'}
          colorClass="border-emerald-100"
        />
      </div>

      {/* WEAK TOPICS TARGETED LEARNING BANNER (Requirement 10) */}
      {analytics?.weakTopics && analytics.weakTopics.length > 0 && (
        <div className="p-4 rounded-3xl bg-amber-50 border border-amber-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-700 flex-shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-amber-900">Recommended Focus Area</p>
              <p className="text-xs text-amber-800 mt-0.5">
                Low scoring detected in: <span className="font-bold">{analytics.weakTopics.join(', ')}</span>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/ai-tutor"
              state={{ topic: analytics.weakTopics[0] }}
              className="px-3 py-1.5 rounded-xl bg-amber-600 text-white font-bold text-xs hover:bg-amber-700 transition-colors shadow-sm"
            >
              Ask AI Tutor
            </Link>
            <Link
              to="/mock-test"
              className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 font-bold text-xs hover:bg-amber-100 transition-colors"
            >
              Retake Quiz
            </Link>
          </div>
        </div>
      )}

      {/* QUICK ACCESS ACTION TILES (Requirement 10) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Link
          to="/mock-test"
          className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm transition-all flex items-center gap-3 group"
        >
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
            <BookOpen className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">Mock Test Studio</p>
            <p className="text-[10px] text-slate-400">Generate Gemini Quiz</p>
          </div>
        </Link>

        <Link
          to="/ai-tutor"
          className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm transition-all flex items-center gap-3 group"
        >
          <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center group-hover:bg-violet-600 group-hover:text-white transition-colors">
            <Sparkles className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">AI Tutor</p>
            <p className="text-[10px] text-slate-400">Doubt Clearance</p>
          </div>
        </Link>

        <Link
          to="/analytics"
          className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm transition-all flex items-center gap-3 group"
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
            <BarChart3 className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">Analytics</p>
            <p className="text-[10px] text-slate-400">Performance Metrics</p>
          </div>
        </Link>

        <Link
          to="/classroom"
          className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm transition-all flex items-center gap-3 group"
        >
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-colors">
            <MessageSquare className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">Classroom Hub</p>
            <p className="text-[10px] text-slate-400">Chats & Materials</p>
          </div>
        </Link>
      </div>

      {/* MAIN TWO-COLUMN WORKSPACE */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols): Today's Tasks & Enrolled Courses */}
        <div className="lg:col-span-8 space-y-6">
          {/* Today's Tasks */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Today's Study Plan</h2>
                <p className="text-xs text-slate-500">Check off topics as you finish study sessions</p>
              </div>
              <Link
                to="/planner"
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
              >
                Full Timetable <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3].map(i => <div key={i} className="h-14 rounded-2xl bg-slate-100 animate-pulse" />)}
              </div>
            ) : todayTasks.length === 0 ? (
              <div className="text-center py-10 text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
                <p className="font-semibold text-slate-700 text-sm">No pending tasks for today!</p>
                <p className="text-xs text-slate-400 mt-1">Take a practice quiz or ask the AI Tutor a question.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {todayTasks.map(t => (
                  <TodayTask key={t._id || t.taskId} task={t} onToggle={handleTaskToggle} />
                ))}
              </div>
            )}
          </div>

          {/* Enrolled Courses (Screenshot 2026-09-19 090201.png) */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Enrolled Courses</h2>
                <p className="text-xs text-slate-500">Track module completion velocity</p>
              </div>
              <Link
                to="/syllabus"
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
              >
                + Add Syllabus
              </Link>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {enrolledSubjects.map((sub, i) => {
                const total = sub.totalTopicsCount || 10;
                const completed = sub.completedTopicsCount || 0;
                const pct = Math.round((completed / total) * 100);

                return (
                  <div
                    key={i}
                    className="p-5 rounded-2xl border border-slate-200 hover:border-indigo-300 transition-all bg-slate-50/50 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-bold text-slate-800 text-sm">{sub.subjectName}</h3>
                        <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                          {pct}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden mb-3">
                        <div
                          className="h-full bg-indigo-600 rounded-full transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-xs">
                      <span className="text-slate-500 font-medium">
                        {completed} of {total} topics
                      </span>
                      <Link
                        to="/mock-test"
                        className="font-bold text-indigo-600 hover:underline flex items-center gap-1"
                      >
                        Quiz Me <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): Course Instructors / Buddies & Daily Notices */}
        <div className="lg:col-span-4 space-y-6">
          {/* Study Buddies / Instructors (Screenshot 2026-09-19 090201.png) */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Study Peers & Faculty</h2>
              <Link to="/leaderboard" className="text-xs font-semibold text-indigo-600 hover:underline">
                View Roster
              </Link>
            </div>

            <div className="flex items-center justify-around pt-2">
              {[
                { name: 'Dr. John', role: 'Faculty', avatar: '👨‍🏫', color: 'from-blue-400 to-indigo-500' },
                { name: 'Alex M.', role: 'Rank 1', avatar: '🧑‍🎓', color: 'from-amber-400 to-orange-500' },
                { name: 'Maya P.', role: 'Rank 2', avatar: '👩‍🎓', color: 'from-pink-400 to-rose-500' },
                { name: 'Gemini', role: 'AI Tutor', avatar: '✨', color: 'from-teal-400 to-emerald-500' },
              ].map((p, i) => (
                <div key={i} className="flex flex-col items-center gap-1 text-center">
                  <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${p.color} flex items-center justify-center text-xl shadow-md border-2 border-white`}>
                    {p.avatar}
                  </div>
                  <p className="text-xs font-bold text-slate-800 leading-tight mt-1">{p.name}</p>
                  <p className="text-[10px] text-slate-400 font-medium">{p.role}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Daily Notice Board (Screenshot 2026-09-19 090201.png) */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Daily Notice</h2>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Live Updates</span>
            </div>

            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-900">Upcoming Assessment</span>
                  <span className="text-[10px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">In 3 Days</span>
                </div>
                <p className="text-xs text-amber-800 leading-relaxed">
                  Data Structures & Algorithms comprehensive quiz opens Friday at 09:00 AM.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-200/80 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-900">AI Tutor Available</span>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">24/7 Live</span>
                </div>
                <p className="text-xs text-indigo-800 leading-relaxed">
                  Stuck on binary search tree rotations? Launch a doubt-clearing chat with Gemini.
                </p>
              </div>
            </div>

            <Link
              to="/ai-tutor"
              className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Start AI Study Session
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
