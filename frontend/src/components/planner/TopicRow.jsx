import React, { useState } from 'react';
import { CheckCircle, Clock, BookOpen, Zap, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const STATUS_CONFIG = {
  pending:     { label: 'Pending',     cls: 'bg-stone-100 text-stone-700 border-stone-200' },
  completed:   { label: 'Completed',   cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  missed:      { label: 'Missed',      cls: 'bg-rose-50 text-rose-800 border-rose-200' },
  rescheduled: { label: 'Rescheduled', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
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
      className={`bg-white rounded-xl border shadow-card overflow-hidden transition-all duration-200 ${
        isDone ? 'border-emerald-200 bg-emerald-50/20' : 'border-stone-200/90 hover:border-stone-400'
      }`}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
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
                {task.title || task.topicName}
              </h3>
              <span className={`text-[11px] px-2 py-0.5 rounded-md font-semibold border flex-shrink-0 ${cfg.cls}`}>
                {cfg.label}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-1.5 flex-wrap">
              <span className="text-xs text-stone-500 flex items-center gap-1 font-medium">
                <BookOpen className="w-3.5 h-3.5 text-stone-500" />
                {task.subject || task.subjectName || 'General'}
              </span>
              <span className="text-xs text-stone-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-stone-400" />
                {task.estimatedMinutes || (task.estimatedHours ? task.estimatedHours * 60 : 60)} min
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
            <p>Scheduled for {task.date || 'Today'} · Recommended study block: {task.estimatedMinutes || 60} minutes with active recall.</p>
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
};

export default TopicRow;
