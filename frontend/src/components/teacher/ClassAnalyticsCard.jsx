import React from 'react';
import { Users, TrendingUp, Trophy, AlertTriangle, Key } from 'lucide-react';

export const ClassAnalyticsCard = ({ metrics, joinCode }) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="p-5 rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-700 text-white shadow-lg relative overflow-hidden">
        <div className="absolute -right-3 -top-3 opacity-20"><Users className="w-20 h-20" /></div>
        <p className="text-xs font-bold uppercase tracking-wider opacity-80">Total Students</p>
        <p className="text-3xl font-black mt-1 tracking-tight">{metrics?.totalStudents || 0}</p>
        <p className="text-xs opacity-80 mt-1 font-medium">Enrolled in classroom</p>
      </div>

      <div className="p-5 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg relative overflow-hidden">
        <div className="absolute -right-3 -top-3 opacity-20"><TrendingUp className="w-20 h-20" /></div>
        <p className="text-xs font-bold uppercase tracking-wider opacity-80">Avg Completion</p>
        <p className="text-3xl font-black mt-1 tracking-tight">{metrics?.avgCompletionRate || 0}%</p>
        <p className="text-xs opacity-80 mt-1 font-medium">↑ +8% benchmark</p>
      </div>

      <div className="p-5 rounded-3xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg relative overflow-hidden">
        <div className="absolute -right-3 -top-3 opacity-20"><Trophy className="w-20 h-20" /></div>
        <p className="text-xs font-bold uppercase tracking-wider opacity-80">Avg Student XP</p>
        <p className="text-3xl font-black mt-1 tracking-tight">{(metrics?.avgXP || 0).toLocaleString()}</p>
        <p className="text-xs opacity-80 mt-1 font-medium">Class composite score</p>
      </div>

      <div className="p-5 rounded-3xl bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-lg relative overflow-hidden">
        <div className="absolute -right-3 -top-3 opacity-20"><AlertTriangle className="w-20 h-20" /></div>
        <p className="text-xs font-bold uppercase tracking-wider opacity-80">At-Risk Alerts</p>
        <p className="text-3xl font-black mt-1 tracking-tight">{metrics?.atRiskCount || 0}</p>
        <p className="text-xs opacity-80 mt-1 font-medium">Requires early intervention</p>
      </div>
    </div>
  );
};

export default ClassAnalyticsCard;
