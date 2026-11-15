import React, { useEffect, useState, useRef } from 'react';
import {
  Users, Plus, Copy, CheckCheck, BookOpen, Video, Hash,
  Download, ChevronRight, FileText, Folder,
  Bookmark, CheckCircle, RefreshCw, Sparkles, ExternalLink,
  MessageSquare, Send, Paperclip, AlertCircle, Megaphone,
  File, X, Pin, Eye, Share2, Bell, Check, Upload
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient.js';
import { useAuthStore } from '../store/useAuthStore.js';
import { useClassroomStore } from '../store/useClassroomStore.js';

function JoinClassroomModal({ onClose, onJoined }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleJoin = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setError('');
    try {
      await axiosClient.post('/auth/join-classroom', { joinCode: code.trim().toUpperCase() });
      onJoined();
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid join code. Please check with your educator.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
            <Hash className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-800 text-lg">Join Classroom</h2>
            <p className="text-xs text-slate-500">Enter your educator's join code</p>
          </div>
        </div>

        <input
          type="text"
          value={code}
          onChange={e => setCode(e.target.value.toUpperCase())}
          placeholder="PREP-XXXX"
          maxLength={10}
          className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-slate-900 text-center text-xl font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-3"
        />

        {error && <p className="text-red-600 text-xs mb-3 font-medium">{error}</p>}

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleJoin}
            disabled={loading || !code.trim()}
            className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Joining…' : 'Join Class'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ShareCodeModal({ classroom, onClose }) {
  const [copied, setCopied] = useState(false);
  const targetClass = classroom?.targetClass || 'MCA';
  const notificationCode = classroom?.joinCode || 'PREP-7721';
  const shareText = `Class: ${targetClass} | Notification Code: ${notificationCode}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
      <div className="w-full max-w-sm bg-slate-950 text-white rounded-3xl shadow-2xl p-6 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Share2 className="w-4 h-4" />
            </span>
            <h2 className="font-bold text-white text-base">Class Notification Code</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-400">
          Share this notification code with students to join this specific curriculum stream.
        </p>

        <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 text-center space-y-3">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Assigned Class</span>
            <span className="text-xl font-black text-amber-400 tracking-wide">{targetClass}</span>
          </div>
          <div className="pt-2 border-t border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Notification Code</span>
            <span className="text-2xl font-black text-indigo-400 font-mono tracking-widest">{notificationCode}</span>
          </div>
        </div>

        <button
          onClick={handleCopy}
          className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-900/30"
        >
          {copied ? <CheckCheck className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Copied (Class & Code only)' : 'Copy Code & Class'}
        </button>
      </div>
    </div>
  );
}

function ViewHomeworkModal({ hw, onClose }) {
  const questionsList = hw.questions && Array.isArray(hw.questions) && hw.questions.length > 0
    ? hw.questions
    : [
        '1. Provide the formal definitions, underlying principles, and architecture relevant to this topic.',
        '2. Analyze comparative performance benchmarks and typical time/space complexities.',
        '3. Implement a complete working code example or pseudocode showing the algorithm in practice.',
        '4. List three real-world industrial application scenarios and potential bottleneck pitfalls.'
      ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 space-y-4 max-h-[85vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 uppercase tracking-wider">
              Assignment Questions View
            </span>
            <h2 className="font-extrabold text-slate-900 text-lg mt-1">{hw.title}</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {hw.dueDate ? `Due Date: ${new Date(hw.dueDate).toLocaleDateString()}` : (hw.meta || 'Assigned')} · Max Marks: 100
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Assigned Questions */}
        <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-2.5">
          <p className="font-bold text-indigo-950 text-xs uppercase tracking-wider">Assigned Questions & Problems:</p>
          <div className="space-y-2">
            {questionsList.map((q, idx) => (
              <div key={idx} className="p-2.5 bg-white rounded-xl border border-indigo-100/70 text-xs text-slate-800 leading-relaxed font-medium">
                {q}
              </div>
            ))}
          </div>
        </div>

        {/* Instructions */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs text-slate-700">
          <p className="font-bold text-slate-900">Task Overview & Instructions:</p>
          <p className="leading-relaxed">
            {hw.instructions || hw.description || 'Complete the assigned problem set according to syllabus guidelines. Prepare your solutions in your personal study notebook for review.'}
          </p>
        </div>

        {/* View-Only footer: Zero submission buttons or file upload for students */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <p className="text-[11px] text-slate-400 italic">Questions view only</p>
          <button
            onClick={onClose}
            className="py-2.5 px-6 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function TeacherUploadHomeworkModal({ classroomId, onClose, onUploaded }) {
  const [title, setTitle] = useState('');
  const [questionsText, setQuestionsText] = useState('');
  const [instructions, setInstructions] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePostHomework = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a homework assignment title.');
      return;
    }
    if (!questionsText.trim() && !file) {
      setError('Please enter assignment questions or attach a question document.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (file) {
        const formData = new FormData();
        formData.append('material', file);
        formData.append('title', title.trim());
        formData.append('dueDate', dueDate);
        formData.append('instructions', instructions.trim());
        formData.append('questions', questionsText.trim());

        await axiosClient.post(`/classroom/${classroomId}/upload-homework`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await axiosClient.post('/classroom/add-homework', {
          classroomId,
          title: title.trim(),
          dueDate,
          instructions: instructions.trim(),
          questions: questionsText.trim()
        });
      }

      onUploaded();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to post homework assignment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 text-lg">Upload Homework Assignment</h2>
              <p className="text-xs text-slate-500">Post assignment questions and problem sets for your classroom</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-xl text-slate-400 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handlePostHomework} className="space-y-3.5">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Assignment Title *</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Distributed Systems Problem Set 3: Consensus & Raft"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold"
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Homework Questions / Problem Statement *</label>
            <textarea
              rows={4}
              value={questionsText}
              onChange={e => setQuestionsText(e.target.value)}
              placeholder="1. Define the consensus problem in asynchronous distributed systems.&#10;2. Analyze state machine replication under leader election failure.&#10;3. Calculate the quorum overlap for a 5-node cluster."
              className="w-full p-3 rounded-2xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-400 focus:outline-none leading-relaxed font-mono"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">General Instructions / Guidelines (Optional)</label>
            <textarea
              rows={2}
              value={instructions}
              onChange={e => setInstructions(e.target.value)}
              placeholder="e.g. Reference Chapter 5 of the textbook. Show all derivation steps."
              className="w-full p-3 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Due Date (Optional)</label>
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-400 focus:outline-none bg-white text-slate-800"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Attach Question File (Optional)</label>
              <input
                type="file"
                onChange={e => setFile(e.target.files[0])}
                className="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[11px] file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* CRITICAL: Strictly NO submission button for teacher uploads! Labeled "Post Assignment" */}
          <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !title.trim()}
              className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-indigo-600/20 disabled:opacity-50"
            >
              {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              {loading ? 'Posting…' : 'Post Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ClassroomSyllabusSubmissionModal({ classroom, onClose, onSubmitted }) {
  const [file, setFile] = useState(null);
  const [syllabusText, setSyllabusText] = useState('');
  const [mode, setMode] = useState('file');
  const [courseTitle, setCourseTitle] = useState(classroom?.classroomName || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmitSyllabus = async (e) => {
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

      // Use classroom deployment endpoint if classroom id is present
      const uploadUrl = classroom?._id ? `/classroom/${classroom._id}/syllabus` : '/syllabus/upload';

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
              <h2 className="font-extrabold text-slate-900 text-lg">Syllabus Submission</h2>
              <p className="text-xs text-slate-500">Upload and submit your curriculum syllabus for AI decomposition</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-xl text-slate-400 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmitSyllabus} className="space-y-4">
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

          {/* Toggle File vs Text */}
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
              <div>
                <label className="cursor-pointer font-bold text-xs text-violet-600 hover:text-violet-700">
                  <span>Browse syllabus file</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.webp"
                    onChange={e => setFile(e.target.files[0])}
                    className="hidden"
                  />
                </label>
                <p className="text-[11px] text-slate-400 mt-0.5">PDF, DOC, DOCX, TXT, or Image (up to 25MB)</p>
              </div>
              {file && (
                <div className="p-2 rounded-xl bg-violet-100/70 border border-violet-200 text-xs font-semibold text-violet-900 flex items-center justify-between">
                  <span className="truncate">{file.name}</span>
                  <button type="button" onClick={() => setFile(null)} className="text-violet-700 hover:text-violet-900">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Paste Syllabus Content</label>
              <textarea
                rows={5}
                value={syllabusText}
                onChange={e => setSyllabusText(e.target.value)}
                placeholder="Paste course outline, units, topics, chapters, and reference books..."
                className="w-full p-3 rounded-2xl border border-slate-200 text-xs focus:ring-2 focus:ring-violet-400 focus:outline-none leading-relaxed"
              />
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || (mode === 'file' && !file) || (mode === 'text' && !syllabusText.trim())}
              className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-violet-600/20 disabled:opacity-50"
            >
              {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              {loading ? 'Processing…' : 'Submit Syllabus'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CreateClassroomModal({ onClose, onCreate }) {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('Computer Science & Engineering');
  const [targetClass, setTargetClass] = useState('MCA');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async () => {
    if (!name.trim()) return;
    setLoading(true);
    try {
      const res = await axiosClient.post('/classroom/create', {
        classroomName: name.trim(),
        subject,
        targetClass
      });
      onCreate(res.data?.classroom);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create classroom');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6">
        <h2 className="font-bold text-slate-800 text-lg mb-1">Create Virtual Classroom</h2>
        <p className="text-xs text-slate-500 mb-4">Set up a space to broadcast syllabi, monitor progress, and share materials.</p>

        <div className="space-y-3 mb-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Classroom Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. MCA Batch 2026 - Systems Core"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 font-semibold"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Target Class</label>
            <select
              value={targetClass}
              onChange={e => setTargetClass(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
            >
              <option value="MCA">MCA</option>
              <option value="BCA">BCA</option>
              <option value="B.TECH">B.TECH</option>
              <option value="M.TECH">M.TECH</option>
              <option value="B.SC CS">B.SC CS</option>
              <option value="M.SC IT">M.SC IT</option>
              <option value="MBA">MBA</option>
              <option value="Diploma">Diploma</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Subject Discipline</label>
            <input
              type="text"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="e.g. Algorithms & Networks"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
        </div>

        {error && <p className="text-red-600 text-xs mb-3 font-semibold">{error}</p>}

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={loading || !name.trim()}
            className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating…' : 'Create Classroom'}
          </button>
        </div>
      </div>
    </div>
  );
}

function UploadMaterialModal({ classroomId, onClose, onUploaded }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subject, setSubject] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !title.trim()) {
      setError('Please select a file and provide a title.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('material', file);
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('subject', subject.trim());

      await axiosClient.post(`/classroom/${classroomId}/upload-material`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      onUploaded();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to upload material.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-lg">Upload Study Material</h2>
              <p className="text-xs text-slate-500">Files will be shared with all classroom students</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-xl text-slate-400 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleUpload} className="space-y-3.5">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Select File (PDF, DOCX, PPT, Image)</label>
            <input
              type="file"
              onChange={e => {
                const f = e.target.files[0];
                setFile(f);
                if (f && !title) setTitle(f.name.replace(/\.[^/.]+$/, ''));
              }}
              className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-amber-100 file:text-amber-800 hover:file:bg-amber-200 cursor-pointer"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Material Title *</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Unit 3 - Operating Systems Memory Management"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Subject / Domain</label>
            <input
              type="text"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="e.g. Operating Systems"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Brief Description / Instructions</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Notes, reading instructions, or assignment context..."
              rows={2}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
            />
          </div>

          {error && <p className="text-xs text-rose-600 font-semibold">{error}</p>}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !file || !title.trim()}
              className="flex-1 py-2.5 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              {loading ? 'Uploading…' : 'Upload & Notify Class'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ClassroomPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { classroom, fetchClassroom, materials, homework, fetchMaterials } = useClassroomStore();
  const [classesList, setClassesList] = useState([]);
  const [activeClassIdx, setActiveClassIdx] = useState(0);
  const [showJoin, setShowJoin] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [viewingHw, setViewingHw] = useState(null);
  const [showUploadHomeworkModal, setShowUploadHomeworkModal] = useState(false);
  const [showSyllabusModal, setShowSyllabusModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [directCode, setDirectCode] = useState('');
  const [directJoinLoading, setDirectJoinLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'chat'

  // Classroom chat state
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [isAnnouncement, setIsAnnouncement] = useState(false);
  const [sendingMsg, setSendingMsg] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');
  const chatBottomRef = useRef(null);

  const isTeacher = user?.role === 'educator' || user?.role?.toLowerCase() === 'teacher';

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4500);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      await fetchClassroom();
      const myRes = await axiosClient.get('/classroom/my-classrooms');
      const list = myRes.data?.classrooms || [];
      setClassesList(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const activeClass = classesList[activeClassIdx] || classroom || classesList[0] || {};
  const currentClassId = activeClass._id;

  // Fetch chat messages
  const fetchMessages = async (showSpinner = false) => {
    if (!currentClassId) return;
    if (showSpinner) setChatLoading(true);
    try {
      const res = await axiosClient.get(`/classroom/${currentClassId}/messages`);
      setMessages(res.data?.messages || []);
      setChatError('');
    } catch (err) {
      if (err.response?.status !== 404 && err.response?.status !== 403) {
        setChatError('Failed to load chat messages.');
      }
    } finally {
      if (showSpinner) setChatLoading(false);
    }
  };

  useEffect(() => {
    if (currentClassId) {
      fetchMessages(true);
      const interval = setInterval(() => {
        fetchMessages(false);
      }, 6000);
      return () => clearInterval(interval);
    }
  }, [currentClassId]);

  useEffect(() => {
    if (activeTab === 'chat') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeTab]);

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    if (!messageInput.trim() || sendingMsg || !currentClassId) return;

    setSendingMsg(true);
    try {
      const res = await axiosClient.post(`/classroom/${currentClassId}/messages`, {
        content: messageInput.trim(),
        messageType: isTeacher && isAnnouncement ? 'ANNOUNCEMENT' : 'CHAT'
      });
      setMessages(prev => [...prev, res.data.message]);
      setMessageInput('');
      setIsAnnouncement(false);
      setTimeout(() => chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    } catch (err) {
      setChatError(err.response?.data?.error || 'Failed to send message.');
    } finally {
      setSendingMsg(false);
    }
  };

  const handleDirectJoin = async (e) => {
    e?.preventDefault();
    if (!directCode.trim()) return;
    setDirectJoinLoading(true);
    try {
      await axiosClient.post('/auth/join-classroom', { joinCode: directCode.trim().toUpperCase() });
      showToast(`Successfully enrolled into classroom!`);
      setDirectCode('');
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.error || 'Invalid code or failed to join class.');
    } finally {
      setDirectJoinLoading(false);
    }
  };

  const handleTogglePin = async (classId, e) => {
    e?.stopPropagation();
    try {
      const res = await axiosClient.patch(`/classroom/${classId}/pin`);
      const newPin = res.data?.isPinned;
      setClassesList(prev => {
        const next = prev.map(c => c._id === classId ? { ...c, isPinned: newPin } : c);
        return [...next].sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));
      });
      showToast(newPin ? '📌 Classroom pinned to top of list!' : 'Classroom unpinned.');
    } catch (err) {
      console.error(err);
      showToast('Failed to update pin status.');
    }
  };

  const handleDownloadHw = (hw) => {
    const questionsText = hw.questions && Array.isArray(hw.questions) && hw.questions.length > 0
      ? hw.questions.map((q, idx) => `${idx + 1}. ${q}`).join('\n')
      : '1. Provide the formal definitions, underlying principles, and architecture relevant to this topic.\n2. Analyze comparative performance benchmarks and typical time/space complexities.\n3. Implement a complete working code example or pseudocode showing the algorithm in practice.\n4. List three real-world industrial application scenarios and potential bottleneck pitfalls.';

    const content = `PREPTALK AI STUDY PLANNER - HOMEWORK ASSIGNMENT\n================================================\nTitle: ${hw.title}\nClass: ${activeClass.targetClass || 'MCA'}\nSubject: ${activeClass.subject || 'Core Studies'}\nDue Date: ${hw.dueDate ? new Date(hw.dueDate).toLocaleDateString() : (hw.meta || 'Upcoming')}\nMax Marks: 100\n\nINSTRUCTIONS:\n${hw.instructions || hw.description || 'Complete the assigned theoretical questions and practical problem set in your personal study notebook.'}\n\nQUESTIONS / PROBLEMS:\n${questionsText}\n\n---\nAssigned for classroom review and study plan tracking.`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${hw.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_assignment.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded assignment questions: ${hw.title}`);
  };

  const copyCodeOnly = (code) => {
    if (!code) return;
    const textToCopy = `Class: ${activeClass.targetClass || 'MCA'}\nNotification Code: ${code}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    showToast(`Notification Code & Class copied to clipboard!`);
    setTimeout(() => setCopied(false), 2000);
  };

  // Real materials from current active class
  const classMaterials = activeClass.materials && activeClass.materials.length > 0
    ? activeClass.materials
    : (materials && materials.length > 0 ? materials : []);

  if (loading) {
    return (
      <div className="p-6 space-y-4 max-w-7xl mx-auto">
        <div className="h-10 w-48 rounded-xl bg-slate-200 animate-pulse" />
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-3 h-96 rounded-3xl bg-slate-200 animate-pulse" />
          <div className="lg:col-span-5 h-96 rounded-3xl bg-slate-200 animate-pulse" />
          <div className="lg:col-span-4 h-96 rounded-3xl bg-slate-200 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-700 animate-in slide-in-from-bottom duration-200 text-xs font-semibold">
          <Bell className="w-4 h-4 text-amber-400 flex-shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {showJoin && (
        <JoinClassroomModal
          onClose={() => setShowJoin(false)}
          onJoined={() => { setShowJoin(false); loadAll(); showToast('Enrolled into classroom!'); }}
        />
      )}
      {showCreate && (
        <CreateClassroomModal
          onClose={() => setShowCreate(false)}
          onCreate={() => { setShowCreate(false); loadAll(); showToast('Classroom created successfully!'); }}
        />
      )}
      {showShareModal && (
        <ShareCodeModal
          classroom={activeClass}
          onClose={() => setShowShareModal(false)}
        />
      )}
      {viewingHw && (
        <ViewHomeworkModal
          hw={viewingHw}
          onClose={() => setViewingHw(null)}
        />
      )}
      {showUploadHomeworkModal && (
        <TeacherUploadHomeworkModal
          classroomId={currentClassId}
          onClose={() => setShowUploadHomeworkModal(false)}
          onUploaded={() => {
            setShowUploadHomeworkModal(false);
            loadAll();
            fetchMessages(false);
            showToast('Homework assignment posted to classroom!');
          }}
        />
      )}
      {showSyllabusModal && (
        <ClassroomSyllabusSubmissionModal
          classroom={activeClass}
          onClose={() => setShowSyllabusModal(false)}
          onSubmitted={() => {
            setShowSyllabusModal(false);
            loadAll();
            showToast('Syllabus submitted and processed successfully!');
          }}
        />
      )}
      {showUploadModal && (
        <UploadMaterialModal
          classroomId={currentClassId}
          onClose={() => setShowUploadModal(false)}
          onUploaded={() => {
            setShowUploadModal(false);
            loadAll();
            fetchMessages(false);
            showToast('Study material shared with classroom!');
          }}
        />
      )}

      {/* Top Header Controls */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-500" />
            Classroom & Course Workspace
          </h1>
          <p className="text-slate-500 text-sm">
            {isTeacher ? 'Manage your classrooms, rosters, group discussions, and learning materials' : 'Enrolled classrooms, shared course materials, and group discussions'}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Direct Code Join Input for students */}
          {!isTeacher && (
            <form onSubmit={handleDirectJoin} className="flex items-center gap-1.5 bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
              <input
                type="text"
                value={directCode}
                onChange={e => setDirectCode(e.target.value.toUpperCase())}
                placeholder="Code (e.g. PREP-XXXX)"
                className="px-3 py-1.5 text-xs font-mono font-bold tracking-wider text-slate-800 focus:outline-none w-36 uppercase"
              />
              <button
                type="submit"
                disabled={directJoinLoading || !directCode.trim()}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-colors disabled:opacity-50"
              >
                {directJoinLoading ? '...' : 'Join Class'}
              </button>
            </form>
          )}

          {isTeacher ? (
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-600/20"
            >
              <Plus className="w-4 h-4" /> Create Class
            </button>
          ) : (
            <button
              onClick={() => setShowJoin(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 text-white font-semibold text-sm hover:bg-slate-900 transition-colors shadow-sm"
            >
              <Hash className="w-4 h-4 text-amber-400" /> Enter Code Modal
            </button>
          )}
        </div>
      </div>

      {/* THREE-COLUMN CLASSROOM ARCHITECTURE */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* PANEL 1: My Classes List */}
        <div className="lg:col-span-3 bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between text-slate-800 font-bold text-lg">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-pink-100 flex items-center justify-center text-pink-600">
                <Bookmark className="w-4 h-4 fill-current" />
              </div>
              <span>My Classes</span>
            </div>
            {isTeacher && (
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">PIN/UNPIN</span>
            )}
          </div>

          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            TODAY — {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </p>

          <div className="space-y-2">
            {classesList.length === 0 ? (
              <div className="p-4 text-center text-slate-400 text-xs rounded-2xl bg-slate-50 border border-dashed border-slate-200">
                No classrooms enrolled yet. Click {isTeacher ? '"Create Class"' : '"Join Class"'} to begin.
              </div>
            ) : (
              classesList.map((cls, idx) => {
                const isActive = activeClassIdx === idx;
                const colorBar = cls.colorBar || (idx % 2 === 0 ? 'bg-amber-400' : 'bg-purple-500');

                return (
                  <div
                    key={cls._id || idx}
                    onClick={() => setActiveClassIdx(idx)}
                    className={`w-full text-left p-3.5 rounded-2xl transition-all relative overflow-hidden flex items-center justify-between cursor-pointer ${
                      isActive
                        ? 'bg-amber-50/70 border border-amber-200/80 shadow-sm'
                        : 'hover:bg-slate-50 border border-transparent'
                    }`}
                  >
                    <span className={`absolute left-0 top-2 bottom-2 w-1.5 rounded-r-full ${colorBar}`} />
                    <div className="pl-3 min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="font-bold text-slate-800 text-sm truncate">{cls.classroomName}</p>
                        {cls.targetClass && (
                          <span className="px-1.5 py-0.5 rounded-md bg-indigo-100 text-indigo-800 text-[10px] font-extrabold">
                            {cls.targetClass}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{cls.subject || 'Core Curriculum'}</p>
                    </div>

                    <div className="flex items-center gap-1">
                      {isTeacher && (
                        <button
                          type="button"
                          onClick={(e) => handleTogglePin(cls._id, e)}
                          title={cls.isPinned ? 'Unpin classroom' : 'Pin classroom to top'}
                          className={`p-1.5 rounded-lg hover:bg-slate-200/70 transition-colors ${
                            cls.isPinned ? 'text-amber-500' : 'text-slate-300 hover:text-slate-600'
                          }`}
                        >
                          <Pin className={`w-3.5 h-3.5 ${cls.isPinned ? 'fill-amber-500' : ''}`} />
                        </button>
                      )}
                      <ChevronRight className={`w-4 h-4 text-slate-400 ${isActive ? 'rotate-90 text-amber-600' : ''}`} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* PANEL 2: Selected Class Details OR Group Chat */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5 overflow-hidden">
          {/* Tabs for Panel 2: Overview vs Group Chat */}
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'overview'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" /> Overview & Syllabus
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 relative ${
                activeTab === 'chat'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" /> Classroom Chat
              {messages.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
              )}
            </button>
          </div>

          {activeTab === 'overview' ? (
            <div className="space-y-5">
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h2 className="text-2xl font-black text-amber-500 tracking-tight">
                    {activeClass.classroomName || 'Class Details'}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-extrabold text-xs">
                    🎓 Class: {activeClass.targetClass || 'MCA'}
                  </span>
                  {activeClass.isPinned && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500 text-white font-bold text-[10px]">
                      <Pin className="w-3 h-3 fill-white" /> Pinned
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-slate-600 text-xs font-medium mt-1">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Subject: {activeClass.subject || 'Core Curriculum'}</span>
                </div>
              </div>

              {/* Student Avatars list */}
              <div className="flex items-center gap-1.5 pt-1">
                {['👨‍🎓', '👩‍🎓', '🧑‍🎓', '👩‍💻', '👨‍🏫'].map((emoji, i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-sm shadow-sm"
                  >
                    {emoji}
                  </div>
                ))}
                <span className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center border-2 border-white shadow-sm">
                  {activeClass.studentIds ? activeClass.studentIds.length : '+5'} Enrolled
                </span>
              </div>

              {/* Description */}
              <p className="text-slate-600 text-sm leading-relaxed">
                {activeClass.description ||
                  'Lessons will focus on improving core concepts, problem-solving techniques, and collaborative doubt clearance.'}
              </p>

              {/* Dedicated Syllabus Submission Section */}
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
                      Upload and submit course syllabi (PDF, DOCX, TXT) to automatically parse modules, topics, and structured study plans.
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
                    onClick={() => navigate('/syllabus')}
                    className="px-3 py-2 rounded-xl bg-white border border-violet-200 text-violet-700 hover:bg-violet-50 text-xs font-bold transition-colors whitespace-nowrap shadow-xs"
                    title="Open Full Syllabus Planner"
                  >
                    View Planner
                  </button>
                </div>
              </div>

              {/* Class Syllabus Textbooks */}
              <div>
                <p className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
                  Class Syllabus Textbooks
                </p>
                <div className="flex gap-3">
                  <div className="w-20 h-24 rounded-2xl bg-gradient-to-br from-teal-300 to-emerald-400 p-2 text-white flex flex-col justify-between shadow-md relative overflow-hidden">
                    <span className="text-xs font-bold bg-white/30 px-1.5 py-0.5 rounded-md w-fit">A</span>
                    <span className="text-[10px] font-extrabold leading-tight">Algorithms Core</span>
                  </div>
                  <div className="w-20 h-24 rounded-2xl bg-gradient-to-br from-amber-300 to-yellow-400 p-2 text-slate-900 flex flex-col justify-between shadow-md relative overflow-hidden">
                    <span className="text-xs font-bold bg-black/15 px-1.5 py-0.5 rounded-md w-fit">B</span>
                    <span className="text-[10px] font-extrabold leading-tight">Networks Guide</span>
                  </div>
                </div>
              </div>

              {/* Share Code and Notification Code - strictly displays Class & Notification Code */}
              {activeClass.joinCode && (
                <div className="p-3.5 bg-slate-900 text-white rounded-2xl flex items-center justify-between border border-slate-800">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Class: {activeClass.targetClass || 'MCA'}
                    </span>
                    <p className="text-sm font-black text-indigo-400 font-mono tracking-wider">
                      Notification Code: {activeClass.joinCode}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => copyCodeOnly(activeClass.joinCode)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors"
                      title="Copy Class & Notification Code"
                    >
                      {copied ? <CheckCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      onClick={() => setShowShareModal(true)}
                      className="p-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
                      title="Open Share Code Modal"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 flex-wrap">
                <button
                  onClick={() => setActiveTab('chat')}
                  className="flex-1 min-w-[130px] py-3 px-4 rounded-2xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 transition-all shadow-md shadow-indigo-600/20 text-center flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" /> Group Chat
                </button>

                <button
                  onClick={() => setShowSyllabusModal(true)}
                  className="py-3 px-4 rounded-2xl bg-violet-600 text-white font-bold text-xs hover:bg-violet-700 transition-all shadow-md shadow-violet-600/20 text-center flex items-center gap-1.5"
                  title="Upload and submit syllabus for this classroom"
                >
                  <Upload className="w-4 h-4" /> Syllabus Submission
                </button>

                {isTeacher && (
                  <>
                    <button
                      onClick={() => setShowUploadHomeworkModal(true)}
                      className="py-3 px-4 rounded-2xl bg-sky-600 text-white font-bold text-xs hover:bg-sky-700 transition-all shadow-md shadow-sky-600/20 text-center flex items-center gap-1.5"
                      title="Upload homework assignments or questions"
                    >
                      <Plus className="w-4 h-4" /> Post Homework
                    </button>

                    <button
                      onClick={() => setShowUploadModal(true)}
                      className="py-3 px-4 rounded-2xl bg-amber-500 text-white font-bold text-xs hover:bg-amber-600 transition-all shadow-md shadow-amber-500/20 text-center flex items-center gap-1.5"
                    >
                      <Upload className="w-4 h-4" /> Share Material
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            /* GROUP CHAT & ANNOUNCEMENTS */
            <div className="flex flex-col h-[500px]">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold text-slate-700">Live Classroom Room</span>
                </div>
                <span className="text-[11px] text-slate-400">Updates every 6s</span>
              </div>

              {/* Message scroll list */}
              <div className="flex-1 overflow-y-auto py-3 space-y-3 pr-1">
                {chatLoading ? (
                  <div className="text-center py-10 text-slate-400 text-xs flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-indigo-500" /> Loading messages...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-xs bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-4">
                    <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-semibold text-slate-600">No messages in this classroom yet.</p>
                    <p className="text-slate-400 mt-1">Start a conversation or ask your educator a question!</p>
                  </div>
                ) : (
                  messages.map((msg, i) => {
                    const isMe = msg.senderId === user?._id;
                    const isEdu = msg.senderRole === 'educator';
                    const isAnnounce = msg.messageType === 'ANNOUNCEMENT';

                    return (
                      <div
                        key={msg._id || i}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        {isAnnounce ? (
                          <div className="w-full my-1.5 p-3 rounded-2xl bg-amber-50 border border-amber-200 shadow-sm space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-extrabold text-amber-900 flex items-center gap-1.5">
                                <Megaphone className="w-3.5 h-3.5 text-amber-600" /> Announcement by {msg.senderName}
                              </span>
                              <span className="text-[10px] text-amber-600 font-medium">
                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-xs text-amber-950 font-medium leading-relaxed">{msg.content}</p>
                          </div>
                        ) : (
                          <div className={`max-w-[85%] rounded-2xl p-3 shadow-sm ${
                            isMe
                              ? 'bg-indigo-600 text-white rounded-br-sm'
                              : isEdu
                              ? 'bg-amber-50 border border-amber-200 text-slate-900 rounded-bl-sm'
                              : 'bg-slate-100 text-slate-800 rounded-bl-sm'
                          }`}>
                            <div className="flex items-center justify-between gap-3 text-[10px] opacity-75 mb-1 font-semibold">
                              <span>
                                {msg.senderName} {isEdu && '🎓 (Educator)'}
                              </span>
                              <span>
                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-xs leading-relaxed whitespace-pre-wrap">{msg.content}</p>

                            {msg.attachment?.url && (
                              <a
                                href={msg.attachment.url}
                                target="_blank"
                                rel="noreferrer"
                                download
                                className={`mt-2 p-2 rounded-xl flex items-center gap-2 text-xs font-semibold ${
                                  isMe ? 'bg-white/20 text-white' : 'bg-white border border-slate-200 text-indigo-700'
                                }`}
                              >
                                <File className="w-3.5 h-3.5" />
                                <span className="truncate flex-1">{msg.attachment.name || 'Download Attachment'}</span>
                                <Download className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
                <div ref={chatBottomRef} />
              </div>

              {chatError && <p className="text-xs text-rose-600 font-semibold mb-1">{chatError}</p>}

              {/* Chat Input form */}
              <form onSubmit={handleSendMessage} className="pt-2 border-t border-slate-100 space-y-2">
                {isTeacher && (
                  <div className="flex items-center justify-between px-1">
                    <label className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isAnnouncement}
                        onChange={e => setIsAnnouncement(e.target.checked)}
                        className="rounded text-amber-500 focus:ring-amber-400"
                      />
                      <span>Post as Official Announcement 📢</span>
                    </label>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={messageInput}
                    onChange={e => setMessageInput(e.target.value)}
                    placeholder={
                      isAnnouncement
                        ? "Broadcast an announcement to all students..."
                        : "Type message in classroom chat..."
                    }
                    className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  />
                  <button
                    type="submit"
                    disabled={sendingMsg || !messageInput.trim()}
                    className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 transition-colors disabled:opacity-50 flex-shrink-0"
                  >
                    {sendingMsg ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* PANEL 3: Materials & Homework */}
        <div className="lg:col-span-4 space-y-6">
          {/* Materials Box */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600">
                  <Folder className="w-4 h-4 fill-current" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Study Materials</h3>
              </div>

              {isTeacher && (
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="px-2.5 py-1 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 text-xs font-bold flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Upload
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {classMaterials.length === 0 ? (
                <div className="p-4 text-center text-slate-400 text-xs bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  No learning materials uploaded yet.
                </div>
              ) : (
                classMaterials.map((m, i) => {
                  const downloadHref = m.downloadUrl || m.fileUrl || '#';

                  return (
                    <div
                      key={m._id || m.id || i}
                      className="flex items-center justify-between p-2.5 rounded-2xl hover:bg-slate-50 transition-colors group border border-slate-100"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 font-bold text-xs flex items-center justify-center flex-shrink-0">
                          {m.fileType || 'DOC'}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 truncate">{m.title}</p>
                          <p className="text-[11px] text-slate-400 truncate">
                            {m.description || (m.uploadedAt ? new Date(m.uploadedAt).toLocaleDateString() : 'Ready to open')}
                          </p>
                        </div>
                      </div>

                      {downloadHref !== '#' ? (
                        <a
                          href={downloadHref}
                          target="_blank"
                          rel="noreferrer"
                          download={m.fileName || true}
                          className="p-2 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                          title="Download study material"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      ) : (
                        <button
                          onClick={() => showToast(`Opening ${m.title}`)}
                          className="p-2 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                        >
                          <CheckCircle className="w-4 h-4 text-emerald-500" />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Homework Box - Teachers upload homework/questions; Students view questions only */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-sky-100 flex items-center justify-center text-sky-600">
                  <FileText className="w-4 h-4 fill-current" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Homework & Questions</h3>
              </div>
              <div className="flex items-center gap-2">
                {isTeacher && (
                  <button
                    onClick={() => setShowUploadHomeworkModal(true)}
                    className="px-2.5 py-1 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 text-xs font-bold flex items-center gap-1 transition-colors"
                    title="Upload homework assignment or questions"
                  >
                    <Plus className="w-3.5 h-3.5" /> Post Homework
                  </button>
                )}
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {homework.length} ASSIGNED
                </span>
              </div>
            </div>

            <div className="space-y-3">
              {(homework && homework.length > 0 ? homework : [
                {
                  id: 'h1',
                  title: 'Data Structures Problem Set 4: Red-Black Trees',
                  meta: 'Due Friday',
                  questions: [
                    'Implement red-black tree insertion balance algorithm with color flipping.',
                    'Derive time complexity bounds for left and right rotations.'
                  ]
                },
                {
                  id: 'h2',
                  title: 'Process Scheduling Analysis & Gantt Charts',
                  meta: 'Due Monday',
                  questions: [
                    'Calculate turnaround and waiting times for Shortest Remaining Time First (SRTF).',
                    'Simulate a multi-level feedback queue scheduling algorithm.'
                  ]
                }
              ]).map((hw, i) => {
                const hwId = hw._id || hw.id || i;
                const questionsCount = hw.questions?.length || (hw.content ? 1 : 0);

                return (
                  <div
                    key={hwId}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 hover:border-indigo-200 transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-800 leading-snug">{hw.title}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {hw.dueDate ? `Due: ${new Date(hw.dueDate).toLocaleDateString()}` : (hw.meta || 'Assigned by Educator')}
                        </p>
                      </div>

                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-extrabold flex-shrink-0">
                        {questionsCount > 0 ? `${questionsCount} Questions` : 'Questions Available'}
                      </span>
                    </div>

                    {/* Action buttons: Download & View Questions strictly.
                        CRITICAL: Students must NOT have any file upload or homework submission functionality/buttons */}
                    <div className="flex items-center gap-2 pt-1 border-t border-slate-200/60">
                      <button
                        onClick={() => handleDownloadHw(hw)}
                        className="flex-1 py-1.5 px-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1 transition-colors shadow-2xs"
                        title="Download assignment attachment or questions"
                      >
                        <Download className="w-3 h-3 text-slate-500" />
                        Download
                      </button>

                      <button
                        onClick={() => setViewingHw(hw)}
                        className="flex-1 py-1.5 px-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold flex items-center justify-center gap-1 transition-colors shadow-2xs"
                        title="View homework questions"
                      >
                        <Eye className="w-3 h-3" />
                        View Questions
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

