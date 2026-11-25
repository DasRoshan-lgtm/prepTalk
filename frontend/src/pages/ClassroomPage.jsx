import React, { useEffect, useState, useRef } from 'react';
import {
  Users, Plus, Copy, CheckCheck, BookOpen, Hash,
  Download, ChevronRight, FileText, Folder,
  Bookmark, CheckCircle, RefreshCw, Sparkles,
  MessageSquare, Send, AlertCircle, Megaphone,
  File, X, Pin, Eye, Share2, Bell, Upload, GraduationCap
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs px-4">
      <div className="w-full max-w-sm bg-white rounded-xl shadow-2xl p-6 border border-stone-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-stone-100 flex items-center justify-center text-orange-600 border border-stone-200">
            <Hash className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-stone-900 text-base">Join Classroom</h2>
            <p className="text-xs text-stone-500">Enter your educator's join code</p>
          </div>
        </div>

        <input
          type="text"
          value={code}
          onChange={e => setCode(e.target.value.toUpperCase())}
          placeholder="PREP-XXXX"
          maxLength={10}
          className="w-full px-4 py-2.5 rounded-lg border border-stone-300 text-stone-900 text-center text-xl font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-orange-500 mb-3 bg-white uppercase font-mono"
        />

        {error && <p className="text-rose-600 text-xs mb-3 font-semibold">{error}</p>}

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-lg border border-stone-300 text-stone-700 font-semibold text-xs hover:bg-stone-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleJoin}
            disabled={loading || !code.trim()}
            className="flex-1 py-2 rounded-lg bg-orange-600 text-white font-semibold text-xs hover:bg-orange-700 transition-colors disabled:opacity-50 shadow-xs"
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 backdrop-blur-xs px-4">
      <div className="w-full max-w-sm bg-stone-950 text-white rounded-xl shadow-2xl p-6 border border-stone-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-md bg-stone-900 text-orange-500 border border-stone-800">
              <Share2 className="w-4 h-4" />
            </span>
            <h2 className="font-bold text-white text-base">Class Notification Code</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-md text-stone-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-stone-400">
          Share this notification code with students to join this specific curriculum stream.
        </p>

        <div className="p-4 bg-stone-900 rounded-lg border border-stone-800 text-center space-y-3">
          <div>
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-0.5">Assigned Class</span>
            <span className="text-lg font-bold text-white tracking-wide">{targetClass}</span>
          </div>
          <div className="pt-2 border-t border-stone-800">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-0.5">Notification Code</span>
            <span className="text-2xl font-bold text-orange-500 font-mono tracking-widest">{notificationCode}</span>
          </div>
        </div>

        <button
          onClick={handleCopy}
          className="w-full py-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-sm"
        >
          {copied ? <CheckCheck className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Copied to Clipboard' : 'Copy Code & Class'}
        </button>
      </div>
    </div>
  );
}

function ViewHomeworkModal({ hw, onClose }) {
  const questionsList = hw.questions && Array.isArray(hw.questions) && hw.questions.length > 0
    ? hw.questions
    : [
        '1. Provide formal definitions, underlying principles, and architecture relevant to this topic.',
        '2. Analyze comparative performance benchmarks and time/space complexities.',
        '3. Implement a complete working code example or pseudocode showing the algorithm in practice.',
        '4. List three real-world industrial application scenarios and potential bottleneck pitfalls.'
      ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs px-4">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-2xl p-6 border border-stone-200 space-y-4 max-h-[85vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-100 text-stone-800 uppercase tracking-wider border border-stone-200">
              Assignment Questions View
            </span>
            <h2 className="font-bold text-stone-900 text-base mt-1">{hw.title}</h2>
            <p className="text-xs text-stone-500 mt-0.5">
              {hw.dueDate ? `Due Date: ${new Date(hw.dueDate).toLocaleDateString()}` : (hw.meta || 'Assigned')} · Max Marks: 100
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded-md text-stone-400 hover:text-stone-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2.5">
          <p className="font-bold text-stone-900 text-xs uppercase tracking-wider">Assigned Questions & Problems:</p>
          <div className="space-y-2">
            {questionsList.map((q, idx) => (
              <div key={idx} className="p-2.5 bg-white rounded-lg border border-stone-200 text-xs text-stone-800 leading-relaxed font-medium">
                {q}
              </div>
            ))}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5 text-xs text-stone-700">
          <p className="font-bold text-stone-900">Task Overview & Instructions:</p>
          <p className="leading-relaxed text-stone-600">
            {hw.instructions || hw.description || 'Complete the assigned problem set according to syllabus guidelines. Prepare your solutions in your personal study notebook for review.'}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100">
          <p className="text-[11px] text-stone-400 italic">Questions view only</p>
          <button
            onClick={onClose}
            className="py-2 px-5 rounded-lg bg-stone-900 hover:bg-black text-white font-semibold text-xs transition-colors"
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs px-4">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-2xl p-6 border border-stone-200 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-stone-100 flex items-center justify-center text-orange-600 border border-stone-200">
              <FileText className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="font-bold text-stone-900 text-base">Upload Homework Assignment</h2>
              <p className="text-xs text-stone-500">Post assignment questions and problem sets for your classroom</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-md text-stone-400 hover:text-stone-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handlePostHomework} className="space-y-3.5">
          <div>
            <label className="text-xs font-bold text-stone-700 block mb-1">Assignment Title *</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Distributed Systems Problem Set 3: Consensus"
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-stone-900 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 font-semibold bg-white"
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold text-stone-700 block mb-1">Homework Questions / Problem Statement *</label>
            <textarea
              rows={4}
              value={questionsText}
              onChange={e => setQuestionsText(e.target.value)}
              placeholder="1. Define the consensus problem in asynchronous systems.&#10;2. Analyze state machine replication under leader election failure."
              className="w-full p-3 rounded-lg border border-stone-300 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none leading-relaxed font-mono bg-white text-stone-900"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-stone-700 block mb-1">General Instructions (Optional)</label>
            <textarea
              rows={2}
              value={instructions}
              onChange={e => setInstructions(e.target.value)}
              placeholder="e.g. Reference Chapter 5 of the textbook. Show all derivation steps."
              className="w-full p-2.5 rounded-lg border border-stone-300 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none bg-white text-stone-900"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">Due Date (Optional)</label>
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none bg-white text-stone-800"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">Attach Question File (Optional)</label>
              <input
                type="file"
                onChange={e => setFile(e.target.files[0])}
                className="w-full text-xs text-stone-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-[11px] file:font-semibold file:bg-stone-100 file:text-stone-800 hover:file:bg-stone-200 cursor-pointer"
              />
            </div>
          </div>

          {error && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg border border-stone-300 text-stone-700 font-semibold text-xs hover:bg-stone-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !title.trim()}
              className="flex-1 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs disabled:opacity-50"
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs px-4">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-2xl p-6 border border-stone-200 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-stone-100 flex items-center justify-center text-orange-600 border border-stone-200">
              <BookOpen className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="font-bold text-stone-900 text-base">Syllabus Submission</h2>
              <p className="text-xs text-stone-500">Upload and submit your curriculum syllabus for AI decomposition</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-md text-stone-400 hover:text-stone-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmitSyllabus} className="space-y-3.5">
          <div>
            <label className="text-xs font-bold text-stone-700 block mb-1">Course / Curriculum Title</label>
            <input
              type="text"
              value={courseTitle}
              onChange={e => setCourseTitle(e.target.value)}
              placeholder="e.g. Distributed Systems & Algorithms"
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-stone-900 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 font-semibold bg-white"
            />
          </div>

          {/* Toggle File vs Text */}
          <div className="flex rounded-lg bg-stone-100 p-1 text-xs font-semibold border border-stone-200">
            <button
              type="button"
              onClick={() => setMode('file')}
              className={`flex-1 py-1.5 rounded-md transition-all ${mode === 'file' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'}`}
            >
              Upload Document File
            </button>
            <button
              type="button"
              onClick={() => setMode('text')}
              className={`flex-1 py-1.5 rounded-md transition-all ${mode === 'text' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'}`}
            >
              Paste Text / Markdown
            </button>
          </div>

          {mode === 'file' ? (
            <div className="p-4 rounded-xl border-2 border-dashed border-stone-300 hover:border-orange-500 transition-colors text-center space-y-2 bg-stone-50/50">
              <Upload className="w-7 h-7 text-orange-600 mx-auto" />
              <div>
                <label className="cursor-pointer font-semibold text-xs text-orange-600 hover:text-orange-700">
                  <span>Browse syllabus file</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.webp"
                    onChange={e => setFile(e.target.files[0])}
                    className="hidden"
                  />
                </label>
                <p className="text-[11px] text-stone-400 mt-0.5">PDF, DOC, DOCX, TXT, or Image (up to 25MB)</p>
              </div>
              {file && (
                <div className="p-2 rounded-md bg-stone-100 border border-stone-200 text-xs font-semibold text-stone-900 flex items-center justify-between">
                  <span className="truncate">{file.name}</span>
                  <button type="button" onClick={() => setFile(null)} className="text-stone-500 hover:text-stone-800">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">Paste Syllabus Content</label>
              <textarea
                rows={5}
                value={syllabusText}
                onChange={e => setSyllabusText(e.target.value)}
                placeholder="Paste course outline, units, topics, chapters, and reference books..."
                className="w-full p-2.5 rounded-lg border border-stone-300 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none leading-relaxed bg-white text-stone-900 font-mono"
              />
            </div>
          )}

          {error && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg border border-stone-300 text-stone-700 font-semibold text-xs hover:bg-stone-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || (mode === 'file' && !file) || (mode === 'text' && !syllabusText.trim())}
              className="flex-1 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs disabled:opacity-50"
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-2xl p-6 border border-stone-200">
        <h2 className="font-bold text-stone-900 text-base mb-1">Create Virtual Classroom</h2>
        <p className="text-xs text-stone-500 mb-4">Set up a space to broadcast syllabi, monitor progress, and share materials.</p>

        <div className="space-y-3 mb-4">
          <div>
            <label className="text-xs font-semibold text-stone-700 mb-1 block">Classroom Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. MCA Batch 2026 - Systems Core"
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-stone-900 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 font-semibold bg-white"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-stone-700 mb-1 block">Target Class</label>
            <select
              value={targetClass}
              onChange={e => setTargetClass(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-stone-900 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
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
            <label className="text-xs font-semibold text-stone-700 mb-1 block">Subject Discipline</label>
            <input
              type="text"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="e.g. Algorithms & Networks"
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-stone-900 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
            />
          </div>
        </div>

        {error && <p className="text-rose-600 text-xs mb-3 font-semibold">{error}</p>}

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-lg border border-stone-300 text-stone-700 font-semibold text-xs hover:bg-stone-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={loading || !name.trim()}
            className="flex-1 py-2 rounded-lg bg-orange-600 text-white font-semibold text-xs hover:bg-orange-700 transition-colors disabled:opacity-50 shadow-xs"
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-2xl p-6 border border-stone-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-stone-100 flex items-center justify-center text-orange-600 border border-stone-200">
              <Upload className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="font-bold text-stone-900 text-base">Upload Study Material</h2>
              <p className="text-xs text-stone-500">Files will be shared with all classroom students</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-md text-stone-400 hover:text-stone-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleUpload} className="space-y-3.5">
          <div>
            <label className="text-xs font-bold text-stone-700 block mb-1">Select File (PDF, DOCX, PPT, Image)</label>
            <input
              type="file"
              onChange={e => {
                const f = e.target.files[0];
                setFile(f);
                if (f && !title) setTitle(f.name.replace(/\.[^/.]+$/, ''));
              }}
              className="w-full text-xs text-stone-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-stone-100 file:text-stone-800 hover:file:bg-stone-200 cursor-pointer"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-stone-700 block mb-1">Material Title *</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Unit 3 - Memory Management Notes"
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-stone-900 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold text-stone-700 block mb-1">Subject / Domain</label>
            <input
              type="text"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="e.g. Operating Systems"
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-stone-900 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-stone-700 block mb-1">Brief Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Notes, reading instructions, or assignment context..."
              rows={2}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-stone-900 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none bg-white"
            />
          </div>

          {error && <p className="text-xs text-rose-600 font-semibold">{error}</p>}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg border border-stone-300 text-stone-700 text-xs font-semibold hover:bg-stone-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !file || !title.trim()}
              className="flex-1 py-2 rounded-lg bg-orange-600 text-white text-xs font-semibold hover:bg-orange-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-xs"
            >
              {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              {loading ? 'Uploading…' : 'Upload Material'}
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
  const { classroom, fetchClassroom, materials, homework } = useClassroomStore();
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
  const [activeTab, setActiveTab] = useState('overview');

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
      showToast(newPin ? 'Classroom pinned to top of list.' : 'Classroom unpinned.');
    } catch (err) {
      console.error(err);
      showToast('Failed to update pin status.');
    }
  };

  const handleDownloadHw = (hw) => {
    const questionsText = hw.questions && Array.isArray(hw.questions) && hw.questions.length > 0
      ? hw.questions.map((q, idx) => `${idx + 1}. ${q}`).join('\n')
      : '1. Provide formal definitions, underlying principles, and architecture.\n2. Analyze comparative performance benchmarks.\n3. Implement a complete working code example.\n4. List real-world application scenarios.';

    const content = `PREPTALK AI STUDY PLANNER - HOMEWORK ASSIGNMENT\n================================================\nTitle: ${hw.title}\nClass: ${activeClass.targetClass || 'MCA'}\nSubject: ${activeClass.subject || 'Core Studies'}\nDue Date: ${hw.dueDate ? new Date(hw.dueDate).toLocaleDateString() : (hw.meta || 'Upcoming')}\nMax Marks: 100\n\nINSTRUCTIONS:\n${hw.instructions || hw.description || 'Complete the assigned theoretical questions and practical problem set in your personal study notebook.'}\n\nQUESTIONS / PROBLEMS:\n${questionsText}\n\n---\nAssigned for classroom review and study plan tracking.`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${hw.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_assignment.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded assignment: ${hw.title}`);
  };

  const copyCodeOnly = (code) => {
    if (!code) return;
    const textToCopy = `Class: ${activeClass.targetClass || 'MCA'}\nNotification Code: ${code}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    showToast(`Notification Code & Class copied to clipboard!`);
    setTimeout(() => setCopied(false), 2000);
  };

  const classMaterials = activeClass.materials && activeClass.materials.length > 0
    ? activeClass.materials
    : (materials && materials.length > 0 ? materials : []);

  if (loading) {
    return (
      <div className="p-6 space-y-4 max-w-7xl mx-auto">
        <div className="h-8 w-48 rounded-lg bg-stone-200 animate-pulse" />
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-3 h-96 rounded-xl bg-stone-200 animate-pulse" />
          <div className="lg:col-span-5 h-96 rounded-xl bg-stone-200 animate-pulse" />
          <div className="lg:col-span-4 h-96 rounded-xl bg-stone-200 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-stone-950 text-white rounded-lg shadow-2xl border border-stone-800 animate-in slide-in-from-bottom duration-200 text-xs font-semibold">
          <Bell className="w-4 h-4 text-orange-400 flex-shrink-0" />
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
          <h1 className="text-2xl font-bold text-stone-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-orange-600" />
            Classroom & Course Workspace
          </h1>
          <p className="text-stone-500 text-sm mt-0.5">
            {isTeacher ? 'Manage your classrooms, rosters, group discussions, and learning materials' : 'Enrolled classrooms, shared course materials, and group discussions'}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {!isTeacher && (
            <form onSubmit={handleDirectJoin} className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-stone-300 shadow-xs">
              <input
                type="text"
                value={directCode}
                onChange={e => setDirectCode(e.target.value.toUpperCase())}
                placeholder="PREP-XXXX"
                className="px-2.5 py-1 text-xs font-mono font-bold tracking-wider text-stone-900 focus:outline-none w-32 uppercase"
              />
              <button
                type="submit"
                disabled={directJoinLoading || !directCode.trim()}
                className="px-3 py-1.5 rounded-md bg-stone-900 hover:bg-black text-white font-semibold text-xs transition-colors disabled:opacity-50"
              >
                {directJoinLoading ? '...' : 'Join Class'}
              </button>
            </form>
          )}

          {isTeacher ? (
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-orange-600 text-white font-semibold text-xs hover:bg-orange-700 transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" /> Create Class
            </button>
          ) : (
            <button
              onClick={() => setShowJoin(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-stone-900 text-white font-semibold text-xs hover:bg-black transition-colors shadow-xs"
            >
              <Hash className="w-4 h-4 text-orange-400" /> Enter Code Modal
            </button>
          )}
        </div>
      </div>

      {/* THREE-COLUMN CLASSROOM ARCHITECTURE */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* PANEL 1: My Classes List */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-stone-200/90 shadow-card p-5 space-y-4">
          <div className="flex items-center justify-between text-stone-900 font-bold text-base">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-stone-100 flex items-center justify-center text-stone-800 border border-stone-200">
                <Bookmark className="w-4 h-4" />
              </div>
              <span>My Classes</span>
            </div>
            {isTeacher && (
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">PIN/UNPIN</span>
            )}
          </div>

          <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
            Curricula · {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </p>

          <div className="space-y-2">
            {classesList.length === 0 ? (
              <div className="p-4 text-center text-stone-400 text-xs rounded-lg bg-stone-50 border border-dashed border-stone-200">
                No classrooms enrolled yet. Click {isTeacher ? '"Create Class"' : '"Join Class"'} to begin.
              </div>
            ) : (
              classesList.map((cls, idx) => {
                const isActive = activeClassIdx === idx;

                return (
                  <div
                    key={cls._id || idx}
                    onClick={() => setActiveClassIdx(idx)}
                    className={`w-full text-left p-3 rounded-lg transition-all relative overflow-hidden flex items-center justify-between cursor-pointer border ${
                      isActive
                        ? 'bg-stone-50 border-orange-500/80 shadow-xs'
                        : 'hover:bg-stone-50 border-stone-200/80'
                    }`}
                  >
                    <span className={`absolute left-0 top-2 bottom-2 w-1 rounded-r-md ${isActive ? 'bg-orange-600' : 'bg-stone-300'}`} />
                    <div className="pl-2 min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="font-bold text-stone-900 text-xs truncate">{cls.classroomName}</p>
                        {cls.targetClass && (
                          <span className="px-1.5 py-0.2 rounded bg-stone-100 text-stone-700 text-[10px] font-bold border border-stone-200">
                            {cls.targetClass}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-stone-500 mt-0.5 truncate">{cls.subject || 'Core Curriculum'}</p>
                    </div>

                    <div className="flex items-center gap-1">
                      {isTeacher && (
                        <button
                          type="button"
                          onClick={(e) => handleTogglePin(cls._id, e)}
                          title={cls.isPinned ? 'Unpin classroom' : 'Pin classroom to top'}
                          className={`p-1 rounded hover:bg-stone-200 transition-colors ${
                            cls.isPinned ? 'text-orange-600' : 'text-stone-300 hover:text-stone-600'
                          }`}
                        >
                          <Pin className={`w-3.5 h-3.5 ${cls.isPinned ? 'fill-orange-600' : ''}`} />
                        </button>
                      )}
                      <ChevronRight className={`w-4 h-4 text-stone-400 ${isActive ? 'rotate-90 text-orange-600' : ''}`} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* PANEL 2: Selected Class Details OR Group Chat */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-stone-200/90 shadow-card p-6 space-y-5 overflow-hidden">
          {/* Tabs for Panel 2: Overview vs Group Chat */}
          <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'overview'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" /> Overview & Syllabus
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 relative ${
                activeTab === 'chat'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" /> Classroom Chat
              {messages.length > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              )}
            </button>
          </div>

          {activeTab === 'overview' ? (
            <div className="space-y-5">
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h2 className="text-xl font-bold text-stone-900 tracking-tight">
                    {activeClass.classroomName || 'Class Details'}
                  </h2>
                  <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-800 font-semibold text-xs border border-stone-200 flex items-center gap-1">
                    <GraduationCap className="w-3.5 h-3.5 text-orange-600" /> {activeClass.targetClass || 'MCA'}
                  </span>
                  {activeClass.isPinned && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-stone-900 text-white font-bold text-[10px]">
                      <Pin className="w-3 h-3 fill-white" /> Pinned
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-stone-600 text-xs font-medium mt-1">
                  <BookOpen className="w-3.5 h-3.5 text-stone-500" />
                  <span>Subject: {activeClass.subject || 'Core Curriculum'}</span>
                </div>
              </div>

              {/* Student Avatars list without emojis */}
              <div className="flex items-center gap-1.5 pt-1">
                {['S1', 'S2', 'S3', 'S4', 'ED'].map((initials, i) => (
                  <div
                    key={i}
                    className="w-7 h-7 rounded-full bg-stone-100 border border-stone-300 flex items-center justify-center text-[10px] font-bold text-stone-700"
                  >
                    {initials}
                  </div>
                ))}
                <span className="text-xs text-stone-500 font-medium pl-1">
                  {activeClass.studentIds ? activeClass.studentIds.length : 'Multiple'} Enrolled
                </span>
              </div>

              {/* Description */}
              <p className="text-stone-600 text-xs leading-relaxed">
                {activeClass.description ||
                  'Lessons will focus on core concepts, problem-solving techniques, and collaborative doubt clearance.'}
              </p>

              {/* Dedicated Syllabus Submission Section (Classy Orange & Black Re-architecture) */}
              <div className="p-4 sm:p-5 rounded-xl bg-white border border-stone-200/90 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4 relative">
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
                    <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                      Upload and submit course syllabi (PDF, DOCX, TXT) to automatically parse modules, topics, and structured study plans.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap shrink-0">
                  <button
                    onClick={() => setShowSyllabusModal(true)}
                    className="px-4 py-2.5 rounded-lg bg-[#F45A0A] hover:bg-[#DC4E06] active:bg-[#B83E02] text-white text-xs font-semibold transition-all shadow-xs flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    title="Upload and submit syllabus file"
                  >
                    <Upload className="w-3.5 h-3.5" /> Submit Syllabus
                  </button>
                  <button
                    onClick={() => navigate('/syllabus')}
                    className="px-3.5 py-2.5 rounded-lg bg-white border border-stone-300 text-stone-800 hover:bg-stone-50 hover:border-stone-400 text-xs font-semibold transition-colors whitespace-nowrap shadow-xs cursor-pointer"
                    title="Open Full Syllabus Planner"
                  >
                    View Planner
                  </button>
                </div>
              </div>

              {/* Class Syllabus Textbooks */}
              <div>
                <p className="text-xs font-bold text-stone-700 uppercase tracking-wider mb-2.5">
                  Class Syllabus Textbooks
                </p>
                <div className="flex gap-3">
                  <div className="w-24 h-28 rounded-lg bg-stone-900 p-2.5 text-white flex flex-col justify-between border border-stone-800 shadow-sm relative overflow-hidden">
                    <span className="text-[10px] font-bold bg-stone-800 px-1.5 py-0.5 rounded w-fit text-orange-400">Vol I</span>
                    <span className="text-xs font-bold leading-tight">Algorithms Core</span>
                  </div>
                  <div className="w-24 h-28 rounded-lg bg-stone-100 p-2.5 text-stone-900 flex flex-col justify-between border border-stone-300 shadow-sm relative overflow-hidden">
                    <span className="text-[10px] font-bold bg-white px-1.5 py-0.5 rounded w-fit text-stone-800 border border-stone-200">Vol II</span>
                    <span className="text-xs font-bold leading-tight">Networks Guide</span>
                  </div>
                </div>
              </div>

              {/* Share Code and Notification Code */}
              {activeClass.joinCode && (
                <div className="p-3.5 bg-stone-950 text-white rounded-xl flex items-center justify-between border border-stone-800">
                  <div>
                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                      Class: {activeClass.targetClass || 'MCA'}
                    </span>
                    <p className="text-sm font-bold text-orange-500 font-mono tracking-wider">
                      Notification Code: {activeClass.joinCode}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => copyCodeOnly(activeClass.joinCode)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-xs font-semibold text-stone-200 transition-colors"
                      title="Copy Class & Notification Code"
                    >
                      {copied ? <CheckCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      onClick={() => setShowShareModal(true)}
                      className="p-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white transition-colors"
                      title="Open Share Code Modal"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-1 flex-wrap">
                <button
                  onClick={() => setActiveTab('chat')}
                  className="flex-1 min-w-[120px] py-2.5 px-3.5 rounded-lg bg-stone-900 text-white font-semibold text-xs hover:bg-black transition-all shadow-xs text-center flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> Group Chat
                </button>

                <button
                  onClick={() => setShowSyllabusModal(true)}
                  className="py-2.5 px-3.5 rounded-lg bg-orange-600 text-white font-semibold text-xs hover:bg-orange-700 transition-all shadow-xs text-center flex items-center gap-1.5"
                  title="Upload and submit syllabus for this classroom"
                >
                  <Upload className="w-3.5 h-3.5" /> Syllabus Submission
                </button>

                {isTeacher && (
                  <>
                    <button
                      onClick={() => setShowUploadHomeworkModal(true)}
                      className="py-2.5 px-3 rounded-lg bg-stone-800 text-white font-semibold text-xs hover:bg-stone-900 transition-all shadow-xs text-center flex items-center gap-1.5"
                      title="Upload homework assignments or questions"
                    >
                      <Plus className="w-3.5 h-3.5" /> Post Homework
                    </button>

                    <button
                      onClick={() => setShowUploadModal(true)}
                      className="py-2.5 px-3 rounded-lg bg-white border border-stone-300 text-stone-800 font-semibold text-xs hover:bg-stone-50 transition-all shadow-xs text-center flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" /> Share Material
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            /* GROUP CHAT & ANNOUNCEMENTS */
            <div className="flex flex-col h-[480px]">
              <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold text-stone-800">Live Classroom Discussion</span>
                </div>
                <span className="text-[11px] text-stone-400">Synced every 6s</span>
              </div>

              {/* Message scroll list */}
              <div className="flex-1 overflow-y-auto py-3 space-y-3 pr-1">
                {chatLoading ? (
                  <div className="text-center py-10 text-stone-400 text-xs flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-orange-600" /> Loading messages...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-12 text-stone-400 text-xs bg-stone-50 rounded-xl border border-dashed border-stone-200 p-4">
                    <MessageSquare className="w-8 h-8 text-stone-300 mx-auto mb-2" />
                    <p className="font-semibold text-stone-700">No messages in this classroom yet.</p>
                    <p className="text-stone-400 mt-1">Start a conversation or ask your educator a question!</p>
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
                          <div className="w-full my-1.5 p-3 rounded-lg bg-amber-50 border border-amber-200 shadow-xs space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                                <Megaphone className="w-3.5 h-3.5 text-amber-700" /> Announcement by {msg.senderName}
                              </span>
                              <span className="text-[10px] text-amber-700 font-medium">
                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-xs text-amber-950 font-medium leading-relaxed">{msg.content}</p>
                          </div>
                        ) : (
                          <div className={`max-w-[85%] rounded-lg p-3 shadow-xs ${
                            isMe
                              ? 'bg-stone-900 text-white rounded-br-xs'
                              : isEdu
                              ? 'bg-orange-50 border border-orange-200 text-stone-900 rounded-bl-xs'
                              : 'bg-stone-100 text-stone-800 rounded-bl-xs border border-stone-200'
                          }`}>
                            <div className="flex items-center justify-between gap-3 text-[10px] opacity-75 mb-1 font-semibold">
                              <span>
                                {msg.senderName} {isEdu && '(Educator)'}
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
                                className={`mt-2 p-2 rounded-md flex items-center gap-2 text-xs font-semibold ${
                                  isMe ? 'bg-white/20 text-white' : 'bg-white border border-stone-200 text-stone-900'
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
              <form onSubmit={handleSendMessage} className="pt-2 border-t border-stone-100 space-y-2">
                {isTeacher && (
                  <div className="flex items-center justify-between px-1">
                    <label className="flex items-center gap-1.5 text-xs text-stone-600 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isAnnouncement}
                        onChange={e => setIsAnnouncement(e.target.checked)}
                        className="rounded text-orange-600 focus:ring-orange-500"
                      />
                      <span>Post as Official Announcement</span>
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
                    className="flex-1 px-3.5 py-2 rounded-lg border border-stone-300 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
                  />
                  <button
                    type="submit"
                    disabled={sendingMsg || !messageInput.trim()}
                    className="w-9 h-9 rounded-lg bg-orange-600 text-white flex items-center justify-center hover:bg-orange-700 transition-colors disabled:opacity-50 flex-shrink-0 shadow-xs"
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
          <div className="bg-white rounded-xl border border-stone-200/90 shadow-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-md bg-stone-100 flex items-center justify-center text-stone-800 border border-stone-200">
                  <Folder className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-stone-900 text-sm">Study Materials</h3>
              </div>

              {isTeacher && (
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="px-2.5 py-1 rounded-md bg-stone-100 text-stone-800 border border-stone-300 hover:bg-stone-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Upload
                </button>
              )}
            </div>

            <div className="space-y-2">
              {classMaterials.length === 0 ? (
                <div className="p-4 text-center text-stone-400 text-xs bg-stone-50 rounded-lg border border-dashed border-stone-200">
                  No learning materials uploaded yet.
                </div>
              ) : (
                classMaterials.map((m, i) => {
                  const downloadHref = m.downloadUrl || m.fileUrl || '#';

                  return (
                    <div
                      key={m._id || m.id || i}
                      className="flex items-center justify-between p-2.5 rounded-lg hover:bg-stone-50 transition-colors border border-stone-200"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-md bg-stone-100 text-stone-800 font-bold text-[10px] flex items-center justify-center flex-shrink-0 border border-stone-200">
                          {m.fileType || 'DOC'}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-stone-900 truncate">{m.title}</p>
                          <p className="text-[10px] text-stone-400 truncate">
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
                          className="p-1.5 rounded-md text-stone-500 hover:text-orange-600 hover:bg-stone-100 transition-colors"
                          title="Download study material"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      ) : (
                        <button
                          onClick={() => showToast(`Opening ${m.title}`)}
                          className="p-1.5 rounded-md text-stone-500 hover:text-orange-600 hover:bg-stone-100 transition-colors"
                        >
                          <CheckCircle className="w-4 h-4 text-emerald-600" />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Homework Box */}
          <div className="bg-white rounded-xl border border-stone-200/90 shadow-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-md bg-stone-100 flex items-center justify-center text-stone-800 border border-stone-200">
                  <FileText className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-stone-900 text-sm">Homework & Questions</h3>
              </div>
              <div className="flex items-center gap-2">
                {isTeacher && (
                  <button
                    onClick={() => setShowUploadHomeworkModal(true)}
                    className="px-2.5 py-1 rounded-md bg-stone-100 text-stone-800 border border-stone-300 hover:bg-stone-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                    title="Upload homework assignment or questions"
                  >
                    <Plus className="w-3.5 h-3.5" /> Post
                  </button>
                )}
                <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                  {homework.length} ASSIGNED
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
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
                    className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-2 hover:border-stone-300 transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-stone-900 leading-snug">{hw.title}</p>
                        <p className="text-[11px] text-stone-500 mt-0.5">
                          {hw.dueDate ? `Due: ${new Date(hw.dueDate).toLocaleDateString()}` : (hw.meta || 'Assigned by Educator')}
                        </p>
                      </div>

                      <span className="px-2 py-0.5 rounded-md bg-white border border-stone-200 text-stone-700 text-[10px] font-bold flex-shrink-0">
                        {questionsCount > 0 ? `${questionsCount} Qs` : 'Available'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-1 border-t border-stone-200/60">
                      <button
                        onClick={() => handleDownloadHw(hw)}
                        className="flex-1 py-1.5 px-2 rounded-md bg-white border border-stone-300 hover:bg-stone-50 text-stone-800 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors shadow-2xs"
                        title="Download assignment attachment or questions"
                      >
                        <Download className="w-3 h-3 text-stone-500" />
                        Download
                      </button>

                      <button
                        onClick={() => setViewingHw(hw)}
                        className="flex-1 py-1.5 px-2 rounded-md bg-stone-900 hover:bg-black text-white text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors shadow-2xs"
                        title="View homework questions"
                      >
                        <Eye className="w-3 h-3" />
                        View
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
