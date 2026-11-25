import React, { useEffect, useState } from 'react';
import {
  BarChart2, Award, CheckCircle,
  ArrowRight, BookOpen, Clock, RefreshCw, Target,
  Zap, Lock, Play, AlertTriangle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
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
      <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 text-left">
        <div className="h-8 w-64 bg-stone-200 rounded-lg animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-24 bg-stone-200 rounded-xl animate-pulse" />)}
        </div>
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-80 bg-stone-200 rounded-xl animate-pulse" />
          <div className="lg:col-span-5 h-80 bg-stone-200 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  // Requirement 4: Test-Gated Analytics
  const isTestGated = Boolean(data?.isTestGated || !data?.hasTakenTest || (data?.summary?.totalTestsCompleted === 0));

  // Requirement 4: Pending Topics Pipeline
  const canViewPendingTopics = Boolean(
    data?.canViewPendingTopics ||
    data?.hasUploadedSyllabus ||
    data?.hasClassroomSyllabus
  );

  const coveredTopics = Array.isArray(data?.coveredTopics) ? data.coveredTopics : [];
  const pendingTopics = canViewPendingTopics && Array.isArray(data?.pendingTopics) ? data.pendingTopics : [];

  if (isTestGated) {
    return (
      <div className="p-4 md:p-6 lg:p-8 max-w-5xl mx-auto space-y-6 text-left">
        {/* Top Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-orange-600" />
              <span className="text-xs font-bold uppercase tracking-widest text-stone-500">
                Evaluation Gateway
              </span>
            </div>
            <h1 className="text-2xl font-black text-stone-950 tracking-tight">
              Academic Analytics & Diagnostics
            </h1>
            <p className="text-stone-600 text-xs sm:text-sm mt-0.5">
              Personalized mastery telemetry, topic diagnostics, and predictive scoring.
            </p>
          </div>
          <button
            onClick={fetchAnalytics}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-stone-200 text-stone-800 text-xs font-semibold hover:bg-stone-50 transition-colors shadow-subtle cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        {/* LOCKED GATE EDITORIAL CARD */}
        <div className="p-8 sm:p-12 rounded-xl bg-[#121212] text-white shadow-card border border-[#27272A] text-left relative overflow-hidden space-y-6">
          <div className="w-12 h-12 rounded-lg bg-stone-900 border border-stone-800 text-orange-500 flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>

          <div className="max-w-xl space-y-2">
            <span className="text-[11px] font-mono font-bold tracking-wider text-orange-400 uppercase">
              Requirement 04 · Test-Gated Access
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1">
              Diagnostic Analytics Gate Active
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              Academic analytics and diagnostic breakdown are test-gated by design. You must complete and submit at least one mock assessment or quiz to unlock your personal mastery telemetry, topic accuracy ratios, and retention velocity.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => navigate('/mock-test')}
              className="px-5 py-3 rounded-lg bg-orange-600 hover:bg-orange-700 active:bg-orange-800 text-white font-semibold text-xs transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-white" /> Take a Mock Test Now
            </button>
            <button
              onClick={() => navigate('/syllabus')}
              className="px-5 py-3 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-200 font-semibold text-xs border border-stone-700 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-stone-400" /> Review Active Syllabus
            </button>
          </div>

          {/* Locked Features Preview (No emojis) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-stone-800 max-w-2xl text-left">
            <div className="p-3 bg-stone-900/60 rounded-lg border border-stone-800">
              <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Concept Accuracy</p>
              <p className="text-xs font-mono font-bold text-stone-300 mt-1">Awaiting Test 01</p>
            </div>
            <div className="p-3 bg-stone-900/60 rounded-lg border border-stone-800">
              <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Topic Velocity</p>
              <p className="text-xs font-mono font-bold text-stone-300 mt-1">Awaiting Test 01</p>
            </div>
            <div className="p-3 bg-stone-900/60 rounded-lg border border-stone-800">
              <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Diagnostic Curve</p>
              <p className="text-xs font-mono font-bold text-stone-300 mt-1">Awaiting Test 01</p>
            </div>
            <div className="p-3 bg-stone-900/60 rounded-lg border border-stone-800">
              <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Pending Breakdown</p>
              <p className="text-xs font-mono font-bold text-stone-300 mt-1">Gated by Syllabus</p>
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

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 text-left">
      {/* Top Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-orange-600" />
            <span className="text-xs font-bold uppercase tracking-widest text-stone-500">
              Mastery Telemetry
            </span>
          </div>
          <h1 className="text-2xl font-black text-stone-950 tracking-tight">
            Academic Analytics & Diagnostics
          </h1>
          <p className="text-stone-600 text-xs sm:text-sm mt-0.5">
            Real performance tracking computed directly from active test submissions and curriculum milestones.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-stone-200 text-stone-800 text-xs font-semibold hover:bg-stone-50 transition-colors shadow-subtle cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Data
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
          {error}
        </div>
      )}

      {/* KPI CARDS ROW */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-white border border-stone-200 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Average Score</span>
            <div className="w-8 h-8 rounded-lg bg-stone-100 text-stone-800 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-stone-950 tracking-tight">{summary.averageScore}%</p>
          <p className="text-xs text-stone-500 mt-1 font-medium">
            {summary.averageScore >= 80 ? 'Mastery tier benchmark' : summary.averageScore >= 65 ? 'Satisfactory progress' : 'Focused review recommended'}
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white border border-stone-200 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Overall Accuracy</span>
            <div className="w-8 h-8 rounded-lg bg-stone-100 text-stone-800 flex items-center justify-center">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-stone-950 tracking-tight">{summary.overallAccuracy}%</p>
          <p className="text-xs text-stone-500 mt-1 font-medium">
            {summary.totalCorrectAnswers || 0} of {summary.totalQuestionsAnswered || 0} items correct
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white border border-stone-200 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Tests Evaluated</span>
            <div className="w-8 h-8 rounded-lg bg-stone-100 text-stone-800 flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-stone-950 tracking-tight">{summary.totalTestsCompleted || 0}</p>
          <p className="text-xs text-stone-500 mt-1 font-medium">
            Standard diagnostic mock submissions
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white border border-stone-200 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Curriculum Velocity</span>
            <div className="w-8 h-8 rounded-lg bg-stone-100 text-stone-800 flex items-center justify-center">
              <Zap className="w-4 h-4 text-orange-600" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-stone-950 tracking-tight">{summary.studyPlanProgressPct || 0}%</p>
          <p className="text-xs text-stone-500 mt-1 font-medium">
            {coveredTopics.length} covered · {pendingTopics.length} pending
          </p>
        </div>
      </div>

      {/* TOPIC PROGRESS REPORT: Covered (Left) vs Pending (Right) */}
      <div className="bg-white rounded-xl border border-stone-200 shadow-subtle p-6 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4 border-b border-stone-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-stone-950">Curriculum Topic & Material Status</h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Material covered on the left versus pending study units on the right.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded-md bg-stone-100 text-stone-800 text-xs font-semibold flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-stone-700" />
              {coveredTopics.length} Covered
            </span>
            <span className="px-2.5 py-1 rounded-md bg-orange-50 text-orange-800 text-xs font-semibold flex items-center gap-1.5 border border-orange-200">
              <Clock className="w-3.5 h-3.5 text-orange-600" />
              {pendingTopics.length} Pending
            </span>
          </div>
        </div>

        {/* Side-by-Side Topics: Left (Covered) vs Right (Pending) */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* LEFT: Topics Covered */}
          <div className="p-4 rounded-lg bg-stone-50 border border-stone-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-xs text-stone-900 uppercase tracking-wider flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-stone-800" />
                Covered Topics ({coveredTopics.length})
              </h3>
              <span className="text-[10px] font-mono font-bold text-stone-700 bg-white px-2 py-0.5 rounded border border-stone-200">
                Completed
              </span>
            </div>

            <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
              {coveredTopics.length === 0 ? (
                <div className="p-6 text-center text-xs text-stone-500 bg-white rounded-lg border border-dashed border-stone-200">
                  No topics marked completed yet. Complete items in your study plan to track them here.
                </div>
              ) : (
                coveredTopics.map((t, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-white rounded-lg border border-stone-200 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckCircle className="w-4 h-4 text-stone-700 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="font-bold text-stone-900 truncate">{t.topicName}</p>
                        <p className="text-[10px] text-stone-500 truncate">{t.subjectName || 'Course Syllabus'}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-stone-100 text-stone-700 flex-shrink-0">
                      {t.estimatedMinutes || 60}m
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* RIGHT: Pending Topics */}
          <div className="p-4 rounded-lg bg-stone-50 border border-stone-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-xs text-stone-900 uppercase tracking-wider flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-600" />
                Pending Review Topics ({pendingTopics.length})
              </h3>
              {canViewPendingTopics && (
                <button
                  onClick={() => navigate('/planner')}
                  className="text-[11px] font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  Timetable <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
              {!canViewPendingTopics ? (
                <div className="p-6 text-center space-y-3 bg-white rounded-lg border border-dashed border-stone-200">
                  <BookOpen className="w-6 h-6 text-stone-400 mx-auto" />
                  <div>
                    <p className="font-bold text-stone-900 text-xs">No Active Syllabus Connected</p>
                    <p className="text-[11px] text-stone-500 mt-1 max-w-xs mx-auto leading-relaxed">
                      Pending topics are rendered only when you upload a custom syllabus or join a classroom with a published course syllabus.
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-2 pt-1">
                    <button
                      onClick={() => navigate('/syllabus')}
                      className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold transition-colors"
                    >
                      Upload Syllabus
                    </button>
                    <button
                      onClick={() => navigate('/classroom')}
                      className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold transition-colors border border-stone-200"
                    >
                      Join Classroom
                    </button>
                  </div>
                </div>
              ) : pendingTopics.length === 0 ? (
                <div className="p-6 text-center text-xs text-stone-500 bg-white rounded-lg border border-dashed border-stone-200">
                  All assigned topics have been completed for this period.
                </div>
              ) : (
                pendingTopics.map((t, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-white rounded-lg border border-stone-200 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Clock className="w-4 h-4 text-orange-600 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="font-bold text-stone-900 truncate">{t.topicName}</p>
                        <p className="text-[10px] text-stone-500 truncate">{t.subjectName || 'Course Syllabus'}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-orange-50 text-orange-800 border border-orange-200 flex-shrink-0">
                      {t.estimatedMinutes || 60}m
                    </span>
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
          <div className="bg-white rounded-xl border border-stone-200 shadow-subtle p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h2 className="text-base font-bold text-stone-950">Subject Performance Distribution</h2>
                <p className="text-xs text-stone-500">Benchmark across academic modules</p>
              </div>
              <span className="text-xs font-mono font-bold text-stone-800 bg-stone-100 px-2 py-0.5 rounded">
                {subjects.length} Subjects
              </span>
            </div>

            <div className="space-y-3">
              {subjects.map((sub, i) => {
                const score = sub.averageScore;
                return (
                  <div key={i} className="p-3.5 rounded-lg bg-stone-50 border border-stone-200 space-y-2">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-bold text-stone-900">{sub.subjectName}</span>
                      <span className="font-mono font-bold text-stone-900">{score}%</span>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-orange-600 transition-all duration-500"
                        style={{ width: `${Math.min(score, 100)}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-stone-500">
                      <span>{sub.testsTaken} tests taken</span>
                      <span>{sub.accuracy}% accuracy</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Score Improvement Timeline */}
          <div className="bg-white rounded-xl border border-stone-200 shadow-subtle p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h2 className="text-base font-bold text-stone-950">Chronological Score Improvement</h2>
                <p className="text-xs text-stone-500">Recent mock evaluation results</p>
              </div>
            </div>

            <div className="pt-2">
              <div className="flex items-end justify-between gap-3 h-40 px-2 pb-2 border-b border-stone-200">
                {timeline.slice(-8).map((point, idx) => {
                  const heightPct = Math.max(10, point.score);
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 group relative">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-stone-950 text-white text-[10px] py-1 px-2 rounded whitespace-nowrap z-20 pointer-events-none">
                        {point.subject} · {point.score}%
                      </div>

                      <span className="text-[10px] font-mono font-bold text-stone-600">{point.score}%</span>
                      <div className="w-full max-w-[32px] bg-stone-100 rounded-t overflow-hidden flex items-end h-28">
                        <div
                          className="w-full bg-stone-900 group-hover:bg-orange-600 transition-colors"
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                      <span className="text-[9px] font-mono text-stone-500 truncate max-w-[40px] text-center">
                        {point.date}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-stone-500 mt-2 px-1">
                <span>Baseline Session</span>
                <span>Latest Test</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Focus Areas & Retention (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Focus Areas (under 70%) */}
          <div className="bg-white rounded-xl border border-stone-200 shadow-subtle p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-orange-600" />
                <h2 className="text-sm font-bold text-stone-950 uppercase tracking-wider">Reinforcement Focus</h2>
              </div>
              <span className="text-xs font-mono font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
                {weakTopics.length} Units
              </span>
            </div>

            {weakTopics.length === 0 ? (
              <div className="p-4 rounded-lg bg-stone-50 border border-stone-200 text-center text-xs text-stone-700 font-medium">
                All evaluated topics currently meet the 70%+ comprehension threshold.
              </div>
            ) : (
              <div className="space-y-2.5">
                {weakTopics.slice(0, 4).map((t, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-stone-900 text-xs">{t.topicName}</p>
                        <p className="text-[10px] text-stone-500">{t.subjectName}</p>
                      </div>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-white text-stone-900 border border-stone-200">
                        {t.averageScore}%
                      </span>
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => navigate('/ai-tutor')}
                        className="flex-1 py-1.5 px-2 rounded bg-stone-900 hover:bg-stone-800 text-white font-semibold text-[11px] transition-colors"
                      >
                        Ask Tutor
                      </button>
                      <button
                        onClick={() => navigate('/mock-test')}
                        className="flex-1 py-1.5 px-2 rounded bg-white border border-stone-300 hover:bg-stone-100 text-stone-800 font-semibold text-[11px] transition-colors"
                      >
                        Retest
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Solidified Concepts */}
          <div className="bg-white rounded-xl border border-stone-200 shadow-subtle p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-stone-700" />
                <h2 className="text-sm font-bold text-stone-950 uppercase tracking-wider">Mastered Concepts</h2>
              </div>
              <span className="text-xs font-mono font-bold text-stone-700 bg-stone-100 px-2 py-0.5 rounded">
                {strongTopics.length} Done
              </span>
            </div>

            <div className="space-y-2">
              {strongTopics.length === 0 ? (
                <p className="text-xs text-stone-500 text-center py-4">Complete more assessments to log 75%+ mastery items.</p>
              ) : (
                strongTopics.slice(0, 4).map((t, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 rounded-lg bg-stone-50 border border-stone-200">
                    <div>
                      <p className="text-xs font-bold text-stone-900 truncate">{t.topicName}</p>
                      <p className="text-[10px] text-stone-500">{t.subjectName}</p>
                    </div>
                    <span className="text-xs font-mono font-bold text-stone-900">
                      {t.averageScore}%
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
