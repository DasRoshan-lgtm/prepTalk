import React from 'react';
import { Check, X, RotateCcw, ChevronRight, Zap, HelpCircle } from 'lucide-react';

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
        <h2 className="text-2xl font-bold text-slate-900">{topicName}</h2>
        <div className="flex items-center gap-2.5 mt-2 flex-wrap">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
            {total * 10} marks
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700">
            Score: {score}/{total}
          </span>
          {xpEarned > 0 && (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-500" /> +{xpEarned} XP Earned
            </span>
          )}
        </div>
      </div>

      {/* Score Gauge Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white p-6 shadow-xl flex items-center gap-6">
        <div className="relative w-24 h-24 flex-shrink-0 flex items-center justify-center">
          <svg className="w-24 h-24 transform -rotate-90">
            <circle
              cx="48"
              cy="48"
              r="40"
              stroke="currentColor"
              strokeWidth="6"
              className="text-white/20"
              fill="transparent"
            />
            <circle
              cx="48"
              cy="48"
              r="40"
              stroke="#2dd4bf"
              strokeWidth="6"
              strokeDasharray={251.2}
              strokeDashoffset={251.2 - (251.2 * pct) / 100}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center font-black text-xl">
            {pct}%
          </div>
        </div>

        <div className="space-y-1">
          <h3 className="font-extrabold text-lg">Diagnostic Analysis</h3>
          <p className="text-purple-100 text-xs leading-relaxed">
            {pct >= 80
              ? 'Outstanding performance! Concepts are rock-solid and verified.'
              : pct >= 60
              ? 'Good conceptual baseline. Review explanations below for full mastery.'
              : 'Review recommended topics with your AI tutor to solidify core principles.'}
          </p>
        </div>
      </div>

      {/* Detailed Solutions */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-indigo-500" /> Detailed Solutions & Explanations
        </h3>

        <div className="space-y-4">
          {questions.map((q, idx) => {
            const chosen = selectedAnswers[idx];
            const correctIdx = q.correctIndex ?? q.correctOptionIndex ?? 0;
            const isCorrect = chosen === correctIdx;

            return (
              <div
                key={idx}
                className={`p-4 rounded-2xl border transition-all ${
                  isCorrect ? 'border-emerald-200 bg-emerald-50/20' : 'border-rose-200 bg-rose-50/20'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="font-semibold text-sm text-slate-800">
                    {idx + 1}. {q.question || q.questionText}
                  </p>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1 ${
                      isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {isCorrect ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                    {isCorrect ? 'Correct' : 'Incorrect'}
                  </span>
                </div>

                <div className="space-y-1 text-xs mb-2">
                  {(q.options || []).map((opt, oIdx) => {
                    const wasChosen = chosen === oIdx;
                    const isRight = correctIdx === oIdx;

                    return (
                      <div
                        key={oIdx}
                        className={`p-2 rounded-xl border ${
                          isRight
                            ? 'bg-emerald-100/60 border-emerald-300 font-semibold text-emerald-900'
                            : wasChosen
                            ? 'bg-rose-100/60 border-rose-300 font-semibold text-rose-900'
                            : 'border-transparent text-slate-600'
                        }`}
                      >
                        {String.fromCharCode(65 + oIdx)}. {opt}
                        {isRight && ' ✅ (Correct Answer)'}
                        {wasChosen && !isRight && ' ❌ (Your selection)'}
                      </div>
                    );
                  })}
                </div>

                {q.explanation && (
                  <p className="text-xs text-slate-600 bg-white p-2.5 rounded-xl border border-slate-200 mt-2 leading-relaxed">
                    <span className="font-bold text-slate-700">Explanation: </span>
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-2">
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-2xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-colors"
          >
            <RotateCcw className="w-4 h-4" /> Retry Test
          </button>
        )}
        {onNew && (
          <button
            onClick={onNew}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-600/20"
          >
            New Quiz <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default ScoreSummary;
