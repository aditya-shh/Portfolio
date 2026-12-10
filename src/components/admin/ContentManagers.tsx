import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Eye,
  FileText,
  GripVertical,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AchievementRecord,
  CertificateRecord,
  EducationRecord,
  ExperienceRecord,
  PublishStatus,
  SocialLinkRecord,
} from '../../types/cms';
import { adminFetch } from '../../lib/adminApi';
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

interface ManagerProps {
  cloudinaryConfigured: boolean;
  onChanged: () => void;
}

function useCrudCollection<T extends { id: number; status: PublishStatus }>(
  apiPath: string,
  reorderEntity: string,
  onChanged: () => void,
) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | PublishStatus>('all');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    variant: 'danger' | 'accent';
    action: () => Promise<void>;
  } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{ items: T[] }>(apiPath);
      setItems(res.items);
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Load failed.' });
    } finally {
      setLoading(false);
    }
  }, [apiPath]);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo(
    () => ({
      all: items.length,
      published: items.filter((i) => i.status === 'published').length,
      draft: items.filter((i) => i.status === 'draft').length,
      archived: items.filter((i) => i.status === 'archived').length,
    }),
    [items],
  );

  const filteredItems = useMemo(
    () => items.filter((i) => (filter === 'all' ? true : i.status === filter)),
    [items, filter],
  );

  const persistReorder = async (nextItems: T[]) => {
    setItems(nextItems);
    try {
      await adminFetch(`/api/admin/${reorderEntity}/reorder`, {
        method: 'POST',
        body: JSON.stringify({ orderedIds: nextItems.map((i) => i.id) }),
      });
      onChanged();
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Reorder failed.' });
      void load();
    }
  };

  const moveItem = (id: number, delta: number) => {
    const idx = items.findIndex((i) => i.id === id);
    if (idx < 0) return;
    const target = idx + delta;
    if (target < 0 || target >= items.length) return;
    void persistReorder(reorderList(items, idx, target));
  };

  const requestStatusChange = (id: number, label: string, nextStatus: PublishStatus) => {
    const isPublish = nextStatus === 'published';
    setConfirmState({
      open: true,
      title: isPublish ? 'Publish Item' : `Set Status to ${nextStatus}`,
      message: isPublish
        ? `Publish "${label}" so it appears on your live portfolio?`
        : `Move "${label}" to ${nextStatus}?`,
      confirmLabel: isPublish ? 'Publish Now' : `Set ${nextStatus}`,
      variant: 'accent',
      action: async () => {
        await adminFetch(`${apiPath}/${id}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status: nextStatus }),
        });
        await load();
        onChanged();
      },
    });
  };

  const requestDelete = (id: number, label: string) => {
    setConfirmState({
      open: true,
      title: 'Confirm Deletion',
      message: `Permanently delete "${label}"? This action cannot be undone.`,
      confirmLabel: 'Delete',
      variant: 'danger',
      action: async () => {
        await adminFetch(`${apiPath}/${id}`, { method: 'DELETE' });
        await load();
        onChanged();
      },
    });
  };

  return {
    items,
    filteredItems,
    loading,
    filter,
    setFilter,
    counts,
    feedback,
    setFeedback,
    load,
    dragIndex,
    setDragIndex,
    persistReorder,
    moveItem,
    confirmState,
    setConfirmState,
    requestStatusChange,
    requestDelete,
  };
}

// ============================================================================
// 1. EDUCATION MANAGER
// ============================================================================
export function EducationManager({ onChanged }: Omit<ManagerProps, 'cloudinaryConfigured'>) {
  const crud = useCrudCollection<EducationRecord>('/api/admin/education', 'education', onChanged);
  const [editing, setEditing] = useState<Partial<EducationRecord> | null>(null);
  const [saving, setSaving] = useState(false);
  const [previewItem, setPreviewItem] = useState<EducationRecord | null>(null);

  const openNew = () =>
    setEditing({
      degree: '',
      institution: '',
      university: '',
      location: '',
      start_date: '',
      end_date: '',
      currently_studying: false,
      period_label: '',
      status_label: '',
      description: '',
      focus_areas: [],
      status: 'draft',
    });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    crud.setFeedback(null);
    try {
      if (editing.id) {
        await adminFetch(`/api/admin/education/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(editing),
        });
        crud.setFeedback({ type: 'ok', text: `Updated education "${editing.degree}".` });
      } else {
        await adminFetch('/api/admin/education', {
          method: 'POST',
          body: JSON.stringify(editing),
        });
        crud.setFeedback({ type: 'ok', text: `Added education "${editing.degree}".` });
      }
      setEditing(null);
      await crud.load();
      onChanged();
    } catch (err) {
      crud.setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#F4F7F1]">
              Education & Qualifications
            </h2>
            <p className="text-xs text-[#929B91] mt-1">
              Manage degrees, colleges, coursework focus areas, and display order.
            </p>
          </div>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00FF66] text-[#060908] text-xs font-semibold cursor-pointer self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Add Education</span>
          </button>
        </div>

        <StatusFilterBar value={crud.filter} onChange={crud.setFilter} counts={crud.counts} />

        {crud.feedback && (
          <div
            role={crud.feedback.type === 'err' ? 'alert' : 'status'}
            className={`rounded-xl border px-4 py-3 text-xs font-medium ${
              crud.feedback.type === 'ok'
                ? 'border-[#00FF66]/40 bg-[#00FF66]/10 text-[#00FF66]'
                : 'border-red-500/40 bg-red-500/10 text-red-400'
            }`}
          >
            {crud.feedback.text}
          </div>
        )}

        {editing && (
          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-[#00FF66]/35 bg-[#080B0A] p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#202824] pb-3">
              <h3 className="font-display text-base font-bold text-[#F4F7F1]">
                {editing.id ? 'Edit Education' : 'Add Education Record'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 text-[#929B91] hover:text-[#F4F7F1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Degree / Program *</label>
                <input
                  type="text"
                  required
                  value={editing.degree || ''}
                  onChange={(e) => setEditing({ ...editing, degree: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Institution *</label>
                <input
                  type="text"
                  required
                  value={editing.institution || ''}
                  onChange={(e) => setEditing({ ...editing, institution: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">University / Board</label>
                <input
                  type="text"
                  value={editing.university || ''}
                  onChange={(e) => setEditing({ ...editing, university: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Location</label>
                <input
                  type="text"
                  value={editing.location || ''}
                  onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Period Label</label>
                <input
                  type="text"
                  value={editing.period_label || ''}
                  onChange={(e) => setEditing({ ...editing, period_label: e.target.value })}
                  placeholder="e.g. 2022 – Present"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Status Badge Text</label>
                <input
                  type="text"
                  value={editing.status_label || ''}
                  onChange={(e) => setEditing({ ...editing, status_label: e.target.value })}
                  placeholder="e.g. Undergraduate · Currently Studying"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Start Year/Date</label>
                <input
                  type="text"
                  value={editing.start_date || ''}
                  onChange={(e) => setEditing({ ...editing, start_date: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">End Year/Date</label>
                <input
                  type="text"
                  disabled={Boolean(editing.currently_studying)}
                  value={editing.currently_studying ? 'Present' : editing.end_date || ''}
                  onChange={(e) => setEditing({ ...editing, end_date: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Publish Status</label>
                <select
                  value={editing.status || 'draft'}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as PublishStatus })
                  }
                  className={SELECT_CLASS}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[#D7E0D5] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.currently_studying)}
                onChange={(e) =>
                  setEditing({ ...editing, currently_studying: e.target.checked })
                }
                className="accent-[#00FF66]"
              />
              <span>Currently Studying</span>
            </label>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#D7E0D5]">Description</label>
              <textarea
                rows={2}
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className={TEXTAREA_CLASS}
              />
            </div>

            <StringListEditor
              label="Focus Areas / Subjects"
              items={editing.focus_areas || []}
              placeholder="e.g. Operating Systems..."
              onChange={(next) => setEditing({ ...editing, focus_areas: next })}
            />

            <div className="flex justify-end gap-3 pt-2">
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
                <span>Save Education</span>
              </button>
            </div>
          </form>
        )}

        {crud.loading ? (
          <div className="py-10 flex justify-center text-xs text-[#929B91] gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#00FF66]" />
            <span>Loading education records...</span>
          </div>
        ) : (
          <div className="space-y-2.5">
            {crud.filteredItems.map((item) => {
              const globalIdx = crud.items.findIndex((x) => x.id === item.id);
              const canDrag = crud.filter === 'all';
              return (
                <div
                  key={item.id}
                  draggable={canDrag}
                  onDragStart={() => crud.setDragIndex(globalIdx)}
                  onDragOver={(e) => canDrag && e.preventDefault()}
                  onDrop={() => {
                    if (canDrag && crud.dragIndex !== null && crud.dragIndex !== globalIdx) {
                      void crud.persistReorder(reorderList(crud.items, crud.dragIndex, globalIdx));
                    }
                    crud.setDragIndex(null);
                  }}
                  className="rounded-xl border border-[#202824] bg-[#080B0A] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {canDrag && <GripVertical className="w-4 h-4 text-[#5A675F] shrink-0 cursor-grab" />}
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-semibold text-[#F4F7F1]">
                          {item.degree}
                        </span>
                        <StatusBadge status={item.status} />
                      </div>
                      <p className="font-mono text-[11px] text-[#7D897E] truncate">
                        {item.institution} · {item.period_label || item.status_label}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => crud.moveItem(item.id, -1)}
                      disabled={globalIdx === 0}
                      className="p-1.5 rounded-lg border border-[#202824] text-[#929B91] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => crud.moveItem(item.id, 1)}
                      disabled={globalIdx === crud.items.length - 1}
                      className="p-1.5 rounded-lg border border-[#202824] text-[#929B91] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="p-1.5 rounded-lg border border-[#202824] text-[#929B91] hover:text-[#00FF66] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#202824] text-xs text-[#D7E0D5] hover:border-[#00FF66] cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    {item.status !== 'published' ? (
                      <button
                        type="button"
                        onClick={() => crud.requestStatusChange(item.id, item.degree, 'published')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#00FF66]/15 border border-[#00FF66]/40 text-xs font-semibold text-[#00FF66] cursor-pointer"
                      >
                        Publish
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => crud.requestStatusChange(item.id, item.degree, 'draft')}
                        className="px-2.5 py-1.5 rounded-lg border border-amber-400/35 text-xs text-amber-300 cursor-pointer"
                      >
                        Unpublish
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => crud.requestDelete(item.id, item.degree)}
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
        title={previewItem?.degree || 'Education Preview'}
        subtitle={previewItem?.institution}
        onClose={() => setPreviewItem(null)}
      >
        {previewItem && (
          <div className="space-y-3 text-xs">
            <StatusBadge status={previewItem.status} />
            <p className="text-[#929B91]">
              {previewItem.university} · {previewItem.location} · {previewItem.period_label}
            </p>
            <p className="text-[#D7E0D5]">{previewItem.description}</p>
            {previewItem.focus_areas.length > 0 && (
              <p className="font-mono text-[#00FF66]">
                Focus: {previewItem.focus_areas.join(' · ')}
              </p>
            )}
          </div>
        )}
      </PreviewModal>

      <ConfirmModal
        open={Boolean(crud.confirmState?.open)}
        title={crud.confirmState?.title || ''}
        message={crud.confirmState?.message || ''}
        confirmLabel={crud.confirmState?.confirmLabel}
        variant={crud.confirmState?.variant || 'danger'}
        onCancel={() => crud.setConfirmState(null)}
        onConfirm={async () => {
          if (!crud.confirmState) return;
          try {
            await crud.confirmState.action();
          } catch (err) {
            crud.setFeedback({
              type: 'err',
              text: err instanceof Error ? err.message : 'Action failed.',
            });
          } finally {
            crud.setConfirmState(null);
          }
        }}
      />
    </div>
  );
}

// ============================================================================
// 2. CERTIFICATES MANAGER
// ============================================================================
export function CertificatesManager({ cloudinaryConfigured, onChanged }: ManagerProps) {
  const crud = useCrudCollection<CertificateRecord>(
    '/api/admin/certificates',
    'certificates',
    onChanged,
  );
  const [editing, setEditing] = useState<Partial<CertificateRecord> | null>(null);
  const [saving, setSaving] = useState(false);
  const [previewItem, setPreviewItem] = useState<CertificateRecord | null>(null);

  const openNew = () =>
    setEditing({
      title: '',
      issuer: '',
      issue_date: '',
      expiry_date: '',
      credential_id: '',
      credential_url: '',
      certificate_file_url: '',
      cloudinary_public_id: null,
      asset_type: 'image',
      description: '',
      status: 'draft',
    });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.certificate_file_url?.trim()) {
      crud.setFeedback({
        type: 'err',
        text: 'Please upload a certificate image/PDF or provide a valid asset URL.',
      });
      return;
    }

    setSaving(true);
    crud.setFeedback(null);
    try {
      const payload = {
        ...editing,
        credential_url: editing.credential_url?.trim() || null,
      };
      if (editing.id) {
        await adminFetch(`/api/admin/certificates/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        crud.setFeedback({ type: 'ok', text: `Updated certificate "${editing.title}".` });
      } else {
        await adminFetch('/api/admin/certificates', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        crud.setFeedback({ type: 'ok', text: `Added certificate "${editing.title}".` });
      }
      setEditing(null);
      await crud.load();
      onChanged();
    } catch (err) {
      crud.setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#F4F7F1]">Certificates Manager</h2>
            <p className="text-xs text-[#929B91] mt-1">
              Upload verified certificate images or PDFs to Cloudinary and control what appears on the Certificate Wall.
            </p>
          </div>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00FF66] text-[#060908] text-xs font-semibold cursor-pointer self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Certificate</span>
          </button>
        </div>

        <StatusFilterBar value={crud.filter} onChange={crud.setFilter} counts={crud.counts} />

        {crud.feedback && (
          <div
            role={crud.feedback.type === 'err' ? 'alert' : 'status'}
            className={`rounded-xl border px-4 py-3 text-xs font-medium ${
              crud.feedback.type === 'ok'
                ? 'border-[#00FF66]/40 bg-[#00FF66]/10 text-[#00FF66]'
                : 'border-red-500/40 bg-red-500/10 text-red-400'
            }`}
          >
            {crud.feedback.text}
          </div>
        )}

        {editing && (
          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-[#00FF66]/35 bg-[#080B0A] p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#202824] pb-3">
              <h3 className="font-display text-base font-bold text-[#F4F7F1]">
                {editing.id ? `Edit Certificate: ${editing.title}` : 'Add New Certificate'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 text-[#929B91] hover:text-[#F4F7F1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Certificate Title *</label>
                <input
                  type="text"
                  required
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Issuing Organization *</label>
                <input
                  type="text"
                  required
                  value={editing.issuer || ''}
                  onChange={(e) => setEditing({ ...editing, issuer: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Issue Date</label>
                <input
                  type="text"
                  value={editing.issue_date || ''}
                  onChange={(e) => setEditing({ ...editing, issue_date: e.target.value })}
                  placeholder="e.g. Oct 2025"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Expiry Date (optional)</label>
                <input
                  type="text"
                  value={editing.expiry_date || ''}
                  onChange={(e) => setEditing({ ...editing, expiry_date: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Credential ID</label>
                <input
                  type="text"
                  value={editing.credential_id || ''}
                  onChange={(e) => setEditing({ ...editing, credential_id: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Verification URL</label>
                <input
                  type="url"
                  value={editing.credential_url || ''}
                  onChange={(e) => setEditing({ ...editing, credential_url: e.target.value })}
                  placeholder="https://..."
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <CloudinaryUploadField
              label="Certificate Image or PDF *"
              folder="certificates"
              accept="image/jpeg,image/png,image/webp,application/pdf,.pdf"
              valueUrl={editing.certificate_file_url || null}
              valuePublicId={editing.cloudinary_public_id || null}
              assetType={editing.asset_type}
              cloudinaryConfigured={cloudinaryConfigured}
              onUploaded={({ url, publicId, assetType }) =>
                setEditing({
                  ...editing,
                  certificate_file_url: url,
                  cloudinary_public_id: publicId,
                  asset_type: assetType,
                })
              }
              onCleared={() =>
                setEditing({
                  ...editing,
                  certificate_file_url: '',
                  cloudinary_public_id: null,
                })
              }
              onUrlChange={(url) =>
                setEditing({
                  ...editing,
                  certificate_file_url: url,
                  asset_type: url.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image',
                })
              }
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Description</label>
                <textarea
                  rows={2}
                  value={editing.description || ''}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className={TEXTAREA_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Visibility Status</label>
                <select
                  value={editing.status || 'draft'}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as PublishStatus })
                  }
                  className={SELECT_CLASS}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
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
                <span>Save Certificate</span>
              </button>
            </div>
          </form>
        )}

        {crud.loading ? (
          <div className="py-10 flex justify-center text-xs text-[#929B91] gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#00FF66]" />
            <span>Loading certificates...</span>
          </div>
        ) : crud.filteredItems.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#929B91] border border-dashed border-[#202824] rounded-xl">
            No certificates uploaded yet. Click "Upload Certificate" to add one.
          </div>
        ) : (
          <div className="space-y-2.5">
            {crud.filteredItems.map((item) => {
              const globalIdx = crud.items.findIndex((x) => x.id === item.id);
              const canDrag = crud.filter === 'all';
              return (
                <div
                  key={item.id}
                  draggable={canDrag}
                  onDragStart={() => crud.setDragIndex(globalIdx)}
                  onDragOver={(e) => canDrag && e.preventDefault()}
                  onDrop={() => {
                    if (canDrag && crud.dragIndex !== null && crud.dragIndex !== globalIdx) {
                      void crud.persistReorder(reorderList(crud.items, crud.dragIndex, globalIdx));
                    }
                    crud.setDragIndex(null);
                  }}
                  className="rounded-xl border border-[#202824] bg-[#080B0A] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {canDrag && <GripVertical className="w-4 h-4 text-[#5A675F] shrink-0 cursor-grab" />}
                    <div className="w-12 h-10 rounded-lg border border-[#202824] bg-[#101414] overflow-hidden flex items-center justify-center shrink-0">
                      {item.asset_type === 'image' ? (
                        <img
                          src={item.certificate_file_url}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <FileText className="w-4 h-4 text-[#00FF66]" />
                      )}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-semibold text-[#F4F7F1]">
                          {item.title}
                        </span>
                        <StatusBadge status={item.status} />
                      </div>
                      <p className="font-mono text-[11px] text-[#7D897E] truncate">
                        {item.issuer} {item.issue_date ? `· ${item.issue_date}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => crud.moveItem(item.id, -1)}
                      disabled={globalIdx === 0}
                      className="p-1.5 rounded-lg border border-[#202824] text-[#929B91] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => crud.moveItem(item.id, 1)}
                      disabled={globalIdx === crud.items.length - 1}
                      className="p-1.5 rounded-lg border border-[#202824] text-[#929B91] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="p-1.5 rounded-lg border border-[#202824] text-[#929B91] hover:text-[#00FF66] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#202824] text-xs text-[#D7E0D5] hover:border-[#00FF66] cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    {item.status !== 'published' ? (
                      <button
                        type="button"
                        onClick={() => crud.requestStatusChange(item.id, item.title, 'published')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#00FF66]/15 border border-[#00FF66]/40 text-xs font-semibold text-[#00FF66] cursor-pointer"
                      >
                        Publish
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => crud.requestStatusChange(item.id, item.title, 'draft')}
                        className="px-2.5 py-1.5 rounded-lg border border-amber-400/35 text-xs text-amber-300 cursor-pointer"
                      >
                        Unpublish
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => crud.requestDelete(item.id, item.title)}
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
        title={previewItem?.title || 'Certificate Preview'}
        subtitle={previewItem?.issuer}
        onClose={() => setPreviewItem(null)}
      >
        {previewItem && (
          <div className="space-y-4">
            <StatusBadge status={previewItem.status} />
            {previewItem.asset_type === 'image' ? (
              <img
                src={previewItem.certificate_file_url}
                alt={previewItem.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-72 object-contain rounded-xl border border-[#202824] bg-[#060908]"
              />
            ) : (
              <div className="rounded-xl border border-[#202824] bg-[#101414] p-6 text-center space-y-2">
                <Award className="w-8 h-8 mx-auto text-[#00FF66]" />
                <a
                  href={previewItem.certificate_file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-mono text-[#00FF66] underline"
                >
                  Open PDF Certificate
                </a>
              </div>
            )}
            <p className="text-xs text-[#D7E0D5]">{previewItem.description}</p>
          </div>
        )}
      </PreviewModal>

      <ConfirmModal
        open={Boolean(crud.confirmState?.open)}
        title={crud.confirmState?.title || ''}
        message={crud.confirmState?.message || ''}
        confirmLabel={crud.confirmState?.confirmLabel}
        variant={crud.confirmState?.variant || 'danger'}
        onCancel={() => crud.setConfirmState(null)}
        onConfirm={async () => {
          if (!crud.confirmState) return;
          try {
            await crud.confirmState.action();
          } catch (err) {
            crud.setFeedback({
              type: 'err',
              text: err instanceof Error ? err.message : 'Action failed.',
            });
          } finally {
            crud.setConfirmState(null);
          }
        }}
      />
    </div>
  );
}

// ============================================================================
// 3. EXPERIENCE & INTERNSHIPS MANAGER
// ============================================================================
export function ExperienceManager({ onChanged }: Omit<ManagerProps, 'cloudinaryConfigured'>) {
  const crud = useCrudCollection<ExperienceRecord>('/api/admin/experience', 'experience', onChanged);
  const [editing, setEditing] = useState<Partial<ExperienceRecord> | null>(null);
  const [saving, setSaving] = useState(false);
  const [previewItem, setPreviewItem] = useState<ExperienceRecord | null>(null);

  const openNew = () =>
    setEditing({
      company: '',
      position: '',
      employment_type: 'Internship',
      location: '',
      start_date: '',
      end_date: '',
      currently_working: false,
      period_label: '',
      description: '',
      highlights: [],
      technologies: [],
      status: 'draft',
    });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    crud.setFeedback(null);
    try {
      if (editing.id) {
        await adminFetch(`/api/admin/experience/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(editing),
        });
        crud.setFeedback({ type: 'ok', text: `Updated experience "${editing.position}".` });
      } else {
        await adminFetch('/api/admin/experience', {
          method: 'POST',
          body: JSON.stringify(editing),
        });
        crud.setFeedback({ type: 'ok', text: `Created experience "${editing.position}".` });
      }
      setEditing(null);
      await crud.load();
      onChanged();
    } catch (err) {
      crud.setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#F4F7F1]">
              Experience & Internships Manager
            </h2>
            <p className="text-xs text-[#929B91] mt-1">
              Manage work experience, internships, practical engineering builds, highlights, and tech stack tags.
            </p>
          </div>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00FF66] text-[#060908] text-xs font-semibold cursor-pointer self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Add Experience</span>
          </button>
        </div>

        <StatusFilterBar value={crud.filter} onChange={crud.setFilter} counts={crud.counts} />

        {crud.feedback && (
          <div
            role={crud.feedback.type === 'err' ? 'alert' : 'status'}
            className={`rounded-xl border px-4 py-3 text-xs font-medium ${
              crud.feedback.type === 'ok'
                ? 'border-[#00FF66]/40 bg-[#00FF66]/10 text-[#00FF66]'
                : 'border-red-500/40 bg-red-500/10 text-red-400'
            }`}
          >
            {crud.feedback.text}
          </div>
        )}

        {editing && (
          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-[#00FF66]/35 bg-[#080B0A] p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#202824] pb-3">
              <h3 className="font-display text-base font-bold text-[#F4F7F1]">
                {editing.id ? `Edit: ${editing.position}` : 'New Experience / Internship'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 text-[#929B91] hover:text-[#F4F7F1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Position / Role Title *</label>
                <input
                  type="text"
                  required
                  value={editing.position || ''}
                  onChange={(e) => setEditing({ ...editing, position: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Company / Context *</label>
                <input
                  type="text"
                  required
                  value={editing.company || ''}
                  onChange={(e) => setEditing({ ...editing, company: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Employment Type</label>
                <select
                  value={editing.employment_type || 'Internship'}
                  onChange={(e) => setEditing({ ...editing, employment_type: e.target.value })}
                  className={SELECT_CLASS}
                >
                  <option value="Full-Time">Full-Time</option>
                  <option value="Internship">Internship</option>
                  <option value="Part-Time">Part-Time</option>
                  <option value="Freelance">Freelance</option>
                  <option value="Academic & Independent">Academic & Independent</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Location</label>
                <input
                  type="text"
                  value={editing.location || ''}
                  onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Period Label</label>
                <input
                  type="text"
                  value={editing.period_label || ''}
                  onChange={(e) => setEditing({ ...editing, period_label: e.target.value })}
                  placeholder="e.g. Jun 2025 – Present"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Visibility Status</label>
                <select
                  value={editing.status || 'draft'}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as PublishStatus })
                  }
                  className={SELECT_CLASS}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[#D7E0D5] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.currently_working)}
                onChange={(e) => setEditing({ ...editing, currently_working: e.target.checked })}
                className="accent-[#00FF66]"
              />
              <span>Currently Working Here</span>
            </label>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#D7E0D5]">Summary / Description</label>
              <textarea
                rows={3}
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className={TEXTAREA_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <StringListEditor
                label="Key Highlights"
                items={editing.highlights || []}
                placeholder="Add milestone bullet..."
                onChange={(next) => setEditing({ ...editing, highlights: next })}
              />
              <StringListEditor
                label="Technologies Used"
                items={editing.technologies || []}
                placeholder="Add technology..."
                onChange={(next) => setEditing({ ...editing, technologies: next })}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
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
                <span>Save Experience</span>
              </button>
            </div>
          </form>
        )}

        {crud.loading ? (
          <div className="py-10 flex justify-center text-xs text-[#929B91] gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#00FF66]" />
            <span>Loading experience records...</span>
          </div>
        ) : (
          <div className="space-y-2.5">
            {crud.filteredItems.map((item) => {
              const globalIdx = crud.items.findIndex((x) => x.id === item.id);
              const canDrag = crud.filter === 'all';
              return (
                <div
                  key={item.id}
                  draggable={canDrag}
                  onDragStart={() => crud.setDragIndex(globalIdx)}
                  onDragOver={(e) => canDrag && e.preventDefault()}
                  onDrop={() => {
                    if (canDrag && crud.dragIndex !== null && crud.dragIndex !== globalIdx) {
                      void crud.persistReorder(reorderList(crud.items, crud.dragIndex, globalIdx));
                    }
                    crud.setDragIndex(null);
                  }}
                  className="rounded-xl border border-[#202824] bg-[#080B0A] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {canDrag && <GripVertical className="w-4 h-4 text-[#5A675F] shrink-0 cursor-grab" />}
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-semibold text-[#F4F7F1]">
                          {item.position}
                        </span>
                        <StatusBadge status={item.status} />
                      </div>
                      <p className="font-mono text-[11px] text-[#7D897E] truncate">
                        {item.company} · {item.employment_type} · {item.period_label}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => crud.moveItem(item.id, -1)}
                      disabled={globalIdx === 0}
                      className="p-1.5 rounded-lg border border-[#202824] text-[#929B91] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => crud.moveItem(item.id, 1)}
                      disabled={globalIdx === crud.items.length - 1}
                      className="p-1.5 rounded-lg border border-[#202824] text-[#929B91] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="p-1.5 rounded-lg border border-[#202824] text-[#929B91] hover:text-[#00FF66] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#202824] text-xs text-[#D7E0D5] hover:border-[#00FF66] cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    {item.status !== 'published' ? (
                      <button
                        type="button"
                        onClick={() => crud.requestStatusChange(item.id, item.position, 'published')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#00FF66]/15 border border-[#00FF66]/40 text-xs font-semibold text-[#00FF66] cursor-pointer"
                      >
                        Publish
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => crud.requestStatusChange(item.id, item.position, 'draft')}
                        className="px-2.5 py-1.5 rounded-lg border border-amber-400/35 text-xs text-amber-300 cursor-pointer"
                      >
                        Unpublish
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => crud.requestDelete(item.id, item.position)}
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
        title={previewItem?.position || 'Experience Preview'}
        subtitle={previewItem?.company}
        onClose={() => setPreviewItem(null)}
      >
        {previewItem && (
          <div className="space-y-3 text-xs">
            <StatusBadge status={previewItem.status} />
            <p className="text-[#D7E0D5]">{previewItem.description}</p>
            {previewItem.highlights.length > 0 && (
              <ul className="space-y-1 text-[#929B91]">
                {previewItem.highlights.map((h, i) => (
                  <li key={i}>· {h}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </PreviewModal>

      <ConfirmModal
        open={Boolean(crud.confirmState?.open)}
        title={crud.confirmState?.title || ''}
        message={crud.confirmState?.message || ''}
        confirmLabel={crud.confirmState?.confirmLabel}
        variant={crud.confirmState?.variant || 'danger'}
        onCancel={() => crud.setConfirmState(null)}
        onConfirm={async () => {
          if (!crud.confirmState) return;
          try {
            await crud.confirmState.action();
          } catch (err) {
            crud.setFeedback({
              type: 'err',
              text: err instanceof Error ? err.message : 'Action failed.',
            });
          } finally {
            crud.setConfirmState(null);
          }
        }}
      />
    </div>
  );
}

// ============================================================================
// 4. ACHIEVEMENTS MANAGER
// ============================================================================
export function AchievementsManager({ cloudinaryConfigured, onChanged }: ManagerProps) {
  const crud = useCrudCollection<AchievementRecord>(
    '/api/admin/achievements',
    'achievements',
    onChanged,
  );
  const [editing, setEditing] = useState<Partial<AchievementRecord> | null>(null);
  const [saving, setSaving] = useState(false);

  const openNew = () =>
    setEditing({
      title: '',
      organization: '',
      date: '',
      description: '',
      image_url: null,
      cloudinary_public_id: null,
      status: 'draft',
    });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    crud.setFeedback(null);
    try {
      if (editing.id) {
        await adminFetch(`/api/admin/achievements/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(editing),
        });
        crud.setFeedback({ type: 'ok', text: `Updated achievement "${editing.title}".` });
      } else {
        await adminFetch('/api/admin/achievements', {
          method: 'POST',
          body: JSON.stringify(editing),
        });
        crud.setFeedback({ type: 'ok', text: `Added achievement "${editing.title}".` });
      }
      setEditing(null);
      await crud.load();
      onChanged();
    } catch (err) {
      crud.setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#F4F7F1]">Achievements Manager</h2>
            <p className="text-xs text-[#929B91] mt-1">
              Manage hackathons, awards, technical honors, and recognition items shown on About & Experience pages.
            </p>
          </div>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00FF66] text-[#060908] text-xs font-semibold cursor-pointer self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Add Achievement</span>
          </button>
        </div>

        <StatusFilterBar value={crud.filter} onChange={crud.setFilter} counts={crud.counts} />

        {crud.feedback && (
          <div
            role={crud.feedback.type === 'err' ? 'alert' : 'status'}
            className={`rounded-xl border px-4 py-3 text-xs font-medium ${
              crud.feedback.type === 'ok'
                ? 'border-[#00FF66]/40 bg-[#00FF66]/10 text-[#00FF66]'
                : 'border-red-500/40 bg-red-500/10 text-red-400'
            }`}
          >
            {crud.feedback.text}
          </div>
        )}

        {editing && (
          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-[#00FF66]/35 bg-[#080B0A] p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#202824] pb-3">
              <h3 className="font-display text-base font-bold text-[#F4F7F1]">
                {editing.id ? `Edit Achievement: ${editing.title}` : 'New Achievement'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 text-[#929B91] hover:text-[#F4F7F1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Title *</label>
                <input
                  type="text"
                  required
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Organization</label>
                <input
                  type="text"
                  value={editing.organization || ''}
                  onChange={(e) => setEditing({ ...editing, organization: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Date</label>
                <input
                  type="text"
                  value={editing.date || ''}
                  onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                  placeholder="e.g. Nov 2025"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Description</label>
                <textarea
                  rows={2}
                  value={editing.description || ''}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className={TEXTAREA_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Visibility Status</label>
                <select
                  value={editing.status || 'draft'}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as PublishStatus })
                  }
                  className={SELECT_CLASS}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <CloudinaryUploadField
              label="Achievement Photo / Badge (optional)"
              folder="achievements"
              accept="image/jpeg,image/png,image/webp"
              valueUrl={editing.image_url || null}
              valuePublicId={editing.cloudinary_public_id || null}
              assetType="image"
              cloudinaryConfigured={cloudinaryConfigured}
              onUploaded={({ url, publicId }) =>
                setEditing({ ...editing, image_url: url, cloudinary_public_id: publicId })
              }
              onCleared={() =>
                setEditing({ ...editing, image_url: null, cloudinary_public_id: null })
              }
              onUrlChange={(url) => setEditing({ ...editing, image_url: url || null })}
            />

            <div className="flex justify-end gap-3 pt-2">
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
                <span>Save Achievement</span>
              </button>
            </div>
          </form>
        )}

        {crud.loading ? (
          <div className="py-10 flex justify-center text-xs text-[#929B91] gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#00FF66]" />
            <span>Loading achievements...</span>
          </div>
        ) : crud.filteredItems.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#929B91] border border-dashed border-[#202824] rounded-xl">
            No achievements recorded yet.
          </div>
        ) : (
          <div className="space-y-2.5">
            {crud.filteredItems.map((item) => {
              const globalIdx = crud.items.findIndex((x) => x.id === item.id);
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#202824] bg-[#080B0A] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-sm font-semibold text-[#F4F7F1]">
                        {item.title}
                      </span>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="font-mono text-[11px] text-[#7D897E] truncate">
                      {item.organization} {item.date ? `· ${item.date}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => crud.moveItem(item.id, -1)}
                      disabled={globalIdx === 0}
                      className="p-1.5 rounded-lg border border-[#202824] text-[#929B91] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => crud.moveItem(item.id, 1)}
                      disabled={globalIdx === crud.items.length - 1}
                      className="p-1.5 rounded-lg border border-[#202824] text-[#929B91] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#202824] text-xs text-[#D7E0D5] hover:border-[#00FF66] cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    {item.status !== 'published' ? (
                      <button
                        type="button"
                        onClick={() => crud.requestStatusChange(item.id, item.title, 'published')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#00FF66]/15 border border-[#00FF66]/40 text-xs font-semibold text-[#00FF66] cursor-pointer"
                      >
                        Publish
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => crud.requestStatusChange(item.id, item.title, 'draft')}
                        className="px-2.5 py-1.5 rounded-lg border border-amber-400/35 text-xs text-amber-300 cursor-pointer"
                      >
                        Unpublish
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => crud.requestDelete(item.id, item.title)}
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

      <ConfirmModal
        open={Boolean(crud.confirmState?.open)}
        title={crud.confirmState?.title || ''}
        message={crud.confirmState?.message || ''}
        confirmLabel={crud.confirmState?.confirmLabel}
        variant={crud.confirmState?.variant || 'danger'}
        onCancel={() => crud.setConfirmState(null)}
        onConfirm={async () => {
          if (!crud.confirmState) return;
          try {
            await crud.confirmState.action();
          } catch (err) {
            crud.setFeedback({
              type: 'err',
              text: err instanceof Error ? err.message : 'Action failed.',
            });
          } finally {
            crud.setConfirmState(null);
          }
        }}
      />
    </div>
  );
}

// ============================================================================
// 5. SOCIAL LINKS MANAGER
// ============================================================================
export function SocialLinksManager({ onChanged }: Omit<ManagerProps, 'cloudinaryConfigured'>) {
  const crud = useCrudCollection<SocialLinkRecord>(
    '/api/admin/social-links',
    'social-links',
    onChanged,
  );
  const [editing, setEditing] = useState<Partial<SocialLinkRecord> | null>(null);
  const [saving, setSaving] = useState(false);

  const openNew = () =>
    setEditing({
      platform: '',
      url: '',
      icon: 'globe',
      status: 'draft',
    });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    crud.setFeedback(null);
    try {
      if (editing.id) {
        await adminFetch(`/api/admin/social-links/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(editing),
        });
        crud.setFeedback({ type: 'ok', text: `Updated link "${editing.platform}".` });
      } else {
        await adminFetch('/api/admin/social-links', {
          method: 'POST',
          body: JSON.stringify(editing),
        });
        crud.setFeedback({ type: 'ok', text: `Added social link "${editing.platform}".` });
      }
      setEditing(null);
      await crud.load();
      onChanged();
    } catch (err) {
      crud.setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#F4F7F1]">Social Links Manager</h2>
            <p className="text-xs text-[#929B91] mt-1">
              Manage external links rendered in the Footer, Home Identity Card, and Contact page.
            </p>
          </div>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00FF66] text-[#060908] text-xs font-semibold cursor-pointer self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Add Social Link</span>
          </button>
        </div>

        <StatusFilterBar value={crud.filter} onChange={crud.setFilter} counts={crud.counts} />

        {crud.feedback && (
          <div
            role={crud.feedback.type === 'err' ? 'alert' : 'status'}
            className={`rounded-xl border px-4 py-3 text-xs font-medium ${
              crud.feedback.type === 'ok'
                ? 'border-[#00FF66]/40 bg-[#00FF66]/10 text-[#00FF66]'
                : 'border-red-500/40 bg-red-500/10 text-red-400'
            }`}
          >
            {crud.feedback.text}
          </div>
        )}

        {editing && (
          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-[#00FF66]/35 bg-[#080B0A] p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#202824] pb-3">
              <h3 className="font-display text-base font-bold text-[#F4F7F1]">
                {editing.id ? `Edit Link: ${editing.platform}` : 'Add Social Link'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 text-[#929B91] hover:text-[#F4F7F1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Platform Name *</label>
                <input
                  type="text"
                  required
                  value={editing.platform || ''}
                  onChange={(e) => setEditing({ ...editing, platform: e.target.value })}
                  placeholder="e.g. GitHub"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="md:col-span-2 space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">URL *</label>
                <input
                  type="text"
                  required
                  value={editing.url || ''}
                  onChange={(e) => setEditing({ ...editing, url: e.target.value })}
                  placeholder="https://... or mailto:..."
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Icon</label>
                <select
                  value={editing.icon || 'globe'}
                  onChange={(e) => setEditing({ ...editing, icon: e.target.value })}
                  className={SELECT_CLASS}
                >
                  <option value="github">GitHub</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="mail">Email</option>
                  <option value="twitter">Twitter / X</option>
                  <option value="globe">Website / Globe</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <div className="w-48 space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Visibility Status</label>
                <select
                  value={editing.status || 'draft'}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as PublishStatus })
                  }
                  className={SELECT_CLASS}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="flex gap-3">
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
                  <span>Save Link</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {crud.loading ? (
          <div className="py-10 flex justify-center text-xs text-[#929B91] gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#00FF66]" />
            <span>Loading social links...</span>
          </div>
        ) : (
          <div className="space-y-2.5">
            {crud.filteredItems.map((item) => {
              const globalIdx = crud.items.findIndex((x) => x.id === item.id);
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#202824] bg-[#080B0A] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-sm font-semibold text-[#F4F7F1]">
                        {item.platform}
                      </span>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="font-mono text-[11px] text-[#7D897E] truncate">{item.url}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => crud.moveItem(item.id, -1)}
                      disabled={globalIdx === 0}
                      className="p-1.5 rounded-lg border border-[#202824] text-[#929B91] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => crud.moveItem(item.id, 1)}
                      disabled={globalIdx === crud.items.length - 1}
                      className="p-1.5 rounded-lg border border-[#202824] text-[#929B91] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#202824] text-xs text-[#D7E0D5] hover:border-[#00FF66] cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    {item.status !== 'published' ? (
                      <button
                        type="button"
                        onClick={() => crud.requestStatusChange(item.id, item.platform, 'published')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#00FF66]/15 border border-[#00FF66]/40 text-xs font-semibold text-[#00FF66] cursor-pointer"
                      >
                        Publish
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => crud.requestStatusChange(item.id, item.platform, 'draft')}
                        className="px-2.5 py-1.5 rounded-lg border border-amber-400/35 text-xs text-amber-300 cursor-pointer"
                      >
                        Unpublish
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => crud.requestDelete(item.id, item.platform)}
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

      <ConfirmModal
        open={Boolean(crud.confirmState?.open)}
        title={crud.confirmState?.title || ''}
        message={crud.confirmState?.message || ''}
        confirmLabel={crud.confirmState?.confirmLabel}
        variant={crud.confirmState?.variant || 'danger'}
        onCancel={() => crud.setConfirmState(null)}
        onConfirm={async () => {
          if (!crud.confirmState) return;
          try {
            await crud.confirmState.action();
          } catch (err) {
            crud.setFeedback({
              type: 'err',
              text: err instanceof Error ? err.message : 'Action failed.',
            });
          } finally {
            crud.setConfirmState(null);
          }
        }}
      />
    </div>
  );
}
