import React, { useState, useRef } from 'react';
import {
  Upload, FileText, CheckCircle, AlertCircle, Sparkles, X,
  Clock, BookOpen, ChevronDown, ChevronUp, Check,
  Edit2, Trash2, Plus, Save, Layers, Cpu, Calendar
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
  const [editingTopicKey, setEditingTopicKey] = useState(null);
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

  // Save reviewed structure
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
      setSaveSuccessMsg('Syllabus structure and topics saved to database.');
      setTimeout(() => setSaveSuccessMsg(''), 4000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save updated syllabus.');
    } finally {
      setSavingStructure(false);
    }
  };

  // Confirm review & Generate adaptive plan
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
        message: res.data?.message || 'Adaptive study plan successfully scheduled.',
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
        <h1 className="text-2xl font-bold text-stone-900 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-orange-600" />
          Syllabus Submission & AI Verification
        </h1>
        <p className="text-stone-500 text-sm mt-0.5">
          Upload your course syllabus (PDF, DOC/DOCX, TXT, or Image). Gemini AI parses and extracts curriculum topics for review and scheduling.
        </p>
      </div>

      {/* Step Progress Indicators */}
      <div className="flex items-center justify-between max-w-xl mx-auto px-4 py-2 bg-white rounded-xl border border-stone-200/90 shadow-xs text-xs font-semibold text-stone-500">
        <span className={`flex items-center gap-1.5 ${step === 'upload' ? 'text-orange-600 font-bold' : 'text-stone-400'}`}>
          <span className={`w-5 h-5 rounded-md flex items-center justify-center font-bold text-xs ${step === 'upload' ? 'bg-orange-50 text-orange-600 border border-orange-200' : 'bg-stone-100 text-stone-500'}`}>1</span>
          Submit Syllabus
        </span>
        <span className="text-stone-300">→</span>
        <span className={`flex items-center gap-1.5 ${step === 'parsing' ? 'text-orange-600 font-bold' : 'text-stone-400'}`}>
          <span className={`w-5 h-5 rounded-md flex items-center justify-center font-bold text-xs ${step === 'parsing' ? 'bg-orange-50 text-orange-600 border border-orange-200' : 'bg-stone-100 text-stone-500'}`}>2</span>
          AI Extraction
        </span>
        <span className="text-stone-300">→</span>
        <span className={`flex items-center gap-1.5 ${step === 'review' ? 'text-orange-600 font-bold' : 'text-stone-400'}`}>
          <span className={`w-5 h-5 rounded-md flex items-center justify-center font-bold text-xs ${step === 'review' ? 'bg-orange-50 text-orange-600 border border-orange-200' : 'bg-stone-100 text-stone-500'}`}>3</span>
          Review & Edit
        </span>
        <span className="text-stone-300">→</span>
        <span className={`flex items-center gap-1.5 ${step === 'success' ? 'text-emerald-700 font-bold' : 'text-stone-400'}`}>
          <span className={`w-5 h-5 rounded-md flex items-center justify-center font-bold text-xs ${step === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-stone-100 text-stone-500'}`}>4</span>
          Active Plan
        </span>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm shadow-xs" role="alert">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold text-rose-900">Syllabus Ingestion Notice</p>
            <p className="mt-0.5 text-xs sm:text-sm text-rose-700 leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {/* Success Notification */}
      {saveSuccessMsg && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
          <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-600" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* STEP 1: FILE OR TEXT UPLOAD */}
      {step === 'upload' && (
        <div className="space-y-6">
          {/* Mode Switcher */}
          <div className="flex items-center justify-between flex-wrap gap-3 bg-white p-2 rounded-xl border border-stone-200/90 shadow-card">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => { setUploadMode('file'); setError(''); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  uploadMode === 'file'
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                }`}
              >
                <Upload className="w-3.5 h-3.5" /> Upload Document
              </button>
              <button
                type="button"
                onClick={() => { setUploadMode('text'); setError(''); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  uploadMode === 'text'
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                }`}
              >
                <FileText className="w-3.5 h-3.5" /> Paste Syllabus Text
              </button>
            </div>

            <button
              type="button"
              onClick={handleLoadExample}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 text-stone-700 hover:bg-stone-200 text-xs font-semibold border border-stone-200 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-orange-600" />
              Load Example: Soft Computing
            </button>
          </div>

          {uploadMode === 'file' ? (
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => !file && inputRef.current?.click()}
              className={`relative flex flex-col items-center justify-center gap-4 p-10 rounded-xl border-2 border-dashed transition-all duration-300 cursor-pointer
                ${dragOver ? 'border-orange-500 bg-orange-50/50' : file ? 'border-emerald-500 bg-emerald-50/30' : 'border-stone-300 bg-white hover:border-orange-400 hover:bg-stone-50/40'}`}
            >
              <input ref={inputRef} type="file" accept={ACCEPTED} className="hidden" onChange={e => handleFile(e.target.files[0])} />

              {file ? (
                <>
                  <div className="w-14 h-14 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                    <FileText className="w-7 h-7 text-emerald-600" />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-stone-900 text-sm">{file.name}</p>
                    <p className="text-xs text-stone-500 mt-0.5">{(file.size / 1024 / 1024).toFixed(2)} MB · Ready for AI parsing</p>
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); setFile(null); setError(''); }}
                    className="flex items-center gap-1.5 text-xs text-rose-600 hover:text-rose-700 font-semibold transition-colors"
                  >
                    <X className="w-3.5 h-3.5" /> Remove File
                  </button>
                </>
              ) : (
                <>
                  <div className="w-14 h-14 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-700">
                    <Upload className="w-7 h-7 text-orange-600" />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-stone-900 text-sm">Drag & drop your syllabus document here</p>
                    <p className="text-xs text-stone-500 mt-1">or click to browse your local device</p>
                    <p className="text-[11px] text-stone-400 mt-2 font-mono">PDF, DOC, DOCX, TXT, PNG, JPG, WEBP (Max {MAX_MB}MB)</p>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-stone-200/90 p-6 space-y-4 shadow-card">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wide flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-orange-600" /> Syllabus Course Content or Topic List
                </label>
                <span className="text-[11px] text-stone-400">Supports direct topic lists, unit descriptions & examples</span>
              </div>
              <textarea
                rows={6}
                value={syllabusTextInput}
                onChange={e => setSyllabusTextInput(e.target.value)}
                placeholder="e.g. <Example> INTRO TO SOFT COMPUTING: Evolution of computing, soft computing constructs from conventional AI, Computational Intelligence, Machine Learning Basic </Example>"
                className="w-full p-4 rounded-lg border border-stone-300 text-xs font-mono text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500 placeholder:text-stone-400 leading-relaxed bg-white"
              />
              <p className="text-xs text-stone-500">
                Tip: Enter any course title with comma-separated topics or paste your full syllabus outline. The AI will breakdown each item into structured sub-topics with estimated study durations.
              </p>
            </div>
          )}

          {((uploadMode === 'file' && file) || (uploadMode === 'text' && syllabusTextInput.trim())) && (
            <button
              onClick={handleParseSyllabus}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm transition-all shadow-sm"
            >
              <Upload className="w-4 h-4" /> Submit Syllabus for AI Processing
            </button>
          )}

          {/* Feature highlights without emojis */}
          <div className="grid sm:grid-cols-3 gap-4 pt-2">
            {[
              { icon: Cpu, title: 'Multimodal AI Parsing', desc: 'Gemini extracts hierarchical subjects, units, chapters, and sub-topics directly.' },
              { icon: BookOpen, title: 'Sub-topic Breakdown', desc: 'Auto-deconstructs topics into digestible study concepts with custom durations.' },
              { icon: Calendar, title: 'Adaptive Exam Scheduling', desc: 'Auto-distributes your approved syllabus across your daily hours and study days.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="p-4 rounded-xl bg-white border border-stone-200/90 shadow-card">
                <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center text-stone-900 mb-2.5 border border-stone-200">
                  <Icon className="w-4 h-4 text-orange-600" />
                </div>
                <p className="font-bold text-stone-900 text-xs">{title}</p>
                <p className="text-[11px] text-stone-500 mt-1 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STEP 2: AI PARSING LOADER */}
      {step === 'parsing' && (
        <div className="p-12 bg-white rounded-xl border border-stone-200/90 shadow-card text-center space-y-4">
          <div className="w-14 h-14 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center mx-auto text-orange-600">
            <Sparkles className="w-7 h-7 animate-pulse text-orange-600" />
          </div>
          <h2 className="text-xl font-bold text-stone-900">Ingesting Your Syllabus</h2>
          <p className="text-stone-500 text-xs max-w-md mx-auto">{progressMsg}</p>
          <div className="w-48 h-2 rounded-full bg-stone-100 mx-auto overflow-hidden">
            <div className="w-full h-full bg-orange-600 animate-pulse rounded-full" />
          </div>
        </div>
      )}

      {/* STEP 3: VERIFICATION & INTERACTIVE TOPIC EDITOR */}
      {step === 'review' && extractedSyllabus && (
        <div className="space-y-6">
          {/* Header Summary */}
          <div className="bg-stone-950 rounded-xl p-6 text-white shadow-card border border-stone-800">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-orange-500">
                AI-Extracted Course Curriculum
              </span>
              <button
                onClick={handleSaveStructure}
                disabled={savingStructure}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-all shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                {savingStructure ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
            <h2 className="text-xl font-bold mt-1 text-white">{extractedSyllabus.courseTitle || 'Curriculum Overview'}</h2>

            <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-stone-800 text-center">
              <div>
                <p className="text-2xl font-bold text-white">{extractedSyllabus.subjects?.length || 0}</p>
                <p className="text-[10px] text-stone-400 uppercase font-semibold">Subjects</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-orange-500">{totalTopicsCalculated}</p>
                <p className="text-[10px] text-stone-400 uppercase font-semibold">Total Topics</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">~{totalEstimatedHours}h</p>
                <p className="text-[10px] text-stone-400 uppercase font-semibold">Est. Study Time</p>
              </div>
            </div>
          </div>

          {/* Subjects, Units & Topics Editor */}
          <div className="bg-white rounded-xl border border-stone-200/90 shadow-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-stone-900 text-sm flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-orange-600" /> Review & Edit Hierarchy
              </h3>
              <span className="text-[11px] text-stone-400 font-medium">
                Click any topic name to edit or use controls
              </span>
            </div>

            <div className="space-y-3">
              {(extractedSyllabus.subjects || []).map((sub, sIdx) => {
                const isOpen = expandedSubject === sIdx;
                const units = sub.units || [];
                const flatTopics = sub.topics || [];

                return (
                  <div key={sIdx} className="border border-stone-200 rounded-lg overflow-hidden transition-all shadow-xs">
                    {/* Subject Header */}
                    <button
                      onClick={() => setExpandedSubject(isOpen ? -1 : sIdx)}
                      className="w-full flex items-center justify-between p-3.5 bg-stone-50 hover:bg-stone-100 transition-colors text-left"
                    >
                      <div>
                        <span className="font-bold text-stone-900 text-xs">{sub.subjectName}</span>
                        <span className="ml-2 text-[10px] font-semibold text-stone-600 bg-white border border-stone-200 px-2 py-0.5 rounded">
                          {units.length > 0 ? `${units.length} Units` : `${flatTopics.length} Topics`}
                        </span>
                      </div>
                      {isOpen ? <ChevronUp className="w-4 h-4 text-stone-500" /> : <ChevronDown className="w-4 h-4 text-stone-500" />}
                    </button>

                    {isOpen && (
                      <div className="p-4 bg-white space-y-3">
                        {units.length > 0 ? (
                          units.map((unit, uIdx) => (
                            <div key={uIdx} className="p-3 rounded-lg bg-stone-50/60 border border-stone-200 space-y-2.5">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-xs text-stone-900 flex items-center gap-1.5">
                                  <Layers className="w-3.5 h-3.5 text-stone-500" />
                                  {unit.unitName}
                                  {unit.chapter && <span className="text-stone-400 font-normal">({unit.chapter})</span>}
                                </span>
                                <button
                                  onClick={() => setActiveUnitForNewTopic(activeUnitForNewTopic === `${sIdx}-${uIdx}` ? null : `${sIdx}-${uIdx}`)}
                                  className="text-[11px] font-semibold text-orange-600 hover:text-orange-700 flex items-center gap-1"
                                >
                                  <Plus className="w-3 h-3" /> Add Topic
                                </button>
                              </div>

                              {/* Unit Topics */}
                              <div className="space-y-1.5">
                                {(unit.topics || []).map((t, tIdx) => {
                                  const key = `${sIdx}-${uIdx}-${tIdx}`;
                                  const isEditing = editingTopicKey === key;

                                  return (
                                    <div key={tIdx} className="p-2.5 rounded-md bg-white border border-stone-200 flex items-center justify-between text-xs gap-3">
                                      <div className="flex-1 min-w-0 flex items-center gap-2">
                                        <span className="font-semibold text-stone-400 w-4">{tIdx + 1}.</span>
                                        {isEditing ? (
                                          <input
                                            type="text"
                                            value={t.topicName}
                                            onChange={e => handleTopicNameChange(sIdx, uIdx, tIdx, e.target.value)}
                                            className="w-full px-2 py-1 rounded border border-orange-500 text-xs font-semibold focus:outline-none"
                                          />
                                        ) : (
                                          <span className="font-semibold text-stone-800 truncate">{t.topicName}</span>
                                        )}
                                      </div>

                                      <div className="flex items-center gap-2 flex-shrink-0">
                                        {isEditing ? (
                                          <input
                                            type="number"
                                            value={t.estimatedMinutes || 60}
                                            onChange={e => handleTopicMinutesChange(sIdx, uIdx, tIdx, e.target.value)}
                                            className="w-14 px-1 py-0.5 rounded border border-stone-300 text-xs text-center"
                                          />
                                        ) : (
                                          <span className="text-stone-500 font-mono flex items-center gap-0.5 text-[11px]">
                                            <Clock className="w-3 h-3 text-stone-400" /> {t.estimatedMinutes || 60}m
                                          </span>
                                        )}

                                        {isEditing ? (
                                          <select
                                            value={t.difficulty || 'MEDIUM'}
                                            onChange={e => handleTopicDifficultyChange(sIdx, uIdx, tIdx, e.target.value)}
                                            className="px-1 py-0.5 rounded border border-stone-300 text-xs font-semibold"
                                          >
                                            <option value="EASY">EASY</option>
                                            <option value="MEDIUM">MEDIUM</option>
                                            <option value="HARD">HARD</option>
                                          </select>
                                        ) : (
                                          <span className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-700 font-semibold text-[10px] border border-stone-200">
                                            {t.difficulty || 'MEDIUM'}
                                          </span>
                                        )}

                                        <button
                                          onClick={() => setEditingTopicKey(isEditing ? null : key)}
                                          className="p-1 rounded text-stone-400 hover:text-stone-700 transition-colors"
                                          title={isEditing ? 'Done' : 'Edit'}
                                        >
                                          {isEditing ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Edit2 className="w-3.5 h-3.5" />}
                                        </button>
                                        <button
                                          onClick={() => handleDeleteTopic(sIdx, uIdx, tIdx)}
                                          className="p-1 rounded text-stone-400 hover:text-rose-600 transition-colors"
                                          title="Delete topic"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}

                                {activeUnitForNewTopic === `${sIdx}-${uIdx}` && (
                                  <div className="p-3 bg-white border border-dashed border-stone-300 rounded-md flex items-center gap-2">
                                    <input
                                      type="text"
                                      placeholder="New topic name..."
                                      value={newTopicInput.name}
                                      onChange={e => setNewTopicInput({ ...newTopicInput, name: e.target.value })}
                                      className="flex-1 px-2.5 py-1 text-xs border border-stone-300 rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
                                    />
                                    <button
                                      onClick={() => handleAddTopic(sIdx, uIdx)}
                                      className="px-3 py-1 bg-stone-900 text-white rounded text-xs font-semibold hover:bg-black"
                                    >
                                      Add
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))
                        ) : null}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 4 Scheduling Config */}
          <div className="bg-white rounded-xl border border-stone-200/90 shadow-card p-6 space-y-5">
            <h3 className="font-bold text-stone-900 text-sm flex items-center gap-2">
              <Calendar className="w-4 h-4 text-orange-600" /> Adaptive Exam Scheduling Parameters
            </h3>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1.5">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1.5">Target Exam Date</label>
                <input
                  type="date"
                  value={targetExamDate}
                  onChange={e => setTargetExamDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1.5">Daily Study Hours</label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={dailyHours}
                  onChange={e => setDailyHours(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase mb-1.5">Preferred Study Days</label>
              <div className="flex flex-wrap gap-1.5">
                {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map(day => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      preferredDays.includes(day)
                        ? 'bg-orange-600 text-white shadow-xs'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200 border border-stone-200'
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleGeneratePlan}
              disabled={loading}
              className="w-full py-3 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm shadow-sm transition-all"
            >
              Confirm Structure & Generate Adaptive Study Plan
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: SUCCESS */}
      {step === 'success' && (
        <div className="bg-white rounded-xl border border-stone-200/90 shadow-card p-10 text-center space-y-4">
          <div className="w-14 h-14 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mx-auto">
            <CheckCircle className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-stone-900">Study Plan Generated Successfully</h2>
          <p className="text-stone-500 text-xs max-w-md mx-auto">
            Your curriculum has been ingested and mapped into a structured day-by-day timetable across {successInfo?.totalDays || 30} scheduled days.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button
              onClick={() => navigate('/planner')}
              className="px-5 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs transition-all shadow-sm"
            >
              Open Timetable & Study Plan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
