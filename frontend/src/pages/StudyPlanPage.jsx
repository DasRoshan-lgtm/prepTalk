import React, { useEffect, useState } from 'react';
import {
  CalendarDays, CheckCircle, Clock, RefreshCw, ChevronDown, ChevronUp,
  BookOpen, Zap, LayoutGrid, List, Sparkles, AlertCircle, ArrowRight,
  Layers, X, Calendar, ChevronRight
} from 'lucide-react';
import axiosClient from '../api/axiosClient.js';
import { Link } from 'react-router-dom';

const STATUS_CONFIG = {
  pending:     { label: 'Pending',     cls: 'bg-stone-100 text-stone-700 border-stone-200' },
  completed:   { label: 'Completed',   cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  missed:      { label: 'Missed',      cls: 'bg-rose-50 text-rose-800 border-rose-200' },
  rescheduled: { label: 'Rescheduled', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
};

const SUBJECT_COLORS = [
  { bg: 'bg-stone-50',   text: 'text-stone-900',  border: 'border-stone-200',  dot: 'bg-stone-900' },
  { bg: 'bg-amber-50/50',text: 'text-amber-950',  border: 'border-amber-200',  dot: 'bg-amber-600' },
  { bg: 'bg-orange-50/40',text: 'text-stone-900', border: 'border-orange-200', dot: 'bg-orange-600' },
  { bg: 'bg-emerald-50/50', text: 'text-emerald-950', border: 'border-emerald-200', dot: 'bg-emerald-600' },
];

function WeekDay({ date, isToday, isSelected, hasTask, onClick }) {
  const d = new Date(date);
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 p-2.5 rounded-lg min-w-12 transition-all ${
        isSelected
          ? 'bg-stone-900 text-white shadow-sm'
          : isToday
          ? 'bg-orange-50 text-orange-800 border border-orange-200'
          : 'text-stone-600 hover:bg-stone-100'
      }`}
    >
      <span className="text-[10px] font-semibold uppercase tracking-wider">
        {d.toLocaleDateString('en-US', { weekday: 'short' })}
      </span>
      <span className={`text-base font-bold ${isSelected ? 'text-white' : 'text-stone-900'}`}>
        {d.getDate()}
      </span>
      {hasTask && (
        <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-orange-400' : 'bg-orange-600'}`} />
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
      className={`bg-white rounded-xl border shadow-card overflow-hidden transition-all duration-200 ${
        isDone ? 'border-emerald-200 bg-emerald-50/20' : 'border-stone-200/90 hover:border-stone-400'
      }`}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Checkbox */}
          <button
            onClick={handleToggle}
            disabled={completing}
            className={`mt-0.5 w-5 h-5 rounded-md border flex-shrink-0 flex items-center justify-center transition-all ${
              isDone
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'border-stone-300 hover:border-orange-500 hover:bg-orange-50'
            }`}
          >
            {isDone && <CheckCircle className="w-3.5 h-3.5 text-white" />}
            {completing && (
              <div className="w-3 h-3 border-2 border-orange-400 border-t-orange-600 rounded-full animate-spin" />
            )}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <h3
                className={`font-semibold text-sm ${
                  isDone ? 'line-through text-stone-400' : 'text-stone-900'
                }`}
              >
                {task.title}
              </h3>
              <span className={`text-[11px] px-2 py-0.5 rounded-md font-semibold border flex-shrink-0 ${cfg.cls}`}>
                {cfg.label}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-1.5 flex-wrap">
              <span className="text-xs text-stone-500 flex items-center gap-1 font-medium">
                <BookOpen className="w-3.5 h-3.5 text-stone-500" />
                {task.subject}
              </span>
              <span className="text-xs text-stone-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-stone-400" />
                {task.estimatedMinutes} min
              </span>
              {!isDone && (
                <span className="text-xs text-orange-800 font-semibold flex items-center gap-1 bg-orange-50 px-2 py-0.5 rounded-md border border-orange-200/60">
                  <Zap className="w-3 h-3 text-orange-600" />+50 XP
                </span>
              )}
            </div>
          </div>

          <button
            onClick={() => setExpanded(p => !p)}
            className="flex-shrink-0 p-1 text-stone-400 hover:text-stone-600 transition-colors"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {expanded && (
          <div className="mt-3 pt-3 border-t border-stone-100 text-xs text-stone-600 space-y-2">
            <p>Scheduled for {task.date} · Recommended study block: {task.estimatedMinutes} minutes with active recall.</p>
            <div className="flex items-center gap-2 pt-1">
              <Link
                to="/ai-tutor"
                className="text-xs text-orange-600 font-semibold hover:underline flex items-center gap-1"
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
  const [viewMode, setViewMode] = useState('timetable');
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
    } catch {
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
      await axiosClient.post('/planner/reschedule');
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
        <div className="h-8 w-48 rounded-lg bg-stone-200 animate-pulse" />
        <div className="h-40 rounded-xl bg-stone-200 animate-pulse" />
        <div className="grid md:grid-cols-2 gap-4">
          <div className="h-64 rounded-xl bg-stone-200 animate-pulse" />
          <div className="h-64 rounded-xl bg-stone-200 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!planner || allDays.length === 0) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="flex flex-col items-center justify-center py-16 text-center bg-white rounded-xl border border-stone-200/90 shadow-card p-8">
          <div className="w-14 h-14 rounded-xl bg-stone-100 flex items-center justify-center text-stone-900 mb-4 border border-stone-200">
            <CalendarDays className="w-7 h-7 text-orange-600" />
          </div>
          <h2 className="text-xl font-bold text-stone-900">No study plan created yet</h2>
          <p className="text-stone-500 text-sm mt-2 max-w-md">
            Upload your course syllabus (PDF, document, or text) to generate a structured day-by-day study timetable and topic breakdown.
          </p>
          <Link
            to="/syllabus"
            className="mt-6 px-5 py-2.5 rounded-lg bg-orange-600 text-white font-semibold shadow-sm hover:bg-orange-700 transition-all flex items-center gap-2 text-sm"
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
          <h1 className="text-2xl font-bold text-stone-900 flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-orange-600" />
            Class Timetable & Study Plan
          </h1>
          <p className="text-stone-500 text-sm mt-0.5">
            {planner.syllabusMeta?.title || 'Active Curriculum'} · {completedTopicsOverall} of {totalTopicsOverall} topics completed ({overallProgress}%)
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleNextWeekPlan}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 text-stone-800 bg-white hover:bg-stone-50 text-xs font-semibold transition-all shadow-xs"
            title="Advance schedule forward to next week's timetable"
          >
            <Calendar className="w-3.5 h-3.5 text-stone-600" />
            Next Week
          </button>

          <button
            onClick={() => setShowFurtherTopics(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-black text-white text-xs font-semibold transition-all shadow-sm"
            title="Browse all upcoming curriculum topics and modules"
          >
            <Layers className="w-3.5 h-3.5 text-orange-400" />
            Further Topics
          </button>

          {/* View Mode Toggle */}
          <div className="flex bg-stone-100 p-1 rounded-lg border border-stone-200">
            <button
              onClick={() => setViewMode('timetable')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all ${
                viewMode === 'timetable'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Timetable
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all ${
                viewMode === 'list'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <List className="w-3.5 h-3.5" /> List
            </button>
          </div>

          <button
            onClick={handleReschedule}
            disabled={rescheduling}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold transition-colors shadow-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${rescheduling ? 'animate-spin' : ''}`} />
            {rescheduling ? 'Optimising…' : 'Reschedule Overdue'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* TIMETABLE VIEW */}
      {viewMode === 'timetable' ? (
        <div className="bg-white rounded-xl border border-stone-200/90 shadow-card p-6 overflow-hidden">
          <div className="grid lg:grid-cols-12 gap-8">
            {/* Left Column: Calendar Grid */}
            <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-stone-100 pb-6 lg:pb-0 lg:pr-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-stone-900 text-sm">Schedule Calendar</h3>
                <span className="text-xs font-semibold bg-stone-100 text-stone-800 px-2.5 py-0.5 rounded-md border border-stone-200">
                  {new Date(selectedDay?.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                </span>
              </div>

              {/* Day headers */}
              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-stone-400 mb-2">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                  <span key={i}>{d}</span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {allDays.map((day, idx) => {
                  const dObj = new Date(day.date);
                  const isSelected = selectedDayIdx === idx;
                  const hasCompleted = day.topics.length > 0 && day.topics.every(t => t.completed);
                  const hasPending = day.topics.some(t => !t.completed);

                  return (
                    <button
                      key={day.date || idx}
                      onClick={() => setSelectedDayIdx(idx)}
                      className={`w-9 h-9 mx-auto rounded-lg font-bold text-xs flex items-center justify-center transition-all ${
                        isSelected
                          ? 'bg-orange-600 text-white shadow-sm'
                          : hasCompleted
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : hasPending
                          ? 'bg-stone-100 text-stone-900 hover:bg-stone-200'
                          : 'bg-transparent text-stone-400 hover:bg-stone-50'
                      }`}
                    >
                      {dObj.getDate()}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-around text-xs text-stone-500">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-orange-600" />
                  <span>Selected</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
                  <span>Scheduled</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                  <span>Completed</span>
                </div>
              </div>
            </div>

            {/* Right Column: Time slots and topic blocks */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-stone-900 text-base">
                    {new Date(selectedDay?.date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {activeTopics.length} Study Topics Planned · Total ~{selectedDay?.estimatedHoursTotal || 2} hours
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-stone-100 text-stone-700 border border-stone-200">
                  {activeTopics.filter(t => t.completed).length}/{activeTopics.length} Done
                </span>
              </div>

              {/* Time Blocks */}
              <div className="space-y-2.5 pt-2">
                {activeTopics.length === 0 ? (
                  <div className="py-12 text-center text-stone-400 bg-stone-50 rounded-xl border border-dashed border-stone-200 text-xs">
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
                        className={`p-3.5 rounded-xl border ${color.border} ${color.bg} transition-all`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-0.5">
                              {timeRange}
                            </span>
                            <h4 className={`font-bold text-sm ${color.text} leading-snug`}>
                              {task.title}
                            </h4>
                            <p className="text-xs text-stone-600 mt-1">
                              {task.subject} · {task.estimatedMinutes} mins
                            </p>
                          </div>

                          <button
                            onClick={() => handleToggleTask(task._id)}
                            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-semibold transition-all ${
                              task.completed
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-white text-stone-800 hover:bg-stone-50 border border-stone-300'
                            }`}
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            {task.completed ? 'Done' : 'Mark Done'}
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
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-stone-200/90 shadow-card p-4">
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

          <div className="space-y-2.5">
            {activeTopics.length === 0 ? (
              <div className="text-center py-12 text-stone-400 bg-white rounded-xl border border-stone-200/90 text-xs">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-3xl rounded-xl shadow-2xl border border-stone-200 max-h-[85vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-stone-800 flex items-center justify-between bg-stone-950 text-white">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-md bg-stone-800 text-orange-400 border border-stone-700">
                    <Layers className="w-4 h-4" />
                  </span>
                  <h3 className="font-bold text-base text-white">Curriculum Roadmap: Further Topics</h3>
                </div>
                <p className="text-xs text-stone-400">
                  Upcoming topics, sub-topic milestones, and scheduled study sessions for your curriculum.
                </p>
              </div>
              <button
                onClick={() => setShowFurtherTopics(false)}
                className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Stats Bar */}
            <div className="px-5 py-2.5 bg-stone-50 border-b border-stone-200 flex items-center justify-between text-xs text-stone-700 font-semibold">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-stone-500" />
                Total Horizon: {allDays.length} Days
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-stone-500" />
                Remaining: {allDays.reduce((acc, d) => acc + (d.topics?.filter(t => !t.completed)?.length || 0), 0)} Topics
              </span>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-4 divide-y divide-stone-100">
              {allDays.map((day, dIdx) => {
                const isSelected = selectedDayIdx === dIdx;
                const dObj = new Date(day.date);
                const hasPending = day.topics?.some(t => !t.completed);

                return (
                  <div key={dIdx} className="pt-3.5 first:pt-0 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className={`w-7 h-7 rounded-md flex items-center justify-center font-bold text-xs ${
                          isSelected
                            ? 'bg-orange-600 text-white'
                            : hasPending
                            ? 'bg-stone-100 text-stone-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {dIdx + 1}
                        </span>
                        <div>
                          <p className="font-bold text-stone-900 text-xs">
                            Day {dIdx + 1} · {dObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                          </p>
                          <p className="text-[10px] text-stone-500">
                            {day.topics?.length || 0} Topics · ~{day.estimatedHoursTotal || 2} Hours
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedDayIdx(dIdx);
                          setShowFurtherTopics(false);
                        }}
                        className="flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-700 bg-orange-50 px-2.5 py-1 rounded-md transition-all"
                      >
                        Jump to Day <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-2 pl-9">
                      {(day.topics || []).map((t, tIdx) => (
                        <div
                          key={tIdx}
                          className="p-2.5 rounded-lg bg-stone-50 border border-stone-200/80 flex flex-col justify-between text-xs space-y-1"
                        >
                          <div className="flex items-start justify-between gap-1.5">
                            <span className={`font-semibold text-xs ${t.completed ? 'line-through text-stone-400' : 'text-stone-900'}`}>
                              {t.topicName}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-white border border-stone-200 text-stone-600 flex-shrink-0">
                              {t.estimatedMinutes || 60}m
                            </span>
                          </div>
                          {t.subjectName && (
                            <span className="text-[10px] text-stone-500 font-medium truncate">
                              {t.subjectName}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-4 border-t border-stone-200 bg-stone-50 flex justify-end">
              <button
                onClick={() => setShowFurtherTopics(false)}
                className="px-4 py-1.5 rounded-lg bg-stone-900 text-white font-semibold text-xs hover:bg-black transition-all"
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
