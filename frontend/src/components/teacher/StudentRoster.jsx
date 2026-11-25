import React from 'react';
import { Search } from 'lucide-react';

const RISK_CONFIG = {
  EXCELLENT:      { label: 'High Mastery',  cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  IMPROVING:      { label: 'In Progress',   cls: 'bg-stone-100 text-stone-800 border-stone-200' },
  NEEDS_ATTENTION:{ label: 'Low Activity',  cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  AT_RISK:        { label: 'At Risk',       cls: 'bg-rose-50 text-rose-800 border-rose-200' },
};

export const StudentRoster = ({
  students = [],
  selectedStudentId,
  onSelectStudent,
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter
}) => {
  return (
    <div className="bg-white rounded-xl border border-stone-200/90 shadow-card p-6 space-y-5">
      {/* Top Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student or email…"
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-stone-300 text-xs font-semibold text-stone-700 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
          >
            <option value="ALL">Any Status</option>
            <option value="EXCELLENT">High Mastery</option>
            <option value="IMPROVING">In Progress</option>
            <option value="AT_RISK">At Risk / Intervention</option>
          </select>
        </div>
      </div>

      {/* Students List Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-stone-200 text-stone-500 uppercase tracking-wider font-semibold">
              <th className="py-2.5 px-2">Student</th>
              <th className="py-2.5 px-2">Status</th>
              <th className="py-2.5 px-2 text-right">Completion</th>
              <th className="py-2.5 px-2 text-right">XP Points</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {students.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-stone-400">
                  No students found matching your search.
                </td>
              </tr>
            ) : (
              students.map((s, idx) => {
                const isSelected = selectedStudentId === s._id;
                const statusKey = s.riskLevel || s.dynamicStatus || 'IMPROVING';
                const cfg = RISK_CONFIG[statusKey] || RISK_CONFIG.IMPROVING;

                return (
                  <tr
                    key={s._id || idx}
                    onClick={() => onSelectStudent(s)}
                    className={`hover:bg-stone-50 transition-colors cursor-pointer ${
                      isSelected ? 'bg-orange-50/50' : ''
                    }`}
                  >
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-stone-900 text-orange-500 font-bold flex items-center justify-center text-xs border border-stone-800">
                          {s.name?.charAt(0) || 'S'}
                        </div>
                        <div>
                          <p className="font-semibold text-stone-900">{s.name}</p>
                          <p className="text-[11px] text-stone-400">{s.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-2">
                      <span className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold ${cfg.cls}`}>
                        {cfg.label}
                      </span>
                    </td>

                    <td className="py-3 px-2 text-right font-bold text-stone-800">
                      {s.completionRate ?? 0}%
                    </td>

                    <td className="py-3 px-2 text-right font-bold text-stone-800">
                      {(s.xp || s.gamification?.xp || 0).toLocaleString()} XP
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentRoster;
