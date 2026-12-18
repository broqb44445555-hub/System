import React from 'react';
import { RotateCcw, X } from 'lucide-react';

interface ResetConfirmModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  open,
  onCancel,
  onConfirm,
}) => {
  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-dialog-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-xl border border-[#C59B27]/50 bg-[#0F172A] p-5 text-[#F8FAFC] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        style={{ fontFamily: "'Battambang', sans-serif" }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#881313]/30 text-[#FCA5A5]">
              <RotateCcw className="h-5 w-5" />
            </div>
            <h2 id="reset-dialog-title" className="text-base font-bold text-[#F8FAFC]">
              បញ្ជាក់ការកំណត់ឡើងវិញ
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="បិទ"
            className="rounded-md p-1 text-[#94A3B8] hover:bg-[#1E293B] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
          តើអ្នកពិតជាចង់កំណត់ទិន្នន័យទាំងអស់ត្រឡប់ទៅលំនាំដើមវិញមែនទេ? រូបថត ឡូហ្គោ និងអក្សរដែលបានកែសម្រួលទាំងអស់នឹងត្រូវបានលុបចេញ។
        </p>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[#334155] bg-[#1E293B] px-4 py-2 text-xs font-bold text-[#E2E8F0] hover:bg-[#334155] cursor-pointer"
          >
            បោះបង់
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-[#991B1B] px-4 py-2 text-xs font-bold text-white hover:bg-[#B91C1C] cursor-pointer"
          >
            កំណត់ឡើងវិញ
          </button>
        </div>
      </div>
    </div>
  );
};
