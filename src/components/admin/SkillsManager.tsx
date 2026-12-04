import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  GripVertical,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  PublishStatus,
  SkillCategoryName,
  SkillLearningStatus,
  SkillRecord,
} from '../../types/cms';
import { adminFetch } from '../../lib/adminApi';
import { AVAILABLE_TECH_ICON_KEYS, TechLogo } from '../skills/TechLogo';
import { CloudinaryUploadField } from './CloudinaryUploadField';
import { ConfirmModal } from './ConfirmModal';
import { PreviewModal } from './PreviewModal';
import { StringListEditor } from './StringListEditor';
import {
  INPUT_CLASS,
  reorderList,
  SELECT_CLASS,
  StatusBadge,
  StatusFilterBar,
  TEXTAREA_CLASS,
} from './AdminUi';

const SKILL_CATEGORIES: SkillCategoryName[] = [
  'Frontend',
  'Backend',
  'Database & Storage',
  'DevOps & Cloud',
  'Programming Languages',
  'Tools & Development Environment',
];

const LEARNING_STATUSES: SkillLearningStatus[] = ['Experienced', 'Learning', 'Exploring'];

interface SkillDraftForm {
  id?: number;
  name: string;
  slug: string;
  category: SkillCategoryName;
  description: string;
  proficiency_level: number;
  learning_status: SkillLearningStatus;
  logo_url: string | null;
  logo_public_id: string | null;
  icon_key: string;
  what_i_know: string[];
  practical_usage: string;
  related_projects: string[];
  other_contexts: string[];
  related_skills: string[];
  status: PublishStatus;
}

function emptySkillForm(): SkillDraftForm {
  return {
    name: '',
    slug: '',
    category: 'Frontend',
    description: '',
    proficiency_level: 80,
    learning_status: 'Experienced',
    logo_url: null,
    logo_public_id: null,
    icon_key: 'react',
    what_i_know: [],
    practical_usage: '',
    related_projects: [],
    other_contexts: [],
    related_skills: [],
    status: 'draft',
  };
}

export function SkillsManager({
  cloudinaryConfigured,
  onChanged,
}: {
  cloudinaryConfigured: boolean;
  onChanged: () => void;
}) {
  const [items, setItems] = useState<SkillRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | PublishStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | SkillCategoryName>('all');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<SkillDraftForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [previewItem, setPreviewItem] = useState<SkillRecord | null>(null);
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    variant: 'danger' | 'accent';
    action: () => Promise<void>;
  } | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const loadSkills = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{ items: SkillRecord[] }>('/api/admin/skills');
      setItems(res.items);
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Load failed.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSkills();
  }, [loadSkills]);

  const counts = useMemo(
    () => ({
      all: items.length,
      published: items.filter((i) => i.status === 'published').length,
      draft: items.filter((i) => i.status === 'draft').length,
      archived: items.filter((i) => i.status === 'archived').length,
    }),
    [items],
  );

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filter !== 'all' && item.status !== filter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, filter, categoryFilter, search]);

  const persistReorder = async (nextItems: SkillRecord[]) => {
    setItems(nextItems);
    try {
      await adminFetch('/api/admin/skills/reorder', {
        method: 'POST',
        body: JSON.stringify({ orderedIds: nextItems.map((i) => i.id) }),
      });
      onChanged();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save new order.',
      });
      void loadSkills();
    }
  };

  const moveItem = (id: number, delta: number) => {
    const idx = items.findIndex((i) => i.id === id);
    if (idx < 0) return;
    const target = idx + delta;
    if (target < 0 || target >= items.length) return;
    void persistReorder(reorderList(items, idx, target));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setFeedback(null);

    try {
      if (editing.id) {
        await adminFetch(`/api/admin/skills/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(editing),
        });
        setFeedback({ type: 'ok', text: `Updated skill "${editing.name}".` });
      } else {
        await adminFetch('/api/admin/skills', {
          method: 'POST',
          body: JSON.stringify(editing),
        });
        setFeedback({ type: 'ok', text: `Created skill "${editing.name}" (${editing.status}).` });
      }
      setEditing(null);
      await loadSkills();
      onChanged();
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (item: SkillRecord) => {
    setEditing({
      id: item.id,
      name: item.name,
      slug: item.slug,
      category: item.category,
      description: item.description,
      proficiency_level: item.proficiency_level,
      learning_status: item.learning_status,
      logo_url: item.logo_url,
      logo_public_id: item.logo_public_id,
      icon_key: item.icon_key,
      what_i_know: item.what_i_know || [],
      practical_usage: item.practical_usage || '',
      related_projects: item.related_projects || [],
      other_contexts: item.other_contexts || [],
      related_skills: item.related_skills || [],
      status: item.status,
    });
  };

  const requestStatusChange = (item: SkillRecord, nextStatus: PublishStatus) => {
    const isPublish = nextStatus === 'published';
    setConfirmState({
      open: true,
      title: isPublish ? 'Publish Skill' : `Set Status to ${nextStatus}`,
      message: isPublish
        ? `Publish "${item.name}" so it becomes immediately visible on your public portfolio?`
        : `Move "${item.name}" to ${nextStatus}? It will no longer appear on public pages.`,
      confirmLabel: isPublish ? 'Publish Now' : `Set ${nextStatus}`,
      variant: 'accent',
      action: async () => {
        await adminFetch(`/api/admin/skills/${item.id}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status: nextStatus }),
        });
        await loadSkills();
        onChanged();
      },
    });
  };

  const requestDelete = (item: SkillRecord) => {
    setConfirmState({
      open: true,
      title: 'Delete Skill',
      message: `Permanently delete "${item.name}" from PostgreSQL? This action cannot be undone.`,
      confirmLabel: 'Delete Skill',
      variant: 'danger',
      action: async () => {
        await adminFetch(`/api/admin/skills/${item.id}`, { method: 'DELETE' });
        await loadSkills();
        onChanged();
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#F4F7F1]">
              Skills & Tech Stack Manager
            </h2>
            <p className="text-xs text-[#929B91] mt-1">
              Manage categories, proficiency levels, custom SVG/Cloudinary icons, drag-and-drop ordering, and publication status.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditing(emptySkillForm())}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00FF66] text-[#060908] text-xs font-semibold hover:opacity-90 cursor-pointer self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Add Skill</span>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <StatusFilterBar value={filter} onChange={setFilter} counts={counts} />

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'all' | SkillCategoryName)}
              aria-label="Filter by category"
              className="px-3 py-1.5 rounded-lg border border-[#202824] bg-[#060908] text-xs text-[#F4F7F1] focus:outline-none focus:border-[#00FF66]"
            >
              <option value="all">All Categories</option>
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#929B91] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search skills..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-[#202824] bg-[#060908] text-xs text-[#F4F7F1] placeholder:text-[#66726A] focus:outline-none focus:border-[#00FF66]"
              />
            </div>
          </div>
        </div>

        {feedback && (
          <div
            role={feedback.type === 'err' ? 'alert' : 'status'}
            className={`rounded-xl border px-4 py-3 text-xs font-medium ${
              feedback.type === 'ok'
                ? 'border-[#00FF66]/40 bg-[#00FF66]/10 text-[#00FF66]'
                : 'border-red-500/40 bg-red-500/10 text-red-400'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {editing && (
          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-[#00FF66]/35 bg-[#080B0A] p-5 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#202824] pb-3">
              <h3 className="font-display text-base font-bold text-[#F4F7F1]">
                {editing.id ? `Edit Skill: ${editing.name}` : 'Create New Skill'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg text-[#929B91] hover:text-[#F4F7F1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Skill Name *</label>
                <input
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="e.g. Docker"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Category *</label>
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value as SkillCategoryName })
                  }
                  className={SELECT_CLASS}
                >
                  {SKILL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Learning Status</label>
                <select
                  value={editing.learning_status}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      learning_status: e.target.value as SkillLearningStatus,
                    })
                  }
                  className={SELECT_CLASS}
                >
                  {LEARNING_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">
                  Proficiency Level ({editing.proficiency_level}%)
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={editing.proficiency_level}
                  onChange={(e) =>
                    setEditing({ ...editing, proficiency_level: Number(e.target.value) })
                  }
                  className="w-full accent-[#00FF66]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Built-in Icon</label>
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl border border-[#202824] bg-[#101414] flex items-center justify-center shrink-0">
                    <TechLogo
                      iconKey={editing.icon_key}
                      logoUrl={editing.logo_url}
                      name={editing.name || 'Icon'}
                      className="w-5 h-5"
                    />
                  </div>
                  <select
                    value={editing.icon_key}
                    onChange={(e) => setEditing({ ...editing, icon_key: e.target.value })}
                    className={SELECT_CLASS}
                  >
                    {AVAILABLE_TECH_ICON_KEYS.map((key) => (
                      <option key={key} value={key}>
                        {key}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Visibility Status</label>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as PublishStatus })
                  }
                  className={SELECT_CLASS}
                >
                  <option value="draft">Draft (Hidden)</option>
                  <option value="published">Published (Live)</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#D7E0D5]">Description</label>
              <textarea
                rows={2}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                placeholder="Summary of your proficiency and how you use this technology..."
                className={TEXTAREA_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#D7E0D5]">Practical Usage Notes</label>
              <textarea
                rows={2}
                value={editing.practical_usage}
                onChange={(e) => setEditing({ ...editing, practical_usage: e.target.value })}
                placeholder="Concrete workflows, deployments, or systems built with it..."
                className={TEXTAREA_CLASS}
              />
            </div>

            <CloudinaryUploadField
              label="Custom Skill Logo (optional override)"
              folder="skills"
              accept="image/jpeg,image/png,image/webp"
              valueUrl={editing.logo_url}
              valuePublicId={editing.logo_public_id}
              assetType="image"
              cloudinaryConfigured={cloudinaryConfigured}
              onUploaded={({ url, publicId }) =>
                setEditing({ ...editing, logo_url: url, logo_public_id: publicId })
              }
              onCleared={() =>
                setEditing({ ...editing, logo_url: null, logo_public_id: null })
              }
              onUrlChange={(url) => setEditing({ ...editing, logo_url: url || null })}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <StringListEditor
                label="What I Know (Key Capabilities)"
                items={editing.what_i_know}
                placeholder="e.g. Hooks, state management..."
                onChange={(next) => setEditing({ ...editing, what_i_know: next })}
              />
              <StringListEditor
                label="Related Project Slugs"
                items={editing.related_projects}
                placeholder="e.g. e-commerce-platform"
                onChange={(next) => setEditing({ ...editing, related_projects: next })}
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border border-[#202824] text-xs font-semibold text-[#D7E0D5] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#00FF66] text-[#060908] text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{editing.id ? 'Save Changes' : 'Create Skill'}</span>
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#929B91]">
            <Loader2 className="w-4 h-4 animate-spin text-[#00FF66]" />
            <span>Loading skills...</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#929B91] border border-dashed border-[#202824] rounded-xl">
            No skills match the selected filter.
          </div>
        ) : (
          <div className="space-y-2">
            {filteredItems.map((item) => {
              const globalIdx = items.findIndex((x) => x.id === item.id);
              const canDrag = filter === 'all' && categoryFilter === 'all' && !search.trim();

              return (
                <div
                  key={item.id}
                  draggable={canDrag}
                  onDragStart={() => setDragIndex(globalIdx)}
                  onDragOver={(e) => {
                    if (canDrag) e.preventDefault();
                  }}
                  onDrop={() => {
                    if (canDrag && dragIndex !== null && dragIndex !== globalIdx) {
                      void persistReorder(reorderList(items, dragIndex, globalIdx));
                    }
                    setDragIndex(null);
                  }}
                  className="rounded-xl border border-[#202824] bg-[#080B0A] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#2B3730] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {canDrag && (
                      <GripVertical
                        aria-hidden="true"
                        className="w-4 h-4 text-[#5A675F] shrink-0 cursor-grab"
                      />
                    )}
                    <div className="w-10 h-10 rounded-xl border border-[#202824] bg-[#101414] flex items-center justify-center shrink-0">
                      <TechLogo
                        iconKey={item.icon_key}
                        logoUrl={item.logo_url}
                        name={item.name}
                        className="w-5 h-5"
                      />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-semibold text-[#F4F7F1]">
                          {item.name}
                        </span>
                        <StatusBadge status={item.status} />
                        <span className="font-mono text-[10px] text-[#929B91]">
                          {item.learning_status} · {item.proficiency_level}%
                        </span>
                      </div>
                      <p className="font-mono text-[11px] text-[#7D897E] truncate">
                        {item.category} — {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveItem(item.id, -1)}
                      disabled={globalIdx === 0}
                      title="Move up"
                      aria-label={`Move ${item.name} up`}
                      className="p-1.5 rounded-lg border border-[#202824] text-[#929B91] hover:text-[#F4F7F1] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(item.id, 1)}
                      disabled={globalIdx === items.length - 1}
                      title="Move down"
                      aria-label={`Move ${item.name} down`}
                      className="p-1.5 rounded-lg border border-[#202824] text-[#929B91] hover:text-[#F4F7F1] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      title="Preview"
                      aria-label={`Preview ${item.name}`}
                      className="p-1.5 rounded-lg border border-[#202824] text-[#929B91] hover:text-[#00FF66] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#202824] text-xs text-[#D7E0D5] hover:border-[#00FF66] cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    {item.status !== 'published' ? (
                      <button
                        type="button"
                        onClick={() => requestStatusChange(item, 'published')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#00FF66]/15 border border-[#00FF66]/40 text-xs font-semibold text-[#00FF66] hover:bg-[#00FF66]/25 cursor-pointer"
                      >
                        Publish
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => requestStatusChange(item, 'draft')}
                        className="px-2.5 py-1.5 rounded-lg border border-amber-400/35 text-xs text-amber-300 hover:bg-amber-400/10 cursor-pointer"
                      >
                        Unpublish
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => requestDelete(item)}
                      aria-label={`Delete ${item.name}`}
                      className="p-1.5 rounded-lg border border-[#202824] text-red-400 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <PreviewModal
        open={Boolean(previewItem)}
        title={previewItem?.name || 'Skill Preview'}
        subtitle={
          previewItem
            ? `${previewItem.category} · ${previewItem.learning_status} (${previewItem.proficiency_level}%)`
            : undefined
        }
        onClose={() => setPreviewItem(null)}
      >
        {previewItem && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl border border-[#202824] bg-[#101414] flex items-center justify-center">
                <TechLogo
                  iconKey={previewItem.icon_key}
                  logoUrl={previewItem.logo_url}
                  name={previewItem.name}
                  className="w-6 h-6"
                />
              </div>
              <div>
                <StatusBadge status={previewItem.status} />
                <p className="text-xs text-[#929B91] mt-1">{previewItem.description}</p>
              </div>
            </div>
            {previewItem.practical_usage && (
              <div>
                <div className="font-mono text-xs text-[#00FF66] mb-1">Practical Usage</div>
                <p className="text-xs text-[#D7E0D5]">{previewItem.practical_usage}</p>
              </div>
            )}
            {previewItem.what_i_know.length > 0 && (
              <div>
                <div className="font-mono text-xs text-[#00FF66] mb-1">What I Know</div>
                <ul className="space-y-1 text-xs text-[#D7E0D5]">
                  {previewItem.what_i_know.map((k, idx) => (
                    <li key={idx}>· {k}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </PreviewModal>

      <ConfirmModal
        open={Boolean(confirmState?.open)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel}
        variant={confirmState?.variant || 'danger'}
        onCancel={() => setConfirmState(null)}
        onConfirm={async () => {
          if (!confirmState) return;
          try {
            await confirmState.action();
          } catch (err) {
            setFeedback({
              type: 'err',
              text: err instanceof Error ? err.message : 'Action failed.',
            });
          } finally {
            setConfirmState(null);
          }
        }}
      />
    </div>
  );
}
