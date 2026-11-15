import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Sparkles,
  GraduationCap,
  Download,
  Laptop,
  BarChart3,
  Users,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  Layers,
  Clock,
  Compass,
  FileText,
  ShieldCheck,
  Star,
  LogIn,
  UserPlus
} from 'lucide-react';
import booksCollageHeroImg from '../assets/books_collage_hero.jpg';
import futureLearningImg from '../assets/future_learning_paths.jpg';
import interactiveLearningImg from '../assets/interactive_learning.jpg';

// Trending curriculums (Inspiration Image 1: Numbered 1-6)
const trendingCourses = [
  {
    number: '1',
    title: 'Soft Computing & CI',
    category: 'MCA & B.Tech',
    subtopics: 'Evolution of computing, Fuzzy constructs, CI, ML basics',
    tag: '#1 Most Planned',
    gradient: 'from-indigo-600/40 via-blue-900/30 to-slate-900',
    accent: 'border-indigo-500/50',
    weeks: '6 Weeks',
  },
  {
    number: '2',
    title: 'Advanced Data Structures',
    category: 'BCA & B.Tech',
    subtopics: 'Graph traversals, Dynamic programming, Segment trees',
    tag: 'Trending Core',
    gradient: 'from-cyan-600/40 via-blue-900/30 to-slate-900',
    accent: 'border-cyan-500/50',
    weeks: '8 Weeks',
  },
  {
    number: '3',
    title: 'Distributed Systems',
    category: 'MCA & M.Tech',
    subtopics: 'Concurrency models, Raft consensus, Microservices',
    tag: 'Industry Pick',
    gradient: 'from-purple-600/40 via-indigo-900/30 to-slate-900',
    accent: 'border-purple-500/50',
    weeks: '5 Weeks',
  },
  {
    number: '4',
    title: 'Computational Intelligence',
    category: 'B.Tech AI & Data Science',
    subtopics: 'Neural networks, Genetic algorithms, Swarm optimization',
    tag: 'AI Frontier',
    gradient: 'from-rose-600/40 via-purple-900/30 to-slate-900',
    accent: 'border-rose-500/50',
    weeks: '7 Weeks',
  },
  {
    number: '5',
    title: 'Database Internals & SQL',
    category: 'MCA & BCA',
    subtopics: 'B+ Trees, Query optimization, ACID, Distributed sharding',
    tag: 'High Velocity',
    gradient: 'from-amber-600/40 via-orange-900/30 to-slate-900',
    accent: 'border-amber-500/50',
    weeks: '6 Weeks',
  },
  {
    number: '6',
    title: 'Cloud Native Computing',
    category: 'All Degrees',
    subtopics: 'Containers, Kubernetes orchestration, Serverless design',
    tag: 'DevOps Track',
    gradient: 'from-emerald-600/40 via-teal-900/30 to-slate-900',
    accent: 'border-emerald-500/50',
    weeks: '4 Weeks',
  },
];

// 4 Small Feature Cards with Slogans (Inspiration Image 1: "More reasons to join")
const reasonsToJoin = [
  {
    slogan: 'Enjoy on your TV and screens',
    heading: 'Study across all your screens',
    description: 'Seamlessly resume your study timetable on desktop, tablet, or phone with real-time progress syncing and instant cloud backup.',
    icon: Laptop,
    badge: 'Multi-Device',
  },
  {
    slogan: 'Download your shows to watch offline',
    heading: 'Download plans to study offline',
    description: 'Save your personalized study schedules and curriculum assignment guidelines directly to your device so you always have material ready to revise.',
    icon: Download,
    badge: 'Offline Mode',
  },
  {
    slogan: 'Watch everywhere you go',
    heading: 'Real-time AI diagnostics & progress',
    description: 'Accurately track material covered on the left versus pending topics on the right, calculate completion velocity, and practice focused tests.',
    icon: BarChart3,
    badge: 'Deep Analytics',
  },
  {
    slogan: 'Create profiles for your peers',
    heading: 'Dynamic classroom collaboration',
    description: 'Join dynamic classes with instant notification codes (MCA, BCA, B.Tech), view homework questions online, and collaborate in real-time group discussions.',
    icon: Users,
    badge: 'Collaborative',
  },
];

export default function LandingPage() {
  const [selectedDegree, setSelectedDegree] = useState('MCA');
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#030712] text-white selection:bg-indigo-600 selection:text-white font-sans antialiased overflow-x-hidden">
      {/* Dynamic Ambient Background Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[650px] bg-gradient-to-b from-blue-700/20 via-indigo-900/15 to-transparent blur-[140px]" />
        <div className="absolute top-[35%] -left-[200px] w-[600px] h-[600px] bg-indigo-900/10 blur-[130px]" />
        <div className="absolute top-[65%] -right-[200px] w-[600px] h-[600px] bg-blue-950/15 blur-[130px]" />
      </div>

      {/* Navigation Header */}
      <nav className="fixed top-0 inset-x-0 z-50 border-b border-white/10 backdrop-blur-xl bg-[#030712]/80">
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
          {/* Brand Logo (Modern Academic Glyph, No Robots) */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-blue-600 to-indigo-800 flex items-center justify-center shadow-lg shadow-indigo-600/30 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-black text-xl tracking-tight text-white flex items-center gap-1.5">
                PREPTALK
                <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 uppercase tracking-widest">
                  Planner
                </span>
              </span>
            </div>
          </Link>

          {/* Quick Degree Indicator & Sign In / Register */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-xs text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Target:</span>
              <select
                value={selectedDegree}
                onChange={(e) => setSelectedDegree(e.target.value)}
                className="bg-transparent text-white font-bold outline-none cursor-pointer"
              >
                <option value="MCA" className="bg-slate-900">MCA</option>
                <option value="BCA" className="bg-slate-900">BCA</option>
                <option value="B.TECH" className="bg-slate-900">B.TECH</option>
                <option value="M.TECH" className="bg-slate-900">M.TECH</option>
              </select>
            </div>

            <Link
              to="/login"
              className="text-sm font-semibold text-slate-300 hover:text-white px-4 py-2 rounded-xl transition-colors hover:bg-white/5"
            >
              Log In
            </Link>

            <Link
              to="/register"
              className="text-sm font-bold px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-indigo-600 hover:from-red-500 hover:to-indigo-500 text-white transition-all shadow-lg shadow-red-900/30 hover:scale-105"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO SECTION WITH DENSE BOOKS COLLAGE BACKGROUND */}
      <section className="relative z-10 min-h-[92vh] pt-32 pb-24 px-6 flex items-center justify-center overflow-hidden">
        {/* Large, high-quality background image: dense collage / pile of books */}
        <div className="absolute inset-0 z-0">
          <img
            src={booksCollageHeroImg}
            alt="Dense collage and pile of academic books in library"
            className="w-full h-full object-cover object-center filter brightness-[0.38] contrast-[1.12] saturate-[0.95]"
          />
          {/* Readability & Contrast Filters */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/90 via-[#030712]/75 to-[#030712]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#030712]/40 to-[#030712]/95 pointer-events-none" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293715_1px,transparent_1px),linear-gradient(to_bottom,#1f293715_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none opacity-40" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-indigo-400/30 bg-indigo-950/60 backdrop-blur-md text-indigo-300 text-xs font-bold uppercase tracking-wider mb-8 shadow-xl">
            <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
            AI-Driven Curriculum Planner & Classroom Hub
          </div>

          {/* Main Hero Headline */}
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight leading-[1.08] mb-6 drop-shadow-2xl">
            So much to learn,{' '}
            <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-rose-400 bg-clip-text text-transparent">
              matched to you
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl font-medium text-slate-200 max-w-2xl mx-auto mb-3 drop-shadow-md">
            Adaptive study timetables tailored for MCA, BCA, B.Tech, and university exams.
          </p>
          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto mb-10 drop-shadow">
            Experience intelligent syllabus decomposition, teacher assignment controls, and classroom group discussions.
          </p>

          {/* "GET STARTED" ACTION SECTION: Dual Stylized Action Buttons */}
          <div className="max-w-xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
            {/* 1. LOGIN Button: Sleek blue-to-purple gradient/color theme */}
            <Link
              to="/login"
              id="hero-login-button"
              className="w-full sm:w-auto min-w-[210px] px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:via-indigo-500 hover:to-purple-500 text-white font-black text-base uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-2xl shadow-indigo-600/40 hover:shadow-indigo-600/60 hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 border border-white/20 group cursor-pointer"
            >
              <LogIn className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
              <span>LOG IN</span>
            </Link>

            {/* 2. SIGN IN Button: Deep blue-black gradient fill with a distinct red border */}
            <Link
              to="/register"
              id="hero-signin-button"
              className="w-full sm:w-auto min-w-[210px] px-8 py-4 rounded-2xl bg-gradient-to-r from-[#030712] via-[#0a1128] to-[#030712] hover:from-[#0a1435] hover:via-[#111e47] hover:to-[#0a1435] text-white font-black text-base uppercase tracking-wider flex items-center justify-center gap-2.5 border-2 border-red-500 hover:border-red-400 shadow-2xl shadow-red-950/70 hover:shadow-[0_0_25px_rgba(239,68,68,0.5)] hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 group cursor-pointer"
            >
              <UserPlus className="w-5 h-5 text-red-400 group-hover:scale-110 transition-transform" />
              <span>SIGN UP</span>
            </Link>
          </div>

          {/* Micro trust proofs */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mt-10 text-xs font-semibold text-slate-300/90">
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Dynamic Syllabus Breakdown
            </span>
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Dedicated Teacher Portal
            </span>
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Classroom Group Chat
            </span>
          </div>
        </div>
      </section>

      {/* TRENDING CURRICULUMS SECTION (Faithfully Inspired by Netflix Numbered 1-6 in Inspo Image 1) */}
      <section className="relative z-10 py-16 px-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2">
              Trending Now
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Top requested syllabus paths deconstructed into day-by-day study milestones.
            </p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <span className="px-3 py-1 rounded-full bg-white/10 text-white font-bold cursor-pointer hover:bg-white/20 transition-colors">
              All Courses
            </span>
            <span className="px-3 py-1 rounded-full bg-white/5 text-slate-400 font-semibold cursor-pointer hover:bg-white/10 transition-colors">
              MCA & BCA
            </span>
            <span className="px-3 py-1 rounded-full bg-white/5 text-slate-400 font-semibold cursor-pointer hover:bg-white/10 transition-colors">
              B.Tech CS
            </span>
          </div>
        </div>

        {/* 1-6 Numbered Cards Grid (Matching Inspo Image 1 Overlapping Big Outline Numbers) */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
          {trendingCourses.map((course) => (
            <div
              key={course.number}
              onClick={() => navigate('/syllabus')}
              className="group relative cursor-pointer select-none transition-all duration-300 hover:-translate-y-2"
            >
              {/* Card Container */}
              <div
                className={`relative h-64 sm:h-72 rounded-2xl overflow-hidden border border-white/10 ${course.accent} bg-gradient-to-b ${course.gradient} p-4 flex flex-col justify-between shadow-xl transition-all duration-300 group-hover:shadow-2xl group-hover:border-white/30`}
              >
                {/* Top Badge */}
                <div className="flex items-center justify-between z-10">
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-black/60 border border-white/10 text-slate-200">
                    {course.category}
                  </span>
                  <span className="text-[10px] font-bold text-slate-300 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-indigo-400" /> {course.weeks}
                  </span>
                </div>

                {/* Sub-topics abstract visual lines */}
                <div className="space-y-1.5 py-4 z-10 opacity-70 group-hover:opacity-100 transition-opacity">
                  <div className="w-12 h-1 bg-white/40 rounded-full" />
                  <div className="w-20 h-1 bg-white/20 rounded-full" />
                  <div className="w-8 h-1 bg-white/30 rounded-full" />
                </div>

                {/* Bottom Content Area */}
                <div className="z-10 pl-6 sm:pl-8">
                  <span className="inline-block text-[10px] font-extrabold text-indigo-300 uppercase tracking-wider mb-1">
                    {course.tag}
                  </span>
                  <h3 className="font-black text-sm text-white leading-tight line-clamp-2">
                    {course.title}
                  </h3>
                  <p className="text-[11px] text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                    {course.subtopics}
                  </p>
                </div>

                {/* GIANT HOLLOW OUTLINED NUMBER OVERLAPPING CARD (Netflix Inspo Image 1 Style) */}
                <div className="absolute -bottom-2 -left-2 z-20 pointer-events-none select-none">
                  <span
                    className="text-7xl sm:text-8xl font-black text-black leading-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]"
                    style={{
                      WebkitTextStroke: '2.5px rgba(255, 255, 255, 0.95)',
                      fontFamily: 'system-ui, -apple-system, sans-serif'
                    }}
                  >
                    {course.number}
                  </span>
                </div>

                {/* Inner Hover Glow */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-90 transition-opacity pointer-events-none" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* MORE REASONS TO JOIN SECTION (Faithfully Inspired by 4 Feature Cards with Slogans in Inspo Image 1) */}
      <section className="relative z-10 py-16 px-6 max-w-7xl mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            More reasons to join
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Engineered specifically for academic excellence, timetable consistency, and classroom integration.
          </p>
        </div>

        {/* 4 Feature Cards Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {reasonsToJoin.map((card, idx) => {
            const IconComponent = card.icon;
            return (
              <div
                key={idx}
                className="relative rounded-3xl p-6 bg-gradient-to-b from-[#111827] via-[#0b1120] to-[#060b18] border border-white/10 hover:border-indigo-500/40 transition-all duration-300 flex flex-col justify-between group shadow-xl hover:shadow-indigo-950/40"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[11px] font-extrabold uppercase px-2.5 py-1 rounded-lg bg-indigo-950/80 text-indigo-300 border border-indigo-800/40">
                      {card.badge}
                    </span>
                    <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                      <IconComponent className="w-5 h-5" />
                    </div>
                  </div>

                  <h3 className="text-base font-black text-white leading-snug mb-2">
                    {card.heading}
                  </h3>
                  <p className="text-xs font-semibold text-indigo-400 mb-2.5 italic">
                    "{card.slogan}"
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {card.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-[11px] font-bold text-slate-400 group-hover:text-indigo-400 transition-colors">
                  <span>Explore feature</span>
                  <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* AI-GENERATED FUTURE LEARNING PATHS & INTERACTIVE LESSONS SHOWCASE (Inspiration Image 3 + User Requirement) */}
      <section className="relative z-10 py-16 px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-500/30 bg-indigo-950/50 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Next-Gen Technology Showcase
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Future Learning Paths & Dynamic Interfaces
          </h2>
          <p className="text-slate-400 text-sm sm:text-base mt-2">
            Experience AI-generated web interfaces showcasing intelligent syllabus decomposition, autonomous revision schedules, and interactive study paths.
          </p>
        </div>

        {/* 2 Flagship Showcase Cards */}
        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          {/* Card 1: 3D Interactive Lessons Card (Direct recreation of Inspo Image 3) */}
          <div className="lg:col-span-6 rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#1e1b4b] via-[#2e1065] to-[#0f172a] border border-purple-500/30 shadow-2xl relative overflow-hidden flex flex-col justify-between">
            {/* Top Header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Learn
              </h3>
              <span className="px-3 py-1 rounded-full bg-purple-900/60 border border-purple-500/40 text-purple-300 text-xs font-extrabold uppercase">
                3D Claymorphic
              </span>
            </div>

            {/* Generated 3D Asset Image (Matching Inspo Image 3) */}
            <div className="relative my-4 rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-purple-950/40 group">
              <img
                src={interactiveLearningImg}
                alt="Interactive Lessons 3D Asset"
                className="w-full h-64 sm:h-72 object-cover rounded-2xl transform group-hover:scale-102 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Floating Feature Box (Direct Inspo Image 3 Component) */}
            <div className="rounded-2xl p-5 bg-[#0b0f19]/90 border border-white/10 backdrop-blur-md shadow-xl mt-3">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[10px] font-black uppercase tracking-widest text-purple-400">
                  FEATURE
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                <span className="text-[10px] text-slate-400 font-semibold">Self-Paced Active Recall</span>
              </div>
              <h4 className="text-lg font-black text-white mb-2">
                Interactive Lessons
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Engage in interactive lessons that make learning enjoyable and effective. Through quizzes, activities, and practical examples, you can grasp concepts more thoroughly and retain information longer.
              </p>
            </div>
          </div>

          {/* Card 2: Futuristic AI Learning Roadmap UI */}
          <div className="lg:col-span-6 rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#0c1838] via-[#081226] to-[#040814] border border-blue-500/30 shadow-2xl relative overflow-hidden flex flex-col justify-between">
            {/* Top Header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2">
                <Compass className="w-6 h-6 text-cyan-400" />
                Future Learning Paths
              </h3>
              <span className="px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-extrabold uppercase">
                Neural Roadmap
              </span>
            </div>

            {/* Futuristic Learning Paths Image Preview */}
            <div className="relative my-4 rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-blue-950/40 group">
              <img
                src={futureLearningImg}
                alt="AI Future Learning Paths Interface"
                className="w-full h-64 sm:h-72 object-cover rounded-2xl transform group-hover:scale-102 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Neural Syllabus Decomposition Box */}
            <div className="rounded-2xl p-5 bg-[#0b0f19]/90 border border-white/10 backdrop-blur-md shadow-xl mt-3">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400">
                  AI BREAKDOWN ENGINE
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span className="text-[10px] text-slate-400 font-semibold">Sub-topic Retrieval</span>
              </div>
              <h4 className="text-lg font-black text-white mb-2">
                Neural Curriculum Decomposition
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-3">
                Upload any syllabus document—e.g. <em>Soft Computing, Machine Learning, or DBMS</em>—and our engine dynamically breaks it down into sub-topics with study durations, next week planning, and progress tracking.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                <div className="text-[11px] text-slate-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Sub-topic Tag Extraction</span>
                </div>
                <div className="text-[11px] text-slate-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Next Week Schedule Jump</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION BANNER */}
      <section className="relative z-10 py-20 px-6 max-w-5xl mx-auto">
        <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-r from-indigo-950 via-slate-900 to-blue-950 border border-indigo-500/30 text-center relative overflow-hidden shadow-2xl">
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
              Ready to master your syllabus?
            </h2>
            <p className="text-slate-300 text-sm sm:text-base mb-8">
              Join students across MCA, BCA, and B.Tech who organize their exams and classroom assignments with PREPTALK.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/register"
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-indigo-600 hover:from-red-500 hover:to-indigo-500 text-white font-black text-base shadow-xl shadow-red-950/50 transition-all hover:scale-105"
              >
                Get Started Free
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-base transition-colors border border-white/10"
              >
                Sign In to Portal
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CLEAN FOOTER (Strictly no "Power by Gen AI" and no robots) */}
      <footer className="relative z-10 border-t border-white/10 py-12 px-6 bg-[#02050c]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="font-extrabold text-base tracking-tight text-white">
              PREPTALK AI Study Planner
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
            <Link to="/syllabus" className="hover:text-white transition-colors">Syllabus Upload</Link>
            <Link to="/classroom" className="hover:text-white transition-colors">Classrooms</Link>
            <Link to="/analytics" className="hover:text-white transition-colors">Analytics</Link>
            <Link to="/teacher" className="hover:text-white transition-colors">Educator Portal</Link>
          </div>

          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} PREPTALK. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
