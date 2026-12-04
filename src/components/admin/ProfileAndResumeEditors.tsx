import React, { useEffect, useState } from 'react';
import { ExternalLink, FileText, Loader2, Save, Sparkles } from 'lucide-react';
import type { ProfileRecord } from '../../types/cms';
import { adminFetch } from '../../lib/adminApi';
import { CloudinaryUploadField } from './CloudinaryUploadField';
import { StringListEditor } from './StringListEditor';
import { INPUT_CLASS, TEXTAREA_CLASS } from './AdminUi';

interface ProfileEditorProps {
  cloudinaryConfigured: boolean;
  onChanged: () => void;
}

export function ProfileEditor({ cloudinaryConfigured, onChanged }: ProfileEditorProps) {
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    adminFetch<{ item: ProfileRecord }>('/api/admin/profile')
      .then((res) => {
        if (active && res.item) setProfile(res.item);
      })
      .catch((err) => {
        if (active) setFeedback({ type: 'err', text: err.message || 'Unable to load profile.' });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateField = <K extends keyof ProfileRecord>(key: K, value: ProfileRecord[K]) => {
    setProfile((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setFeedback(null);

    try {
      const res = await adminFetch<{ item: ProfileRecord }>('/api/admin/profile', {
        method: 'PUT',
        body: JSON.stringify(profile),
      });
      setProfile(res.item);
      setFeedback({ type: 'ok', text: 'Profile and About settings saved to PostgreSQL.' });
      onChanged();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !profile) {
    return (
      <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-8 flex items-center gap-3 text-sm text-[#929B91]">
        <Loader2 className="w-4 h-4 animate-spin text-[#00FF66]" />
        <span>Loading profile configuration...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#202824] pb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#F4F7F1]">
              Personal Identity & About Section
            </h2>
            <p className="text-xs text-[#929B91] mt-1">
              Changes immediately update the Home Hero, 2.5D Identity Card, Navbar, Footer, About page, and Resume.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00FF66] text-[#060908] text-xs font-semibold hover:opacity-90 cursor-pointer disabled:opacity-50 self-start"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Saving...' : 'Save Profile'}</span>
          </button>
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#D7E0D5]">Full Name *</label>
            <input
              type="text"
              required
              value={profile.full_name}
              onChange={(e) => updateField('full_name', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#D7E0D5]">Brand Mark</label>
              <input
                type="text"
                value={profile.brand}
                onChange={(e) => updateField('brand', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#D7E0D5]">Signature</label>
              <input
                type="text"
                value={profile.signature}
                onChange={(e) => updateField('signature', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#D7E0D5]">Primary Role / Title</label>
            <input
              type="text"
              value={profile.role}
              onChange={(e) => updateField('role', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#D7E0D5]">Subtitle / Secondary Role</label>
            <input
              type="text"
              value={profile.subtitle}
              onChange={(e) => updateField('subtitle', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#D7E0D5]">Headline</label>
            <input
              type="text"
              value={profile.headline}
              onChange={(e) => updateField('headline', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#D7E0D5]">Learning Focus</label>
            <input
              type="text"
              value={profile.learning_focus}
              onChange={(e) => updateField('learning_focus', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#D7E0D5]">Education Badge Short</label>
            <input
              type="text"
              value={profile.education_short}
              onChange={(e) => updateField('education_short', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#D7E0D5]">Location</label>
            <input
              type="text"
              value={profile.location}
              onChange={(e) => updateField('location', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#D7E0D5]">Email</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => updateField('email', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#D7E0D5]">Phone (optional)</label>
            <input
              type="text"
              value={profile.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#D7E0D5]">Website URL</label>
            <input
              type="url"
              value={profile.website}
              onChange={(e) => updateField('website', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#D7E0D5]">GitHub Username</label>
            <input
              type="text"
              value={profile.github_username}
              onChange={(e) => updateField('github_username', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <CloudinaryUploadField
          label="Profile Photo / Portrait"
          folder="profile"
          accept="image/jpeg,image/png,image/webp"
          valueUrl={profile.profile_image_url}
          valuePublicId={profile.profile_image_public_id}
          assetType="image"
          cloudinaryConfigured={cloudinaryConfigured}
          onUploaded={({ url, publicId }) => {
            setProfile((prev) =>
              prev ? { ...prev, profile_image_url: url, profile_image_public_id: publicId } : prev,
            );
          }}
          onCleared={() => {
            setProfile((prev) =>
              prev ? { ...prev, profile_image_url: null, profile_image_public_id: null } : prev,
            );
          }}
          onUrlChange={(url) => updateField('profile_image_url', url || null)}
        />

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#D7E0D5]">Hero Introduction</label>
          <textarea
            rows={2}
            value={profile.hero_intro}
            onChange={(e) => updateField('hero_intro', e.target.value)}
            className={TEXTAREA_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#D7E0D5]">Short Bio</label>
          <textarea
            rows={3}
            value={profile.bio}
            onChange={(e) => updateField('bio', e.target.value)}
            className={TEXTAREA_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#D7E0D5]">About Section Narrative</label>
          <textarea
            rows={4}
            value={profile.about_text}
            onChange={(e) => updateField('about_text', e.target.value)}
            className={TEXTAREA_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 pt-2">
          <StringListEditor
            label="Interests & Focus"
            items={profile.interests || []}
            placeholder="Add interest..."
            onChange={(next) => updateField('interests', next)}
          />
          <StringListEditor
            label="Current Learning Goals"
            items={profile.learning_goals || []}
            placeholder="Add learning goal..."
            onChange={(next) => updateField('learning_goals', next)}
          />
          <StringListEditor
            label="Engineering Philosophy"
            items={profile.philosophy || []}
            placeholder="Add engineering principle..."
            onChange={(next) => updateField('philosophy', next)}
          />
        </div>
      </div>
    </form>
  );
}

export function ResumeManager({ cloudinaryConfigured, onChanged }: ProfileEditorProps) {
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    adminFetch<{ item: ProfileRecord }>('/api/admin/profile')
      .then((res) => {
        if (active && res.item) setProfile(res.item);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const persistResume = async (resumeUrl: string | null, resumePublicId: string | null) => {
    if (!profile) return;
    setSaving(true);
    setFeedback(null);
    try {
      const nextPayload = {
        ...profile,
        resume_url: resumeUrl,
        resume_public_id: resumePublicId,
      };
      const res = await adminFetch<{ item: ProfileRecord }>('/api/admin/profile', {
        method: 'PUT',
        body: JSON.stringify(nextPayload),
      });
      setProfile(res.item);
      setFeedback({
        type: 'ok',
        text: resumeUrl ? 'Resume PDF updated and published.' : 'Uploaded Resume PDF removed.',
      });
      onChanged();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to update resume.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !profile) {
    return (
      <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-8 flex items-center gap-3 text-sm text-[#929B91]">
        <Loader2 className="w-4 h-4 animate-spin text-[#00FF66]" />
        <span>Loading Resume / CV manager...</span>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-6 space-y-6">
      <div className="border-b border-[#202824] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#F4F7F1]">Resume / CV Manager</h2>
          <p className="text-xs text-[#929B91] mt-1">
            Upload a downloadable PDF resume to Cloudinary or inspect the dynamic database-generated resume page.
          </p>
        </div>

        <a
          href="/resume"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#26322B] bg-[#101414] text-xs font-semibold text-[#F4F7F1] hover:border-[#00FF66]"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#00FF66]" />
          <span>Open Live Resume Page</span>
        </a>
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

      <div className="space-y-2 p-4 rounded-xl border border-[#202824] bg-[#060908]">
        <label htmlFor="resume-pdf-link" className="block text-xs font-semibold text-[#D7E0D5]">
          Resume PDF Download Link / URL
        </label>
        <p className="text-[11px] text-[#929B91]">
          Provide a direct link to your PDF (e.g. <span className="font-mono text-[#00FF66]">/resume.pdf</span>, an uploaded Cloudinary URL, or an external cloud document).
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            id="resume-pdf-link"
            type="text"
            value={profile.resume_url || ''}
            onChange={(e) => {
              const val = e.target.value.trim();
              setProfile((prev) => (prev ? { ...prev, resume_url: val || null } : prev));
            }}
            placeholder="e.g. /resume.pdf or https://..."
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#202824] bg-[#0B0F0E] text-xs text-[#F4F7F1] placeholder:text-[#5A675F] focus:outline-none focus:border-[#00FF66]"
          />
          {profile.resume_url && (
            <a
              href={profile.resume_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#26322B] bg-[#101414] text-xs font-mono text-[#00FF66] hover:border-[#00FF66] shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Test Link</span>
            </a>
          )}
        </div>
      </div>

      <CloudinaryUploadField
        label="Or Upload Resume PDF to Cloudinary"
        folder="resume"
        accept="application/pdf,.pdf"
        valueUrl={profile.resume_url}
        valuePublicId={profile.resume_public_id}
        assetType="pdf"
        cloudinaryConfigured={cloudinaryConfigured}
        onUploaded={({ url, publicId }) => {
          void persistResume(url, publicId);
        }}
        onCleared={() => {
          void persistResume(null, null);
        }}
        onUrlChange={(url) => {
          setProfile((prev) => (prev ? { ...prev, resume_url: url || null } : prev));
        }}
      />

      <div className="flex items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-2 text-xs text-[#929B91]">
          <Sparkles className="w-4 h-4 text-[#00FF66]" />
          <span>
            Note: Your Education, Experience, Projects, and Skills also automatically populate the live printable Resume view.
          </span>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={() => void persistResume(profile.resume_url, profile.resume_public_id)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#00FF66] text-[#060908] text-xs font-semibold hover:opacity-90 cursor-pointer disabled:opacity-50 shrink-0"
        >
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
          <span>Save Resume Link</span>
        </button>
      </div>
    </div>
  );
}
