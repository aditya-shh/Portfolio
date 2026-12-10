import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Database, KeyRound, Loader2, ShieldCheck } from 'lucide-react';
import type { AdminActivityLogRecord } from '../../types/cms';
import { adminFetch } from '../../lib/adminApi';
import { INPUT_CLASS } from './AdminUi';

export function ActivityHistoryPanel() {
  const [logs, setLogs] = useState<AdminActivityLogRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const limit = 15;

  const loadLogs = useCallback(async (targetPage: number) => {
    setLoading(true);
    try {
      const res = await adminFetch<{
        items: AdminActivityLogRecord[];
        total: number;
        page: number;
      }>(`/api/admin/activity?page=${targetPage}&limit=${limit}`);
      setLogs(res.items);
      setTotal(res.total);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLogs(page);
  }, [loadLogs, page]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#202824] pb-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#F4F7F1]">Activity & Audit History</h2>
          <p className="text-xs text-[#929B91] mt-1">
            Chronological log of owner sign-ins, content updates, media uploads, and publish state changes.
          </p>
        </div>
        <span className="font-mono text-xs text-[#00FF66] tabular-nums">{total} total events</span>
      </div>

      {loading ? (
        <div className="py-10 flex justify-center gap-2 text-xs text-[#929B91]">
          <Loader2 className="w-4 h-4 animate-spin text-[#00FF66]" />
          <span>Loading audit log...</span>
        </div>
      ) : logs.length === 0 ? (
        <p className="py-8 text-center text-xs text-[#929B91]">No activity recorded yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#202824] font-mono text-[11px] uppercase tracking-wider text-[#7D897E]">
                <th className="py-2.5 pr-4">Action</th>
                <th className="py-2.5 pr-4">Entity</th>
                <th className="py-2.5 pr-4">Description</th>
                <th className="py-2.5 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#161C19]">
              {logs.map((row) => (
                <tr key={row.id} className="hover:bg-[#101614]">
                  <td className="py-3 pr-4 font-mono font-semibold text-[#00FF66] whitespace-nowrap">
                    {row.action}
                  </td>
                  <td className="py-3 pr-4 font-mono text-[#929B91] whitespace-nowrap">
                    {row.entity_type}
                  </td>
                  <td className="py-3 pr-4 text-[#D7E0D5]">{row.description}</td>
                  <td className="py-3 text-right font-mono text-[11px] text-[#7D897E] whitespace-nowrap tabular-nums">
                    {new Date(row.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2 border-t border-[#202824]">
          <span className="font-mono text-xs text-[#929B91]">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-2 rounded-lg border border-[#202824] text-[#D7E0D5] disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-2 rounded-lg border border-[#202824] text-[#D7E0D5] disabled:opacity-30 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function SettingsPanel({
  adminEmail,
  databaseConnected,
  cloudinaryConfigured,
  cloudinaryConnected = false,
  cloudinaryCloudName = null,
}: {
  adminEmail: string;
  databaseConnected: boolean;
  cloudinaryConfigured: boolean;
  cloudinaryConnected?: boolean;
  cloudinaryCloudName?: string | null;
}) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (newPassword !== confirmPassword) {
      setFeedback({ type: 'err', text: 'New password and confirmation do not match.' });
      return;
    }

    setSaving(true);
    try {
      await adminFetch('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setFeedback({
        type: 'ok',
        text: 'Owner password updated and other active sessions invalidated.',
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to update password.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono text-[#00FF66]">
            <Database className="w-4 h-4" />
            <span>Neon PostgreSQL</span>
          </div>
          <p className="font-display text-base font-bold text-[#F4F7F1]">
            {databaseConnected ? 'Connected & Active' : 'Unavailable'}
          </p>
          <p className="text-xs text-[#929B91]">
            Signed in as <span className="font-mono text-[#D7E0D5]">{adminEmail}</span>
          </p>
        </div>

        <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono text-[#00FF66]">
            <ShieldCheck className="w-4 h-4" />
            <span>Cloudinary Media Storage</span>
          </div>
          <p className="font-display text-base font-bold text-[#F4F7F1]">
            {cloudinaryConnected
              ? `Connected & Ready${cloudinaryCloudName ? ` (${cloudinaryCloudName})` : ''}`
              : cloudinaryConfigured
                ? 'Configured (Check API Reachability)'
                : 'Not Configured'}
          </p>
          <p className="text-xs text-[#929B91]">
            {cloudinaryConfigured
              ? 'Signed uploads and secure signed PDF/media proxy active (max 5 MB).'
              : 'Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in environment variables.'}
          </p>
        </div>
      </div>

      <form
        onSubmit={handlePasswordChange}
        className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-6 space-y-4 max-w-xl"
      >
        <div className="flex items-center gap-2 border-b border-[#202824] pb-3">
          <KeyRound className="w-4 h-4 text-[#00FF66]" />
          <h2 className="font-display text-lg font-bold text-[#F4F7F1]">Change Owner Password</h2>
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

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#D7E0D5]">Current Password</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#D7E0D5]">
            New Password (min 8 characters)
          </label>
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#D7E0D5]">Confirm New Password</label>
          <input
            type="password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00FF66] text-[#060908] text-xs font-semibold cursor-pointer disabled:opacity-50"
        >
          {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          <span>Update Password</span>
        </button>
      </form>
    </div>
  );
}
