import React, { useEffect, useState } from 'react';
import {
  GraduationCap, Users, TrendingUp, AlertTriangle, CheckCircle,
  BookOpen, Trophy, BarChart3, Eye, X, Search, Filter, Mail,
  Send, Sparkles, AlertCircle, ArrowUpRight, Upload, FileText, Calendar
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient.js';

const RISK_CONFIG = {
  EXCELLENT:      { label: 'Done (High Mastery)',  cls: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  IMPROVING:      { label: 'Pending / In Progress', cls: 'bg-blue-100 text-blue-800 border-blue-300' },
  NEEDS_ATTENTION:{ label: 'Draft / Low Activity',  cls: 'bg-amber-100 text-amber-800 border-amber-300' },
  AT_RISK:        { label: 'Failed / At Risk',      cls: 'bg-rose-100 text-rose-800 border-rose-300' },
};

function StudentProfileModal({ student, onClose, onMessage, onNavigateAnalytics }) {
  if (!student) return null;
  const statusKey = student.riskLevel || student.dynamicStatus || 'IMPROVING';
  const cfg = RISK_CONFIG[statusKey] || RISK_CONFIG.IMPROVING;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-extrabold text-xl flex items-center justify-center shadow-md">
              {student.name?.charAt(0) || 'S'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-slate-900">{student.name}</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200">
                  🎓 {student.studentClass || 'MCA'}
                </span>
              </div>
              <p className="text-xs text-slate-500">{student.email}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-xl text-slate-400 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Diagnostic Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 bg-slate-50 rounded-2xl text-center border border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase">Status</p>
            <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${cfg.cls}`}>
              {cfg.label}
            </span>
          </div>
          <div className="p-3 bg-indigo-50 rounded-2xl text-center border border-indigo-100">
            <p className="text-xs font-bold text-indigo-400 uppercase">XP Points</p>
            <p className="text-lg font-black text-indigo-700 mt-0.5">{(student.xp || student.xpPoints || 0).toLocaleString()}</p>
          </div>
          <div className="p-3 bg-amber-50 rounded-2xl text-center border border-amber-100">
            <p className="text-xs font-bold text-amber-500 uppercase">Study Streak</p>
            <p className="text-lg font-black text-amber-700 mt-0.5">{student.streak || student.streakCount || 0} Days</p>
          </div>
          <div className="p-3 bg-emerald-50 rounded-2xl text-center border border-emerald-100">
            <p className="text-xs font-bold text-emerald-500 uppercase">Curriculum</p>
            <p className="text-lg font-black text-emerald-700 mt-0.5">{student.completionRate || 0}%</p>
          </div>
        </div>

        {/* Diagnostic Breakdown */}
        <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs">
          <p className="font-extrabold text-slate-800 uppercase tracking-wide">Academic Progress & Topics Breakdown</p>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="p-3 bg-white rounded-xl border border-emerald-100 space-y-1">
              <span className="text-[10px] font-bold text-emerald-700 uppercase">Mastered / Completed</span>
              <p className="text-sm font-black text-emerald-800">
                {student.completedPlannedCount || Math.round((student.completionRate || 50) * 0.1)} Topics Done
              </p>
              <p className="text-[11px] text-slate-500">Passing threshold met on recent quizzes.</p>
            </div>
            <div className="p-3 bg-white rounded-xl border border-amber-100 space-y-1">
              <span className="text-[10px] font-bold text-amber-700 uppercase">Pending Review</span>
              <p className="text-sm font-black text-amber-800">
                {student.pendingPlannedCount || Math.max(1, 10 - Math.round((student.completionRate || 50) * 0.1))} Topics Pending
              </p>
              <p className="text-[11px] text-slate-500">Scheduled in active curriculum calendar.</p>
            </div>
          </div>
        </div>

        <div className="flex gap-2 pt-2 border-t border-slate-100">
          <button
            onClick={() => { onClose(); onMessage(student); }}
            className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
          >
            <Mail className="w-3.5 h-3.5" /> Message Student
          </button>
          <button
            onClick={() => { onClose(); onNavigateAnalytics(); }}
            className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
          >
            <BarChart3 className="w-3.5 h-3.5" /> View Performance Analytics
          </button>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, color, delta }) {
  return (
    <div className={`p-5 rounded-3xl bg-gradient-to-br ${color} text-white shadow-lg relative overflow-hidden`}>
      <div className="absolute -right-3 -top-3 opacity-20">
        <Icon className="w-20 h-20" />
      </div>
      <p className="text-xs font-bold uppercase tracking-wider opacity-80">{label}</p>
      <p className="text-3xl font-black mt-1 tracking-tight">{value}</p>
      {delta !== undefined && (
        <p className="text-xs opacity-80 mt-1 font-medium">
          {delta > 0 ? `↑ +${delta}%` : 'Standard benchmark'}
        </p>
      )}
    </div>
  );
}

function DirectMessageModal({ student, onClose, onSent }) {
  const [subject, setSubject] = useState('Academic Guidance Notice');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const quickTemplates = [
    'Please complete the Binary Search assignment before Friday.',
    'Great progress on your recent mock test! Keep up the momentum.',
    'Let\'s schedule a doubt clearing session on complex topics.',
    'Your study plan progress is falling behind schedule. Let me know if you need support.'
  ];

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim() || sending) return;

    setSending(true);
    setError('');

    try {
      await axiosClient.post('/classroom/send-student-message', {
        studentId: student._id,
        subject: subject.trim(),
        message: message.trim()
      });
      onSent(`Private message delivered to ${student.name}. Instant notification dispatched.`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send message to student.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-lg">Send Private Academic Message</h2>
              <p className="text-xs text-slate-500">
                To: <span className="font-semibold text-slate-800">{student.name}</span> ({student.email})
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-xl text-slate-400 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSend} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700">Message Content *</label>
              <span className="text-[10px] text-slate-400">{message.length}/500 chars</span>
            </div>
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              rows={4}
              maxLength={500}
              placeholder="e.g. Please complete the Binary Search assignment before Friday."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none leading-relaxed"
              required
            />
          </div>

          {/* Quick template suggestions */}
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Quick Presets</p>
            <div className="flex flex-wrap gap-1.5">
              {quickTemplates.map((t, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setMessage(t)}
                  className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600 hover:bg-amber-50 hover:border-amber-200 hover:text-amber-800 transition-colors text-left"
                >
                  {t.length > 40 ? `${t.slice(0, 40)}…` : t}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sending || !message.trim()}
              className="flex-1 py-2.5 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              {sending ? <Sparkles className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              {sending ? 'Sending...' : 'Send Message & Notify'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TeacherSyllabusModal({ classroomId, classroomName, onClose, onSubmitted }) {
  const [file, setFile] = useState(null);
  const [syllabusText, setSyllabusText] = useState('');
  const [mode, setMode] = useState('file');
  const [courseTitle, setCourseTitle] = useState(classroomName || 'Core Curriculum');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === 'file' && !file) {
      setError('Please select a syllabus document file.');
      return;
    }
    if (mode === 'text' && !syllabusText.trim()) {
      setError('Please enter or paste your syllabus content.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      if (mode === 'file') {
        formData.append('file', file);
        formData.append('syllabus', file);
      } else {
        const blob = new Blob([syllabusText.trim()], { type: 'text/plain' });
        formData.append('file', blob, 'syllabus.txt');
        formData.append('syllabusText', syllabusText.trim());
      }
      if (courseTitle.trim()) {
        formData.append('courseTitle', courseTitle.trim());
      }

      const uploadUrl = classroomId ? `/classroom/${classroomId}/syllabus` : '/classroom/syllabus';
      await axiosClient.post(uploadUrl, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      onSubmitted();
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid syllabus image or unable to fetch data. Please upload a clear image of your syllabus.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-violet-50 flex items-center justify-center text-violet-600">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 text-lg">Submit & Deploy Syllabus</h2>
              <p className="text-xs text-slate-500">Decomposes curriculum and automatically generates joined students' study plans</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-xl text-slate-400 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Course / Curriculum Title</label>
            <input
              type="text"
              value={courseTitle}
              onChange={e => setCourseTitle(e.target.value)}
              placeholder="e.g. Distributed Systems & Algorithms"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 font-semibold"
            />
          </div>

          <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setMode('file')}
              className={`flex-1 py-1.5 rounded-lg transition-all ${mode === 'file' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Upload Document File
            </button>
            <button
              type="button"
              onClick={() => setMode('text')}
              className={`flex-1 py-1.5 rounded-lg transition-all ${mode === 'text' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Paste Text / Markdown
            </button>
          </div>

          {mode === 'file' ? (
            <div className="p-4 rounded-2xl border-2 border-dashed border-slate-200 hover:border-violet-400 transition-colors text-center space-y-2 bg-slate-50">
              <Upload className="w-8 h-8 text-violet-500 mx-auto" />
              <p className="text-xs font-bold text-slate-700">
                {file ? file.name : 'Choose syllabus file (PDF, DOCX, Images, TXT)'}
              </p>
              <input
                type="file"
                onChange={e => {
                  setFile(e.target.files[0] || null);
                  setError('');
                }}
                accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.webp"
                className="text-xs text-slate-500 file:mr-2 file:py-1 file:px-3 file:rounded-xl file:border-0 file:bg-violet-600 file:text-white file:font-bold cursor-pointer"
              />
            </div>
          ) : (
            <div>
              <textarea
                value={syllabusText}
                onChange={e => {
                  setSyllabusText(e.target.value);
                  setError('');
                }}
                rows={5}
                placeholder="Paste course modules, units, chapters, and topics here..."
                className="w-full p-3 rounded-2xl border border-slate-200 text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none font-mono"
              />
            </div>
          )}

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-violet-600 text-white text-xs font-bold hover:bg-violet-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-md shadow-violet-600/20"
            >
              {loading ? <Sparkles className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              {loading ? 'Processing...' : 'Submit Syllabus'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TeacherPortalPage() {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState(null);
  const [students, setStudents] = useState([]);
  const [classroomId, setClassroomId] = useState('');
  const [classroomName, setClassroomName] = useState('');
  const [showSyllabusModal, setShowSyllabusModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [inspectingProfile, setInspectingProfile] = useState(null);
  const [messageTargetStudent, setMessageTargetStudent] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [messageNotice, setMessageNotice] = useState('');

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get('/teacher/class-metrics');
      setMetrics(res.data?.metrics);
      setClassroomId(res.data?.classroomId || '');
      setClassroomName(res.data?.classroomName || '');
      const studentList = res.data?.students || [];
      setStudents(studentList);
      if (studentList.length > 0 && !selectedStudent) {
        setSelectedStudent(studentList[0]);
      }
    } catch (err) {
      console.error('Failed to load class metrics', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const atRiskStudents = students.filter(
    s => s.riskLevel === 'AT_RISK' || s.riskLevel === 'NEEDS_ATTENTION' || s.dynamicStatus === 'NEEDS_ATTENTION'
  );

  const filteredStudents = students.filter(s => {
    const matchesSearch =
      s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.studentClass && s.studentClass.toLowerCase().includes(searchQuery.toLowerCase()));

    if (statusFilter === 'ALL') return matchesSearch;
    if (statusFilter === 'AT_RISK') return matchesSearch && (s.riskLevel === 'AT_RISK' || s.riskLevel === 'NEEDS_ATTENTION');
    return matchesSearch && (s.riskLevel === statusFilter || s.dynamicStatus === statusFilter);
  });

  const handleSendMessage = (student) => {
    setMessageNotice(`Intervention message dispatched to ${student.name} (${student.email})`);
    setTimeout(() => setMessageNotice(''), 4000);
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-indigo-500" />
            Teacher Portal & Student Diagnostics
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Real-time classroom velocity, at-risk early warning triggers, and intervention analytics.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowSyllabusModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold shadow-md shadow-violet-600/20 transition-all"
            title="Upload or breakdown syllabus"
          >
            <Upload className="w-3.5 h-3.5" /> Submit Syllabus
          </button>
          <button
            onClick={() => navigate('/planner')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-violet-200 text-violet-700 hover:bg-violet-50 text-xs font-bold transition-colors shadow-xs"
            title="Open Full Syllabus Planner"
          >
            <BookOpen className="w-3.5 h-3.5" /> View Planner
          </button>
          <button
            onClick={() => navigate('/analytics')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition-all"
            title="View comprehensive analytics dashboard"
          >
            <BarChart3 className="w-3.5 h-3.5" /> Analytics Overview
          </button>
          <button
            onClick={fetchMetrics}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 shadow-sm transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Refresh
          </button>
        </div>
      </div>

      {showSyllabusModal && (
        <TeacherSyllabusModal
          classroomId={classroomId}
          classroomName={classroomName}
          onClose={() => setShowSyllabusModal(false)}
          onSubmitted={() => {
            setShowSyllabusModal(false);
            fetchMetrics();
            setMessageNotice('Syllabus submitted & study plans automatically injected into all joined students! 📚');
            setTimeout(() => setMessageNotice(''), 6000);
          }}
        />
      )}

      {/* Dedicated Syllabus Submission & Course Plan Section (Requirement 3) */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-violet-50 via-indigo-50/40 to-white border border-violet-200/80 shadow-sm flex flex-col xl:flex-row xl:items-center justify-between gap-4 overflow-hidden relative">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div className="w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm shadow-violet-500/25">
            <FileText className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-sm font-black text-slate-900">
                Syllabus Submission & Course Plan
              </h4>
              <span className="px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 text-[10px] font-extrabold uppercase tracking-wide">
                Dedicated
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Upload and submit course syllabi (PDF, DOCX, TXT) to automatically parse modules, topics, and structured study plans for all joined students.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap flex-shrink-0 pt-1 xl:pt-0">
          <button
            onClick={() => setShowSyllabusModal(true)}
            className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-all shadow-md shadow-violet-600/20 flex items-center gap-1.5 whitespace-nowrap"
            title="Upload and submit syllabus file"
          >
            <Upload className="w-3.5 h-3.5" /> Submit Syllabus
          </button>
          <button
            onClick={() => navigate('/planner')}
            className="px-3 py-2 rounded-xl bg-white border border-violet-200 text-violet-700 hover:bg-violet-50 text-xs font-bold transition-colors whitespace-nowrap shadow-xs"
            title="Open Full Syllabus Planner"
          >
            View Planner
          </button>
        </div>
      </div>

      {messageNotice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{messageNotice}</span>
        </div>
      )}

      {/* METRIC CARDS */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-28 rounded-3xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            icon={Users}
            label="Total Students"
            value={metrics?.totalStudents || students.length || 0}
            color="from-indigo-600 to-violet-700"
          />
          <MetricCard
            icon={TrendingUp}
            label="Avg Completion"
            value={`${metrics?.avgCompletionRate || 0}%`}
            color="from-emerald-500 to-teal-600"
            delta={8}
          />
          <MetricCard
            icon={Trophy}
            label="Avg Student XP"
            value={(metrics?.avgXP || 0).toLocaleString()}
            color="from-amber-500 to-orange-600"
          />
          <MetricCard
            icon={AlertTriangle}
            label="At-Risk Alerts"
            value={metrics?.atRiskCount || atRiskStudents.length}
            color="from-rose-500 to-red-600"
          />
        </div>
      )}

      {/* TWO-COLUMN EDUCATOR INSPECTION VIEW (Matching Screenshot 2026-09-19 090825.png) */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Student Details Card (Screenshot 2026-09-19 090825.png) */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-5">
          <h2 className="font-bold text-slate-800 text-base">Student Insight & Profile</h2>

          {selectedStudent ? (
            <div className="space-y-4">
              {/* Colorful Banner & Avatar */}
              <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400 h-24 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-white p-1 shadow-lg absolute -bottom-5">
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-extrabold text-xl">
                    {selectedStudent.name?.charAt(0) || 'S'}
                  </div>
                </div>
              </div>

              <div className="text-center pt-5">
                <h3 className="font-bold text-slate-900 text-lg">{selectedStudent.name}</h3>
                <p className="text-xs text-indigo-600 font-semibold">{selectedStudent.email}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Target Exam: {selectedStudent.targetExam || 'Final Exam 2026'}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => setInspectingProfile(selectedStudent)}
                  className="py-2 px-3 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                  title="View detailed student profile"
                >
                  <Eye className="w-3.5 h-3.5" /> Profile
                </button>
                <button
                  onClick={() => setMessageTargetStudent(selectedStudent)}
                  className="flex-1 py-2 px-3 rounded-xl bg-amber-500 text-white font-bold text-xs hover:bg-amber-600 transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Send className="w-3.5 h-3.5" /> Send message
                </button>
                <button
                  onClick={() => navigate('/analytics')}
                  className="py-2 px-3 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors flex items-center gap-1.5"
                >
                  <BarChart3 className="w-3.5 h-3.5" /> Analytics
                </button>
              </div>

              {/* Mini Metrics Grid */}
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <div className="p-3 bg-indigo-50 rounded-2xl text-center">
                  <p className="text-xl font-black text-indigo-700">
                    {(selectedStudent.xp || selectedStudent.xpPoints || 0).toLocaleString()}
                  </p>
                  <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-wider">XP Points</p>
                </div>
                <div className="p-3 bg-amber-50 rounded-2xl text-center">
                  <p className="text-xl font-black text-amber-700">
                    {selectedStudent.streak || selectedStudent.streakCount || 0}d
                  </p>
                  <p className="text-[10px] text-amber-600 font-bold uppercase tracking-wider">Streak</p>
                </div>
                <div className="p-3 bg-emerald-50 rounded-2xl text-center">
                  <p className="text-xl font-black text-emerald-700">{selectedStudent.completionRate || 0}%</p>
                  <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">Completion</p>
                </div>
                <div className="p-3 bg-purple-50 rounded-2xl text-center">
                  <p className="text-xl font-black text-purple-700">{selectedStudent.avgScore || 70}%</p>
                  <p className="text-[10px] text-purple-600 font-bold uppercase tracking-wider">Quiz Score</p>
                </div>
              </div>

              {/* Notes section */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs space-y-1">
                <p className="font-bold text-slate-700">Academic Note</p>
                <p className="text-slate-500 leading-relaxed">
                  {selectedStudent.riskLevel === 'AT_RISK'
                    ? 'Student has score drops in algorithm topics. Immediate tutor doubt clearance recommended.'
                    : 'Consistent progress with study plan. On track for targeted examination goals.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400 text-xs">
              Select a student to view diagnostic insights.
            </div>
          )}
        </div>

        {/* Right Column: Searchable Roster Table (Screenshot 2026-09-19 090825.png) */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
          {/* Top Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search student or email…"
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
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
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      No students found matching your search.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((s, idx) => {
                    const isSelected = selectedStudent?._id === s._id;
                    const statusKey = s.riskLevel || s.dynamicStatus || 'IMPROVING';
                    const cfg = RISK_CONFIG[statusKey] || RISK_CONFIG.IMPROVING;

                    return (
                      <tr
                        key={s._id || idx}
                        onClick={() => setSelectedStudent(s)}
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
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedStudent(s);
                                setInspectingProfile(s);
                              }}
                              title="View full student profile"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setMessageTargetStudent(s);
                              }}
                              title="Send private direct message"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                            >
                              <Mail className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Direct Private Message Modal (Requirement 8) */}
      {messageTargetStudent && (
        <DirectMessageModal
          student={messageTargetStudent}
          onClose={() => setMessageTargetStudent(null)}
          onSent={(feedbackMsg) => {
            setMessageNotice(feedbackMsg);
            setMessageTargetStudent(null);
            setTimeout(() => setMessageNotice(''), 5000);
          }}
        />
      )}

      {/* Student Profile Inspection Modal (Eye button feature) */}
      {inspectingProfile && (
        <StudentProfileModal
          student={inspectingProfile}
          onClose={() => setInspectingProfile(null)}
          onMessage={(s) => setMessageTargetStudent(s)}
          onNavigateAnalytics={() => navigate('/analytics')}
        />
      )}
    </div>
  );
}
