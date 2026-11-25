import React from 'react';
import { CalendarDays } from 'lucide-react';

export const CalendarGrid = ({ days = [], selectedDayIdx = 0, onSelectDay }) => {
  return (
    <div className="bg-white rounded-xl border border-stone-200/90 shadow-card p-4 md:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-stone-900 text-sm flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-orange-600" /> Study Calendar Timeline
        </h3>
        <span className="text-xs font-semibold text-stone-600 bg-stone-100 px-2.5 py-1 rounded-md border border-stone-200">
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
              className={`flex flex-col items-center gap-1 p-2.5 rounded-lg min-w-14 flex-shrink-0 transition-all ${
                isSelected
                  ? 'bg-stone-900 text-white shadow-sm'
                  : isToday
                  ? 'bg-orange-50 text-orange-800 border border-orange-200'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                {d.toLocaleDateString('en-US', { weekday: 'short' })}
              </span>
              <span className={`text-base font-bold ${isSelected ? 'text-white' : 'text-stone-900'}`}>
                {d.getDate()}
              </span>
              <div className="flex items-center gap-1 mt-0.5">
                {allCompleted ? (
                  <span className={`text-[10px] font-bold ${isSelected ? 'text-emerald-300' : 'text-emerald-600'}`}>✓</span>
                ) : hasTask ? (
                  <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-orange-400' : 'bg-orange-600'}`} />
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
