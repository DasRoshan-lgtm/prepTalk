import React, { useState, useRef } from 'react';
import {
  Upload, FileText, CheckCircle, AlertCircle, Sparkles, X, RefreshCw,
  Calendar, Clock, BookOpen, ChevronDown, ChevronUp, ArrowRight, Check,
  Edit2, Trash2, Plus, Save, Layers
} from 'lucide-react';
import axiosClient from '../api/axiosClient.js';
import { useNavigate } from 'react-router-dom';

const ACCEPTED = '.pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.webp';
const MAX_MB = 20;

export default function SyllabusUploadPage() {
  const [step, setStep] = useState('upload'); // 'upload' | 'parsing' | 'review' | 'success'
  const [uploadMode, setUploadMode] = useState('file'); // 'file' | 'text'
  const [file, setFile] = useState(null);
  const [syllabusTextInput, setSyllabusTextInput] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [savingStructure, setSavingStructure] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');
  const [extractedSyllabus, setExtractedSyllabus] = useState(null);
  const [expandedSubject, setExpandedSubject] = useState(0);

  // Editing state for topics & subtopics
  const [editingTopicKey, setEditingTopicKey] = useState(null); // `${subIdx}-${unitIdx}-${topicIdx}`
  const [newTopicInput, setNewTopicInput] = useState({ name: '', minutes: 60, difficulty: 'MEDIUM' });
  const [activeUnitForNewTopic, setActiveUnitForNewTopic] = useState(null);
  const [newSubtopicInput, setNewSubtopicInput] = useState({});

  // Scheduling Preferences
  const todayStr = new Date().toISOString().split('T')[0];
  const nextMonth = new Date();
  nextMonth.setDate(nextMonth.getDate() + 30);
  const nextMonthStr = nextMonth.toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(todayStr);
  const [targetExamDate, setTargetExamDate] = useState(nextMonthStr);
  const [dailyHours, setDailyHours] = useState(2);
  const [preferredDays, setPreferredDays] = useState(['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']);

  const [error, setError] = useState('');
  const [progressMsg, setProgressMsg] = useState('');
  const [successInfo, setSuccessInfo] = useState(null);
  const inputRef = useRef();
  const navigate = useNavigate();

  const handleLoadExample = () => {
    setUploadMode('text');
    setSyllabusTextInput(
      '<Example> INTRO TO SOFT COMPUTING: Evolution of computing, soft computing constructs from conventional AI, Computational Intelligence, Machine Learning Basic </Example>'
    );
    setError('');
  };

  const validateFile = (f) => {
    if (!f) return 'No file selected.';
    const validExts = ['.pdf', '.doc', '.docx', '.txt', '.png', '.jpg', '.jpeg', '.webp'];
    const ext = '.' + f.name.split('.').pop().toLowerCase();
    if (!validExts.includes(ext)) {
      return 'Please upload a PDF, DOC, DOCX, TXT, or Image file.';
    }
    if (f.size > MAX_MB * 1024 * 1024) return `File size must be under ${MAX_MB}MB.`;
    return null;
  };

  const handleFile = (f) => {
    setError('');
    const err = validateFile(f);
    if (err) { setError(err); return; }
    setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  // Step 1 -> 2: Upload file or text and call Gemini extraction
  const handleParseSyllabus = async () => {
    if (uploadMode === 'file' && !file) return;
    if (uploadMode === 'text' && !syllabusTextInput.trim()) {
      setError('Please enter or paste your syllabus text.');
      return;
    }

    setLoading(true);
    setError('');
    setStep('parsing');
    setProgressMsg('Uploading syllabus document to secure processing pipeline…');

    const formData = new FormData();
    if (uploadMode === 'file') {
      formData.append('file', file);
      formData.append('syllabus', file);
    } else {
      const blob = new Blob([syllabusTextInput.trim()], { type: 'text/plain' });
      formData.append('file', blob, 'syllabus.txt');
      formData.append('syllabusText', syllabusTextInput.trim());
    }

    try {
      setTimeout(() => {
        setProgressMsg('Analyzing curriculum hierarchy with Google Gemini AI…');
      }, 1200);

      setTimeout(() => {
        setProgressMsg('Extracting subjects, units, chapters, and sub-topics…');
      }, 2800);

      const res = await axiosClient.post('/syllabus/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const syllabusData = res.data?.syllabus;
      if (!syllabusData) throw new Error('No syllabus structure returned from server.');

      setExtractedSyllabus(syllabusData);
      setStep('review');
    } catch (err) {
      const serverError = err.response?.data?.error;
      const errorMsg = serverError || 'Invalid syllabus image or unable to fetch data. Please upload a clear image of your syllabus.';
      setError(errorMsg);
      setExtractedSyllabus(null);
      setStep('upload');
    } finally {
      setLoading(false);
    }
  };

  // Topic editing handlers
  const handleTopicNameChange = (sIdx, uIdx, tIdx, newName) => {
    setExtractedSyllabus(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      if (uIdx !== null && copy.subjects[sIdx]?.units?.[uIdx]?.topics?.[tIdx]) {
        copy.subjects[sIdx].units[uIdx].topics[tIdx].topicName = newName;
      } else if (copy.subjects[sIdx]?.topics?.[tIdx]) {
        copy.subjects[sIdx].topics[tIdx].topicName = newName;
      }
      return copy;
    });
  };

  const handleTopicMinutesChange = (sIdx, uIdx, tIdx, mins) => {
    setExtractedSyllabus(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      const val = Math.max(15, parseInt(mins) || 60);
      if (uIdx !== null && copy.subjects[sIdx]?.units?.[uIdx]?.topics?.[tIdx]) {
        copy.subjects[sIdx].units[uIdx].topics[tIdx].estimatedMinutes = val;
      } else if (copy.subjects[sIdx]?.topics?.[tIdx]) {
        copy.subjects[sIdx].topics[tIdx].estimatedMinutes = val;
      }
      return copy;
    });
  };

  const handleTopicDifficultyChange = (sIdx, uIdx, tIdx, diff) => {
    setExtractedSyllabus(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      if (uIdx !== null && copy.subjects[sIdx]?.units?.[uIdx]?.topics?.[tIdx]) {
        copy.subjects[sIdx].units[uIdx].topics[tIdx].difficulty = diff;
      } else if (copy.subjects[sIdx]?.topics?.[tIdx]) {
        copy.subjects[sIdx].topics[tIdx].difficulty = diff;
      }
      return copy;
    });
  };

  const handleDeleteTopic = (sIdx, uIdx, tIdx) => {
    setExtractedSyllabus(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      if (uIdx !== null && copy.subjects[sIdx]?.units?.[uIdx]?.topics) {
        copy.subjects[sIdx].units[uIdx].topics.splice(tIdx, 1);
      } else if (copy.subjects[sIdx]?.topics) {
        copy.subjects[sIdx].topics.splice(tIdx, 1);
      }
      return copy;
    });
  };

  const handleAddTopic = (sIdx, uIdx) => {
    if (!newTopicInput.name.trim()) return;
    setExtractedSyllabus(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      const topicObj = {
        topicName: newTopicInput.name.trim(),
        estimatedMinutes: newTopicInput.minutes || 60,
        difficulty: newTopicInput.difficulty || 'MEDIUM',
        subtopics: []
      };

      if (uIdx !== null && copy.subjects[sIdx]?.units?.[uIdx]) {
        if (!copy.subjects[sIdx].units[uIdx].topics) copy.subjects[sIdx].units[uIdx].topics = [];
        copy.subjects[sIdx].units[uIdx].topics.push(topicObj);
      } else if (copy.subjects[sIdx]) {
        if (!copy.subjects[sIdx].topics) copy.subjects[sIdx].topics = [];
        copy.subjects[sIdx].topics.push(topicObj);
      }
      return copy;
    });

    setNewTopicInput({ name: '', minutes: 60, difficulty: 'MEDIUM' });
    setActiveUnitForNewTopic(null);
  };

  const handleAddSubtopic = (sIdx, uIdx, tIdx) => {
    const key = `${sIdx}-${uIdx}-${tIdx}`;
    const text = newSubtopicInput[key];
    if (!text || !text.trim()) return;

    setExtractedSyllabus(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      const target = (uIdx !== null && copy.subjects[sIdx]?.units?.[uIdx]?.topics?.[tIdx])
        ? copy.subjects[sIdx].units[uIdx].topics[tIdx]
        : copy.subjects[sIdx]?.topics?.[tIdx];
      if (target) {
        if (!Array.isArray(target.subtopics)) target.subtopics = [];
        target.subtopics.push(text.trim());
      }
      return copy;
    });

    setNewSubtopicInput(prev => ({ ...prev, [key]: '' }));
  };

  const handleDeleteSubtopic = (sIdx, uIdx, tIdx, subIdx) => {
    setExtractedSyllabus(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      const target = (uIdx !== null && copy.subjects[sIdx]?.units?.[uIdx]?.topics?.[tIdx])
        ? copy.subjects[sIdx].units[uIdx].topics[tIdx]
        : copy.subjects[sIdx]?.topics?.[tIdx];
      if (target && Array.isArray(target.subtopics)) {
        target.subtopics.splice(subIdx, 1);
      }
      return copy;
    });
  };

  // Save reviewed & edited structure to database
  const handleSaveStructure = async () => {
    if (!extractedSyllabus?._id) return;
    setSavingStructure(true);
    setError('');
    setSaveSuccessMsg('');
    try {
      const res = await axiosClient.put(`/syllabus/${extractedSyllabus._id}`, {
        courseTitle: extractedSyllabus.courseTitle,
        subjects: extractedSyllabus.subjects
      });
      if (res.data?.syllabus) {
        setExtractedSyllabus(res.data.syllabus);
      }
      setSaveSuccessMsg('Syllabus structure and topics saved to database! ✅');
      setTimeout(() => setSaveSuccessMsg(''), 4000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save updated syllabus.');
    } finally {
      setSavingStructure(false);
    }
  };

  // Step 3 -> 4: Confirm review & Generate adaptive study plan
  const handleGeneratePlan = async () => {
    if (!startDate || !targetExamDate) {
      setError('Please select both Start Date and Target Exam Date.');
      return;
    }
    if (new Date(startDate) > new Date(targetExamDate)) {
      setError('Target Exam Date must be after the Start Date.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      // First save any edits
      if (extractedSyllabus?._id) {
        await axiosClient.put(`/syllabus/${extractedSyllabus._id}`, {
          courseTitle: extractedSyllabus.courseTitle,
          subjects: extractedSyllabus.subjects
        });
      }

      const res = await axiosClient.post('/planner/generate', {
        syllabusId: extractedSyllabus?._id,
        startDate,
        targetExamDate,
        dailyAvailableHours: Number(dailyHours),
        preferredStudyDays: preferredDays
      });

      setSuccessInfo({
        message: res.data?.message || 'Adaptive study plan successfully scheduled!',
        totalDays: res.data?.planner?.schedule?.length || 30,
        totalTopics: extractedSyllabus?.totalTopics || 0
      });
      setStep('success');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate study plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleDay = (day) => {
    setPreferredDays(prev =>
      prev.includes(day)
        ? (prev.length > 1 ? prev.filter(d => d !== day) : prev)
        : [...prev, day]
    );
  };

  const totalTopicsCalculated = (extractedSyllabus?.subjects || []).reduce((acc, sub) => {
    const fromUnits = (sub.units || []).reduce((uAcc, u) => uAcc + (u.topics?.length || 0), 0);
    return acc + (fromUnits || sub.topics?.length || 0);
  }, 0);

  const totalMinutes = (extractedSyllabus?.subjects || []).reduce((acc, sub) => {
    const fromUnits = (sub.units || []).reduce((uAcc, u) =>
      uAcc + (u.topics || []).reduce((tAcc, t) => tAcc + (Number(t.estimatedMinutes) || 60), 0), 0);
    const fromTopics = (sub.topics || []).reduce((tAcc, t) => tAcc + (Number(t.estimatedMinutes) || 60), 0);
    return acc + (fromUnits || fromTopics);
  }, 0);
  const totalEstimatedHours = Math.round(totalMinutes / 60);

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-indigo-500" />
          Dedicated Syllabus Submission & AI Verification
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Upload and submit your course syllabus (PDF, DOC/DOCX, TXT, or Image). Gemini AI extracts and structures curriculum topics for review and scheduling.
        </p>
      </div>

      {/* Step Progress Indicators */}
      <div className="flex items-center justify-between max-w-xl mx-auto px-4 py-2 bg-white rounded-2xl border border-slate-200 shadow-sm text-xs font-semibold text-slate-500">
        <span className={`flex items-center gap-1.5 ${step === 'upload' ? 'text-indigo-600 font-bold' : 'text-slate-400'}`}>
          <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">1</span>
          Submit Syllabus
        </span>
        <span className="text-slate-300">→</span>
        <span className={`flex items-center gap-1.5 ${step === 'parsing' ? 'text-indigo-600 font-bold' : 'text-slate-400'}`}>
          <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">2</span>
          AI Extraction
        </span>
        <span className="text-slate-300">→</span>
        <span className={`flex items-center gap-1.5 ${step === 'review' ? 'text-indigo-600 font-bold' : 'text-slate-400'}`}>
          <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">3</span>
          Review & Edit
        </span>
        <span className="text-slate-300">→</span>
        <span className={`flex items-center gap-1.5 ${step === 'success' ? 'text-emerald-600 font-bold' : 'text-slate-400'}`}>
          <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">4</span>
          Active Plan
        </span>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm shadow-sm" role="alert">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600 mt-0.5" />
          <div className="flex-1">
            <p className="font-extrabold text-rose-900">Syllabus Ingestion Notice</p>
            <p className="mt-0.5 text-xs sm:text-sm text-rose-700 leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {/* Success Notification */}
      {saveSuccessMsg && (
        <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-semibold">
          <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-600" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* STEP 1: FILE OR TEXT UPLOAD */}
      {step === 'upload' && (
        <div className="space-y-6">
          {/* Mode Switcher */}
          <div className="flex items-center justify-between flex-wrap gap-3 bg-white p-2 rounded-2xl border border-slate-200">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => { setUploadMode('file'); setError(''); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  uploadMode === 'file'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Upload className="w-4 h-4" /> Upload Document
              </button>
              <button
                type="button"
                onClick={() => { setUploadMode('text'); setError(''); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  uploadMode === 'text'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <FileText className="w-4 h-4" /> Paste Syllabus Text
              </button>
            </div>

            {/* Quick Example Button */}
            <button
              type="button"
              onClick={handleLoadExample}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-50 text-violet-700 hover:bg-violet-100 text-xs font-semibold border border-violet-200 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-violet-600" />
              Load Example: Soft Computing
            </button>
          </div>

          {uploadMode === 'file' ? (
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => !file && inputRef.current?.click()}
              className={`relative flex flex-col items-center justify-center gap-4 p-10 rounded-3xl border-2 border-dashed transition-all duration-300 cursor-pointer
                ${dragOver ? 'border-indigo-500 bg-indigo-50 scale-[1.01]' : file ? 'border-emerald-400 bg-emerald-50/40' : 'border-slate-300 bg-white hover:border-indigo-400 hover:bg-indigo-50/20'}`}
            >
              <input ref={inputRef} type="file" accept={ACCEPTED} className="hidden" onChange={e => handleFile(e.target.files[0])} />

              {file ? (
                <>
                  <div className="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center">
                    <FileText className="w-8 h-8 text-emerald-600" />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-slate-800 text-base">{file.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{(file.size / 1024 / 1024).toFixed(2)} MB · Ready for AI parsing</p>
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); setFile(null); setError(''); }}
                    className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 font-semibold transition-colors"
                  >
                    <X className="w-3.5 h-3.5" /> Remove File
                  </button>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center">
                    <Upload className="w-8 h-8 text-indigo-600" />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-slate-800">Drag & drop your syllabus document here</p>
                    <p className="text-xs text-slate-500 mt-1">or click to browse your local device</p>
                    <p className="text-xs text-slate-400 mt-2 font-mono">PDF, DOC, DOCX, TXT, PNG, JPG, WEBP (Max {MAX_MB}MB)</p>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-indigo-600" /> Syllabus Course Content or Topic List
                </label>
                <span className="text-[11px] text-slate-400">Supports direct topic lists, unit descriptions & examples</span>
              </div>
              <textarea
                rows={6}
                value={syllabusTextInput}
                onChange={e => setSyllabusTextInput(e.target.value)}
                placeholder="e.g. <Example> INTRO TO SOFT COMPUTING: Evolution of computing, soft computing constructs from conventional AI, Computational Intelligence, Machine Learning Basic </Example>"
                className="w-full p-4 rounded-2xl border border-slate-200 text-sm font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder:text-slate-400 leading-relaxed"
              />
              <p className="text-xs text-slate-500">
                Tip: Enter any course title with comma-separated topics or paste your full syllabus outline. The AI will breakdown each item into structured sub-topics with estimated study durations.
              </p>
            </div>
          )}

          {((uploadMode === 'file' && file) || (uploadMode === 'text' && syllabusTextInput.trim())) && (
            <button
              onClick={handleParseSyllabus}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 hover:from-indigo-500 hover:to-violet-600 text-white font-bold text-base transition-all duration-300 shadow-xl shadow-indigo-900/20"
            >
              <Upload className="w-5 h-5" /> Submit Syllabus for AI Processing
            </button>
          )}

          {/* Feature highlights */}
          <div className="grid sm:grid-cols-3 gap-4 pt-2">
            {[
              { emoji: '🧠', title: 'Multimodal AI Parsing', desc: 'Gemini extracts hierarchical subjects, units, chapters, and sub-topics directly.' },
              { emoji: '✍️', title: 'Sub-topic Breakdown', desc: 'Auto-deconstructs topics into digestible study concepts with custom durations.' },
              { emoji: '📅', title: 'Adaptive Exam Scheduling', desc: 'Auto-distributes your approved syllabus across your daily hours and study days.' },
            ].map(({ emoji, title, desc }) => (
              <div key={title} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-2xl mb-2">{emoji}</div>
                <p className="font-bold text-slate-800 text-xs">{title}</p>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STEP 2: AI PARSING LOADER */}
      {step === 'parsing' && (
        <div className="p-12 bg-white rounded-3xl border border-slate-200 shadow-sm text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center mx-auto text-indigo-600">
            <Sparkles className="w-8 h-8 animate-pulse text-indigo-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Gemini AI is Ingesting Your Syllabus</h2>
          <p className="text-slate-500 text-sm max-w-md mx-auto">{progressMsg}</p>
          <div className="w-48 h-2 rounded-full bg-slate-100 mx-auto overflow-hidden">
            <div className="w-full h-full bg-gradient-to-r from-indigo-500 to-purple-500 animate-pulse rounded-full" />
          </div>
        </div>
      )}

      {/* STEP 3: VERIFICATION & INTERACTIVE TOPIC EDITOR (Requirement 2) */}
      {step === 'review' && extractedSyllabus && (
        <div className="space-y-6">
          {/* Header Summary */}
          <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-3xl p-6 text-white shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                AI-Extracted Course Curriculum
              </span>
              <button
                onClick={handleSaveStructure}
                disabled={savingStructure}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition-all shadow-sm"
              >
                <Save className="w-3.5 h-3.5" />
                {savingStructure ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
            <h2 className="text-2xl font-black mt-1">{extractedSyllabus.courseTitle || 'Curriculum Overview'}</h2>

            <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-white/10 text-center">
              <div>
                <p className="text-2xl font-black">{extractedSyllabus.subjects?.length || 0}</p>
                <p className="text-[11px] text-indigo-200 uppercase font-semibold">Subjects</p>
              </div>
              <div>
                <p className="text-2xl font-black">{totalTopicsCalculated}</p>
                <p className="text-[11px] text-indigo-200 uppercase font-semibold">Total Topics</p>
              </div>
              <div>
                <p className="text-2xl font-black">~{totalEstimatedHours}h</p>
                <p className="text-[11px] text-indigo-200 uppercase font-semibold">Est. Study Time</p>
              </div>
            </div>
          </div>

          {/* Subjects, Units & Topics Editor */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-500" /> Review & Edit Extracted Hierarchy
              </h3>
              <span className="text-[11px] text-slate-400 font-medium">
                Click any topic name to edit or use controls
              </span>
            </div>

            <div className="space-y-4">
              {(extractedSyllabus.subjects || []).map((sub, sIdx) => {
                const isOpen = expandedSubject === sIdx;
                const units = sub.units || [];
                const flatTopics = sub.topics || [];

                return (
                  <div key={sIdx} className="border border-slate-200 rounded-2xl overflow-hidden transition-all shadow-xs">
                    {/* Subject Header */}
                    <button
                      onClick={() => setExpandedSubject(isOpen ? -1 : sIdx)}
                      className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100/80 transition-colors text-left"
                    >
                      <div>
                        <span className="font-extrabold text-slate-900 text-sm">{sub.subjectName}</span>
                        <span className="ml-2 text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                          {units.length > 0 ? `${units.length} Units` : `${flatTopics.length} Topics`}
                        </span>
                      </div>
                      {isOpen ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                    </button>

                    {isOpen && (
                      <div className="p-4 bg-white space-y-4">
                        {/* Units list if present */}
                        {units.length > 0 ? (
                          units.map((unit, uIdx) => (
                            <div key={uIdx} className="p-3.5 rounded-2xl bg-slate-50/60 border border-slate-200/80 space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-xs text-indigo-900 flex items-center gap-1.5">
                                  <Layers className="w-3.5 h-3.5 text-indigo-500" />
                                  {unit.unitName}
                                  {unit.chapter && <span className="text-slate-400 font-normal">({unit.chapter})</span>}
                                </span>
                                <button
                                  onClick={() => setActiveUnitForNewTopic(activeUnitForNewTopic === `${sIdx}-${uIdx}` ? null : `${sIdx}-${uIdx}`)}
                                  className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                                >
                                  <Plus className="w-3 h-3" /> Add Topic
                                </button>
                              </div>

                              {/* Unit Topics */}
                              <div className="space-y-2">
                                {(unit.topics || []).map((t, tIdx) => {
                                  const key = `${sIdx}-${uIdx}-${tIdx}`;
                                  const isEditing = editingTopicKey === key;
                                  const subtopicsList = t.subtopics || [];

                                  return (
                                    <div key={tIdx} className="p-3 rounded-xl bg-white border border-slate-200/80 space-y-2">
                                      <div className="flex items-center justify-between text-xs gap-3">
                                        <div className="flex-1 min-w-0 flex items-center gap-2">
                                          <span className="font-bold text-slate-400 w-4">{tIdx + 1}.</span>
                                          {isEditing ? (
                                            <input
                                              type="text"
                                              value={t.topicName}
                                              onChange={e => handleTopicNameChange(sIdx, uIdx, tIdx, e.target.value)}
                                              className="w-full px-2 py-1 rounded border border-indigo-400 text-xs font-semibold focus:outline-none"
                                            />
                                          ) : (
                                            <span className="font-semibold text-slate-800 truncate">{t.topicName}</span>
                                          )}
                                        </div>

                                        <div className="flex items-center gap-2 flex-shrink-0">
                                          {/* Minutes */}
                                          {isEditing ? (
                                            <input
                                              type="number"
                                              value={t.estimatedMinutes || 60}
                                              onChange={e => handleTopicMinutesChange(sIdx, uIdx, tIdx, e.target.value)}
                                              className="w-14 px-1 py-0.5 rounded border border-slate-300 text-xs text-center"
                                            />
                                          ) : (
                                            <span className="text-slate-500 font-mono flex items-center gap-0.5">
                                              <Clock className="w-3 h-3 text-slate-400" /> {t.estimatedMinutes || 60}m
                                            </span>
                                          )}

                                          {/* Difficulty */}
                                          {isEditing ? (
                                            <select
                                              value={t.difficulty || 'MEDIUM'}
                                              onChange={e => handleTopicDifficultyChange(sIdx, uIdx, tIdx, e.target.value)}
                                              className="px-1 py-0.5 rounded border border-slate-300 text-xs font-bold"
                                            >
                                              <option value="EASY">EASY</option>
                                              <option value="MEDIUM">MEDIUM</option>
                                              <option value="HARD">HARD</option>
                                            </select>
                                          ) : (
                                            <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 font-bold text-[10px]">
                                              {t.difficulty || 'MEDIUM'}
                                            </span>
                                          )}

                                          {/* Edit / Delete actions */}
                                          <button
                                            onClick={() => setEditingTopicKey(isEditing ? null : key)}
                                            className="p-1 rounded text-slate-400 hover:text-indigo-600 transition-colors"
                                            title={isEditing ? 'Done' : 'Edit'}
                                          >
                                            {isEditing ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Edit2 className="w-3.5 h-3.5" />}
                                          </button>
                                          <button
                                            onClick={() => handleDeleteTopic(sIdx, uIdx, tIdx)}
                                            className="p-1 rounded text-slate-400 hover:text-red-600 transition-colors"
                                            title="Delete topic"
                                          >
                                            <Trash2 className="w-3.5 h-3.5" />
                                          </button>
                                        </div>
                                      </div>

                                      {/* Sub-topics Breakdown */}
                                      <div className="pt-1.5 border-t border-slate-100 flex items-center flex-wrap gap-1.5">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">Sub-topics:</span>
                                        {subtopicsList.map((st, stIdx) => {
                                          const subName = typeof st === 'string' ? st : (st?.topicName || st?.name || String(st));
                                          return (
                                            <span
                                              key={stIdx}
                                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-indigo-50/70 border border-indigo-100 text-[11px] text-indigo-900 font-medium"
                                            >
                                              <span>{subName}</span>
                                              <button
                                                type="button"
                                                onClick={() => handleDeleteSubtopic(sIdx, uIdx, tIdx, stIdx)}
                                                className="text-indigo-400 hover:text-red-500 font-bold ml-0.5 text-xs leading-none"
                                                title="Remove subtopic"
                                              >
                                                ×
                                              </button>
                                            </span>
                                          );
                                        })}

                                        {/* Inline add subtopic */}
                                        <div className="inline-flex items-center gap-1">
                                          <input
                                            type="text"
                                            placeholder="+ Add sub-topic..."
                                            value={newSubtopicInput[key] || ''}
                                            onChange={e => setNewSubtopicInput(prev => ({ ...prev, [key]: e.target.value }))}
                                            onKeyDown={e => {
                                              if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleAddSubtopic(sIdx, uIdx, tIdx);
                                              }
                                            }}
                                            className="px-2 py-0.5 text-[11px] rounded-lg border border-dashed border-slate-300 hover:border-indigo-400 focus:border-indigo-500 focus:outline-none w-28 focus:w-44 transition-all"
                                          />
                                          {newSubtopicInput[key]?.trim() && (
                                            <button
                                              type="button"
                                              onClick={() => handleAddSubtopic(sIdx, uIdx, tIdx)}
                                              className="px-1.5 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-bold hover:bg-indigo-700"
                                            >
                                              Add
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}

                                {/* Add Topic inline input */}
                                {activeUnitForNewTopic === `${sIdx}-${uIdx}` && (
                                  <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 flex flex-wrap items-center gap-2">
                                    <input
                                      type="text"
                                      placeholder="New topic name…"
                                      value={newTopicInput.name}
                                      onChange={e => setNewTopicInput(prev => ({ ...prev, name: e.target.value }))}
                                      className="flex-1 min-w-[150px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none"
                                    />
                                    <input
                                      type="number"
                                      value={newTopicInput.minutes}
                                      onChange={e => setNewTopicInput(prev => ({ ...prev, minutes: parseInt(e.target.value) || 60 }))}
                                      className="w-16 px-2 py-1.5 rounded-lg border border-slate-200 text-xs text-center"
                                      placeholder="mins"
                                    />
                                    <select
                                      value={newTopicInput.difficulty}
                                      onChange={e => setNewTopicInput(prev => ({ ...prev, difficulty: e.target.value }))}
                                      className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs font-bold"
                                    >
                                      <option value="EASY">EASY</option>
                                      <option value="MEDIUM">MEDIUM</option>
                                      <option value="HARD">HARD</option>
                                    </select>
                                    <button
                                      onClick={() => handleAddTopic(sIdx, uIdx)}
                                      className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700"
                                    >
                                      Add
                                    </button>
                                    <button
                                      onClick={() => setActiveUnitForNewTopic(null)}
                                      className="px-2 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-xs"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))
                        ) : (
                          // Fallback flat topics if no units
                          <div className="space-y-3">
                            {flatTopics.map((t, tIdx) => {
                              const key = `${sIdx}-null-${tIdx}`;
                              const subtopicsList = t.subtopics || [];
                              return (
                                <div key={tIdx} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                                  <div className="flex items-center justify-between text-xs gap-3">
                                    <span className="font-semibold text-slate-800">{tIdx + 1}. {t.topicName}</span>
                                    <div className="flex items-center gap-2">
                                      <span className="text-slate-400 font-mono"><Clock className="w-3 h-3 inline mr-1" /> {t.estimatedMinutes || 60}m</span>
                                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 font-bold text-[10px]">{t.difficulty || 'MEDIUM'}</span>
                                      <button
                                        onClick={() => handleDeleteTopic(sIdx, null, tIdx)}
                                        className="p-1 rounded text-slate-400 hover:text-red-600"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>

                                  {/* Sub-topics Breakdown */}
                                  <div className="pt-1.5 border-t border-slate-200 flex items-center flex-wrap gap-1.5">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">Sub-topics:</span>
                                    {subtopicsList.map((st, stIdx) => {
                                      const subName = typeof st === 'string' ? st : (st?.topicName || st?.name || String(st));
                                      return (
                                        <span
                                          key={stIdx}
                                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-indigo-50/70 border border-indigo-100 text-[11px] text-indigo-900 font-medium"
                                        >
                                          <span>{subName}</span>
                                          <button
                                            type="button"
                                            onClick={() => handleDeleteSubtopic(sIdx, null, tIdx, stIdx)}
                                            className="text-indigo-400 hover:text-red-500 font-bold ml-0.5 text-xs leading-none"
                                          >
                                            ×
                                          </button>
                                        </span>
                                      );
                                    })}
                                    <div className="inline-flex items-center gap-1">
                                      <input
                                        type="text"
                                        placeholder="+ Add sub-topic..."
                                        value={newSubtopicInput[key] || ''}
                                        onChange={e => setNewSubtopicInput(prev => ({ ...prev, [key]: e.target.value }))}
                                        onKeyDown={e => {
                                          if (e.key === 'Enter') {
                                            e.preventDefault();
                                            handleAddSubtopic(sIdx, null, tIdx);
                                          }
                                        }}
                                        className="px-2 py-0.5 text-[11px] rounded-lg border border-dashed border-slate-300 hover:border-indigo-400 focus:border-indigo-500 focus:outline-none w-28 focus:w-44 transition-all"
                                      />
                                      {newSubtopicInput[key]?.trim() && (
                                        <button
                                          type="button"
                                          onClick={() => handleAddSubtopic(sIdx, null, tIdx)}
                                          className="px-1.5 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-bold hover:bg-indigo-700"
                                        >
                                          Add
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Schedule Constraints Configuration */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-500" /> Configure Study Parameters
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Target Exam Date</label>
                <input
                  type="date"
                  value={targetExamDate}
                  onChange={e => setTargetExamDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
            </div>

            {/* Daily Hours Slider */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase">Daily Study Hours</label>
                <span className="text-sm font-black text-indigo-600">{dailyHours} Hours / Day</span>
              </div>
              <input
                type="range"
                min="1"
                max="8"
                step="0.5"
                value={dailyHours}
                onChange={e => setDailyHours(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>1 hour (Light)</span>
                <span>4 hours (Standard)</span>
                <span>8 hours (Intensive)</span>
              </div>
            </div>

            {/* Preferred Days Toggle */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Active Study Days</label>
              <div className="flex flex-wrap gap-2">
                {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map(day => {
                  const active = preferredDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        active
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => { setStep('upload'); setFile(null); }}
              className="py-3 px-5 rounded-2xl border border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50 transition-colors"
            >
              Upload Different File
            </button>
            <button
              onClick={handleSaveStructure}
              disabled={savingStructure}
              className="py-3 px-5 rounded-2xl border border-indigo-200 bg-indigo-50 text-indigo-700 font-bold text-sm hover:bg-indigo-100 transition-colors flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" /> Save Curriculum
            </button>
            <button
              onClick={handleGeneratePlan}
              disabled={loading}
              className="flex-1 py-3 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Generating Adaptive Timetable…
                </>
              ) : (
                <>
                  Approve & Generate Timetable <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: SUCCESS CONFIRMATION */}
      {step === 'success' && (
        <div className="p-8 bg-white rounded-3xl border border-slate-200 shadow-sm text-center space-y-5">
          <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
            <CheckCircle className="w-9 h-9" />
          </div>

          <div>
            <h2 className="text-2xl font-black text-slate-900">Your Study Plan is Active! 🎉</h2>
            <p className="text-slate-500 text-sm mt-1 max-w-md mx-auto">
              {successInfo?.message || 'Your topics have been mapped across your exam calendar.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => navigate('/planner')}
              className="px-6 py-3 rounded-2xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-600/20"
            >
              View Full Timetable →
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-6 py-3 rounded-2xl bg-slate-100 text-slate-700 font-bold text-sm hover:bg-slate-200 transition-colors"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
