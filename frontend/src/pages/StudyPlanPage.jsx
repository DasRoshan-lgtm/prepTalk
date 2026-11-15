import React, { useEffect, useState } from 'react';
import {
  CalendarDays, CheckCircle, Clock, RefreshCw, ChevronDown, ChevronUp,
  BookOpen, Zap, LayoutGrid, List, Sparkles, AlertCircle, ArrowRight,
  Layers, X, Calendar, ChevronRight
} from 'lucide-react';
import axiosClient from '../api/axiosClient.js';
import { Link } from 'react-router-dom';

const STATUS_CONFIG = {
  pending:     { label: 'Pending',     cls: 'bg-slate-100 text-slate-600' },
  completed:   { label: 'Completed',   cls: 'bg-emerald-100 text-emerald-700' },
  missed:      { label: 'Missed',      cls: 'bg-red-100 text-red-600' },
  rescheduled: { label: 'Rescheduled', cls: 'bg-amber-100 text-amber-700' },
};

const SUBJECT_COLORS = [
  { bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-300', dot: 'bg-emerald-500' },
  { bg: 'bg-amber-100',   text: 'text-amber-800',   border: 'border-amber-300',   dot: 'bg-amber-500' },
  { bg: 'bg-indigo-100',  text: 'text-indigo-800',  border: 'border-indigo-300',  dot: 'bg-indigo-500' },
  { bg: 'bg-pink-100',    text: 'text-pink-800',    border: 'border-pink-300',    dot: 'bg-pink-500' },
  { bg: 'bg-purple-100',  text: 'text-purple-800',  border: 'border-purple-300',  dot: 'bg-purple-500' },
];

function WeekDay({ date, isToday, isSelected, hasTask, onClick }) {
  const d = new Date(date);
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 p-2.5 rounded-2xl min-w-12 transition-all ${
        isSelected
          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
          : isToday
          ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
          : 'text-slate-600 hover:bg-slate-100'
      }`}
    >
      <span className="text-xs font-medium uppercase tracking-wider">
        {d.toLocaleDateString('en-US', { weekday: 'short' })}
      </span>
      <span className={`text-base font-bold ${isSelected ? 'text-white' : 'text-slate-800'}`}>
        {d.getDate()}
      </span>
      {hasTask && (
        <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-indigo-500'}`} />
      )}
    </button>
  );
}

function TaskCard({ task, onToggle }) {
  const [expanded, setExpanded] = useState(false);
  const [completing, setCompleting] = useState(false);
  const isDone = task.completed || task.status === 'completed';
  const cfg = isDone ? STATUS_CONFIG.completed : (STATUS_CONFIG[task.status] || STATUS_CONFIG.pending);

  const handleToggle = async () => {
    if (completing) return;
    setCompleting(true);
    await onToggle(task._id);
    setCompleting(false);
  };

  return (
    <div
      className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all duration-200 ${
        isDone ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200 hover:border-indigo-200 hover:shadow-md'
      }`}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Checkbox */}
          <button
            onClick={handleToggle}
            disabled={completing}
            className={`mt-0.5 w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
              isDone
                ? 'bg-emerald-500 border-emerald-500 shadow-sm shadow-emerald-500/30'
                : 'border-slate-300 hover:border-indigo-400 hover:bg-indigo-50'
            }`}
          >
            {isDone && <CheckCircle className="w-4 h-4 text-white" />}
            {completing && (
              <div className="w-3 h-3 border-2 border-indigo-400 border-t-indigo-600 rounded-full animate-spin" />
            )}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <h3
                className={`font-semibold text-base ${
                  isDone ? 'line-through text-slate-400' : 'text-slate-800'
                }`}
              >
                {task.title}
              </h3>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold flex-shrink-0 ${cfg.cls}`}>
                {cfg.label}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-1.5 flex-wrap">
              <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                {task.subject}
              </span>
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {task.estimatedMinutes} min
              </span>
              {!isDone && (
                <span className="text-xs text-indigo-600 font-semibold flex items-center gap-1 bg-indigo-50 px-2 py-0.5 rounded-full">
                  <Zap className="w-3 h-3 text-amber-500" />+50 XP
                </span>
              )}
            </div>
          </div>

          <button
            onClick={() => setExpanded(p => !p)}
            className="flex-shrink-0 p-1 text-slate-400 hover:text-slate-600 transition-colors"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {expanded && (
          <div className="mt-3 pt-3 border-t border-slate-100 text-sm text-slate-600 space-y-2">
            <p>Scheduled for {task.date} · Recommended study block: {task.estimatedMinutes} minutes with active recall.</p>
            <div className="flex items-center gap-2 pt-1">
              <Link
                to="/ai-tutor"
                className="text-xs text-indigo-600 font-semibold hover:underline flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" /> Ask AI Tutor about this topic
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function StudyPlanPage() {
  const [planner, setPlanner] = useState(null);
  const [allDays, setAllDays] = useState([]);
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [viewMode, setViewMode] = useState('timetable'); // 'timetable' | 'list'
  const [loading, setLoading] = useState(true);
  const [rescheduling, setRescheduling] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showFurtherTopics, setShowFurtherTopics] = useState(false);

  const handleNextWeekPlan = () => {
    if (allDays.length === 0) return;
    const targetIdx = Math.min(selectedDayIdx + 7, allDays.length - 1);
    setSelectedDayIdx(targetIdx);
  };

  const loadPlan = async () => {
    try {
      const res = await axiosClient.get('/planner');
      const plan = res.data?.planner;
      setPlanner(plan);

      if (plan?.schedule && Array.isArray(plan.schedule)) {
        setAllDays(plan.schedule);

        // Find today or nearest upcoming day
        const todayStr = new Date().toISOString().slice(0, 10);
        const todayIndex = plan.schedule.findIndex(d => d.date === todayStr);
        if (todayIndex >= 0) {
          setSelectedDayIdx(todayIndex);
        } else {
          setSelectedDayIdx(0);
        }
      } else {
        setAllDays([]);
      }
    } catch (err) {
      setAllDays([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlan();
  }, []);

  const handleToggleTask = async (taskId) => {
    try {
      const res = await axiosClient.patch('/planner/toggle-task', { taskId });
      // Update local state optimistically
      setAllDays(prevDays =>
        prevDays.map(day => ({
          ...day,
          topics: day.topics.map(t =>
            (t._id === taskId || t.topicId === taskId)
              ? { ...t, completed: res.data?.topic?.completed ?? !t.completed }
              : t
          )
        }))
      );
    } catch (err) {
      console.error('Failed to toggle task completion', err);
    }
  };

  const handleReschedule = async () => {
    setRescheduling(true);
    setErrorMsg('');
    try {
      const res = await axiosClient.post('/planner/reschedule');
      await loadPlan();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to reschedule overdue tasks.');
    } finally {
      setRescheduling(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-4 max-w-5xl mx-auto">
        <div className="h-10 w-48 rounded-xl bg-slate-200 animate-pulse" />
        <div className="h-40 rounded-2xl bg-slate-200 animate-pulse" />
        <div className="grid md:grid-cols-2 gap-4">
          <div className="h-64 rounded-2xl bg-slate-200 animate-pulse" />
          <div className="h-64 rounded-2xl bg-slate-200 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!planner || allDays.length === 0) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 mb-4">
            <CalendarDays className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">No study plan created yet</h2>
          <p className="text-slate-500 mt-2 max-w-md">
            Upload your course syllabus (PDF, document, or text) to generate a personalised day-by-day study timetable and topic breakdown.
          </p>
          <Link
            to="/syllabus"
            className="mt-6 px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-600/30 hover:bg-indigo-700 transition-all flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" /> Upload Syllabus Now
          </Link>
        </div>
      </div>
    );
  }

  const selectedDay = allDays[selectedDayIdx] || allDays[0];
  const activeTopics = (selectedDay?.topics || []).map(t => ({
    _id: t._id || t.topicId,
    title: t.topicName,
    subject: t.subjectName,
    estimatedMinutes: t.estimatedMinutes || 60,
    completed: t.completed,
    status: t.completed ? 'completed' : 'pending',
    date: selectedDay?.date
  }));

  const totalTopicsOverall = allDays.reduce((acc, d) => acc + (d.topics?.length || 0), 0);
  const completedTopicsOverall = allDays.reduce(
    (acc, d) => acc + (d.topics?.filter(t => t.completed)?.length || 0),
    0
  );
  const overallProgress = totalTopicsOverall > 0
    ? Math.round((completedTopicsOverall / totalTopicsOverall) * 100)
    : 0;

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto">
      {/* Header bar */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-indigo-500" />
            Class Timetable & Study Plan
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {planner.syllabusMeta?.title || 'Active Curriculum'} · {completedTopicsOverall} of {totalTopicsOverall} topics completed ({overallProgress}%)
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleNextWeekPlan}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200 text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100 text-xs font-bold transition-all shadow-sm"
            title="Advance schedule forward to next week's timetable"
          >
            <Calendar className="w-3.5 h-3.5 text-indigo-600" />
            Next Week Plan
          </button>

          <button
            onClick={() => setShowFurtherTopics(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20"
            title="Browse all upcoming curriculum topics and modules"
          >
            <Layers className="w-3.5 h-3.5" />
            Further Topics
          </button>

          {/* View Mode Toggle */}
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('timetable')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'timetable'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Timetable
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'list'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" /> Task List
            </button>
          </div>

          <button
            onClick={handleReschedule}
            disabled={rescheduling}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-indigo-200 text-indigo-700 bg-white text-xs font-semibold hover:bg-indigo-50 transition-colors shadow-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${rescheduling ? 'animate-spin' : ''}`} />
            {rescheduling ? 'Optimising...' : 'Reschedule Overdue'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* TIMETABLE VIEW (Matching Screenshot 2026-09-19 090127.png) */}
      {viewMode === 'timetable' ? (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 overflow-hidden">
          <div className="grid lg:grid-cols-12 gap-8">
            {/* Left Column: Interactive Circular Month Calendar */}
            <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-100 pb-6 lg:pb-0 lg:pr-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-800 text-base">Schedule Calendar</h3>
                <span className="text-xs font-semibold bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full">
                  {new Date(selectedDay?.date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </span>
              </div>

              {/* Day pill grid */}
              <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-400 mb-2">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                  <span key={i}>{d}</span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {allDays.map((day, idx) => {
                  const dObj = new Date(day.date);
                  const isSelected = selectedDayIdx === idx;
                  const hasCompleted = day.topics.every(t => t.completed);
                  const hasPending = day.topics.some(t => !t.completed);

                  return (
                    <button
                      key={day.date || idx}
                      onClick={() => setSelectedDayIdx(idx)}
                      className={`w-10 h-10 mx-auto rounded-full font-bold text-sm flex items-center justify-center transition-all ${
                        isSelected
                          ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/30 scale-105'
                          : hasCompleted
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : hasPending
                          ? 'bg-amber-400 text-slate-900 hover:bg-amber-300'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {dObj.getDate()}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-around text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-teal-500" />
                  <span>Selected</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-amber-400" />
                  <span>Scheduled</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-emerald-400" />
                  <span>Completed</span>
                </div>
              </div>
            </div>

            {/* Right Column: Time slots and topic blocks */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">
                    {new Date(selectedDay?.date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {activeTopics.length} Study Topics Planned · Total ~{selectedDay?.estimatedHoursTotal || 2} hours
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                  {activeTopics.filter(t => t.completed).length}/{activeTopics.length} Done
                </span>
              </div>

              {/* Time Blocks */}
              <div className="space-y-3 pt-2">
                {activeTopics.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    Rest Day / No scheduled study blocks.
                  </div>
                ) : (
                  activeTopics.map((task, idx) => {
                    const color = SUBJECT_COLORS[idx % SUBJECT_COLORS.length];
                    const startTime = 9 + idx * 2;
                    const timeRange = `${startTime > 12 ? startTime - 12 : startTime}:00 ${startTime >= 12 ? 'pm' : 'am'} - ${
                      startTime + 1 > 12 ? startTime + 1 - 12 : startTime + 1
                    }:00 ${startTime + 1 >= 12 ? 'pm' : 'am'}`;

                    return (
                      <div
                        key={task._id}
                        className={`p-4 rounded-2xl border ${color.border} ${color.bg} transition-all relative overflow-hidden`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                              {timeRange}
                            </span>
                            <h4 className={`font-bold text-base ${color.text} leading-snug`}>
                              {task.title}
                            </h4>
                            <p className="text-xs font-medium text-slate-600 mt-1">
                              {task.subject} · {task.estimatedMinutes} mins
                            </p>
                          </div>

                          <button
                            onClick={() => handleToggleTask(task._id)}
                            className={`p-2 rounded-xl flex items-center gap-1.5 text-xs font-bold transition-all ${
                              task.completed
                                ? 'bg-emerald-600 text-white shadow-sm'
                                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                            }`}
                          >
                            <CheckCircle className="w-4 h-4" />
                            {task.completed ? 'Completed' : 'Mark Done'}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* LIST VIEW */
        <div className="space-y-6">
          {/* Day Calendar Strip */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {allDays.slice(0, 14).map((d, i) => {
                const isSelected = selectedDayIdx === i;
                const isToday = d.date === new Date().toISOString().slice(0, 10);
                const hasTask = d.topics && d.topics.length > 0;
                return (
                  <WeekDay
                    key={d.date || i}
                    date={d.date}
                    isToday={isToday}
                    isSelected={isSelected}
                    hasTask={hasTask}
                    onClick={() => setSelectedDayIdx(i)}
                  />
                );
              })}
            </div>
          </div>

          {/* Task list for selected day */}
          <div className="space-y-3">
            {activeTopics.length === 0 ? (
              <div className="text-center py-12 text-slate-400 bg-white rounded-2xl border border-slate-200">
                No tasks scheduled for this day.
              </div>
            ) : (
              activeTopics.map(task => (
                <TaskCard key={task._id} task={task} onToggle={handleToggleTask} />
              ))
            )}
          </div>
        </div>
      )}

      {/* Further Topics Modal */}
      {showFurtherTopics && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-200 max-h-[85vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                    <Layers className="w-5 h-5" />
                  </span>
                  <h3 className="font-extrabold text-lg text-white">Curriculum Roadmap: Further Topics</h3>
                </div>
                <p className="text-xs text-slate-300">
                  Upcoming topics, sub-topic milestones, and scheduled study sessions for your curriculum.
                </p>
              </div>
              <button
                onClick={() => setShowFurtherTopics(false)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Stats Bar */}
            <div className="px-6 py-3 bg-indigo-50/70 border-b border-indigo-100 flex items-center justify-between text-xs text-indigo-950 font-semibold">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-indigo-600" />
                Total Schedule Horizon: {allDays.length} Days
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-indigo-600" />
                Remaining Topics: {allDays.reduce((acc, d) => acc + (d.topics?.filter(t => !t.completed)?.length || 0), 0)} Topics
              </span>
            </div>

            {/* Modal Body - Upcoming Days & Topics List */}
            <div className="p-6 overflow-y-auto space-y-4 divide-y divide-slate-100">
              {allDays.map((day, dIdx) => {
                const isSelected = selectedDayIdx === dIdx;
                const dObj = new Date(day.date);
                const hasPending = day.topics?.some(t => !t.completed);

                return (
                  <div key={dIdx} className="pt-4 first:pt-0 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                          isSelected
                            ? 'bg-indigo-600 text-white'
                            : hasPending
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {dIdx + 1}
                        </span>
                        <div>
                          <p className="font-bold text-slate-800 text-sm">
                            Day {dIdx + 1} · {dObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {day.topics?.length || 0} Topics · ~{day.estimatedHoursTotal || 2} Hours
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedDayIdx(dIdx);
                          setShowFurtherTopics(false);
                        }}
                        className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-xl transition-all"
                      >
                        Jump to Day <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Topic rows inside the day */}
                    <div className="grid sm:grid-cols-2 gap-2 pl-10">
                      {(day.topics || []).map((t, tIdx) => (
                        <div
                          key={tIdx}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between text-xs space-y-1.5"
                        >
                          <div className="flex items-start justify-between gap-1.5">
                            <span className={`font-semibold ${t.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                              {t.topicName}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-white border border-slate-200 text-slate-600 flex-shrink-0">
                              {t.estimatedMinutes || 60}m
                            </span>
                          </div>
                          {t.subjectName && (
                            <span className="text-[10px] text-indigo-600 font-semibold truncate">
                              📚 {t.subjectName}
                            </span>
                          )}
                          {t.subtopics && t.subtopics.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {t.subtopics.slice(0, 3).map((st, sIdx) => (
                                <span key={sIdx} className="text-[9px] px-1.5 py-0.5 rounded bg-white text-slate-600 border border-slate-200">
                                  {typeof st === 'string' ? st : (st?.topicName || st?.name || String(st))}
                                </span>
                              ))}
                              {t.subtopics.length > 3 && (
                                <span className="text-[9px] text-slate-400">+{t.subtopics.length - 3} more</span>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                onClick={() => setShowFurtherTopics(false)}
                className="px-5 py-2 rounded-xl bg-slate-800 text-white font-bold text-xs hover:bg-slate-900 transition-all"
              >
                Close Roadmap
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
