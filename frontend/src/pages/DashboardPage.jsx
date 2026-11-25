import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame, Trophy, BookOpen, CalendarDays,
  CheckCircle, ArrowRight,
  ChevronRight, Check, BarChart3, MessageSquare,
  AlertTriangle, GraduationCap, Clock, Zap
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import axiosClient from '../api/axiosClient.js';
import ProgressHeader from '../components/dashboard/ProgressHeader.jsx';

function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <div className="p-5 rounded-xl bg-white border border-stone-200 shadow-subtle hover:border-stone-300 transition-all text-left">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-bold text-stone-700 uppercase tracking-wider">{label}</span>
        <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center text-stone-800">
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <p className="text-2xl font-black text-stone-950 tracking-tight">{value}</p>
      {sub && <p className="text-xs text-stone-700 mt-1 font-medium">{sub}</p>}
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
      className={`flex items-start gap-3 p-3.5 rounded-lg transition-all border text-left ${
        done
          ? 'bg-stone-50 border-stone-200 opacity-60'
          : 'bg-white border-stone-200 hover:border-stone-400 shadow-subtle'
      }`}
    >
      <button
        onClick={toggle}
        disabled={loading}
        className={`mt-0.5 w-5 h-5 rounded border flex-shrink-0 flex items-center justify-center transition-colors cursor-pointer ${
          done
            ? 'bg-stone-900 border-stone-900 text-white'
            : 'border-stone-300 hover:border-orange-600 hover:bg-orange-50'
        }`}
        aria-label="Toggle task completion"
      >
        {done && <Check className="w-3.5 h-3.5 text-white" />}
      </button>

      <div className="flex-1 min-w-0">
        <p className={`text-xs sm:text-sm font-bold ${done ? 'line-through text-stone-400' : 'text-stone-900'}`}>
          {task.topicName || task.title}
        </p>
        <p className="text-[11px] text-stone-700 mt-0.5 font-medium">
          {task.subjectName || task.subject || 'Core Subject'} · {task.estimatedMinutes || 60} mins review
        </p>
      </div>

      {!done && (
        <span className="text-[11px] bg-stone-100 text-stone-700 border border-stone-200 px-2 py-0.5 rounded font-mono font-bold flex-shrink-0">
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
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto text-left">
      {/* EDITORIAL PROGRESS BANNER */}
      <ProgressHeader
        userName={user?.name || 'Scholar'}
        xp={xp}
        totalToday={totalToday}
        completedToday={completedToday}
      />

      {/* STAT CARDS ROW */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={CalendarDays}
          label="Today's Topics"
          value={`${completedToday}/${totalToday}`}
          sub={totalToday > 0 && completedToday === totalToday ? 'All tasks complete' : `${totalToday - completedToday} pending review`}
        />
        <StatCard
          icon={Flame}
          label="Active Streak"
          value={`${streak} Days`}
          sub="Consistent active recall"
        />
        <StatCard
          icon={Zap}
          label="Experience Points"
          value={xp.toLocaleString()}
          sub="Verified study milestones"
        />
        <StatCard
          icon={BarChart3}
          label="Recent Diagnostic"
          value={analytics?.recentScore !== undefined && analytics?.recentScore !== null ? `${analytics.recentScore}%` : 'N/A'}
          sub={analytics?.totalTestsAttempted ? `${analytics.totalTestsAttempted} assessments completed` : 'Assessment pending'}
        />
      </div>

      {/* WEAK TOPICS TARGETED NOTICE */}
      {analytics?.weakTopics && analytics.weakTopics.length > 0 && (
        <div className="p-4 rounded-xl bg-orange-50/70 border border-orange-200 text-stone-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-orange-600 text-white flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-4.5 h-4.5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-orange-950">Targeted Diagnostic Alert</p>
              <p className="text-xs text-stone-700 mt-0.5">
                Review recommended for lower scoring concepts: <span className="font-semibold text-stone-900">{analytics.weakTopics.join(', ')}</span>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <Link
              to="/ai-tutor"
              state={{ topic: analytics.weakTopics[0] }}
              className="px-3.5 py-1.5 rounded-lg bg-stone-950 text-white font-semibold text-xs hover:bg-orange-600 transition-colors shadow-sm"
            >
              Consult AI Tutor
            </Link>
            <Link
              to="/mock-test"
              className="px-3.5 py-1.5 rounded-lg bg-white border border-stone-300 text-stone-800 font-semibold text-xs hover:bg-stone-50 transition-colors"
            >
              Retake Test
            </Link>
          </div>
        </div>
      )}

      {/* QUICK ACCESS ACTION TILES */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Link
          to="/mock-test"
          className="p-4 rounded-xl bg-white border border-stone-200 hover:border-stone-400 transition-all flex items-center gap-3 group shadow-subtle"
        >
          <div className="w-9 h-9 rounded-lg bg-stone-100 text-stone-900 flex items-center justify-center group-hover:bg-stone-950 group-hover:text-white transition-colors">
            <BookOpen className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-xs font-bold text-stone-900">Mock Assessments</p>
            <p className="text-[10px] text-stone-700">Diagnostic Testing</p>
          </div>
        </Link>

        <Link
          to="/ai-tutor"
          className="p-4 rounded-xl bg-white border border-stone-200 hover:border-stone-400 transition-all flex items-center gap-3 group shadow-subtle"
        >
          <div className="w-9 h-9 rounded-lg bg-stone-100 text-stone-900 flex items-center justify-center group-hover:bg-stone-950 group-hover:text-white transition-colors">
            <MessageSquare className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-xs font-bold text-stone-900">Socratic Tutor</p>
            <p className="text-[10px] text-stone-700">Active Recall Engine</p>
          </div>
        </Link>

        <Link
          to="/analytics"
          className="p-4 rounded-xl bg-white border border-stone-200 hover:border-stone-400 transition-all flex items-center gap-3 group shadow-subtle"
        >
          <div className="w-9 h-9 rounded-lg bg-stone-100 text-stone-900 flex items-center justify-center group-hover:bg-stone-950 group-hover:text-white transition-colors">
            <BarChart3 className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-xs font-bold text-stone-900">Analytics Hub</p>
            <p className="text-[10px] text-stone-700">Test-Gated Metrics</p>
          </div>
        </Link>

        <Link
          to="/classroom"
          className="p-4 rounded-xl bg-white border border-stone-200 hover:border-stone-400 transition-all flex items-center gap-3 group shadow-subtle"
        >
          <div className="w-9 h-9 rounded-lg bg-stone-100 text-stone-900 flex items-center justify-center group-hover:bg-stone-950 group-hover:text-white transition-colors">
            <GraduationCap className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-xs font-bold text-stone-900">Classroom Sync</p>
            <p className="text-[10px] text-stone-700">Educator Outlines</p>
          </div>
        </Link>
      </div>

      {/* MAIN TWO-COLUMN WORKSPACE */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols): Today's Tasks & Enrolled Courses */}
        <div className="lg:col-span-8 space-y-6">
          {/* Today's Tasks */}
          <div className="bg-white rounded-xl border border-stone-200 shadow-subtle p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h2 className="text-base font-bold text-stone-950">Today's Study Plan</h2>
                <p className="text-xs text-stone-700">Mark topics complete as sessions conclude</p>
              </div>
              <Link
                to="/planner"
                className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
              >
                Full Timetable <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3].map(i => <div key={i} className="h-12 rounded-lg bg-stone-100 animate-pulse" />)}
              </div>
            ) : todayTasks.length === 0 ? (
              <div className="text-center py-10 bg-stone-50 rounded-lg border border-dashed border-stone-200">
                <CheckCircle className="w-7 h-7 text-stone-400 mx-auto mb-2" />
                <p className="font-bold text-stone-800 text-sm">No pending tasks for today</p>
                <p className="text-xs text-stone-700 mt-1">Review upcoming modules in the calendar or launch a diagnostic test.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {todayTasks.map(t => (
                  <TodayTask key={t._id || t.taskId} task={t} onToggle={handleTaskToggle} />
                ))}
              </div>
            )}
          </div>

          {/* Enrolled Courses */}
          <div className="bg-white rounded-xl border border-stone-200 shadow-subtle p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h2 className="text-base font-bold text-stone-950">Active Curriculum Tracks</h2>
                <p className="text-xs text-stone-700">Track module completion velocity</p>
              </div>
              <Link
                to="/syllabus"
                className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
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
                    className="p-4 rounded-lg border border-stone-200 hover:border-stone-400 transition-all bg-stone-50/50 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-bold text-stone-900 text-xs sm:text-sm leading-snug">{sub.subjectName}</h3>
                        <span className="text-[11px] font-bold text-stone-800 bg-stone-200/80 px-2 py-0.5 rounded font-mono">
                          {pct}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden mb-3">
                        <div
                          className="h-full bg-orange-600 rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-stone-200 text-xs">
                      <span className="text-stone-700 font-medium">
                        {completed} of {total} topics
                      </span>
                      <Link
                        to="/mock-test"
                        className="font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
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

        {/* Right Column (4 cols): Study Peers & Notices */}
        <div className="lg:col-span-4 space-y-6">
          {/* Study Peers & Instructors */}
          <div className="bg-white rounded-xl border border-stone-200 shadow-subtle p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h2 className="text-sm font-bold text-stone-950 uppercase tracking-wider">Cohort Faculty & Peers</h2>
              <Link to="/leaderboard" className="text-xs font-semibold text-orange-600 hover:underline">
                Roster
              </Link>
            </div>

            <div className="grid grid-cols-4 gap-2 pt-1 text-center">
              {[
                { name: 'Dr. John', role: 'Faculty', initial: 'DJ' },
                { name: 'Alex M.', role: 'Rank 1', initial: 'AM' },
                { name: 'Maya P.', role: 'Rank 2', initial: 'MP' },
                { name: 'AI Tutor', role: 'System', initial: 'AI' },
              ].map((p, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className="w-10 h-10 rounded-lg bg-stone-900 text-white flex items-center justify-center font-bold text-xs border border-stone-800 shadow-sm">
                    {p.initial}
                  </div>
                  <p className="text-[11px] font-bold text-stone-900 leading-tight mt-1 truncate w-full">{p.name}</p>
                  <p className="text-[10px] text-stone-600">{p.role}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Daily Notice Board */}
          <div className="bg-white rounded-xl border border-stone-200 shadow-subtle p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h2 className="text-sm font-bold text-stone-950 uppercase tracking-wider">Academic Bulletins</h2>
              <span className="text-[10px] font-bold text-stone-700 bg-stone-100 px-2 py-0.5 rounded">Term 2026</span>
            </div>

            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-900">Upcoming Assessment</span>
                  <span className="text-[10px] font-semibold text-stone-700 bg-stone-200 px-1.5 py-0.5 rounded">In 3 Days</span>
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  Data Structures & Algorithms comprehensive quiz opens Friday at 09:00 AM.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-900">Socratic AI Assistant</span>
                  <span className="text-[10px] font-semibold text-orange-700 bg-orange-100 px-1.5 py-0.5 rounded">Active</span>
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  Reviewing balanced tree invariants? Consult the Socratic tutor for targeted doubt clearance.
                </p>
              </div>
            </div>

            <Link
              to="/ai-tutor"
              className="w-full py-2.5 px-4 rounded-lg bg-stone-950 hover:bg-stone-800 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
            >
              <span>Launch Socratic Session</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
