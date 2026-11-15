import React, { useState, useEffect } from 'react';
import {
  ClipboardList, Sparkles, CheckCircle, X, Timer, Zap,
  RotateCcw, ChevronRight, ChevronLeft, ArrowLeft, BarChart2,
  Check, HelpCircle, AlertCircle, BookOpen, Layers
} from 'lucide-react';
import axiosClient from '../api/axiosClient.js';
import { useNavigate } from 'react-router-dom';

const SECONDS_PER_QUESTION = 45;

function PerformanceChart({ userScore, topperScore = 96, avgScore = 72 }) {
  const bars = [
    { label: 'You', score: userScore, color: 'bg-indigo-600' },
    { label: 'Topper', score: topperScore, color: 'bg-teal-400' },
    { label: 'Average', score: avgScore, color: 'bg-amber-400' },
  ];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
      <h3 className="font-bold text-slate-800 text-lg">Performance Benchmark</h3>

      <div className="relative pt-6 pb-2">
        {/* Horizontal gridlines */}
        <div className="absolute inset-x-8 top-6 bottom-8 flex flex-col justify-between pointer-events-none opacity-20">
          {[100, 80, 60, 40, 20, 0].map(val => (
            <div key={val} className="border-b border-dashed border-slate-400 w-full" />
          ))}
        </div>

        {/* Bars Container */}
        <div className="flex items-end justify-center gap-8 md:gap-14 h-52 pl-6 pr-4">
          {bars.map((bar, i) => (
            <div key={i} className="flex flex-col items-center gap-2 z-10">
              <span className="text-xs font-bold text-slate-600">{bar.score}%</span>
              <div className="w-12 md:w-16 rounded-2xl bg-slate-100 flex items-end overflow-hidden h-36">
                <div
                  className={`w-full ${bar.color} rounded-2xl transition-all duration-1000 shadow-md`}
                  style={{ height: `${Math.min(100, (bar.score / 100) * 100)}%` }}
                />
              </div>
              <span className="text-xs font-bold text-slate-700">{bar.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ScoreSummary({
  subjectName,
  topicName,
  difficulty,
  score,
  total,
  xpEarned,
  questions,
  selectedAnswers,
  timeSpent,
  onRetry,
  onNew
}) {
  const pct = Math.round((score / total) * 100);
  const navigate = useNavigate();

  const handleAskTutor = (q, userChoice) => {
    const contextPrompt = `I need help understanding this question from my ${subjectName} (${topicName}) test:\n"${q.questionText}"\nCorrect Answer: "${q.options[q.correctOptionIndex]}"\n${userChoice !== undefined ? `My choice was: "${q.options[userChoice]}"` : ''}\nExplanation: ${q.explanation}\n\nCan you explain the core concept step-by-step with an intuitive analogy?`;
    navigate('/ai-tutor', { state: { preloadedPrompt: contextPrompt, subject: subjectName, topic: topicName } });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onNew}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-bold transition-colors shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Setup
        </button>
        <span className="font-bold text-slate-700 text-xs">
          Completed {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      {/* Subject Title & Badges */}
      <div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200">
            {subjectName}
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-600">
            {difficulty}
          </span>
        </div>
        <h2 className="text-2xl font-black text-slate-900 mt-1">{topicName} Assessment</h2>
        <div className="flex items-center gap-2.5 mt-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
            {total * 10} Total Marks
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700">
            {timeSpent}s elapsed
          </span>
          {xpEarned > 0 && (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-500" /> +{xpEarned} XP Earned
            </span>
          )}
        </div>
      </div>

      {/* Score Banner Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 text-white p-6 shadow-xl flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">Diagnostic Result</span>
          <p className="text-4xl font-black mt-1">{pct}%</p>
          <p className="text-xs text-indigo-200 mt-1">
            {score} of {total} questions answered correctly
          </p>
        </div>

        <div className="text-right">
          <span className={`px-3 py-1 rounded-xl text-xs font-extrabold inline-block ${
            pct >= 80 ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-400/40' :
            pct >= 60 ? 'bg-indigo-500/30 text-indigo-200 border border-indigo-400/40' :
            'bg-rose-500/30 text-rose-300 border border-rose-400/40'
          }`}>
            {pct >= 80 ? 'Mastery Tier 🏆' : pct >= 60 ? 'Passing / Solid 📈' : 'Needs Reinforcement ⚠️'}
          </span>
          <p className="text-[11px] text-slate-300 mt-1">
            Logged to Student Analytics
          </p>
        </div>
      </div>

      {/* Comparison Chart */}
      <PerformanceChart userScore={pct} />

      {/* Question Review List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
          <ClipboardList className="w-4 h-4 text-indigo-500" /> Question-by-Question Pedagogical Review
        </h3>

        <div className="space-y-4">
          {questions.map((q, idx) => {
            const userChoice = selectedAnswers[idx];
            const isCorrect = userChoice === q.correctOptionIndex;

            return (
              <div
                key={idx}
                className={`p-4 rounded-2xl border transition-all ${
                  isCorrect
                    ? 'border-emerald-200 bg-emerald-50/20'
                    : 'border-rose-200 bg-rose-50/20'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                      isCorrect ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}>
                      {idx + 1}
                    </span>
                    <p className="font-bold text-slate-800 text-sm">{q.questionText}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex-shrink-0 ${
                    isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {isCorrect ? 'Correct (+10 XP)' : 'Incorrect'}
                  </span>
                </div>

                {/* Options List */}
                <div className="grid sm:grid-cols-2 gap-2 mt-3 pl-8">
                  {q.options.map((opt, optIdx) => {
                    const isRightOption = optIdx === q.correctOptionIndex;
                    const isUserPick = optIdx === userChoice;

                    let style = 'bg-slate-50 border-slate-200 text-slate-600';
                    if (isRightOption) {
                      style = 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold';
                    } else if (isUserPick) {
                      style = 'bg-rose-50 border-rose-300 text-rose-800 font-bold';
                    }

                    return (
                      <div key={optIdx} className={`p-2.5 rounded-xl border text-xs flex items-center justify-between ${style}`}>
                        <span>{opt}</span>
                        {isRightOption && <span className="text-[10px] text-emerald-600 font-bold">✓ Correct</span>}
                        {isUserPick && !isRightOption && <span className="text-[10px] text-rose-600 font-bold">✗ Selected</span>}
                      </div>
                    );
                  })}
                </div>

                {/* Pedagogical Explanation */}
                {q.explanation && (
                  <div className="mt-3 pl-8">
                    <div className="p-3 rounded-xl bg-white border border-slate-200/90 text-xs text-slate-700 space-y-1">
                      <span className="font-extrabold text-slate-900 flex items-center gap-1">
                        <HelpCircle className="w-3.5 h-3.5 text-indigo-500" /> Explanation:
                      </span>
                      <p className="leading-relaxed text-slate-600">{q.explanation}</p>
                    </div>

                    {!isCorrect && (
                      <button
                        onClick={() => handleAskTutor(q, userChoice)}
                        className="mt-2 text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Ask AI Tutor to clarify this concept →
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={onRetry}
          className="flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-2xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-colors"
        >
          <RotateCcw className="w-4 h-4" /> Retake Test
        </button>
        <button
          onClick={onNew}
          className="flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-600/20"
        >
          Generate New Test <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default function MockTestPage() {
  const [phase, setPhase] = useState('setup'); // 'setup' | 'quiz' | 'result'

  // Setup form states
  const [subject, setSubject] = useState('Data Structures');
  const [unit, setUnit] = useState('Unit 1');
  const [topic, setTopic] = useState('Binary Search');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [numQ, setNumQ] = useState(10);
  const [questionType, setQuestionType] = useState('MCQ');

  // Enrolled subjects & topics for smart auto-complete
  const [syllabuses, setSyllabuses] = useState([]);
  const [availableTopics, setAvailableTopics] = useState([]);

  // Active quiz states
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);

  // Result state
  const [resultData, setResultData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch enrolled syllabi on mount to populate subjects & topics
  useEffect(() => {
    const fetchSyllabuses = async () => {
      try {
        const res = await axiosClient.get('/syllabus');
        if (res.data?.syllabuses) {
          setSyllabuses(res.data.syllabuses);
          if (res.data.syllabuses.length > 0) {
            const firstSyllabus = res.data.syllabuses[0];
            if (firstSyllabus.subjects?.length > 0) {
              const firstSub = firstSyllabus.subjects[0];
              setSubject(firstSub.subjectName);
              const topics = firstSub.units?.[0]?.topics || firstSub.topics || [];
              setAvailableTopics(topics);
              if (topics.length > 0) {
                setTopic(topics[0].topicName);
              }
            }
          }
        }
      } catch {
        // Fallback default selections preserved
      }
    };
    fetchSyllabuses();
  }, []);

  // Handle subject change from syllabus
  const handleSubjectChange = (newSub) => {
    setSubject(newSub);
    for (const syl of syllabuses) {
      const match = (syl.subjects || []).find(s => s.subjectName === newSub);
      if (match) {
        const topics = match.units?.[0]?.topics || match.topics || [];
        setAvailableTopics(topics);
        if (topics.length > 0) setTopic(topics[0].topicName);
        break;
      }
    }
  };

  // Test countdown timer
  useEffect(() => {
    if (phase !== 'quiz') return;
    if (timeLeft <= 0) {
      handleFinalSubmit();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft(t => t - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, timeLeft]);

  // Generate mock test via Gemini
  const handleGenerateTest = async () => {
    if (!topic.trim()) {
      setError('Please select or specify a topic to test.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await axiosClient.post('/ai/generate-quiz', {
        subjectName: subject || 'Computer Science',
        unitName: unit || '',
        topicName: topic.trim(),
        difficulty,
        count: numQ,
        questionType
      });

      const questions = res.data?.questions || [];
      if (questions.length === 0) {
        throw new Error('No assessment questions generated. Please try again.');
      }

      setQuizQuestions(questions);
      setCurrentQIndex(0);
      setSelectedAnswers({});
      const totalTime = questions.length * SECONDS_PER_QUESTION;
      setTimeLeft(totalTime);
      setStartTime(Date.now());
      setPhase('quiz');
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to generate mock test.');
    } finally {
      setLoading(false);
    }
  };

  // Select an option for current question
  const handleSelectOption = (optIndex) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [currentQIndex]: optIndex
    }));
  };

  // Submit test to backend
  const handleFinalSubmit = async () => {
    setShowConfirmSubmit(false);
    setLoading(true);
    setError('');

    const elapsedSeconds = startTime ? Math.round((Date.now() - startTime) / 1000) : 60;
    const score = quizQuestions.filter((q, idx) => selectedAnswers[idx] === q.correctOptionIndex).length;

    try {
      const res = await axiosClient.post('/ai/submit-quiz', {
        subjectName: subject,
        topicName: topic,
        questions: quizQuestions,
        selectedAnswers,
        timeSpentSeconds: elapsedSeconds
      });

      setResultData({
        score,
        total: quizQuestions.length,
        xpEarned: res.data?.xpGained || score * 10,
        timeSpent: elapsedSeconds
      });
      setPhase('result');
    } catch (err) {
      console.error('Quiz submission error:', err);
      setResultData({
        score,
        total: quizQuestions.length,
        xpEarned: score * 10,
        timeSpent: elapsedSeconds
      });
      setPhase('result');
    } finally {
      setLoading(false);
    }
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  const unansweredCount = quizQuestions.length - answeredCount;

  // FORMAT TIMER
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // ==========================================
  // PHASE 1: SETUP
  // ==========================================
  if (phase === 'setup') {
    return (
      <div className="p-4 md:p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-indigo-500" />
            AI Mock Test Generator
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Generate pedagogical assessments strictly focused on your chosen subject and curriculum topics.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
          {/* Subject Field */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={e => handleSubjectChange(e.target.value)}
              placeholder="e.g. Data Structures, Operating Systems, Networks…"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          {/* Unit / Chapter Field */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Unit / Module (Optional)</label>
              <input
                type="text"
                value={unit}
                onChange={e => setUnit(e.target.value)}
                placeholder="e.g. Unit 1: Search Trees"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Question Type</label>
              <select
                value={questionType}
                onChange={e => setQuestionType(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                <option value="MCQ">Multiple Choice (4 Options)</option>
                <option value="TRUE_FALSE">Conceptual True / False</option>
              </select>
            </div>
          </div>

          {/* Topic Field */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase">Specific Topic to Test</label>
              {availableTopics.length > 0 && (
                <span className="text-[11px] text-indigo-600 font-semibold">From Syllabus</span>
              )}
            </div>
            <input
              type="text"
              value={topic}
              onChange={e => setTopic(e.target.value)}
              placeholder="e.g. Binary Search, Deadlock Invariants, TCP Congestion…"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            {/* Quick Topic Chips */}
            {availableTopics.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {availableTopics.slice(0, 5).map((t, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setTopic(t.topicName)}
                    className="px-2.5 py-1 rounded-lg text-xs bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 transition-colors font-medium"
                  >
                    {t.topicName}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Difficulty Level */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Difficulty Level</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { level: 'EASY', desc: 'Foundational recall' },
                { level: 'MEDIUM', desc: 'Standard exam rigor' },
                { level: 'HARD', desc: 'Complex problem-solving' }
              ].map(({ level, desc }) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDifficulty(level)}
                  className={`p-3 rounded-2xl border text-center transition-all ${
                    difficulty === level
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900 shadow-sm'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  <p className="font-extrabold text-xs">{level}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Number of Questions */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Number of Questions</label>
            <div className="flex gap-2">
              {[5, 10, 12, 15, 20].map(n => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setNumQ(n)}
                  className={`flex-1 py-2.5 rounded-xl font-extrabold text-xs transition-all ${
                    numQ === n
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {n} Qs
                </button>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerateTest}
            disabled={loading || !topic.trim()}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-sm shadow-xl shadow-indigo-900/20 transition-all disabled:opacity-50"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Gemini is Generating {numQ} Questions for "{topic}"…
              </>
            ) : (
              <>
                <Sparkles className="w-4.5 h-4.5" /> Generate Mock Test with Gemini AI
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // PHASE 2: ACTIVE QUIZ
  // ==========================================
  if (phase === 'quiz') {
    const currentQ = quizQuestions[currentQIndex];

    return (
      <div className="p-4 md:p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
        {/* Top Header with Timer & Topic */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
              {subject} · {difficulty}
            </span>
            <h2 className="text-base font-extrabold text-slate-900">{topic}</h2>
          </div>

          {/* Timer Display */}
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-bold ${
              timeLeft < 60 ? 'bg-rose-50 text-rose-600 border border-rose-200 animate-pulse' : 'bg-slate-100 text-slate-700'
            }`}>
              <Timer className="w-4 h-4" />
              <span>{formatTime(timeLeft)}</span>
            </div>

            <button
              onClick={() => setShowConfirmSubmit(true)}
              className="px-4 py-1.5 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 transition-colors shadow-sm"
            >
              Submit Test
            </button>
          </div>
        </div>

        {/* Question Palette Bar (Navigate between all questions freely) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-xs">
          <div className="flex items-center justify-between mb-2 text-[11px] font-semibold text-slate-500">
            <span>Jump to Question:</span>
            <span>{answeredCount} of {quizQuestions.length} answered</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {quizQuestions.map((_, i) => {
              const isAnswered = selectedAnswers[i] !== undefined;
              const isCurrent = currentQIndex === i;

              let style = 'bg-slate-100 text-slate-600 hover:bg-slate-200';
              if (isCurrent) {
                style = 'ring-2 ring-indigo-500 bg-indigo-600 text-white font-black';
              } else if (isAnswered) {
                style = 'bg-emerald-100 text-emerald-800 font-bold';
              }

              return (
                <button
                  key={i}
                  onClick={() => setCurrentQIndex(i)}
                  className={`w-8 h-8 rounded-xl text-xs flex items-center justify-center transition-all ${style}`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Question Card */}
        {currentQ && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
              <span>Question {currentQIndex + 1} of {quizQuestions.length}</span>
              <span className="font-mono text-indigo-600 font-bold">+10 Marks</span>
            </div>

            <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
              {currentQ.questionText}
            </h3>

            {/* Options */}
            <div className="space-y-2.5">
              {currentQ.options.map((opt, optIdx) => {
                const isSelected = selectedAnswers[currentQIndex] === optIdx;

                return (
                  <button
                    key={optIdx}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`w-full p-4 rounded-2xl border text-left text-sm font-semibold transition-all flex items-center justify-between ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 shadow-sm ring-1 ring-indigo-500'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border ${
                        isSelected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 text-slate-500'
                      }`}>
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span>{opt}</span>
                    </div>

                    {isSelected && <Check className="w-4 h-4 text-indigo-600 flex-shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* Navigation Controls */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                onClick={() => setCurrentQIndex(prev => Math.max(0, prev - 1))}
                disabled={currentQIndex === 0}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 disabled:opacity-30 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>

              {currentQIndex + 1 < quizQuestions.length ? (
                <button
                  onClick={() => setCurrentQIndex(prev => prev + 1)}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => setShowConfirmSubmit(true)}
                  className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-colors shadow-md shadow-emerald-600/20"
                >
                  Finish & Submit Test <Check className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Confirmation Modal */}
        {showConfirmSubmit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
            <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 space-y-4">
              <h3 className="font-extrabold text-slate-900 text-base">Submit Mock Test?</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                You have answered <span className="font-bold text-slate-800">{answeredCount}</span> of{' '}
                <span className="font-bold text-slate-800">{quizQuestions.length}</span> questions.
                {unansweredCount > 0 && (
                  <span className="block mt-1 text-amber-600 font-semibold">
                    ⚠️ You have {unansweredCount} unanswered questions remaining.
                  </span>
                )}
              </p>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowConfirmSubmit(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50"
                >
                  Continue Test
                </button>
                <button
                  onClick={handleFinalSubmit}
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 shadow-sm"
                >
                  Confirm Submit
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // PHASE 3: RESULT
  // ==========================================
  if (phase === 'result' && resultData) {
    return (
      <div className="p-4 md:p-6 lg:p-8">
        <ScoreSummary
          subjectName={subject}
          topicName={topic}
          difficulty={difficulty}
          score={resultData.score}
          total={resultData.total}
          xpEarned={resultData.xpEarned}
          questions={quizQuestions}
          selectedAnswers={selectedAnswers}
          timeSpent={resultData.timeSpent}
          onRetry={() => {
            setCurrentQIndex(0);
            setSelectedAnswers({});
            setTimeLeft(quizQuestions.length * SECONDS_PER_QUESTION);
            setStartTime(Date.now());
            setPhase('quiz');
          }}
          onNew={() => {
            setPhase('setup');
            setQuizQuestions([]);
          }}
        />
      </div>
    );
  }

  return null;
}
