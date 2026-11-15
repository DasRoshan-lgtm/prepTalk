import React, { useState } from 'react';
import { CheckCircle, Clock, BookOpen, Zap, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const STATUS_CONFIG = {
  pending:     { label: 'Pending',     cls: 'bg-slate-100 text-slate-600' },
  completed:   { label: 'Completed',   cls: 'bg-emerald-100 text-emerald-700' },
  missed:      { label: 'Missed',      cls: 'bg-red-100 text-red-600' },
  rescheduled: { label: 'Rescheduled', cls: 'bg-amber-100 text-amber-700' },
};

export const TopicRow = ({ task, onToggle }) => {
  const [expanded, setExpanded] = useState(false);
  const [completing, setCompleting] = useState(false);
  const isDone = task.completed || task.status === 'completed';
  const cfg = isDone ? STATUS_CONFIG.completed : (STATUS_CONFIG[task.status] || STATUS_CONFIG.pending);

  const handleToggle = async () => {
    if (completing) return;
    setCompleting(true);
    await onToggle(task._id || task.taskId);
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
                {task.title || task.topicName}
              </h3>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold flex-shrink-0 ${cfg.cls}`}>
                {cfg.label}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-1.5 flex-wrap">
              <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                {task.subject || task.subjectName || 'General'}
              </span>
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {task.estimatedMinutes || (task.estimatedHours ? task.estimatedHours * 60 : 60)} min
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
            <p>Scheduled for {task.date || 'Today'} · Recommended study block: {task.estimatedMinutes || 60} minutes with active recall.</p>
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
};

export default TopicRow;
