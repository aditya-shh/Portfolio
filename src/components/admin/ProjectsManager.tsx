import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  GripVertical,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type {
  ProjectArchitectureRow,
  ProjectPlanetConfig,
  ProjectRecord,
  PublishStatus,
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

interface ProjectFormState {
  id?: number;
  title: string;
  slug: string;
  tagline: string;
  category: string;
  year: string;
  project_status: string;
  description: string;
  long_description: string;
  problem_statement: string;
  solution: string;
  features: string[];
  architecture: ProjectArchitectureRow[];
  challenges: string[];
  learnings: string[];
  thumbnail_url: string | null;
  cloudinary_public_id: string | null;
  technologies: string[];
  github_url: string;
  live_url: string;
  featured: boolean;
  planet_config: ProjectPlanetConfig;
  status: PublishStatus;
}

function emptyProjectForm(): ProjectFormState {
  return {
    title: '',
    slug: '',
    tagline: '',
    category: 'Full-Stack',
    year: String(new Date().getFullYear()),
    project_status: 'Completed',
    description: '',
    long_description: '',
    problem_statement: '',
    solution: '',
    features: [],
    architecture: [
      { layer: 'Frontend', components: ['React', 'Tailwind CSS'] },
      { layer: 'Backend', components: ['Node.js', 'Express'] },
    ],
    challenges: [],
    learnings: [],
    thumbnail_url: null,
    cloudinary_public_id: null,
    technologies: ['TypeScript', 'React', 'Node.js'],
    github_url: '',
    live_url: '',
    featured: true,
    planet_config: {
      baseColor: '#2E6F40',
      secondaryColor: '#B5F36B',
      atmosphereColor: '#9FE855',
      orbitRadius: 8.5,
      orbitSpeed: 0.14,
      size: 0.85,
      hasRing: false,
      hasClouds: true,
      initialAngle: 1.2,
    },
    status: 'draft',
  };
}

export function ProjectsManager({
  cloudinaryConfigured,
  onChanged,
}: {
  cloudinaryConfigured: boolean;
  onChanged: () => void;
}) {
  const [items, setItems] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | PublishStatus>('all');
  const [editing, setEditing] = useState<ProjectFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [previewItem, setPreviewItem] = useState<ProjectRecord | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    variant: 'danger' | 'accent';
    action: () => Promise<void>;
  } | null>(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{ items: ProjectRecord[] }>('/api/admin/projects');
      setItems(res.items);
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Load failed.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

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
    () => items.filter((item) => (filter === 'all' ? true : item.status === filter)),
    [items, filter],
  );

  const persistReorder = async (nextItems: ProjectRecord[]) => {
    setItems(nextItems);
    try {
      await adminFetch('/api/admin/projects/reorder', {
        method: 'POST',
        body: JSON.stringify({ orderedIds: nextItems.map((i) => i.id) }),
      });
      onChanged();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save project order.',
      });
      void loadProjects();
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

    const payload = {
      ...editing,
      github_url: editing.github_url.trim() || null,
      live_url: editing.live_url.trim() || null,
    };

    try {
      if (editing.id) {
        await adminFetch(`/api/admin/projects/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setFeedback({ type: 'ok', text: `Updated project "${editing.title}".` });
      } else {
        await adminFetch('/api/admin/projects', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setFeedback({ type: 'ok', text: `Created project "${editing.title}".` });
      }
      setEditing(null);
      await loadProjects();
      onChanged();
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (item: ProjectRecord) => {
    setEditing({
      id: item.id,
      title: item.title,
      slug: item.slug,
      tagline: item.tagline,
      category: item.category,
      year: item.year,
      project_status: item.project_status,
      description: item.description,
      long_description: item.long_description || '',
      problem_statement: item.problem_statement || '',
      solution: item.solution || '',
      features: item.features || [],
      architecture: item.architecture || [],
      challenges: item.challenges || [],
      learnings: item.learnings || [],
      thumbnail_url: item.thumbnail_url,
      cloudinary_public_id: item.cloudinary_public_id,
      technologies: item.technologies || [],
      github_url: item.github_url || '',
      live_url: item.live_url || '',
      featured: Boolean(item.featured),
      planet_config: item.planet_config || emptyProjectForm().planet_config,
      status: item.status,
    });
  };

  const requestStatusChange = (item: ProjectRecord, nextStatus: PublishStatus) => {
    const isPublish = nextStatus === 'published';
    setConfirmState({
      open: true,
      title: isPublish ? 'Publish Project' : `Move Project to ${nextStatus}`,
      message: isPublish
        ? `Publish "${item.title}"? It will appear on the public Projects page, Home 3D Galaxy, Studio Computer, and Resume.`
        : `Change "${item.title}" to ${nextStatus}? It will be hidden from visitors.`,
      confirmLabel: isPublish ? 'Publish Project' : `Set ${nextStatus}`,
      variant: 'accent',
      action: async () => {
        await adminFetch(`/api/admin/projects/${item.id}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status: nextStatus }),
        });
        await loadProjects();
        onChanged();
      },
    });
  };

  const requestDelete = (item: ProjectRecord) => {
    setConfirmState({
      open: true,
      title: 'Delete Project',
      message: `Permanently delete "${item.title}"? Its uploaded screenshot will also be removed.`,
      confirmLabel: 'Delete Project',
      variant: 'danger',
      action: async () => {
        await adminFetch(`/api/admin/projects/${item.id}`, { method: 'DELETE' });
        await loadProjects();
        onChanged();
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#F4F7F1]">Projects Manager</h2>
            <p className="text-xs text-[#929B91] mt-1">
              Full CRUD for engineering case studies, tech stack tags, screenshots, GitHub/Live URLs, and 3D Galaxy appearance.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditing(emptyProjectForm())}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00FF66] text-[#060908] text-xs font-semibold hover:opacity-90 cursor-pointer self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Add Project</span>
          </button>
        </div>

        <StatusFilterBar value={filter} onChange={setFilter} counts={counts} />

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
                {editing.id ? `Edit Project: ${editing.title}` : 'Create New Project'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg text-[#929B91] hover:text-[#F4F7F1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Project Title *</label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">
                  URL Slug (auto-generated if blank)
                </label>
                <input
                  type="text"
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  placeholder="my-project-slug"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="block text-xs font-medium text-[#D7E0D5]">Tagline</label>
                <input
                  type="text"
                  value={editing.tagline}
                  onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Category</label>
                <select
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className={SELECT_CLASS}
                >
                  <option value="Full-Stack">Full-Stack</option>
                  <option value="Frontend">Frontend</option>
                  <option value="Hardware">Hardware</option>
                  <option value="Systems">Systems</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#D7E0D5]">Year</label>
                  <input
                    type="text"
                    value={editing.year}
                    onChange={(e) => setEditing({ ...editing, year: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#D7E0D5]">Build State</label>
                  <select
                    value={editing.project_status}
                    onChange={(e) => setEditing({ ...editing, project_status: e.target.value })}
                    className={SELECT_CLASS}
                  >
                    <option value="Completed">Completed</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Experimental">Experimental</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#D7E0D5]">Publish Status</label>
                  <select
                    value={editing.status}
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
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#D7E0D5]">Short Description</label>
              <textarea
                rows={2}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className={TEXTAREA_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Problem Statement</label>
                <textarea
                  rows={3}
                  value={editing.problem_statement}
                  onChange={(e) => setEditing({ ...editing, problem_statement: e.target.value })}
                  className={TEXTAREA_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Solution Overview</label>
                <textarea
                  rows={3}
                  value={editing.solution}
                  onChange={(e) => setEditing({ ...editing, solution: e.target.value })}
                  className={TEXTAREA_CLASS}
                />
              </div>
            </div>

            <CloudinaryUploadField
              label="Project Thumbnail / Screenshot"
              folder="projects"
              accept="image/jpeg,image/png,image/webp"
              valueUrl={editing.thumbnail_url}
              valuePublicId={editing.cloudinary_public_id}
              assetType="image"
              cloudinaryConfigured={cloudinaryConfigured}
              onUploaded={({ url, publicId }) =>
                setEditing({ ...editing, thumbnail_url: url, cloudinary_public_id: publicId })
              }
              onCleared={() =>
                setEditing({ ...editing, thumbnail_url: null, cloudinary_public_id: null })
              }
              onUrlChange={(url) => setEditing({ ...editing, thumbnail_url: url || null })}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">GitHub Repository URL</label>
                <input
                  type="url"
                  value={editing.github_url}
                  onChange={(e) => setEditing({ ...editing, github_url: e.target.value })}
                  placeholder="https://github.com/..."
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Live Demo URL</label>
                <input
                  type="url"
                  value={editing.live_url}
                  onChange={(e) => setEditing({ ...editing, live_url: e.target.value })}
                  placeholder="https://..."
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <StringListEditor
                label="Tech Stack"
                items={editing.technologies}
                placeholder="e.g. React, PostgreSQL..."
                onChange={(next) => setEditing({ ...editing, technologies: next })}
              />
              <StringListEditor
                label="Key Features"
                items={editing.features}
                placeholder="Add feature..."
                onChange={(next) => setEditing({ ...editing, features: next })}
              />
              <StringListEditor
                label="Technical Challenges"
                items={editing.challenges}
                placeholder="Add challenge..."
                onChange={(next) => setEditing({ ...editing, challenges: next })}
              />
              <StringListEditor
                label="Key Learnings"
                items={editing.learnings}
                placeholder="Add learning..."
                onChange={(next) => setEditing({ ...editing, learnings: next })}
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#D7E0D5] cursor-pointer">
              <input
                type="checkbox"
                checked={editing.featured}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                className="accent-[#00FF66]"
              />
              <span>Mark as Featured Project (highlights on Home page & 3D Galaxy)</span>
            </label>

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
                <span>{editing.id ? 'Save Project' : 'Create Project'}</span>
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#929B91]">
            <Loader2 className="w-4 h-4 animate-spin text-[#00FF66]" />
            <span>Loading projects...</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#929B91] border border-dashed border-[#202824] rounded-xl">
            No projects found in this filter.
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredItems.map((item) => {
              const globalIdx = items.findIndex((x) => x.id === item.id);
              const canDrag = filter === 'all';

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
                  className="rounded-xl border border-[#202824] bg-[#080B0A] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#2B3730] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {canDrag && (
                      <GripVertical
                        aria-hidden="true"
                        className="w-4 h-4 text-[#5A675F] shrink-0 cursor-grab"
                      />
                    )}
                    {item.thumbnail_url && (
                      <img
                        src={item.thumbnail_url}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-12 h-10 rounded-lg object-cover border border-[#202824] shrink-0"
                      />
                    )}
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-semibold text-[#F4F7F1]">
                          {item.title}
                        </span>
                        <StatusBadge status={item.status} />
                        {item.featured && (
                          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#00FF66]">
                            <Star className="w-3 h-3" />
                            Featured
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-[11px] text-[#7D897E] truncate">
                        {item.category} · {item.year} · /{item.slug}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveItem(item.id, -1)}
                      disabled={globalIdx === 0}
                      aria-label={`Move ${item.title} up`}
                      className="p-1.5 rounded-lg border border-[#202824] text-[#929B91] hover:text-[#F4F7F1] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(item.id, 1)}
                      disabled={globalIdx === items.length - 1}
                      aria-label={`Move ${item.title} down`}
                      className="p-1.5 rounded-lg border border-[#202824] text-[#929B91] hover:text-[#F4F7F1] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      aria-label={`Preview ${item.title}`}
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
                      aria-label={`Delete ${item.title}`}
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
        title={previewItem?.title || 'Project Preview'}
        subtitle={previewItem ? `${previewItem.category} · ${previewItem.year}` : undefined}
        onClose={() => setPreviewItem(null)}
      >
        {previewItem && (
          <div className="space-y-4">
            {previewItem.thumbnail_url && (
              <img
                src={previewItem.thumbnail_url}
                alt={previewItem.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-60 object-cover rounded-xl border border-[#202824]"
              />
            )}
            <div className="flex items-center gap-2">
              <StatusBadge status={previewItem.status} />
              <span className="font-mono text-xs text-[#929B91]">{previewItem.project_status}</span>
            </div>
            <p className="text-sm font-medium text-[#00FF66]">{previewItem.tagline}</p>
            <p className="text-xs text-[#D7E0D5] leading-relaxed">{previewItem.description}</p>
            {previewItem.technologies.length > 0 && (
              <div className="text-xs font-mono text-[#929B91]">
                Stack: {previewItem.technologies.join(' · ')}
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
