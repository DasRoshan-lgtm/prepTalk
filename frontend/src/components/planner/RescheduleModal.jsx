import React from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import { Modal } from '../common/Modal';

export const RescheduleModal = ({ isOpen, onClose, onConfirm, isRescheduling = false, overdueCount = 0 }) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Adaptive Reschedule Engine"
      subtitle="Redistribute past incomplete topics into upcoming open study slots"
    >
      <div className="space-y-4 pt-2">
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 leading-relaxed">
            <p className="font-bold mb-1">Overdue Topics Detected</p>
            <p>
              The adaptive scheduler will preserve all your completed historical progress and redistribute
              uncompleted topics across future available days without violating your daily hours.
            </p>
          </div>
        </div>

        <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200 text-xs text-stone-600 space-y-1.5">
          <div className="flex justify-between font-semibold">
            <span>Pending Topics to Redistribute:</span>
            <span className="text-orange-600 font-bold">{overdueCount > 0 ? overdueCount : 'All overdue topics'}</span>
          </div>
          <div className="flex justify-between">
            <span>Target Exam Date:</span>
            <span className="text-stone-800 font-medium">Preserved</span>
          </div>
          <div className="flex justify-between">
            <span>Daily Max Capacity:</span>
            <span className="text-stone-800 font-medium">Standard Study Hours</span>
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            onClick={onClose}
            disabled={isRescheduling}
            className="flex-1 py-2 rounded-lg border border-stone-300 text-stone-700 font-semibold text-xs hover:bg-stone-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isRescheduling}
            className="flex-1 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            {isRescheduling ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Rescheduling…
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                Confirm & Rebalance
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default RescheduleModal;
