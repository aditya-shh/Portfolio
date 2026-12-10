import React, { useState } from 'react';
import { Check, Copy, Github, Globe, Linkedin, Mail, MapPin, Phone, Send, Twitter } from 'lucide-react';
import { soundEngine } from '../lib/audio';
import { usePortfolioData } from '../context/PortfolioDataContext';

function renderSocialIcon(iconName: string) {
  const key = iconName.toLowerCase();
  if (key.includes('github')) return <Github className="w-4 h-4" />;
  if (key.includes('linkedin')) return <Linkedin className="w-4 h-4" />;
  if (key.includes('mail')) return <Mail className="w-4 h-4" />;
  if (key.includes('twitter') || key === 'x') return <Twitter className="w-4 h-4" />;
  return <Globe className="w-4 h-4" />;
}

export function ContactPage() {
  const { profile, socialLinks } = usePortfolioData();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const contactEmail = profile?.email || 'contact@adityacode.com';
  const contactName = profile?.full_name || 'Aditya Raj Shah';
  const contactLocation = profile?.location || 'Kathmandu, Nepal';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      soundEngine.playSelect();
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string; delivery?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Unable to send message. Please email directly.');
      } else {
        soundEngine.playSelect();
        setSuccessMsg(
          json.delivery === 'resend'
            ? `Your message has been delivered to ${contactName}.`
            : `Your message passed validation and has been recorded for ${contactEmail}.`,
        );
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setError('Network error while sending message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-12">
      <div className="space-y-3">
        <p className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B]">Contact</p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1]">
          Start a Conversation
        </h1>
        <p className="text-sm sm:text-base text-[#525C52] dark:text-[#929B91] max-w-2xl">
          Open to software engineering internships, full-stack collaboration, and technical discussions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Direct Channels */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 space-y-5">
            <div>
              <div className="text-xs font-mono text-[#525C52] dark:text-[#929B91]">Direct Email</div>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-flex items-center gap-2 text-sm font-mono font-medium text-[#111612] dark:text-[#F4F7F1] hover:text-[#477D23] dark:hover:text-[#B5F36B] truncate"
                >
                  <Mail className="w-4 h-4 shrink-0 text-[#477D23] dark:text-[#B5F36B]" />
                  <span className="truncate">{contactEmail}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E4E8E0] dark:border-[#202824] text-xs font-medium text-[#111612] dark:text-[#F4F7F1] cursor-pointer shrink-0"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {profile?.phone && (
              <div className="pt-4 border-t border-[#E4E8E0] dark:border-[#202824]">
                <div className="text-xs font-mono text-[#525C52] dark:text-[#929B91]">Phone</div>
                <div className="mt-1.5 inline-flex items-center gap-2 text-sm text-[#111612] dark:text-[#F4F7F1]">
                  <Phone className="w-4 h-4 text-[#477D23] dark:text-[#B5F36B]" />
                  <span>{profile.phone}</span>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[#E4E8E0] dark:border-[#202824]">
              <div className="text-xs font-mono text-[#525C52] dark:text-[#929B91]">Location</div>
              <div className="mt-1.5 inline-flex items-center gap-2 text-sm text-[#111612] dark:text-[#F4F7F1]">
                <MapPin className="w-4 h-4 text-[#477D23] dark:text-[#B5F36B]" />
                <span>{contactLocation}</span>
              </div>
            </div>

            {socialLinks.length > 0 && (
              <div className="pt-4 border-t border-[#E4E8E0] dark:border-[#202824] space-y-2.5">
                <div className="text-xs font-mono text-[#525C52] dark:text-[#929B91]">Profiles</div>
                <div className="flex flex-col gap-2 text-sm">
                  {socialLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target={link.url.startsWith('mailto:') ? undefined : '_blank'}
                      rel={link.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                      className="inline-flex items-center gap-2 text-[#111612] dark:text-[#F4F7F1] hover:text-[#477D23] dark:hover:text-[#B5F36B]"
                    >
                      {renderSocialIcon(link.icon)}
                      <span className="truncate">{link.platform}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-2xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 sm:p-8 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="contact-name" className="block text-xs font-medium text-[#111612] dark:text-[#F4F7F1]">
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-[#F7F8F5] dark:bg-[#080A0A] text-sm text-[#111612] dark:text-[#F4F7F1] focus:outline-none focus:border-[#477D23] dark:focus:border-[#B5F36B]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-email" className="block text-xs font-medium text-[#111612] dark:text-[#F4F7F1]">
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                required
                maxLength={160}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-[#F7F8F5] dark:bg-[#080A0A] text-sm text-[#111612] dark:text-[#F4F7F1] focus:outline-none focus:border-[#477D23] dark:focus:border-[#B5F36B]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-subject" className="block text-xs font-medium text-[#111612] dark:text-[#F4F7F1]">
              Subject
            </label>
            <input
              id="contact-subject"
              type="text"
              required
              minLength={2}
              maxLength={160}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Internship opportunity / Project collaboration"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-[#F7F8F5] dark:bg-[#080A0A] text-sm text-[#111612] dark:text-[#F4F7F1] focus:outline-none focus:border-[#477D23] dark:focus:border-[#B5F36B]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-message" className="block text-xs font-medium text-[#111612] dark:text-[#F4F7F1]">
              Message
            </label>
            <textarea
              id="contact-message"
              required
              rows={5}
              minLength={10}
              maxLength={3000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share details about your team, role, or project..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-[#F7F8F5] dark:bg-[#080A0A] text-sm text-[#111612] dark:text-[#F4F7F1] focus:outline-none focus:border-[#477D23] dark:focus:border-[#B5F36B]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-red-500">
              {error}
            </p>
          )}
          {successMsg && (
            <p role="status" className="text-xs font-medium text-[#477D23] dark:text-[#B5F36B]">
              {successMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A] hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? 'Sending...' : 'Send Message'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

