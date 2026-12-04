import React from 'react';
import { Eye, X } from 'lucide-react';

interface PreviewModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}

export function PreviewModal({ open, title, subtitle, onClose, children }: PreviewModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs"
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl border border-[#202824] bg-[#0B0F0E] shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#202824] flex items-center justify-between gap-4 bg-[#080B0A]">
          <div className="flex items-center gap-2.5 min-w-0">
            <Eye className="w-4 h-4 text-[#00FF66] shrink-0" />
            <div className="min-w-0">
              <h2
                id="preview-modal-title"
                className="font-display text-base font-bold text-[#F4F7F1] truncate"
              >
                {title}
              </h2>
              {subtitle && (
                <p className="font-mono text-[11px] text-[#929B91] truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="p-1.5 rounded-lg text-[#929B91] hover:text-[#F4F7F1] hover:bg-[#141A18] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-sm text-[#D7E0D5]">{children}</div>
      </div>
    </div>
  );
}
