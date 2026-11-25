import React from 'react';
import { Users, TrendingUp, Trophy, AlertTriangle } from 'lucide-react';

export const ClassAnalyticsCard = ({ metrics }) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Matte Black Hero Metric */}
      <div className="p-5 rounded-xl bg-stone-950 text-white shadow-card border border-stone-800 relative overflow-hidden">
        <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Total Students</p>
        <p className="text-3xl font-bold mt-1 tracking-tight text-white">{metrics?.totalStudents || 0}</p>
        <p className="text-xs text-stone-400 mt-1 font-medium">Enrolled in classroom</p>
      </div>

      {/* Warm Neutral Metric */}
      <div className="p-5 rounded-xl bg-white border border-stone-200/90 text-stone-900 shadow-card relative overflow-hidden">
        <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Avg Completion</p>
        <p className="text-3xl font-bold mt-1 tracking-tight text-stone-900">{metrics?.avgCompletionRate || 0}%</p>
        <p className="text-xs text-emerald-700 mt-1 font-semibold">Positive syllabus pacing</p>
      </div>

      {/* Bright Orange Focal Metric */}
      <div className="p-5 rounded-xl bg-orange-600 text-white shadow-card relative overflow-hidden">
        <p className="text-[11px] font-bold uppercase tracking-wider text-orange-100">Avg Student XP</p>
        <p className="text-3xl font-bold mt-1 tracking-tight">{(metrics?.avgXP || 0).toLocaleString()}</p>
        <p className="text-xs text-orange-100 mt-1 font-medium">Class composite score</p>
      </div>

      {/* Warm Alert Metric */}
      <div className="p-5 rounded-xl bg-white border border-stone-200/90 text-stone-900 shadow-card relative overflow-hidden">
        <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">At-Risk Alerts</p>
        <p className="text-3xl font-bold mt-1 tracking-tight text-stone-900">{metrics?.atRiskCount || 0}</p>
        <p className="text-xs text-rose-700 mt-1 font-semibold">Requires early intervention</p>
      </div>
    </div>
  );
};

export default ClassAnalyticsCard;
