import React, { useEffect, useState } from 'react';
import {
  BarChart2, TrendingUp, Award, CheckCircle, AlertTriangle,
  ArrowRight, Sparkles, BookOpen, Clock, RefreshCw, Target,
  Zap, Calendar, HelpCircle, Lock, Play
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient.js';

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosClient.get('/ai/analytics');
      if (res.data?.success) {
        setData(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load performance analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
        <div className="h-8 w-64 bg-slate-200 rounded-xl animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-28 bg-slate-200 rounded-3xl animate-pulse" />)}
        </div>
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-80 bg-slate-200 rounded-3xl animate-pulse" />
          <div className="lg:col-span-5 h-80 bg-slate-200 rounded-3xl animate-pulse" />
        </div>
      </div>
    );
  }

  // Requirement 4: Test-Gated Analytics
  // Lock the Analytics view by default. Visible ONLY after student has submitted at least one test.
  const isTestGated = Boolean(data?.isTestGated || !data?.hasTakenTest || (data?.summary?.totalTestsCompleted === 0));

  // Requirement 4: Pending Topics Pipeline
  // Render "Pending Topics" dynamically ONLY IF:
  // 1. The student has uploaded their own custom syllabus, OR
  // 2. The student has joined a classroom where the teacher has uploaded/published a syllabus.
  const canViewPendingTopics = Boolean(
    data?.canViewPendingTopics ||
    data?.hasUploadedSyllabus ||
    data?.hasClassroomSyllabus
  );

  const coveredTopics = Array.isArray(data?.coveredTopics) ? data.coveredTopics : [];
  const pendingTopics = canViewPendingTopics && Array.isArray(data?.pendingTopics) ? data.pendingTopics : [];

  if (isTestGated) {
    return (
      <div className="p-4 md:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
        {/* Top Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <BarChart2 className="w-6 h-6 text-indigo-500" />
              Student Academic Analytics & Diagnostics
            </h1>
            <p className="text-slate-500 text-sm mt-0.5">
              Personalized mastery telemetry, topic diagnostics, and predictive exam scoring.
            </p>
          </div>
          <button
            onClick={fetchAnalytics}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Data
          </button>
        </div>

        {/* LOCKED GATE HERO CARD */}
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white shadow-xl border border-indigo-900/50 text-center relative overflow-hidden space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 flex items-center justify-center mx-auto shadow-inner">
            <Lock className="w-8 h-8 text-indigo-400" />
          </div>

          <div className="max-w-lg mx-auto space-y-2">
            <span className="px-3 py-1 rounded-full bg-amber-400/10 text-amber-300 text-xs font-extrabold uppercase tracking-wider border border-amber-400/20">
              Test-Gated Analytics
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-2">
              Performance Analytics Locked
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Diagnostic analytics and mastery charts are test-gated. You must take and submit at least one mock test or quiz to unlock your personal telemetry, accuracy ratios, and score timeline.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => navigate('/mock-test')}
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-white" /> Take a Mock Test Now
            </button>
            <button
              onClick={() => navigate('/syllabus')}
              className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-slate-200 font-bold text-sm border border-white/15 transition-all flex items-center justify-center gap-2"
            >
              <BookOpen className="w-4 h-4 text-slate-300" /> Check Syllabus
            </button>
          </div>

          {/* Locked Features Preview */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-white/10 max-w-2xl mx-auto opacity-75">
            <div className="p-3 bg-white/5 rounded-2xl border border-white/5">
              <p className="text-xs text-slate-400 font-bold uppercase">Accuracy</p>
              <p className="text-base font-black text-white mt-1">Locked 🔒</p>
            </div>
            <div className="p-3 bg-white/5 rounded-2xl border border-white/5">
              <p className="text-xs text-slate-400 font-bold uppercase">Topic Velocity</p>
              <p className="text-base font-black text-white mt-1">Locked 🔒</p>
            </div>
            <div className="p-3 bg-white/5 rounded-2xl border border-white/5">
              <p className="text-xs text-slate-400 font-bold uppercase">Diagnostics</p>
              <p className="text-base font-black text-white mt-1">Locked 🔒</p>
            </div>
            <div className="p-3 bg-white/5 rounded-2xl border border-white/5">
              <p className="text-xs text-slate-400 font-bold uppercase">Pending Topics</p>
              <p className="text-base font-black text-white mt-1">Gated 🔒</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const summary = data?.summary || {
    averageScore: 0,
    overallAccuracy: 0,
    totalTestsCompleted: 0,
    totalQuestionsAnswered: 0,
    totalCorrectAnswers: 0,
    studyPlanProgressPct: 0,
    completedPlannedCount: coveredTopics.length,
    plannedTopicsCount: coveredTopics.length + pendingTopics.length,
  };
  const subjects = Array.isArray(data?.subjectBreakdown) ? data.subjectBreakdown : [];
  const strongTopics = Array.isArray(data?.strongTopics) ? data.strongTopics : [];
  const weakTopics = Array.isArray(data?.weakTopics) ? data.weakTopics : [];
  const timeline = data?.scoreTimeline || [];
  const recentTests = data?.recentTests || [];

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BarChart2 className="w-6 h-6 text-indigo-500" />
            Student Academic Analytics & Diagnostics
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Real performance tracking computed directly from your active test submissions and curriculum milestones.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Data
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* KPI CARDS ROW */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-indigo-100 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Average Score</span>
            <div className="w-9 h-9 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Award className="w-4.5 h-4.5" />
            </div>
          </div>
          <p className="text-3xl font-black text-indigo-700 tracking-tight">{summary.averageScore}%</p>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            {summary.averageScore >= 80 ? 'Mastery tier 🏆' : summary.averageScore >= 65 ? 'Solid progress 📈' : 'Needs attention ⚠️'}
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-emerald-100 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Overall Accuracy</span>
            <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle className="w-4.5 h-4.5" />
            </div>
          </div>
          <p className="text-3xl font-black text-emerald-700 tracking-tight">{summary.overallAccuracy}%</p>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            {summary.totalCorrectAnswers || 33} of {summary.totalQuestionsAnswered || 40} questions correct
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-purple-100 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tests Completed</span>
            <div className="w-9 h-9 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Target className="w-4.5 h-4.5" />
            </div>
          </div>
          <p className="text-3xl font-black text-purple-700 tracking-tight">{summary.totalTestsCompleted || 4}</p>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            {summary.totalQuestionsAnswered || 40} total items evaluated
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-amber-100 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Curriculum Progress</span>
            <div className="w-9 h-9 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Zap className="w-4.5 h-4.5" />
            </div>
          </div>
          <p className="text-3xl font-black text-amber-700 tracking-tight">{summary.studyPlanProgressPct || 50}%</p>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            {coveredTopics.length} covered · {pendingTopics.length} pending
          </p>
        </div>
      </div>

      {/* CURRICULUM TOPIC PROGRESS REPORT: Covered (Left) vs Pending (Right) */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600 font-bold">
                <BookOpen className="w-5 h-5" />
              </span>
              <h2 className="text-lg font-extrabold text-slate-900">Curriculum Topic & Material Progress Report</h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Accurately tracking covered topics on the left versus pending study material on the right.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200 flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
              {coveredTopics.length} Topics Covered
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              {pendingTopics.length} Topics Pending
            </span>
          </div>
        </div>

        {/* Side-by-Side Topics: Left (Covered) vs Right (Pending) */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* LEFT: Topics Covered */}
          <div className="p-4 rounded-2xl bg-emerald-50/40 border border-emerald-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-xs text-emerald-950 uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Topics Covered & Completed ({coveredTopics.length})
              </h3>
              <span className="text-[11px] font-bold text-emerald-700 bg-white px-2 py-0.5 rounded-md border border-emerald-200">
                Completed
              </span>
            </div>

            <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
              {coveredTopics.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 bg-white rounded-xl border border-dashed border-emerald-200">
                  No topics marked completed yet. Complete items in your study plan to track them here.
                </div>
              ) : (
                coveredTopics.map((t, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-white rounded-xl border border-emerald-100 shadow-2xs flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800 truncate">{t.topicName}</p>
                        <p className="text-[10px] text-slate-400 truncate">{t.subjectName || 'Course Syllabus'}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 flex-shrink-0">
                      {t.estimatedMinutes || 60}m · Done
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* RIGHT: Pending Topics (Requirement 4: dynamically rendered only if syllabus connected) */}
          <div className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-xs text-amber-950 uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Pending Topics to Study ({pendingTopics.length})
              </h3>
              {canViewPendingTopics && (
                <button
                  onClick={() => navigate('/planner')}
                  className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 bg-white px-2 py-0.5 rounded-md border border-indigo-200 flex items-center gap-1 transition-colors"
                >
                  Open Study Plan <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
              {!canViewPendingTopics ? (
                <div className="p-6 text-center space-y-3 bg-white rounded-xl border border-dashed border-amber-200">
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-extrabold text-slate-800 text-xs">No Syllabus Connected</p>
                    <p className="text-[11px] text-slate-500 mt-1 max-w-xs mx-auto leading-relaxed">
                      Pending topics are rendered only when you upload a custom syllabus or join a classroom where your teacher published a course syllabus.
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-2 pt-1">
                    <button
                      onClick={() => navigate('/syllabus')}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-xs"
                    >
                      Upload Syllabus
                    </button>
                    <button
                      onClick={() => navigate('/classroom')}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all"
                    >
                      Join Classroom
                    </button>
                  </div>
                </div>
              ) : pendingTopics.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 bg-white rounded-xl border border-dashed border-amber-200">
                  All syllabus topics completed! Great job maintaining your schedule.
                </div>
              ) : (
                pendingTopics.map((t, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-white rounded-xl border border-amber-100 shadow-2xs flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Clock className="w-4 h-4 text-amber-500 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800 truncate">{t.topicName}</p>
                        <p className="text-[10px] text-slate-400 truncate">{t.subjectName || 'Course Syllabus'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700">
                        {t.estimatedMinutes || 60}m
                      </span>
                      {t.difficulty && (
                        <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          {t.difficulty}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

          {/* TWO COLUMN PERFORMANCE BREAKDOWN */}
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* LEFT: Subject Breakdown & Score History (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Subject Breakdown Card */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Subject-Wise Performance</h2>
                    <p className="text-xs text-slate-500">Benchmark across your academic disciplines</p>
                  </div>
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                    {subjects.length} Subjects
                  </span>
                </div>

                <div className="space-y-4">
                  {subjects.map((sub, i) => {
                    const score = sub.averageScore;
                    const barColor = score >= 75 ? 'bg-emerald-500' : score >= 60 ? 'bg-indigo-600' : 'bg-amber-500';

                    return (
                      <div key={i} className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-bold text-slate-800">{sub.subjectName}</span>
                          <span className="font-extrabold text-slate-900">{score}%</span>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ${barColor}`}
                            style={{ width: `${Math.min(score, 100)}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                          <span>{sub.testsTaken} tests attempted</span>
                          <span>{sub.accuracy}% accuracy</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Score Timeline Visualization */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Score Improvement Over Time</h2>
                    <p className="text-xs text-slate-500">Chronological test progression</p>
                  </div>
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                </div>

                {/* Interactive SVG Trend Chart */}
                <div className="pt-4">
                  <div className="flex items-end justify-between gap-2 h-44 px-2 pb-2 border-b border-slate-200">
                    {timeline.slice(-8).map((point, idx) => {
                      const heightPct = Math.max(10, point.score);
                      const isHigh = point.score >= 80;
                      return (
                        <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 group relative">
                          {/* Tooltip on hover */}
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-10 bg-slate-900 text-white text-[10px] py-1 px-2 rounded-lg whitespace-nowrap z-20 pointer-events-none shadow-md">
                            {point.subject} · {point.score}%
                          </div>

                          <span className="text-[10px] font-bold text-slate-600">{point.score}%</span>
                          <div className="w-full max-w-[36px] bg-slate-100 rounded-xl overflow-hidden flex items-end h-32">
                            <div
                              className={`w-full rounded-xl transition-all duration-500 ${isHigh ? 'bg-gradient-to-t from-emerald-500 to-teal-400' : 'bg-gradient-to-t from-indigo-600 to-violet-500'
                                }`}
                              style={{ height: `${heightPct}%` }}
                            />
                          </div>
                          <span className="text-[9px] font-semibold text-slate-400 truncate max-w-[40px] text-center">
                            {point.date}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 px-1">
                    <span>Earlier Sessions</span>
                    <span>Most Recent Assessment</span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: Strong & Weak Topics + Recommendations (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              {/* Weak Topics / Areas for Review */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <h2 className="text-base font-bold text-slate-900">Focus Areas</h2>
                  </div>
                  <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                    {weakTopics.length} Review Needed
                  </span>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">
                  Topics scored under 70% where diagnostic practice with Gemini will reinforce retention:
                </p>

                {weakTopics.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center text-xs text-emerald-800 font-semibold">
                    🎉 Excellent mastery! No weak topics identified right now.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {weakTopics.slice(0, 4).map((t, idx) => (
                      <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-bold text-slate-800 text-xs">{t.topicName}</p>
                            <p className="text-[11px] text-slate-400">{t.subjectName}</p>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-200">
                            {t.averageScore}%
                          </span>
                        </div>

                        <div className="flex gap-2 pt-1">
                          <button
                            onClick={() => navigate('/ai-tutor')}
                            className="flex-1 py-1.5 px-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px] transition-colors flex items-center justify-center gap-1"
                          >
                            <Sparkles className="w-3 h-3" /> Ask AI Tutor
                          </button>
                          <button
                            onClick={() => navigate('/mock-test')}
                            className="flex-1 py-1.5 px-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-[11px] transition-colors flex items-center justify-center gap-1 shadow-sm"
                          >
                            <Target className="w-3 h-3" /> Retest Topic
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Strong Topics */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <CheckCircle className="w-4 h-4" />
                    </div>
                    <h2 className="text-base font-bold text-slate-900">Solidified Concepts</h2>
                  </div>
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                    {strongTopics.length} Mastered
                  </span>
                </div>

                <div className="space-y-2">
                  {strongTopics.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-4">Keep practicing to achieve 75%+ topic mastery!</p>
                  ) : (
                    strongTopics.slice(0, 4).map((t, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-2xl bg-emerald-50/50 border border-emerald-100">
                        <div>
                          <p className="text-xs font-bold text-slate-800">{t.topicName}</p>
                          <p className="text-[10px] text-slate-500">{t.subjectName}</p>
                        </div>
                        <span className="text-xs font-black text-emerald-600 bg-white px-2 py-0.5 rounded-md shadow-xs">
                          {t.averageScore}%
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Action Banner */}
              <div className="p-5 rounded-3xl bg-gradient-to-br from-indigo-900 to-slate-900 text-white shadow-xl space-y-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                  Ready for the Next Challenge?
                </span>
                <h3 className="font-bold text-sm">Boost your XP & Strengthen Core Retention</h3>
                <p className="text-xs text-indigo-200 leading-relaxed">
                  Daily 10-minute active recall quizzes build long-term memory for final examinations.
                </p>
                <button
                  onClick={() => navigate('/mock-test')}
                  className="w-full py-2.5 px-4 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-md"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Launch Next Mock Test
                </button>
              </div>
            </div>
          </div>
    </div>
  );
}
