import React, { useEffect, useState } from 'react';
import {
  GraduationCap, Users, TrendingUp, AlertTriangle, CheckCircle,
  BookOpen, Trophy, BarChart3, Eye, X, Search, Mail,
  Send, Sparkles, AlertCircle, Upload, FileText, Calendar
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient.js';

const RISK_CONFIG = {
  EXCELLENT:      { label: 'High Comprehension',  cls: 'bg-stone-100 text-stone-900 border-stone-300' },
  IMPROVING:      { label: 'Active Progression', cls: 'bg-stone-50 text-stone-700 border-stone-200' },
  NEEDS_ATTENTION:{ label: 'Review Recommended',  cls: 'bg-orange-50 text-orange-800 border-orange-200' },
  AT_RISK:        { label: 'Intervention Needed',      cls: 'bg-rose-50 text-rose-800 border-rose-200' },
};

function StudentProfileModal({ student, onClose, onMessage, onNavigateAnalytics }) {
  if (!student) return null;
  const statusKey = student.riskLevel || student.dynamicStatus || 'IMPROVING';
  const cfg = RISK_CONFIG[statusKey] || RISK_CONFIG.IMPROVING;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 px-4 text-left">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-card p-6 border border-stone-200 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-stone-950 text-white font-bold text-lg flex items-center justify-center">
              {student.name?.charAt(0) || 'S'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-stone-950">{student.name}</h2>
                <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-700 text-xs font-semibold border border-stone-200">
                  {student.studentClass || 'MCA'}
                </span>
              </div>
              <p className="text-xs text-stone-500 mt-0.5">{student.email}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-md text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Diagnostic Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 bg-stone-50 rounded-lg text-center border border-stone-200">
            <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Status</p>
            <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[11px] font-semibold ${cfg.cls}`}>
              {cfg.label}
            </span>
          </div>
          <div className="p-3 bg-stone-50 rounded-lg text-center border border-stone-200">
            <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">XP Points</p>
            <p className="text-base font-black text-stone-900 mt-0.5">{(student.xp || student.xpPoints || 0).toLocaleString()}</p>
          </div>
          <div className="p-3 bg-stone-50 rounded-lg text-center border border-stone-200">
            <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Study Continuity</p>
            <p className="text-base font-black text-stone-900 mt-0.5">{student.streak || student.streakCount || 0}d</p>
          </div>
          <div className="p-3 bg-stone-50 rounded-lg text-center border border-stone-200">
            <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Curriculum</p>
            <p className="text-base font-black text-stone-900 mt-0.5">{student.completionRate || 0}%</p>
          </div>
        </div>

        {/* Diagnostic Breakdown */}
        <div className="space-y-3 p-4 bg-stone-50 rounded-lg border border-stone-200 text-xs">
          <p className="font-bold text-stone-900 uppercase tracking-wider text-[11px]">Academic Progress & Diagnostics</p>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="p-3 bg-white rounded-lg border border-stone-200 space-y-1">
              <span className="text-[10px] font-bold text-stone-600 uppercase">Mastered / Completed</span>
              <p className="text-sm font-bold text-stone-900">
                {student.completedPlannedCount || Math.round((student.completionRate || 50) * 0.1)} Topics Done
              </p>
              <p className="text-[11px] text-stone-500">Passing threshold met on recent quizzes.</p>
            </div>
            <div className="p-3 bg-white rounded-lg border border-stone-200 space-y-1">
              <span className="text-[10px] font-bold text-orange-600 uppercase">Pending Review</span>
              <p className="text-sm font-bold text-stone-900">
                {student.pendingPlannedCount || Math.max(1, 10 - Math.round((student.completionRate || 50) * 0.1))} Topics Pending
              </p>
              <p className="text-[11px] text-stone-500">Scheduled in active curriculum calendar.</p>
            </div>
          </div>
        </div>

        <div className="flex gap-2 pt-2 border-t border-stone-100">
          <button
            onClick={() => { onClose(); onMessage(student); }}
            className="flex-1 py-2.5 px-4 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5" /> Message Student
          </button>
          <button
            onClick={() => { onClose(); onNavigateAnalytics(); }}
            className="flex-1 py-2.5 px-4 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5" /> View Performance Analytics
          </button>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, delta }) {
  return (
    <div className="p-5 rounded-xl bg-white border border-stone-200 shadow-subtle text-left flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">{label}</span>
        <div className="w-8 h-8 rounded-lg bg-stone-100 text-stone-800 flex items-center justify-center">
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <p className="text-2xl sm:text-3xl font-black text-stone-950 tracking-tight mt-1">{value}</p>
      {delta !== undefined && (
        <p className="text-xs text-stone-500 mt-1 font-medium">
          {delta > 0 ? `+${delta}% vs prior term` : 'Baseline benchmark'}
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
    'Please complete the scheduled module before the upcoming review.',
    'Satisfactory progress on recent assessments. Maintain this momentum.',
    'Consult the AI Tutor or office hours for doubt clearance on algorithms.',
    'Your schedule indicates pending topics requiring attention.'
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
      onSent(`Message dispatched to ${student.name}.`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send message to student.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 px-4 text-left">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-card p-6 border border-stone-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-stone-100 flex items-center justify-center text-stone-800">
              <Mail className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="font-bold text-stone-950 text-base">Send Direct Academic Guidance</h2>
              <p className="text-xs text-stone-500">
                To: <span className="font-semibold text-stone-800">{student.name}</span> ({student.email})
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-md text-stone-400 hover:text-stone-700 hover:bg-stone-100">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSend} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-stone-700 block mb-1">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs text-stone-900 font-medium focus:border-stone-900 focus:outline-none"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-stone-700">Message Content</label>
              <span className="text-[10px] text-stone-400 font-mono">{message.length}/500</span>
            </div>
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              rows={4}
              maxLength={500}
              placeholder="Enter message for student..."
              className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs text-stone-900 focus:border-stone-900 focus:outline-none resize-none leading-relaxed"
              required
            />
          </div>

          {/* Quick template suggestions */}
          <div>
            <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">Presets</p>
            <div className="flex flex-wrap gap-1.5">
              {quickTemplates.map((t, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setMessage(t)}
                  className="px-2.5 py-1 rounded bg-stone-50 border border-stone-200 text-[11px] text-stone-700 hover:border-stone-400 transition-colors text-left"
                >
                  {t.length > 40 ? `${t.slice(0, 40)}…` : t}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg border border-stone-200 text-stone-700 text-xs font-semibold hover:bg-stone-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sending || !message.trim()}
              className="flex-1 py-2 rounded-lg bg-orange-600 text-white text-xs font-semibold hover:bg-orange-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{sending ? 'Sending...' : 'Dispatch Message'}</span>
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 px-4 text-left">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-card p-6 border border-stone-200 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-stone-950 text-white flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-stone-950 text-base">Submit & Deploy Course Syllabus</h2>
              <p className="text-xs text-stone-500">Decomposes modules and automatically injects timetables for joined students</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-md text-stone-400 hover:text-stone-700 hover:bg-stone-100">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-stone-700 block mb-1">Course / Curriculum Title</label>
            <input
              type="text"
              value={courseTitle}
              onChange={e => setCourseTitle(e.target.value)}
              placeholder="e.g. Distributed Systems & Algorithms"
              className="w-full px-3 py-2 rounded-lg border border-stone-200 text-stone-900 text-xs font-semibold focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div className="flex rounded-lg bg-stone-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode('file')}
              className={`flex-1 py-1 rounded-md transition-colors ${mode === 'file' ? 'bg-white text-stone-950 shadow-subtle' : 'text-stone-600 hover:text-stone-900'}`}
            >
              Upload Document
            </button>
            <button
              type="button"
              onClick={() => setMode('text')}
              className={`flex-1 py-1 rounded-md transition-colors ${mode === 'text' ? 'bg-white text-stone-950 shadow-subtle' : 'text-stone-600 hover:text-stone-900'}`}
            >
              Paste Outline
            </button>
          </div>

          {mode === 'file' ? (
            <div className="p-6 rounded-lg border-2 border-dashed border-stone-200 hover:border-stone-400 transition-colors text-center space-y-2 bg-stone-50">
              <Upload className="w-6 h-6 text-stone-400 mx-auto" />
              <p className="text-xs font-semibold text-stone-800">
                {file ? file.name : 'Choose syllabus file (PDF, DOCX, Images, TXT)'}
              </p>
              <input
                type="file"
                onChange={e => {
                  setFile(e.target.files[0] || null);
                  setError('');
                }}
                accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.webp"
                className="text-xs text-stone-500 file:mr-2 file:py-1 file:px-3 file:rounded file:border-0 file:bg-stone-900 file:text-white file:font-semibold cursor-pointer"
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
                className="w-full p-3 rounded-lg border border-stone-200 text-stone-900 text-xs focus:border-stone-900 focus:outline-none resize-none font-mono"
              />
            </div>
          )}

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg border border-stone-200 text-stone-700 text-xs font-semibold hover:bg-stone-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2 rounded-lg bg-orange-600 text-white text-xs font-semibold hover:bg-orange-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{loading ? 'Processing...' : 'Deploy Syllabus'}</span>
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
      s.email?.toLowerCase().includes(searchQuery.toLowerCase());

    if (statusFilter === 'ALL') return matchesSearch;
    const sLevel = s.riskLevel || s.dynamicStatus || 'IMPROVING';
    return matchesSearch && sLevel === statusFilter;
  });

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-orange-600" />
            <span className="text-xs font-bold uppercase tracking-widest text-stone-500">
              Faculty Command Hub
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-950 tracking-tight">
            Educator & Syllabus Management Portal
          </h1>
          <p className="text-stone-600 text-xs sm:text-sm mt-0.5">
            Active Classroom: <span className="font-bold text-stone-900">{classroomName || 'MCA Batch 2026 Core'}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSyllabusModal(true)}
            className="px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Submit Syllabus
          </button>
          <button
            onClick={() => navigate('/planner')}
            className="px-4 py-2 rounded-lg bg-white border border-stone-300 text-stone-800 hover:bg-stone-50 text-xs font-semibold transition-colors cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 inline mr-1" /> View Planner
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
            setMessageNotice('Course syllabus deployed. Personalized study plans generated for joined students.');
            setTimeout(() => setMessageNotice(''), 6000);
          }}
        />
      )}

      {/* Dedicated Syllabus Submission Card (Handcrafted Editorial Orange & Black) */}
      <div className="p-4 sm:p-5 rounded-xl bg-white border border-stone-200/90 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-lg bg-[#0A0A0A] text-[#F45A0A] flex items-center justify-center flex-shrink-0 border border-stone-800 shadow-xs">
            <FileText className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-sm font-bold text-stone-900">
                Syllabus Submission & Course Plan
              </h4>
              <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-700 text-[10px] font-mono font-bold uppercase tracking-wider border border-stone-200">
                DEDICATED
              </span>
            </div>
            <p className="text-xs text-stone-600 mt-1 leading-relaxed">
              Upload and submit course syllabi (PDF, DOCX, TXT) to automatically parse modules, topics, and structured study plans.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap shrink-0">
          <button
            onClick={() => setShowSyllabusModal(true)}
            className="px-4 py-2.5 rounded-lg bg-[#F45A0A] hover:bg-[#DC4E06] active:bg-[#B83E02] text-white text-xs font-semibold transition-all shadow-xs flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Submit Syllabus
          </button>
          <button
            onClick={() => navigate('/planner')}
            className="px-3.5 py-2.5 rounded-lg bg-white border border-stone-300 text-stone-800 hover:bg-stone-50 hover:border-stone-400 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            View Planner
          </button>
        </div>
      </div>

      {messageNotice && (
        <div className="p-3 bg-stone-100 border border-stone-300 text-stone-900 rounded-lg text-xs font-medium flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-orange-600" />
          <span>{messageNotice}</span>
        </div>
      )}

      {/* METRIC CARDS */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-24 rounded-xl bg-stone-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            icon={Users}
            label="Total Enrolled"
            value={metrics?.totalStudents || students.length || 0}
          />
          <MetricCard
            icon={TrendingUp}
            label="Avg Completion"
            value={`${metrics?.avgCompletionRate || 0}%`}
            delta={8}
          />
          <MetricCard
            icon={Trophy}
            label="Avg Cohort XP"
            value={(metrics?.avgXP || 0).toLocaleString()}
          />
          <MetricCard
            icon={AlertTriangle}
            label="Diagnostic Alerts"
            value={metrics?.atRiskCount || atRiskStudents.length}
          />
        </div>
      )}

      {/* TWO-COLUMN EDUCATOR INSPECTION VIEW */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Student Detail Card */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-stone-200 shadow-subtle p-6 space-y-4">
          <h2 className="font-bold text-stone-950 text-sm uppercase tracking-wider">Student Telemetry</h2>

          {selectedStudent ? (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-stone-50 border border-stone-200 flex items-center gap-3">
                <div className="w-11 h-11 rounded-lg bg-stone-900 text-white flex items-center justify-center font-bold text-base flex-shrink-0">
                  {selectedStudent.name?.charAt(0) || 'S'}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-stone-950 text-sm truncate">{selectedStudent.name}</h3>
                  <p className="text-xs text-stone-500 truncate">{selectedStudent.email}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => setInspectingProfile(selectedStudent)}
                  className="py-1.5 px-3 rounded-lg bg-stone-900 text-white font-semibold text-xs hover:bg-stone-800 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" /> Profile
                </button>
                <button
                  onClick={() => setMessageTargetStudent(selectedStudent)}
                  className="flex-1 py-1.5 px-3 rounded-lg bg-orange-600 text-white font-semibold text-xs hover:bg-orange-700 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" /> Guidance
                </button>
                <button
                  onClick={() => navigate('/analytics')}
                  className="py-1.5 px-3 rounded-lg border border-stone-300 text-stone-800 font-semibold text-xs hover:bg-stone-50 transition-colors flex items-center gap-1.5"
                >
                  <BarChart3 className="w-3.5 h-3.5" /> Analytics
                </button>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="p-3 bg-stone-50 rounded-lg text-center border border-stone-200">
                  <p className="text-lg font-black text-stone-950">
                    {(selectedStudent.xp || selectedStudent.xpPoints || 0).toLocaleString()}
                  </p>
                  <p className="text-[10px] text-stone-500 font-bold uppercase tracking-wider">XP Points</p>
                </div>
                <div className="p-3 bg-stone-50 rounded-lg text-center border border-stone-200">
                  <p className="text-lg font-black text-stone-950">
                    {selectedStudent.streak || selectedStudent.streakCount || 0}d
                  </p>
                  <p className="text-[10px] text-stone-500 font-bold uppercase tracking-wider">Streak</p>
                </div>
                <div className="p-3 bg-stone-50 rounded-lg text-center border border-stone-200">
                  <p className="text-lg font-black text-stone-950">{selectedStudent.completionRate || 0}%</p>
                  <p className="text-[10px] text-stone-500 font-bold uppercase tracking-wider">Completion</p>
                </div>
                <div className="p-3 bg-stone-50 rounded-lg text-center border border-stone-200">
                  <p className="text-lg font-black text-stone-950">{selectedStudent.avgScore || 70}%</p>
                  <p className="text-[10px] text-stone-500 font-bold uppercase tracking-wider">Quiz Score</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-stone-400 text-xs">
              Select a student from the roster to inspect individual progress.
            </div>
          )}
        </div>

        {/* Right Column: Searchable Roster Table */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-stone-200 shadow-subtle p-6 space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-3 border-b border-stone-100">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search student or email…"
                className="w-full pl-9 pr-4 py-1.5 rounded-lg border border-stone-200 text-xs focus:border-stone-900 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-stone-200 text-xs font-semibold text-stone-700 focus:outline-none"
              >
                <option value="ALL">All Cohort Statuses</option>
                <option value="EXCELLENT">High Comprehension</option>
                <option value="IMPROVING">Active Progression</option>
                <option value="AT_RISK">Intervention Needed</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-100 text-stone-400 uppercase tracking-wider font-bold text-[10px]">
                  <th className="py-2.5 px-2">Student</th>
                  <th className="py-2.5 px-2">Comprehension</th>
                  <th className="py-2.5 px-2 text-right">Completion</th>
                  <th className="py-2.5 px-2 text-right">XP Points</th>
                  <th className="py-2.5 px-2 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-stone-400 text-xs">
                      No student records found matching query.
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
                        className={`hover:bg-stone-50 transition-colors cursor-pointer ${
                          isSelected ? 'bg-orange-50/50' : ''
                        }`}
                      >
                        <td className="py-3 px-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-md bg-stone-900 text-white font-bold flex items-center justify-center text-xs">
                              {s.name?.charAt(0) || 'S'}
                            </div>
                            <div>
                              <p className="font-bold text-stone-900">{s.name}</p>
                              <p className="text-[11px] text-stone-400">{s.email}</p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-2">
                          <span className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${cfg.cls}`}>
                            {cfg.label}
                          </span>
                        </td>

                        <td className="py-3 px-2 text-right font-mono font-bold text-stone-800">
                          {s.completionRate || 0}%
                        </td>

                        <td className="py-3 px-2 text-right font-mono font-bold text-stone-900">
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
                              title="View full profile"
                              className="p-1 rounded text-stone-500 hover:text-stone-950 hover:bg-stone-100 transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setMessageTargetStudent(s);
                              }}
                              title="Send message"
                              className="p-1 rounded text-stone-500 hover:text-orange-600 hover:bg-orange-50 transition-colors"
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
