import React from 'react';
import { RotateCcw, ChevronRight, Zap, HelpCircle } from 'lucide-react';

export const ScoreSummary = ({
  topicName = 'Assessment',
  score = 0,
  total = 5,
  xpEarned = 0,
  questions = [],
  selectedAnswers = {},
  onRetry,
  onNew
}) => {
  const pct = Math.round((score / total) * 100);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header Info */}
      <div>
        <h2 className="text-2xl font-bold text-stone-900">{topicName}</h2>
        <div className="flex items-center gap-2 mt-2 flex-wrap">
          <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-stone-100 text-stone-700 border border-stone-200">
            {total * 10} marks
          </span>
          <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
            Score: {score}/{total}
          </span>
          {xpEarned > 0 && (
            <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-orange-50 text-orange-800 border border-orange-200 flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-orange-600" /> +{xpEarned} XP Earned
            </span>
          )}
        </div>
      </div>

      {/* Score Gauge Card */}
      <div className="relative overflow-hidden rounded-xl bg-stone-950 text-white p-6 shadow-card border border-stone-800 flex items-center gap-6">
        <div className="relative w-20 h-20 flex-shrink-0 flex items-center justify-center">
          <svg className="w-20 h-20 transform -rotate-90">
            <circle
              cx="40"
              cy="40"
              r="34"
              stroke="currentColor"
              strokeWidth="5"
              className="text-stone-800"
              fill="transparent"
            />
            <circle
              cx="40"
              cy="40"
              r="34"
              stroke="#EA580C"
              strokeWidth="5"
              strokeDasharray={213.6}
              strokeDashoffset={213.6 - (213.6 * pct) / 100}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center font-bold text-lg text-white">
            {pct}%
          </div>
        </div>

        <div className="space-y-1">
          <h3 className="font-bold text-base text-white">Diagnostic Analysis</h3>
          <p className="text-stone-300 text-xs leading-relaxed">
            {pct >= 80
              ? 'Outstanding performance. Core conceptual foundations verified.'
              : pct >= 60
              ? 'Solid baseline. Review explanations below for full topic mastery.'
              : 'Review recommended topics with your AI tutor to solidify principles.'}
          </p>
        </div>
      </div>

      {/* Detailed Solutions */}
      <div className="bg-white rounded-xl border border-stone-200/90 shadow-card p-6 space-y-4">
        <h3 className="font-bold text-stone-900 text-base flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-orange-600" /> Detailed Solutions & Explanations
        </h3>

        <div className="space-y-3">
          {questions.map((q, idx) => {
            const chosen = selectedAnswers[idx];
            const correctIdx = q.correctIndex ?? q.correctOptionIndex ?? 0;
            const isCorrect = chosen === correctIdx;

            return (
              <div
                key={idx}
                className={`p-3.5 rounded-lg border transition-all ${
                  isCorrect ? 'border-emerald-200 bg-emerald-50/20' : 'border-rose-200 bg-rose-50/20'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="font-semibold text-xs text-stone-900">
                    {idx + 1}. {q.question || q.questionText}
                  </p>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border flex-shrink-0 ${
                    isCorrect ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
                  }`}>
                    {isCorrect ? 'Correct' : 'Incorrect'}
                  </span>
                </div>

                {q.explanation && (
                  <p className="text-xs text-stone-600 mt-1 pl-4 border-l-2 border-stone-300">
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={onRetry}
          className="flex-1 py-2 rounded-lg border border-stone-300 text-stone-700 font-semibold text-xs hover:bg-stone-50 transition-colors flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Retake Test
        </button>
        <button
          onClick={onNew}
          className="flex-1 py-2 rounded-lg bg-orange-600 text-white font-semibold text-xs hover:bg-orange-700 transition-colors flex items-center justify-center gap-1.5"
        >
          Generate New Test <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default ScoreSummary;
