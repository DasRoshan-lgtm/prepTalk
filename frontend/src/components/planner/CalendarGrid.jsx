import React from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';

export const CalendarGrid = ({ days = [], selectedDayIdx = 0, onSelectDay }) => {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 md:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-indigo-500" /> Study Calendar Timeline
        </h3>
        <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
          {days.length} Days Scheduled
        </span>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {days.map((day, idx) => {
          const d = new Date(day.date);
          const isSelected = selectedDayIdx === idx;
          const isToday = day.date === new Date().toISOString().split('T')[0];
          const hasTask = (day.topics || []).length > 0;
          const completedCount = (day.topics || []).filter(t => t.completed).length;
          const totalCount = (day.topics || []).length;
          const allCompleted = totalCount > 0 && completedCount === totalCount;

          return (
            <button
              key={day.date || idx}
              onClick={() => onSelectDay(idx)}
              className={`flex flex-col items-center gap-1 p-3 rounded-2xl min-w-16 flex-shrink-0 transition-all ${
                isSelected
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 scale-105'
                  : isToday
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span className="text-[11px] font-bold uppercase tracking-wider opacity-80">
                {d.toLocaleDateString('en-US', { weekday: 'short' })}
              </span>
              <span className={`text-lg font-black ${isSelected ? 'text-white' : 'text-slate-800'}`}>
                {d.getDate()}
              </span>
              <div className="flex items-center gap-1 mt-0.5">
                {allCompleted ? (
                  <span className={`text-[10px] font-bold ${isSelected ? 'text-emerald-200' : 'text-emerald-600'}`}>✓</span>
                ) : hasTask ? (
                  <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-indigo-500'}`} />
                ) : (
                  <div className="w-1.5 h-1.5 rounded-full bg-transparent" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarGrid;
