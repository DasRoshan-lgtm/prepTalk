import React, { useState } from 'react';
import { Check, CheckCircle, Clock, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function TaskItem({ task, onToggle }) {
  const isDone = task.completed || task.status === 'completed';
  const [done, setDone] = useState(isDone);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    if (loading) return;
    setLoading(true);
    const newStatus = !done;
    setDone(newStatus);
    try {
      if (onToggle) await onToggle(task._id || task.taskId, newStatus);
    } catch {
      setDone(done);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`flex items-start gap-3 p-3.5 rounded-xl transition-all border ${
        done
          ? 'bg-stone-50/60 border-stone-200 opacity-60'
          : 'bg-white border-stone-200/90 hover:border-stone-300 hover:shadow-xs'
      }`}
    >
      <button
        onClick={toggle}
        disabled={loading}
        className={`mt-0.5 w-5 h-5 rounded-md border flex-shrink-0 flex items-center justify-center transition-all ${
          done
            ? 'bg-emerald-600 border-emerald-600 text-white'
            : 'border-stone-300 hover:border-orange-500 hover:bg-orange-50'
        }`}
      >
        {done && <Check className="w-3.5 h-3.5 text-white" />}
      </button>

      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold ${done ? 'line-through text-stone-400' : 'text-stone-900'}`}>
          {task.topicName || task.title}
        </p>
        <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-2">
          <span>{task.subjectName || task.subject || 'General'}</span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-stone-400" /> ~{task.estimatedMinutes || (task.estimatedHours ? task.estimatedHours * 60 : 60)} mins
          </span>
        </p>
      </div>

      {!done && (
        <span className="text-[11px] bg-orange-50 text-orange-800 px-2 py-0.5 rounded-md font-semibold border border-orange-200/60 flex-shrink-0">
          +50 XP
        </span>
      )}
    </div>
  );
}

export const TaskList = ({ tasks = [], onToggle, onReschedule, isRescheduling = false, showReschedule = false }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-stone-900">Today's Study Plan</h2>
          <p className="text-xs text-stone-500">Check off topics as you finish study blocks</p>
        </div>
        <div className="flex items-center gap-2">
          {showReschedule && onReschedule && (
            <button
              onClick={onReschedule}
              disabled={isRescheduling}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-50 transition-colors"
            >
              {isRescheduling ? 'Rescheduling…' : 'Reschedule Overdue'}
            </button>
          )}
          <Link
            to="/planner"
            className="text-xs font-semibold text-orange-600 hover:text-orange-700 flex items-center gap-1"
          >
            Full Timetable <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {tasks.length === 0 ? (
        <div className="text-center py-10 text-stone-400 bg-stone-50 rounded-xl border border-dashed border-stone-200">
          <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto mb-2 opacity-80" />
          <p className="font-semibold text-stone-700 text-sm">No tasks scheduled for today!</p>
          <p className="text-xs text-stone-400 mt-1">Take a practice quiz or ask the AI Tutor a question.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => (
            <TaskItem key={task._id || task.taskId} task={task} onToggle={onToggle} />
          ))}
        </div>
      )}
    </div>
  );
};

export default TaskList;
