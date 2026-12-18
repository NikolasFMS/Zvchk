import React from 'react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  body: string;
  highlight?: string;
  confirmLabel: string;
  cancelLabel: string;
  tone?: 'primary' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  body,
  highlight,
  confirmLabel,
  cancelLabel,
  tone = 'primary',
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#091523]/65 backdrop-blur-sm p-5"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <div
        className="animate-modal-enter w-full max-w-sm rounded-3xl bg-white dark:bg-[#13253B] border border-[#142B47]/10 dark:border-white/10 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-display text-xl font-bold text-[#142B47] dark:text-[#F4F7FB] text-balance">
          {title}
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-[#48607A] dark:text-[#A9BCD3]">
          {body}
        </p>
        {highlight && (
          <div className="mt-3 rounded-2xl bg-[#F2F6FB] dark:bg-[#0D1B2C] px-4 py-3 text-center font-display text-base font-bold text-[#142B47] dark:text-white border border-[#142B47]/10 dark:border-white/10">
            {highlight}
          </div>
        )}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[48px] rounded-2xl bg-[#EDF2F8] dark:bg-[#1C334E] px-4 py-3 text-sm font-bold text-[#142B47] dark:text-[#E2ECF7] active:scale-[0.97] transition-transform cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[48px] rounded-2xl px-4 py-3 text-sm font-bold text-white active:scale-[0.97] transition-transform cursor-pointer ${
              tone === 'danger'
                ? 'bg-[#DC3D2E] hover:bg-[#C73325]'
                : 'bg-[#EB5E3C] hover:bg-[#DC5130]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
