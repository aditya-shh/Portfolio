import React, { useState } from 'react';
import { FileText, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { uploadCmsAsset } from '../../lib/adminApi';

interface CloudinaryUploadFieldProps {
  label: string;
  folder: string;
  accept: string;
  valueUrl: string | null;
  valuePublicId: string | null;
  assetType?: 'image' | 'pdf';
  cloudinaryConfigured: boolean;
  onUploaded: (result: { url: string; publicId: string; assetType: 'image' | 'pdf' }) => void;
  onCleared: () => void;
  onUrlChange?: (url: string) => void;
}

const MAX_BYTES = 5 * 1024 * 1024;

export function CloudinaryUploadField({
  label,
  folder,
  accept,
  valueUrl,
  assetType,
  cloudinaryConfigured,
  onUploaded,
  onCleared,
  onUrlChange,
}: CloudinaryUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError(null);
    if (file.size > MAX_BYTES) {
      setError('File exceeds maximum 5 MB upload size.');
      return;
    }

    setUploading(true);
    try {
      const uploaded = await uploadCmsAsset(file, folder);
      onUploaded({
        url: uploaded.url,
        publicId: uploaded.publicId,
        assetType: uploaded.assetType,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const detectedIsPdf =
    assetType === 'pdf' || Boolean(valueUrl && valueUrl.toLowerCase().endsWith('.pdf'));

  const viewHref = (() => {
    if (!valueUrl) return '#';
    if (!detectedIsPdf) return valueUrl;
    if (folder === 'resume') return '/api/resume/view';
    if (/^https:\/\//i.test(valueUrl)) {
      return `/api/public/pdf-proxy?url=${encodeURIComponent(valueUrl)}`;
    }
    return valueUrl;
  })();

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-medium text-[#D7E0D5]">{label}</label>
        {!cloudinaryConfigured && (
          <span className="font-mono text-[10px] text-amber-400">
            Cloudinary env vars not set (external URL input available)
          </span>
        )}
      </div>

      <div className="rounded-xl border border-[#202824] bg-[#080B0A] p-3.5 space-y-3">
        {valueUrl ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {detectedIsPdf ? (
                <div className="w-12 h-12 rounded-lg border border-[#202824] bg-[#101414] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-[#00FF66]" />
                </div>
              ) : (
                <img
                  src={valueUrl}
                  alt={label}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-lg object-cover border border-[#202824] shrink-0 bg-[#101414]"
                />
              )}
              <div className="min-w-0">
                <p className="text-xs font-mono text-[#F4F7F1] truncate">{valueUrl}</p>
                <a
                  href={viewHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-mono text-[#00FF66] hover:underline"
                >
                  Open uploaded file
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={onCleared}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#2A332D] text-[11px] font-medium text-red-400 hover:bg-red-500/10 cursor-pointer shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove</span>
            </button>
          </div>
        ) : (
          <p className="text-xs text-[#929B91]">No file uploaded yet.</p>
        )}

        <div className="flex flex-wrap items-center gap-2.5">
          <label
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#26322B] bg-[#101414] text-xs font-semibold text-[#F4F7F1] hover:border-[#00FF66] transition-colors cursor-pointer ${
              uploading ? 'opacity-60 pointer-events-none' : ''
            }`}
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00FF66]" />
            ) : (
              <UploadCloud className="w-3.5 h-3.5 text-[#00FF66]" />
            )}
            <span>{uploading ? 'Uploading to Cloudinary...' : 'Upload File (Max 5 MB)'}</span>
            <input
              type="file"
              accept={accept}
              onChange={handleFileChange}
              disabled={uploading}
              className="sr-only"
            />
          </label>

          {onUrlChange && (
            <input
              type="url"
              value={valueUrl || ''}
              onChange={(e) => onUrlChange(e.target.value)}
              placeholder="Or paste HTTPS asset URL..."
              className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-[#202824] bg-[#060908] text-xs text-[#F4F7F1] placeholder:text-[#66726A] focus:outline-none focus:border-[#00FF66]"
            />
          )}
        </div>

        {error && (
          <p role="alert" className="text-xs text-red-400">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
