import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  ChevronRight
} from 'lucide-react';
import booksCollageHeroImg from '../assets/books_collage_hero.jpg';
import futureLearningImg from '../assets/future_learning_paths.jpg';
import interactiveLearningImg from '../assets/interactive_learning.jpg';

// Core curriculum pathways
const featuredCurriculums = [
  {
    code: 'CS-401',
    title: 'Advanced Data Structures & Algorithms',
    category: 'Computer Science',
    duration: '8 Weeks',
    modules: 'Graph Traversals, Dynamic Programming, Balanced Trees',
    focus: 'Core Foundation'
  },
  {
    code: 'CI-602',
    title: 'Computational Intelligence & Soft Computing',
    category: 'AI & Data Systems',
    duration: '6 Weeks',
    modules: 'Fuzzy Systems, Genetic Optimization, Neural Models',
    focus: 'Applied AI'
  },
  {
    code: 'DS-503',
    title: 'Distributed Systems & Consensus',
    category: 'Systems Architecture',
    duration: '6 Weeks',
    modules: 'Raft Protocol, Fault Tolerance, Partitioning',
    focus: 'Architecture'
  },
  {
    code: 'DB-404',
    title: 'Database Internals & Storage Engines',
    category: 'Data Engineering',
    duration: '5 Weeks',
    modules: 'B+ Tree Page Management, ACID Logging, Query Execution',
    focus: 'Systems'
  }
];

// Product pillars (Clean 4-column layout with genuine product value)
const productFeatures = [
  {
    index: '01',
    title: 'Syllabus Decomposition',
    tagline: 'Document to structured units',
    description: 'Upload standard academic syllabi in PDF, DOCX, or text format. The parser identifies modules, extracts individual topics, and estimates realistic study minutes without hallucinations.',
    highlight: 'Deterministic Parsing'
  },
  {
    index: '02',
    title: 'Adaptive Calendar Engine',
    tagline: 'Balanced daily study allocations',
    description: 'Generates a day-by-day timetable tailored to your target exam date. Hours are distributed evenly across your preferred days to prevent last-minute cramming or schedule collisions.',
    highlight: 'Workload Leveling'
  },
  {
    index: '03',
    title: 'Automated Rollover',
    tagline: 'No missed topics left behind',
    description: 'If daily life interferes and assigned study topics remain incomplete, our scheduler automatically moves pending tasks to the next available slot without stacking or overload.',
    highlight: 'Continuity Safeguard'
  },
  {
    index: '04',
    title: 'Classroom Synchronization',
    tagline: 'Unified student & teacher portal',
    description: 'Educators publish approved course outlines via unique classroom codes. Joined students instantly receive calibrated study plans directly within their personal calendars.',
    highlight: 'Real-Time Sync'
  }
];

export default function LandingPage() {
  const [selectedDegree, setSelectedDegree] = useState('MCA');
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 font-sans antialiased selection:bg-[#F45A0A] selection:text-white">
      {/* 
        NAVBAR: Substantial, Solid Black (#0A0A0A) Background, 
        Increased Vertical Padding (+4px top & bottom), Contrasting Light Text, 
        Subtle Orange Hover States, Preserved Program Dropdown & Actions
      */}
      <header className="sticky top-0 z-50 bg-[#0A0A0A] border-b border-stone-800 transition-colors shadow-sm">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 py-5 sm:py-6 flex items-center justify-between">
          {/* Logo & Identity */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-md bg-[#161616] border border-stone-700 text-white flex items-center justify-center font-black text-sm tracking-widest shadow-xs">
              <span className="text-[#F45A0A] font-serif text-lg font-bold">P</span>
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-base tracking-tight text-white leading-none group-hover:text-[#F45A0A] transition-colors">
                PREPTALK
              </span>
              <span className="text-[10px] tracking-wider text-stone-400 font-medium uppercase mt-0.5">
                Curriculum Planner
              </span>
            </div>
          </Link>

          {/* Navigation Links - Solid Black Theme with Contrasting Text & Subtle Orange Hover */}
          <nav className="hidden md:flex items-center gap-8 lg:gap-10 text-sm font-medium text-stone-300">
            <a href="#features" className="hover:text-[#F45A0A] transition-colors">Architecture</a>
            <a href="#curriculum" className="hover:text-[#F45A0A] transition-colors">Curriculums</a>
            <a href="#workflow" className="hover:text-[#F45A0A] transition-colors">Methodology</a>
            <Link to="/classroom" className="hover:text-[#F45A0A] transition-colors">Classrooms</Link>
          </nav>

          {/* Actions & Target Program Selector */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden lg:flex items-center gap-2 px-3 py-2 rounded-md border border-stone-700 bg-[#161616] text-xs text-stone-300 shadow-xs">
              <span className="text-stone-400 font-medium">Program:</span>
              <select
                value={selectedDegree}
                onChange={(e) => setSelectedDegree(e.target.value)}
                className="bg-transparent text-white font-semibold outline-none cursor-pointer focus:text-[#F45A0A]"
                aria-label="Target Degree Program"
              >
                <option value="MCA" className="bg-[#161616] text-white">MCA</option>
                <option value="BCA" className="bg-[#161616] text-white">BCA</option>
                <option value="B.TECH" className="bg-[#161616] text-white">B.Tech CS</option>
                <option value="M.TECH" className="bg-[#161616] text-white">M.Tech</option>
              </select>
            </div>

            <Link
              to="/login"
              className="text-sm font-semibold text-stone-300 hover:text-white px-3.5 py-2 transition-colors"
            >
              Sign In
            </Link>

            <Link
              to="/register"
              className="text-sm font-semibold px-[17px] py-2.5 rounded-md bg-[#F45A0A] hover:bg-[#DC4E06] active:bg-[#B83E02] text-white transition-colors duration-150 shadow-xs"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* 
        HERO SECTION: Left-Aligned Editorial Layout
        - Pill/badge above headline strictly removed.
        - Not centered: Strong left-aligned typography, clear description, clean CTAs.
        - Naturally embedded book composition on the right: No artificial card boundaries, 
          no borders, no floating badges, no overlay card widgets. 
          Blends organically with the warm off-white canvas.
      */}
      <section className="relative pt-14 pb-20 md:py-24 px-6 sm:px-8 max-w-7xl mx-auto border-b border-stone-200/80">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Column: Headline, Purpose, Left-Aligned Actions */}
          <div className="lg:col-span-7 space-y-7 text-left">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-[#0A0A0A] tracking-tight leading-[1.08]">
              Your syllabus, systematically decomposed and mastered.
            </h1>

            <p className="text-lg md:text-xl text-stone-600 leading-relaxed max-w-2xl font-normal">
              PREPTALK transforms unstructured university syllabi into disciplined, day-by-day study calendars. Built for students and educators who prioritize focus over chaotic revision.
            </p>

            {/* CTAs - Solid Orange (#F45A0A) & Crisp Contrast */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <Link
                to="/register"
                className="px-6 py-3.5 rounded-md bg-[#F45A0A] hover:bg-[#DC4E06] active:bg-[#B83E02] text-white font-semibold text-sm tracking-tight flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <span>Upload Syllabus & Build Plan</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/login"
                className="px-6 py-3.5 rounded-md bg-white hover:bg-stone-100 border border-stone-300 text-stone-900 font-semibold text-sm tracking-tight flex items-center justify-center transition-colors"
              >
                <span>Open Student Dashboard</span>
              </Link>
            </div>

            {/* Editorial Fact Sheet (No floating badges, clean baseline markers) */}
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-stone-200 text-left">
              <div>
                <p className="text-2xl font-black text-[#0A0A0A] tracking-tight">Zero Overload</p>
                <p className="text-xs text-stone-600 mt-1">Autonomous rollover into next free calendar days.</p>
              </div>
              <div>
                <p className="text-2xl font-black text-[#0A0A0A] tracking-tight">Verified OCR</p>
                <p className="text-xs text-stone-600 mt-1">Academic guardrails reject unreadable or non-syllabus files.</p>
              </div>
              <div>
                <p className="text-2xl font-black text-[#0A0A0A] tracking-tight">Classroom Sync</p>
                <p className="text-xs text-stone-600 mt-1">Teacher outlines deploy directly to student timelines.</p>
              </div>
            </div>
          </div>

          {/* 
            Right Column: Naturally Embedded Book Composition
            - Sits directly in the layout without obvious card boundaries or borders.
            - Warm lighting and wooden desk tones blend seamlessly with the warm off-white background.
            - No artificial overlay text boxes or floating labels.
            - Professional art-directed photograph presentation.
          */}
          <div className="lg:col-span-5 relative flex items-center justify-center lg:justify-end">
            <div className="w-full max-w-[520px] relative">
              <img
                src={booksCollageHeroImg}
                alt="Hardcover academic curriculum textbooks and notes on a warm wooden study desk"
                className="w-full h-[380px] sm:h-[460px] md:h-[490px] object-cover object-center rounded-2xl shadow-[0_16px_40px_-16px_rgba(0,0,0,0.12)] filter contrast-[1.02] saturate-[0.98]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CORE ARCHITECTURE: Clean 4-Column Desktop Grid with Genuine Product Features */}
      <section id="features" className="py-20 px-6 sm:px-8 max-w-7xl mx-auto border-b border-stone-200/80">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4 text-left">
          <div className="max-w-xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#F45A0A] block mb-2">
              Core Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#0A0A0A] tracking-tight">
              Engineered for academic discipline.
            </h2>
          </div>
          <p className="text-sm text-stone-600 max-w-md leading-relaxed">
            PREPTALK avoids vanity metrics and generic gamification. Every module is tailored to preserve schedule continuity and reduce cognitive fatigue.
          </p>
        </div>

        {/* The Clean 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
          {productFeatures.map((feat) => (
            <div
              key={feat.index}
              className="p-7 rounded-xl bg-white border border-stone-200/90 hover:border-stone-400 transition-all duration-200 flex flex-col justify-between group shadow-subtle hover:shadow-card"
            >
              <div>
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-stone-100">
                  <span className="font-mono text-sm font-bold text-stone-500 group-hover:text-[#F45A0A] transition-colors">
                    {feat.index}
                  </span>
                  <span className="text-[11px] font-semibold text-stone-600 tracking-wide">
                    {feat.highlight}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-stone-900 leading-snug mb-1">
                  {feat.title}
                </h3>
                <p className="text-xs font-medium text-[#F45A0A] mb-3">
                  {feat.tagline}
                </p>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {feat.description}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-stone-100 flex items-center justify-between text-xs font-semibold text-stone-800 group-hover:text-[#F45A0A] transition-colors">
                <span>View specification</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CURRICULUM ARCHITECTURE: Clean Editorial Cards */}
      <section id="curriculum" className="py-20 px-6 sm:px-8 max-w-7xl mx-auto border-b border-stone-200/80">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4 text-left">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#F45A0A] block mb-2">
              Curriculum Blueprints
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#0A0A0A] tracking-tight">
              Pre-structured academic pathways.
            </h2>
          </div>
          <Link
            to="/syllabus"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F45A0A] hover:text-[#DC4E06] transition-colors"
          >
            <span>Upload custom curriculum</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
          {featuredCurriculums.map((item) => (
            <div
              key={item.code}
              onClick={() => navigate('/syllabus')}
              className="p-6 rounded-xl bg-white border border-stone-200/90 hover:border-stone-900 transition-all duration-200 cursor-pointer flex flex-col justify-between shadow-subtle group"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-700 border border-stone-200">
                    {item.code}
                  </span>
                  <span className="text-xs text-stone-600 font-medium flex items-center gap-1">
                    <Clock className="w-3 h-3 text-stone-500" />
                    {item.duration}
                  </span>
                </div>

                <span className="text-[11px] font-bold text-[#F45A0A] uppercase tracking-wider">
                  {item.category}
                </span>
                <h3 className="font-bold text-base text-stone-900 mt-1 leading-snug group-hover:text-black">
                  {item.title}
                </h3>
                <p className="text-xs text-stone-600 mt-2.5 leading-relaxed line-clamp-2">
                  {item.modules}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-stone-600">
                  {item.focus}
                </span>
                <span className="text-xs font-semibold text-stone-900 group-hover:text-[#F45A0A] flex items-center gap-1">
                  Plan Track <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* METHODOLOGY & ART-DIRECTED SHOWCASE: Solid Deep Black (#0A0A0A) Canvas with Single Bright Orange Focus */}
      <section id="workflow" className="py-20 px-6 sm:px-8 bg-[#0A0A0A] text-white">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl text-left mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-[#F45A0A] block mb-2">
              Methodology & Workflow
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              From unparsed documents to actionable retention.
            </h2>
            <p className="text-stone-400 text-sm sm:text-base mt-2 leading-relaxed">
              Experience an interface designed like high-end research software. Clean hierarchy, rigorous topic scheduling, and immediate classroom accountability.
            </p>
          </div>

          {/* Asymmetrical 2-Column Showcase */}
          <div className="grid lg:grid-cols-12 gap-8 items-stretch text-left">
            {/* Visual Column 1 */}
            <div className="lg:col-span-7 rounded-xl p-7 bg-[#141414] border border-stone-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#F45A0A]" />
                    <h3 className="font-bold text-lg text-white">Sub-topic Extraction & Workload Leveling</h3>
                  </div>
                  <span className="font-mono text-xs text-stone-500">STAGE 01</span>
                </div>

                <div className="rounded-lg overflow-hidden border border-stone-800 my-4 bg-stone-900">
                  <img
                    src={futureLearningImg}
                    alt="Curriculum Decomposition Timeline Preview"
                    className="w-full h-64 object-cover object-center filter grayscale-[0.1] contrast-[1.05]"
                  />
                </div>

                <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                  Raw syllabus entries are broken down into isolated concepts with allocated review durations. High-density topics are spread across multiple sessions to ensure retention.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-stone-800/80 flex items-center justify-between text-xs text-stone-400">
                <span>Verified OCR & Parser Guardrails</span>
                <span className="text-[#F45A0A] font-semibold">Active in Engine</span>
              </div>
            </div>

            {/* Visual Column 2 */}
            <div className="lg:col-span-5 rounded-xl p-7 bg-[#141414] border border-stone-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#F45A0A]" />
                    <h3 className="font-bold text-lg text-white">Active Recall & Verification</h3>
                  </div>
                  <span className="font-mono text-xs text-stone-500">STAGE 02</span>
                </div>

                <div className="rounded-lg overflow-hidden border border-stone-800 my-4 bg-stone-900">
                  <img
                    src={interactiveLearningImg}
                    alt="Active Recall and Testing Dashboard Preview"
                    className="w-full h-64 object-cover object-center filter grayscale-[0.1] contrast-[1.05]"
                  />
                </div>

                <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                  Analytics views remain test-gated until mock assessments are completed, ensuring performance metrics reflect real demonstrated understanding rather than passive reading.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-stone-800/80 flex items-center justify-between text-xs text-stone-400">
                <span>Diagnostic Benchmarking</span>
                <span className="text-[#F45A0A] font-semibold">Test-Gated Verification</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION: Classy, Grounded, Single Orange Focal Point */}
      <section className="py-20 px-6 sm:px-8 max-w-5xl mx-auto text-left">
        <div className="rounded-xl p-8 sm:p-12 bg-white border border-stone-300/80 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="max-w-xl space-y-2">
            <span className="text-xs font-bold text-[#F45A0A] uppercase tracking-widest">
              Immediate Setup
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0A0A0A] tracking-tight">
              Ready to calibrate your semester schedule?
            </h2>
            <p className="text-stone-600 text-sm leading-relaxed">
              Join university cohorts using PREPTALK to organize course assignments, daily study allocations, and educator syllabi.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 flex-shrink-0">
            <Link
              to="/register"
              className="w-full sm:w-auto px-6 py-3.5 rounded-md bg-[#F45A0A] hover:bg-[#DC4E06] active:bg-[#B83E02] text-white font-semibold text-sm transition-colors text-center shadow-xs"
            >
              Get Started Free
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-6 py-3.5 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-900 font-semibold text-sm transition-colors text-center border border-stone-200"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* REFINED EDITORIAL FOOTER */}
      <footer className="border-t border-stone-200 py-12 px-6 sm:px-8 bg-white text-left">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded bg-[#0A0A0A] text-white flex items-center justify-center font-black text-xs">
              <span className="text-[#F45A0A] font-serif">P</span>
            </div>
            <span className="font-extrabold text-sm tracking-tight text-[#0A0A0A]">
              PREPTALK Study Engine
            </span>
            <span className="text-xs text-stone-500">· Academic Year 2026</span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-stone-600">
            <Link to="/syllabus" className="hover:text-[#0A0A0A] transition-colors">Syllabus Upload</Link>
            <Link to="/planner" className="hover:text-[#0A0A0A] transition-colors">Study Planner</Link>
            <Link to="/classroom" className="hover:text-[#0A0A0A] transition-colors">Classrooms</Link>
            <Link to="/mock-test" className="hover:text-[#0A0A0A] transition-colors">Mock Testing</Link>
            <Link to="/analytics" className="hover:text-[#0A0A0A] transition-colors">Analytics</Link>
            <Link to="/teacher" className="hover:text-[#0A0A0A] transition-colors">Educator Portal</Link>
          </div>

          <p className="text-xs text-stone-500">
            © {new Date().getFullYear()} PREPTALK Platform. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
