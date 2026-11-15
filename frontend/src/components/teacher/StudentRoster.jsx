import React from 'react';
import { Eye, ShieldAlert, CheckCircle2, Search, BookOpen } from 'lucide-react';

const RISK_CONFIG = {
  EXCELLENT:      { label: 'Done (High Mastery)',  cls: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  IMPROVING:      { label: 'Pending / In Progress', cls: 'bg-blue-100 text-blue-800 border-blue-300' },
  NEEDS_ATTENTION:{ label: 'Draft / Low Activity',  cls: 'bg-amber-100 text-amber-800 border-amber-300' },
  AT_RISK:        { label: 'Failed / At Risk',      cls: 'bg-rose-100 text-rose-800 border-rose-300' },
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
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
      {/* Top Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student or email…"
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="ALL">Any Status</option>
            <option value="EXCELLENT">Done (High Mastery)</option>
            <option value="IMPROVING">Pending / Active</option>
            <option value="AT_RISK">At Risk / Intervention</option>
          </select>
        </div>
      </div>

      {/* Students List Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-bold">
              <th className="py-3 px-2">Student</th>
              <th className="py-3 px-2">Status</th>
              <th className="py-3 px-2 text-right">Completion</th>
              <th className="py-3 px-2 text-right">XP Points</th>
              <th className="py-3 px-2 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400">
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
                    className={`hover:bg-slate-50 transition-colors cursor-pointer ${
                      isSelected ? 'bg-indigo-50/50' : ''
                    }`}
                  >
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-white font-bold flex items-center justify-center text-xs">
                          {s.name?.charAt(0) || 'S'}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{s.name}</p>
                          <p className="text-[11px] text-slate-400">{s.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-2">
                      <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${cfg.cls}`}>
                        {cfg.label}
                      </span>
                    </td>

                    <td className="py-3 px-2 text-right font-bold text-slate-700">
                      {s.completionRate || 0}%
                    </td>

                    <td className="py-3 px-2 text-right font-black text-indigo-700">
                      {(s.xp || s.xpPoints || 0).toLocaleString()}
                    </td>

                    <td className="py-3 px-2 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectStudent(s);
                        }}
                        className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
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
