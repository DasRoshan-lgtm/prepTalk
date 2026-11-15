import React from 'react';
import { HelpCircle } from 'lucide-react';

export const QuestionCard = ({
  question,
  questionNumber,
  totalQuestions,
  selectedOptionIndex,
  onSelectOption
}) => {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
      <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
        <span className="flex items-center gap-1.5 text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
          <HelpCircle className="w-3.5 h-3.5" /> Question {questionNumber} of {totalQuestions}
        </span>
        <span className="uppercase tracking-wider">Multiple Choice</span>
      </div>

      <h3 className="text-base md:text-lg font-bold text-slate-900 leading-snug">
        {question.question || question.questionText}
      </h3>

      <div className="space-y-3">
        {(question.options || []).map((opt, oIdx) => {
          const isSelected = selectedOptionIndex === oIdx;
          const letter = String.fromCharCode(65 + oIdx);

          return (
            <button
              key={oIdx}
              onClick={() => onSelectOption(oIdx)}
              className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-3.5 ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 shadow-sm'
                  : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50 text-slate-700'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs flex-shrink-0 transition-colors ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {letter}
              </div>
              <span className="text-sm font-medium flex-1">{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuestionCard;
