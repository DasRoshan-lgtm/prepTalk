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
    <div className="bg-white rounded-xl border border-stone-200/90 shadow-card p-6 space-y-5">
      <div className="flex items-center justify-between text-xs text-stone-500 font-semibold">
        <span className="flex items-center gap-1.5 text-stone-900 bg-stone-100 px-2.5 py-1 rounded-md border border-stone-200">
          <HelpCircle className="w-3.5 h-3.5 text-orange-600" /> Question {questionNumber} of {totalQuestions}
        </span>
        <span className="uppercase tracking-wider text-[11px]">Multiple Choice</span>
      </div>

      <h3 className="text-base md:text-lg font-bold text-stone-900 leading-snug">
        {question.question || question.questionText}
      </h3>

      <div className="space-y-2.5">
        {(question.options || []).map((opt, oIdx) => {
          const isSelected = selectedOptionIndex === oIdx;
          const letter = String.fromCharCode(65 + oIdx);

          return (
            <button
              key={oIdx}
              onClick={() => onSelectOption(oIdx)}
              className={`w-full text-left p-3.5 rounded-lg border transition-all flex items-center gap-3 ${
                isSelected
                  ? 'border-orange-600 bg-orange-50 text-stone-900 shadow-xs ring-1 ring-orange-500'
                  : 'border-stone-200 hover:border-stone-400 hover:bg-stone-50 text-stone-800'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-md flex items-center justify-center font-bold text-xs flex-shrink-0 transition-colors ${
                  isSelected
                    ? 'bg-orange-600 text-white'
                    : 'bg-stone-100 text-stone-600'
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
