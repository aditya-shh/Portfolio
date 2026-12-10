import type { PublishStatus } from '../../types/cms';

export const INPUT_CLASS =
  'w-full px-3.5 py-2.5 rounded-xl border border-[#202824] bg-[#060908] text-sm text-[#F4F7F1] placeholder:text-[#66726A] focus:outline-none focus:border-[#00FF66]';

export const TEXTAREA_CLASS =
  'w-full px-3.5 py-2.5 rounded-xl border border-[#202824] bg-[#060908] text-sm text-[#F4F7F1] placeholder:text-[#66726A] focus:outline-none focus:border-[#00FF66] resize-y';

export const SELECT_CLASS =
  'w-full px-3.5 py-2.5 rounded-xl border border-[#202824] bg-[#060908] text-sm text-[#F4F7F1] focus:outline-none focus:border-[#00FF66]';

export function StatusBadge({ status }: { status: PublishStatus }) {
  const styles: Record<PublishStatus, string> = {
    published: 'border-[#00FF66]/40 bg-[#00FF66]/10 text-[#00FF66]',
    draft: 'border-amber-400/40 bg-amber-400/10 text-amber-300',
    archived: 'border-[#333D37] bg-[#141A18] text-[#929B91]',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border font-mono text-[10px] uppercase tracking-wider ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export function StatusFilterBar({
  value,
  onChange,
  counts,
}: {
  value: 'all' | PublishStatus;
  onChange: (next: 'all' | PublishStatus) => void;
  counts: { all: number; published: number; draft: number; archived: number };
}) {
  const tabs: Array<{ id: 'all' | PublishStatus; label: string; count: number }> = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'published', label: 'Published', count: counts.published },
    { id: 'draft', label: 'Drafts', count: counts.draft },
    { id: 'archived', label: 'Archived', count: counts.archived },
  ];

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {tabs.map((tab) => {
        const active = value === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
              active
                ? 'bg-[#00FF66] text-[#060908] font-semibold'
                : 'border border-[#202824] bg-[#0B0F0E] text-[#929B91] hover:text-[#F4F7F1]'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        );
      })}
    </div>
  );
}

export function reorderList<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function ConfirmModal({
  title,
  description,
  confirmLabel = 'Confirm',
  onCancel,
  onConfirm,
}: {
  title: string;
  description: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
    >
      <div className="max-w-md w-full rounded-2xl border border-[#202824] bg-[#0B0F0E] p-6 space-y-4 shadow-2xl">
        <h3 className="font-display text-lg font-bold text-[#F4F7F1]">{title}</h3>
        <p className="text-xs text-[#929B91] leading-relaxed">{description}</p>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-[#202824] bg-[#101414] text-xs font-semibold text-[#D7E0D5] hover:border-[#00FF66] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl bg-red-500 text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
