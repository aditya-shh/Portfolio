import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  Download,
  Eye,
  FileText,
  FolderOpen,
  Globe,
  Image as ImageIcon,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
  UploadCloud,
  UserCheck,
  X,
} from 'lucide-react';
import type {
  AdminFilesPayload,
  CloudinaryAssetRecord,
  PortfolioFileRecord,
  PublishStatus,
} from '../../types/cms';
import { adminFetch, adminFetchBlob, uploadCmsAsset } from '../../lib/adminApi';
import { ConfirmModal, INPUT_CLASS, StatusBadge, TEXTAREA_CLASS } from './AdminUi';

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileDisplayName(publicId: string): string {
  const parts = publicId.split('/');
  return parts[parts.length - 1] || publicId;
}

export function CloudinaryFilesManager({ onChanged }: { onChanged: () => void }) {
  const [data, setData] = useState<AdminFilesPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'pdf' | 'image'>('all');

  // New upload form state
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadCategory, setUploadCategory] = useState('Document');
  const [uploadDescription, setUploadDescription] = useState('');
  const [uploadStatus, setUploadStatus] = useState<PublishStatus>('published');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Preview modal state
  const [previewState, setPreviewState] = useState<{
    title: string;
    assetType: 'image' | 'pdf';
    objectUrl: string | null;
    loading: boolean;
    error: string | null;
  } | null>(null);

  // Confirm delete state
  const [confirmDeleteCloud, setConfirmDeleteCloud] = useState<CloudinaryAssetRecord | null>(null);
  const [confirmDeleteRecord, setConfirmDeleteRecord] = useState<PortfolioFileRecord | null>(null);

  const loadFiles = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const payload = await adminFetch<AdminFilesPayload>('/api/admin/files');
      setData(payload);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to load Cloudinary files.',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadFiles(false);
  }, [loadFiles]);

  // Revoke preview object URL on close/unmount
  useEffect(() => {
    return () => {
      if (previewState?.objectUrl) {
        window.URL.revokeObjectURL(previewState.objectUrl);
      }
    };
  }, [previewState]);

  const closePreview = () => {
    if (previewState?.objectUrl) {
      window.URL.revokeObjectURL(previewState.objectUrl);
    }
    setPreviewState(null);
  };

  const openCloudPreview = async (
    title: string,
    publicId: string | null,
    fallbackUrl: string,
    assetType: 'image' | 'pdf',
    resourceType: 'image' | 'raw',
  ) => {
    if (previewState?.objectUrl) {
      window.URL.revokeObjectURL(previewState.objectUrl);
    }
    setPreviewState({
      title,
      assetType,
      objectUrl: null,
      loading: true,
      error: null,
    });

    try {
      if (publicId && publicId.startsWith('aditya-portfolio/')) {
        const blob = await adminFetchBlob(
          `/api/admin/files/preview?publicId=${encodeURIComponent(publicId)}&resourceType=${resourceType}`,
        );
        const objectUrl = window.URL.createObjectURL(blob);
        setPreviewState({
          title,
          assetType,
          objectUrl,
          loading: false,
          error: null,
        });
      } else {
        setPreviewState({
          title,
          assetType,
          objectUrl: fallbackUrl,
          loading: false,
          error: null,
        });
      }
    } catch (err) {
      setPreviewState({
        title,
        assetType,
        objectUrl: null,
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to load asset preview.',
      });
    }
  };

  const handleCopyUrl = async (asset: CloudinaryAssetRecord) => {
    const shareUrl =
      asset.assetType === 'pdf'
        ? `${window.location.origin}/api/public/pdf-proxy?url=${encodeURIComponent(asset.url)}`
        : asset.url;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(asset.publicId);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleUploadNewFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setFeedback({ type: 'err', text: 'Please select an image or PDF file to upload.' });
      return;
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      setFeedback({ type: 'err', text: 'File exceeds the maximum 5 MB upload limit.' });
      return;
    }

    setUploading(true);
    setFeedback(null);
    try {
      const uploaded = await uploadCmsAsset(selectedFile, 'files');
      const finalTitle =
        uploadTitle.trim() || selectedFile.name.replace(/\.[^.]+$/, '') || 'Uploaded File';

      await adminFetch('/api/admin/files', {
        method: 'POST',
        body: JSON.stringify({
          title: finalTitle,
          category: uploadCategory.trim() || 'Document',
          description: uploadDescription.trim(),
          file_url: uploaded.url,
          cloudinary_public_id: uploaded.publicId,
          asset_type: uploaded.assetType,
          file_size_bytes: uploaded.bytes,
          status: uploadStatus,
        }),
      });

      setFeedback({
        type: 'ok',
        text: `Uploaded "${finalTitle}" to Cloudinary and saved to Portfolio Files (${uploadStatus}).`,
      });
      setUploadTitle('');
      setUploadDescription('');
      setSelectedFile(null);
      setShowUploadForm(false);
      await loadFiles(true);
      onChanged();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'File upload failed.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleAttachAsResume = async (asset: CloudinaryAssetRecord) => {
    setBusyAction(`resume:${asset.publicId}`);
    setFeedback(null);
    try {
      await adminFetch('/api/admin/profile/resume', {
        method: 'PATCH',
        body: JSON.stringify({
          resume_url: asset.url,
          resume_public_id: asset.publicId,
          deletePrevious: false,
        }),
      });
      setFeedback({
        type: 'ok',
        text: `Active Resume PDF updated to "${getFileDisplayName(asset.publicId)}".`,
      });
      await loadFiles(true);
      onChanged();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to assign resume PDF.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleAttachAsPhoto = async (asset: CloudinaryAssetRecord) => {
    setBusyAction(`photo:${asset.publicId}`);
    setFeedback(null);
    try {
      await adminFetch('/api/admin/profile/photo', {
        method: 'PATCH',
        body: JSON.stringify({
          profile_image_url: asset.url,
          profile_image_public_id: asset.publicId,
          deletePrevious: false,
        }),
      });
      setFeedback({
        type: 'ok',
        text: `Profile photo updated to "${getFileDisplayName(asset.publicId)}".`,
      });
      await loadFiles(true);
      onChanged();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to assign profile photo.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handlePublishCloudAsset = async (asset: CloudinaryAssetRecord) => {
    setBusyAction(`publish:${asset.publicId}`);
    setFeedback(null);
    try {
      const displayName = getFileDisplayName(asset.publicId).replace(/\.[^.]+$/, '');
      const inferredCategory = asset.folder.includes('resume')
        ? 'Resume'
        : asset.folder.includes('certificate')
          ? 'Certificate'
          : asset.assetType === 'pdf'
            ? 'Document'
            : 'Media';

      await adminFetch('/api/admin/files', {
        method: 'POST',
        body: JSON.stringify({
          title: displayName,
          category: inferredCategory,
          description: `Hosted on Cloudinary (${asset.folder})`,
          file_url: asset.url,
          cloudinary_public_id: asset.publicId,
          asset_type: asset.assetType,
          file_size_bytes: asset.bytes,
          status: 'published',
        }),
      });
      setFeedback({
        type: 'ok',
        text: `"${displayName}" is now published in your public Documents & Shared Files list.`,
      });
      await loadFiles(true);
      onChanged();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to publish file.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleToggleFileStatus = async (record: PortfolioFileRecord, status: PublishStatus) => {
    setBusyAction(`status:${record.id}`);
    setFeedback(null);
    try {
      await adminFetch(`/api/admin/files/${record.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await loadFiles(true);
      onChanged();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to update file status.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleDeletePortfolioRecord = async () => {
    if (!confirmDeleteRecord) return;
    setBusyAction(`delrec:${confirmDeleteRecord.id}`);
    try {
      await adminFetch(`/api/admin/files/${confirmDeleteRecord.id}`, { method: 'DELETE' });
      setConfirmDeleteRecord(null);
      setFeedback({ type: 'ok', text: 'Shared file entry removed.' });
      await loadFiles(true);
      onChanged();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to delete file entry.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleDeleteCloudAsset = async () => {
    if (!confirmDeleteCloud) return;
    setBusyAction(`delcloud:${confirmDeleteCloud.publicId}`);
    try {
      await adminFetch('/api/admin/upload', {
        method: 'DELETE',
        body: JSON.stringify({
          publicId: confirmDeleteCloud.publicId,
          resourceType: confirmDeleteCloud.resourceType,
        }),
      });
      if (confirmDeleteCloud.publishedFileId) {
        await adminFetch(`/api/admin/files/${confirmDeleteCloud.publishedFileId}`, {
          method: 'DELETE',
        });
      }
      setConfirmDeleteCloud(null);
      setFeedback({ type: 'ok', text: 'Asset removed from Cloudinary storage.' });
      await loadFiles(true);
      onChanged();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to remove Cloudinary asset.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-8 flex items-center gap-3 text-sm text-[#929B91]">
        <Loader2 className="w-4 h-4 animate-spin text-[#00FF66]" />
        <span>Connecting to Cloudinary &amp; loading portfolio files...</span>
      </div>
    );
  }

  const cloudinary = data?.cloudinary;
  const cloudinaryFiles = (data?.cloudinaryFiles ?? []).filter((item) =>
    filterType === 'all' ? true : item.assetType === filterType,
  );
  const portfolioFiles = data?.portfolioFiles ?? [];

  return (
    <div className="space-y-6">
      {/* Live Cloudinary Health & Actions */}
      <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#202824] pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <Cloud className="w-5 h-5 text-[#00FF66]" />
              <h2 className="font-display text-xl font-bold text-[#F4F7F1]">
                Cloudinary Storage &amp; Portfolio Files
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md font-mono text-[11px] font-semibold border ${
                  cloudinary?.connected
                    ? 'border-[#00FF66]/40 bg-[#00FF66]/10 text-[#00FF66]'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-400'
                }`}
              >
                {cloudinary?.connected
                  ? `Connected${cloudinary.cloudName ? ` · ${cloudinary.cloudName}` : ''}`
                  : cloudinary?.configured
                    ? 'Credentials Set · API Unreachable'
                    : 'Not Configured'}
              </span>
            </div>
            <p className="text-xs text-[#929B91]">
              Inspect every image and PDF stored in your Cloudinary account, preview restricted PDFs securely, attach assets to your profile/resume, or publish documents to the public Resume &amp; Files page.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void loadFiles(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#202824] bg-[#101414] text-xs font-semibold text-[#D7E0D5] hover:border-[#00FF66] cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#00FF66] ${refreshing ? 'animate-spin' : ''}`} />
              <span>Sync Cloudinary</span>
            </button>

            <button
              type="button"
              onClick={() => setShowUploadForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00FF66] text-[#060908] text-xs font-semibold hover:opacity-90 cursor-pointer"
            >
              {showUploadForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{showUploadForm ? 'Close Uploader' : 'Upload & Publish File'}</span>
            </button>
          </div>
        </div>

        {/* Storage Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-[#202824] bg-[#060908] p-4">
            <div className="font-mono text-[11px] text-[#7D897E]">Cloudinary Assets</div>
            <div className="font-display text-2xl font-bold text-[#F4F7F1] mt-1 tabular-nums">
              {cloudinary?.totalFiles ?? 0}
            </div>
          </div>
          <div className="rounded-xl border border-[#202824] bg-[#060908] p-4">
            <div className="font-mono text-[11px] text-[#7D897E]">Total Storage Used</div>
            <div className="font-display text-2xl font-bold text-[#F4F7F1] mt-1 tabular-nums">
              {formatBytes(cloudinary?.totalBytes ?? 0)}
            </div>
          </div>
          <div className="rounded-xl border border-[#202824] bg-[#060908] p-4">
            <div className="font-mono text-[11px] text-[#7D897E]">Public Shared Files</div>
            <div className="font-display text-2xl font-bold text-[#00FF66] mt-1 tabular-nums">
              {portfolioFiles.filter((f) => f.status === 'published').length}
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

        {/* Upload New File Form */}
        {showUploadForm && (
          <form
            onSubmit={handleUploadNewFile}
            className="rounded-xl border border-[#00FF66]/35 bg-[#060908] p-5 space-y-4"
          >
            <h3 className="font-display text-base font-bold text-[#F4F7F1]">
              Upload Document or Image to Cloudinary
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-xs font-medium text-[#D7E0D5]">Document Title *</label>
                <input
                  type="text"
                  required
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="e.g. Academic Transcript, Architecture Notes, Resume 2026"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#D7E0D5]">Category</label>
                <input
                  type="text"
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                  placeholder="Document / Architecture / Resume"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#D7E0D5]">
                Description (optional)
              </label>
              <textarea
                rows={2}
                value={uploadDescription}
                onChange={(e) => setUploadDescription(e.target.value)}
                placeholder="Short summary shown alongside this file on the public portfolio..."
                className={TEXTAREA_CLASS}
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#26322B] bg-[#101414] text-xs font-semibold text-[#F4F7F1] hover:border-[#00FF66] cursor-pointer">
                  <UploadCloud className="w-4 h-4 text-[#00FF66]" />
                  <span>{selectedFile ? selectedFile.name : 'Choose PDF or Image (Max 5 MB)'}</span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf,image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      const f = e.target.files?.[0] || null;
                      setSelectedFile(f);
                      if (f && !uploadTitle.trim()) {
                        setUploadTitle(f.name.replace(/\.[^.]+$/, ''));
                      }
                    }}
                    className="sr-only"
                  />
                </label>

                <select
                  value={uploadStatus}
                  onChange={(e) => setUploadStatus(e.target.value as PublishStatus)}
                  aria-label="Visibility status"
                  className="px-3 py-2.5 rounded-xl border border-[#202824] bg-[#0B0F0E] text-xs text-[#F4F7F1] focus:outline-none focus:border-[#00FF66]"
                >
                  <option value="published">Published (Visible on /resume)</option>
                  <option value="draft">Draft (Admin Only)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={uploading || !selectedFile}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#00FF66] text-[#060908] text-xs font-semibold hover:opacity-90 cursor-pointer disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <UploadCloud className="w-4 h-4" />
                )}
                <span>{uploading ? 'Uploading...' : 'Upload & Save'}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Published / Managed Portfolio Files */}
      <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#202824] pb-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#F4F7F1]">
              Shared Documents &amp; Files ({portfolioFiles.length})
            </h3>
            <p className="text-xs text-[#929B91]">
              Published files appear publicly on the Resume &amp; Files page so visitors can inspect or download them.
            </p>
          </div>
          <a
            href="/resume#shared-files"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[#00FF66] hover:underline"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>View Public Files Section</span>
          </a>
        </div>

        {portfolioFiles.length === 0 ? (
          <p className="text-xs text-[#929B91] py-4">
            No standalone shared files added yet. Upload one above or click &ldquo;Publish to Files&rdquo; on any Cloudinary asset below.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {portfolioFiles.map((file) => (
              <div
                key={file.id}
                className="rounded-xl border border-[#202824] bg-[#060908] p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg border border-[#202824] bg-[#101414] flex items-center justify-center shrink-0 text-[#00FF66]">
                      {file.asset_type === 'pdf' ? (
                        <FileText className="w-5 h-5" />
                      ) : (
                        <ImageIcon className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display text-sm font-bold text-[#F4F7F1] truncate">
                          {file.title}
                        </span>
                        <StatusBadge status={file.status} />
                      </div>
                      <p className="font-mono text-[11px] text-[#7D897E] mt-0.5">
                        {file.category}
                        {file.file_size_bytes > 0 ? ` · ${formatBytes(file.file_size_bytes)}` : ''}
                      </p>
                      {file.description && (
                        <p className="text-xs text-[#929B91] mt-1 line-clamp-2">{file.description}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#161C19]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        void openCloudPreview(
                          file.title,
                          file.cloudinary_public_id,
                          file.file_url,
                          file.asset_type,
                          file.asset_type === 'pdf' ? 'raw' : 'image',
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#202824] text-[11px] font-mono text-[#D7E0D5] hover:border-[#00FF66] hover:text-[#00FF66] cursor-pointer"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Preview</span>
                    </button>

                    {file.status === 'published' && (
                      <a
                        href={`/api/public/files/${file.id}/view?download=1`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#202824] text-[11px] font-mono text-[#D7E0D5] hover:border-[#00FF66] hover:text-[#00FF66]"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download</span>
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <select
                      value={file.status}
                      disabled={busyAction === `status:${file.id}`}
                      onChange={(e) =>
                        void handleToggleFileStatus(file, e.target.value as PublishStatus)
                      }
                      aria-label={`Change status for ${file.title}`}
                      className="px-2 py-1 rounded-lg border border-[#202824] bg-[#0B0F0E] text-[11px] font-mono text-[#D7E0D5]"
                    >
                      <option value="published">published</option>
                      <option value="draft">draft</option>
                      <option value="archived">archived</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => setConfirmDeleteRecord(file)}
                      aria-label={`Remove ${file.title}`}
                      className="p-1.5 rounded-lg border border-[#202824] text-red-400 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Full Cloudinary Bucket Browser */}
      <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#202824] pb-3">
          <div className="flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-[#00FF66]" />
            <h3 className="font-display text-lg font-bold text-[#F4F7F1]">
              Cloudinary Assets (`aditya-portfolio/`)
            </h3>
          </div>

          <div className="flex items-center gap-1.5">
            {(['all', 'pdf', 'image'] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setFilterType(kind)}
                className={`px-3 py-1.5 rounded-lg font-mono text-xs cursor-pointer transition-colors ${
                  filterType === kind
                    ? 'bg-[#00FF66]/15 text-[#00FF66] border border-[#00FF66]/40'
                    : 'text-[#929B91] border border-[#202824] hover:text-[#F4F7F1]'
                }`}
              >
                {kind === 'all' ? 'All Files' : kind === 'pdf' ? 'PDF Documents' : 'Images'}
              </button>
            ))}
          </div>
        </div>

        {cloudinaryFiles.length === 0 ? (
          <p className="text-xs text-[#929B91] py-6 text-center">
            No files found in Cloudinary for the selected filter.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cloudinaryFiles.map((asset) => {
              const fileName = getFileDisplayName(asset.publicId);
              const isResumeAttached = asset.attachedTo.includes('Active Resume PDF');
              const isPhotoAttached = asset.attachedTo.includes('Profile Photo');

              return (
                <div
                  key={asset.publicId}
                  className="rounded-xl border border-[#202824] bg-[#060908] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-16 h-16 rounded-lg border border-[#202824] bg-[#101414] overflow-hidden flex items-center justify-center shrink-0">
                      {asset.assetType === 'image' ? (
                        <img
                          src={asset.url}
                          alt={fileName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center">
                          <FileText className="w-6 h-6 text-[#00FF66] mx-auto" />
                          <span className="font-mono text-[9px] text-[#929B91] uppercase">PDF</span>
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="font-mono text-xs font-semibold text-[#F4F7F1] truncate" title={asset.publicId}>
                        {fileName}
                      </p>
                      <p className="font-mono text-[11px] text-[#7D897E] truncate">
                        {asset.folder} · {asset.format.toUpperCase()} · {formatBytes(asset.bytes)}
                      </p>
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {asset.attachedTo.length === 0 ? (
                          <span className="font-mono text-[10px] text-amber-400">Unlinked Asset</span>
                        ) : (
                          asset.attachedTo.map((usage) => (
                            <span
                              key={usage}
                              className="px-2 py-0.5 rounded bg-[#00FF66]/10 border border-[#00FF66]/25 font-mono text-[10px] text-[#00FF66]"
                            >
                              {usage}
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-[#161C19]">
                    <button
                      type="button"
                      onClick={() =>
                        void openCloudPreview(
                          fileName,
                          asset.publicId,
                          asset.url,
                          asset.assetType,
                          asset.resourceType,
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#202824] text-[11px] font-mono text-[#D7E0D5] hover:border-[#00FF66] hover:text-[#00FF66] cursor-pointer"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Preview</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleCopyUrl(asset)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#202824] text-[11px] font-mono text-[#D7E0D5] hover:border-[#00FF66] hover:text-[#00FF66] cursor-pointer"
                    >
                      {copiedId === asset.publicId ? (
                        <Check className="w-3 h-3 text-[#00FF66]" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{copiedId === asset.publicId ? 'Copied' : 'Copy Link'}</span>
                    </button>

                    {asset.assetType === 'pdf' && !isResumeAttached && (
                      <button
                        type="button"
                        disabled={busyAction === `resume:${asset.publicId}`}
                        onClick={() => void handleAttachAsResume(asset)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#26322B] bg-[#101414] text-[11px] font-mono text-[#00FF66] hover:border-[#00FF66] cursor-pointer disabled:opacity-50"
                      >
                        <FileText className="w-3 h-3" />
                        <span>Set as Resume</span>
                      </button>
                    )}

                    {asset.assetType === 'image' && !isPhotoAttached && (
                      <button
                        type="button"
                        disabled={busyAction === `photo:${asset.publicId}`}
                        onClick={() => void handleAttachAsPhoto(asset)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#26322B] bg-[#101414] text-[11px] font-mono text-[#00FF66] hover:border-[#00FF66] cursor-pointer disabled:opacity-50"
                      >
                        <UserCheck className="w-3 h-3" />
                        <span>Set as Photo</span>
                      </button>
                    )}

                    {!asset.publishedFileId && (
                      <button
                        type="button"
                        disabled={busyAction === `publish:${asset.publicId}`}
                        onClick={() => void handlePublishCloudAsset(asset)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#26322B] bg-[#101414] text-[11px] font-mono text-[#D7E0D5] hover:border-[#00FF66] hover:text-[#00FF66] cursor-pointer disabled:opacity-50"
                      >
                        <Globe className="w-3 h-3" />
                        <span>Publish to Files</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setConfirmDeleteCloud(asset)}
                      aria-label={`Delete ${fileName} from Cloudinary`}
                      className="ml-auto p-1.5 rounded-lg border border-[#202824] text-red-400 hover:bg-red-500/10 cursor-pointer"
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

      {/* Secure Authenticated Asset Preview Modal */}
      {previewState && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewState.title}
          className="fixed inset-0 z-50 bg-black/85 flex flex-col p-4 sm:p-6"
        >
          <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-3 pb-3 text-[#F4F7F1]">
            <div className="min-w-0">
              <p className="font-mono text-[11px] text-[#00FF66]">Cloudinary Asset Preview</p>
              <h3 className="font-display text-lg font-bold truncate">{previewState.title}</h3>
            </div>
            <div className="flex items-center gap-2">
              {previewState.objectUrl && (
                <a
                  href={previewState.objectUrl}
                  download={
                    previewState.assetType === 'pdf'
                      ? `${previewState.title.replace(/[^a-zA-Z0-9._-]/g, '_')}.pdf`
                      : `${previewState.title.replace(/[^a-zA-Z0-9._-]/g, '_')}.jpg`
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#202824] bg-[#0B0F0E] text-xs font-mono text-[#00FF66] hover:border-[#00FF66]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
              )}
              <button
                type="button"
                onClick={closePreview}
                aria-label="Close asset preview"
                className="p-2 rounded-lg border border-[#202824] bg-[#0B0F0E] text-[#F4F7F1] hover:border-[#00FF66] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 max-w-5xl w-full mx-auto rounded-2xl border border-[#202824] bg-[#060908] overflow-hidden flex items-center justify-center p-3">
            {previewState.loading ? (
              <div className="flex items-center gap-2 text-xs text-[#929B91]">
                <Loader2 className="w-4 h-4 animate-spin text-[#00FF66]" />
                <span>Retrieving signed asset from Cloudinary...</span>
              </div>
            ) : previewState.error ? (
              <p className="text-xs text-red-400">{previewState.error}</p>
            ) : previewState.objectUrl && previewState.assetType === 'pdf' ? (
              <iframe
                src={previewState.objectUrl}
                title={previewState.title}
                className="w-full h-full min-h-[72vh] rounded-lg bg-white"
              />
            ) : previewState.objectUrl ? (
              <img
                src={previewState.objectUrl}
                alt={previewState.title}
                className="max-h-[78vh] max-w-full object-contain rounded-lg"
              />
            ) : null}
          </div>
        </div>
      )}

      {confirmDeleteRecord && (
        <ConfirmModal
          title="Remove Shared File Entry?"
          description={`This removes "${confirmDeleteRecord.title}" from the public Documents & Shared Files section. The file stays in Cloudinary unless deleted separately.`}
          confirmLabel="Remove Entry"
          onCancel={() => setConfirmDeleteRecord(null)}
          onConfirm={() => void handleDeletePortfolioRecord()}
        />
      )}

      {confirmDeleteCloud && (
        <ConfirmModal
          title="Delete File from Cloudinary?"
          description={
            confirmDeleteCloud.attachedTo.length > 0
              ? `Warning: "${getFileDisplayName(confirmDeleteCloud.publicId)}" is currently attached to: ${confirmDeleteCloud.attachedTo.join(', ')}. Deleting it from Cloudinary will break those links unless replaced.`
              : `Permanently delete "${getFileDisplayName(confirmDeleteCloud.publicId)}" from Cloudinary storage?`
          }
          confirmLabel="Delete Permanently"
          onCancel={() => setConfirmDeleteCloud(null)}
          onConfirm={() => void handleDeleteCloudAsset()}
        />
      )}
    </div>
  );
}
