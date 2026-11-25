import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, CalendarDays, ClipboardList,
  Trophy, Users, MessageSquare, User, LogOut, Menu, X,
  GraduationCap, Zap, BarChart3, Flame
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
    <div className="flex flex-col h-full bg-[#0A0A0A] text-stone-300 border-r border-[#262626]">
      {/* Brand Header */}
      <Link
        to={isTeacher ? "/teacher" : "/dashboard"}
        className="flex items-center gap-3 px-5 py-5 border-b border-[#262626] hover:bg-white/[0.02] transition-colors"
      >
        <div className="w-8 h-8 rounded-md bg-[#161616] border border-stone-800 text-white flex items-center justify-center font-bold text-sm tracking-wider shadow-xs py-[2px]">
          <span className="font-serif text-base text-[#F45A0A]">P</span>
        </div>
        <div>
          <p className="text-white font-extrabold text-base leading-none tracking-tight">PREPTALK</p>
          <p className="text-stone-400 text-[10px] tracking-wider uppercase font-semibold mt-1">Study Engine</p>
        </div>
      </Link>

      {/* Structured Metric Bar */}
      {!isTeacher && (
        <div className="mx-3.5 my-3.5 p-3 rounded-lg bg-[#141414] border border-[#262626]">
          <div className="flex items-center justify-between text-xs text-stone-300 mb-2">
            <span className="flex items-center gap-1.5 font-medium">
              <Zap className="w-3.5 h-3.5 text-[#F45A0A]" />
              <span>{xp} XP</span>
            </span>
            <span className="flex items-center gap-1.5 font-medium text-stone-400">
              <Flame className="w-3.5 h-3.5 text-[#F45A0A]" />
              <span>{streak}d streak</span>
            </span>
          </div>
          <div className="w-full h-1 rounded-full bg-stone-800 overflow-hidden">
            <div
              className="h-full bg-[#F45A0A] transition-all duration-500"
              style={{ width: `${Math.min((xp % 500) / 5, 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-semibold tracking-tight transition-all duration-150 group ${
                isActive
                  ? 'bg-stone-900 text-white shadow-xs border-l-2 border-[#F45A0A]'
                  : 'text-stone-400 hover:bg-stone-900/60 hover:text-stone-200'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-[#F45A0A]' : 'text-stone-400 group-hover:text-stone-300'}`} />
                <span className="flex-1">{label}</span>
                {isActive && <div className="w-1.5 h-1.5 rounded-full bg-[#F45A0A]" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User Footer */}
      <div className="p-3 border-t border-[#262626]">
        <div className="flex items-center gap-3 px-2 py-2 mb-1.5 rounded-md hover:bg-white/[0.03] transition-colors">
          <div className="w-8 h-8 rounded-md bg-stone-800 border border-stone-700 flex items-center justify-center text-white font-bold text-xs flex-shrink-0 py-[2px]">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-bold truncate leading-tight">{user?.name}</p>
            <p className="text-stone-400 text-[10px] uppercase tracking-wider font-medium">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 w-full px-2.5 py-1.5 text-xs font-medium text-stone-400 hover:text-[#F45A0A] hover:bg-stone-900/50 rounded-md transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#FAF8F5] overflow-hidden text-stone-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-60 flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-[#0A0A0A]/70 backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 h-full flex flex-col shadow-2xl">
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-stone-400 hover:text-white transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main View Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar with comfortable height and solid clean aesthetic */}
        <header className="flex items-center justify-between px-6 sm:px-8 h-16 bg-white border-b border-stone-200/90 flex-shrink-0 shadow-subtle">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-1.5 rounded-md text-stone-700 hover:text-stone-950 hover:bg-stone-100 transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden lg:block text-xs font-semibold text-stone-600 uppercase tracking-wider">
            Academic Workspace · 2026
          </div>

          <div className="flex items-center gap-3">
            {!isTeacher && <NotificationDropdown />}
            <div className="flex items-center gap-2.5 pl-2.5 border-l border-stone-200">
              <div className="w-7 h-7 rounded-md bg-[#0A0A0A] text-white flex items-center justify-center font-bold text-xs py-[2px]">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <span className="hidden sm:inline text-xs font-semibold text-stone-800 max-w-[130px] truncate">
                {user?.name}
              </span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-[#FAF8F5]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
