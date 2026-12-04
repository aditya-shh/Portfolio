import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { adminFetch, getAuthStatus, setStoredAdminToken } from '../../lib/adminApi';
import { usePortfolioData } from '../../context/PortfolioDataContext';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { profile } = usePortfolioData();

  const [checking, setChecking] = useState(true);
  const [needsBootstrap, setNeedsBootstrap] = useState(false);
  const [email, setEmail] = useState('adityaraj.shh@gmail.com');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getAuthStatus()
      .then((status) => {
        if (!active) return;
        if (status.authenticated) {
          navigate('/admin/dashboard', { replace: true });
          return;
        }
        setNeedsBootstrap(status.needsBootstrap);
        if (status.needsBootstrap) {
          setEmail((prev) => (prev === 'adityaraj.shh@gmail.com' ? '' : prev));
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to check authentication status.');
        }
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (needsBootstrap && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = needsBootstrap ? '/api/auth/bootstrap' : '/api/auth/login';
      const res = await adminFetch<{ ok: boolean; token?: string }>(endpoint, {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (res.token) {
        setStoredAdminToken(res.token);
      }
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060908] text-[#F4F7F1] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[#929B91] hover:text-[#00FF66] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to {profile?.brand || '</Aditya>'}</span>
          </Link>
          <span className="font-mono text-[11px] text-[#00FF66]">OWNER CMS</span>
        </div>

        <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="space-y-2">
            <div className="w-11 h-11 rounded-xl border border-[#00FF66]/30 bg-[#00FF66]/10 flex items-center justify-center text-[#00FF66]">
              {needsBootstrap ? <ShieldCheck className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#F4F7F1]">
              {needsBootstrap ? 'Initialize Owner Account' : 'Owner Sign In'}
            </h1>
            <p className="text-xs text-[#929B91] leading-relaxed">
              {needsBootstrap
                ? 'One-time setup: create your private portfolio owner credentials. Public signup is permanently disabled once initialized.'
                : 'Sign in with your private owner credentials to manage projects, skills, certificates, and portfolio content.'}
            </p>
          </div>

          {checking ? (
            <div className="py-8 flex items-center justify-center gap-2 text-xs text-[#929B91]">
              <Loader2 className="w-4 h-4 animate-spin text-[#00FF66]" />
              <span>Verifying session status...</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="owner-email" className="block text-xs font-medium text-[#D7E0D5]">
                  Owner Email
                </label>
                <input
                  id="owner-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@adityacode.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#202824] bg-[#060908] text-sm text-[#F4F7F1] placeholder:text-[#5A675F] focus:outline-none focus:border-[#00FF66]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="owner-password" className="block text-xs font-medium text-[#D7E0D5]">
                  Password {needsBootstrap ? '(min 8 characters)' : ''}
                </label>
                <div className="relative">
                  <input
                    id="owner-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={needsBootstrap ? 8 : 1}
                    autoComplete={needsBootstrap ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-[#202824] bg-[#060908] text-sm text-[#F4F7F1] placeholder:text-[#5A675F] focus:outline-none focus:border-[#00FF66]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#929B91] hover:text-[#F4F7F1] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {needsBootstrap && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="owner-confirm-password"
                    className="block text-xs font-medium text-[#D7E0D5]"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="owner-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#202824] bg-[#060908] text-sm text-[#F4F7F1] placeholder:text-[#5A675F] focus:outline-none focus:border-[#00FF66]"
                  />
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-400"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#00FF66] text-[#060908] text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {submitting
                    ? 'Authenticating...'
                    : needsBootstrap
                      ? 'Create Owner Account & Enter Dashboard'
                      : 'Sign In to Dashboard'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
