import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, CalendarDays, ClipboardList,
  Trophy, Users, MessageSquare, User, LogOut, Menu, X,
  GraduationCap, ChevronRight, Zap, BarChart3
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore.js';
import NotificationDropdown from '../common/NotificationDropdown.jsx';

const studentNav = [
  { to: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/syllabus',    icon: BookOpen,         label: 'Upload Syllabus' },
  { to: '/planner',     icon: CalendarDays,     label: 'Study Plan' },
  { to: '/mock-test',   icon: ClipboardList,    label: 'Mock Tests' },
  { to: '/analytics',   icon: BarChart3,        label: 'Analytics' },
  { to: '/leaderboard', icon: Trophy,           label: 'Leaderboard' },
  { to: '/classroom',   icon: Users,            label: 'Classroom' },
  { to: '/ai-tutor',    icon: MessageSquare,    label: 'AI Tutor' },
  { to: '/profile',     icon: User,             label: 'Profile' },
];

const teacherNav = [
  { to: '/teacher',     icon: GraduationCap,   label: 'Teacher Portal' },
  { to: '/classroom',   icon: Users,           label: 'Classroom' },
  { to: '/leaderboard', icon: Trophy,          label: 'Leaderboard' },
  { to: '/profile',     icon: User,            label: 'Profile' },
];


export default function AppLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isTeacher = user?.role === 'educator' || user?.role === 'teacher';
  const nav = isTeacher ? teacherNav : studentNav;
  const xp = user?.gamification?.xp ?? 0;
  const streak = user?.gamification?.currentStreak ?? 0;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <Link to={isTeacher ? "/teacher" : "/dashboard"} className="flex items-center gap-3 px-5 py-5 border-b border-indigo-700/50">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center shadow-lg">
          <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
            <path d="M12 3L1 9L12 15L21 10.09V17H23V9M5 13.18V17.18L12 21L19 17.18V13.18L12 17L5 13.18Z" />
          </svg>
        </div>
        <div>
          <p className="text-white font-bold text-lg leading-none tracking-tight">PREPTALK</p>
          <p className="text-indigo-300 text-xs">AI Study Planner</p>
        </div>
      </Link>

      {/* XP & Streak bar (students only) */}
      {!isTeacher && (
        <div className="mx-3 my-3 p-3 rounded-xl bg-indigo-700/40 border border-indigo-600/30">
          <div className="flex items-center justify-between text-xs text-indigo-200 mb-1.5">
            <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-yellow-400" />{xp} XP</span>
            <span className="flex items-center gap-1">🔥 {streak} day streak</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-indigo-900">
            <div
              className="h-1.5 rounded-full bg-gradient-to-r from-yellow-400 to-orange-400 transition-all duration-700"
              style={{ width: `${Math.min((xp % 500) / 5, 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? 'bg-white/15 text-white shadow-inner'
                  : 'text-indigo-200 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`w-4.5 h-4.5 flex-shrink-0 ${isActive ? 'text-indigo-300' : 'text-indigo-400 group-hover:text-indigo-300'}`} />
                <span className="flex-1">{label}</span>
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User footer */}
      <div className="p-3 border-t border-indigo-700/50">
        <div className="flex items-center gap-3 px-2 py-1.5 mb-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-semibold truncate">{user?.name}</p>
            <p className="text-indigo-300 text-xs capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-indigo-300 hover:text-red-400 hover:bg-red-900/20 rounded-xl transition-all duration-200"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 flex-shrink-0 mesh-gradient-header">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-72 h-full mesh-gradient-header flex flex-col">
            <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 p-1.5 text-indigo-300 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="flex items-center justify-between px-4 lg:px-6 h-14 bg-white border-b border-slate-200 flex-shrink-0 shadow-sm">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden lg:block" />

          <div className="flex items-center gap-3">
            {!isTeacher && <NotificationDropdown />}
            <div className="flex items-center gap-2 pl-1">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center text-white font-bold text-xs shadow-sm">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <span className="hidden sm:inline text-xs font-semibold text-slate-700 max-w-[120px] truncate">
                {user?.name}
              </span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
