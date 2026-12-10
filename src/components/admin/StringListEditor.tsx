import { Plus, X } from 'lucide-react';
import { useState } from 'react';

interface StringListEditorProps {
  label: string;
  items: string[];
  placeholder?: string;
  onChange: (next: string[]) => void;
}

export function StringListEditor({
  label,
  items,
  placeholder = 'Add an item...',
  onChange,
}: StringListEditorProps) {
  const [draft, setDraft] = useState('');

  const addItem = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onChange([...items, trimmed]);
    setDraft('');
  };

  const removeItem = (idx: number) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-[#D7E0D5]">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addItem();
            }
          }}
          placeholder={placeholder}
          className="flex-1 px-3 py-2 rounded-xl border border-[#202824] bg-[#060908] text-xs text-[#F4F7F1] placeholder:text-[#66726A] focus:outline-none focus:border-[#00FF66]"
        />
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#26322B] bg-[#101414] text-xs font-semibold text-[#00FF66] hover:border-[#00FF66] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add</span>
        </button>
      </div>

      {items.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {items.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#202824] bg-[#101414] text-xs text-[#D7E0D5]"
            >
              <span className="max-w-[260px] truncate">{item}</span>
              <button
                type="button"
                onClick={() => removeItem(idx)}
                aria-label={`Remove ${item}`}
                className="text-[#929B91] hover:text-red-400 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
