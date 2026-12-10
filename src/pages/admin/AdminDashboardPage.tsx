import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  Briefcase,
  Cpu,
  ExternalLink,
  FileText,
  FolderGit2,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  Link2,
  Loader2,
  LogOut,
  Menu,
  Settings,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';
import type { AdminOverviewPayload } from '../../types/cms';
import { adminFetch, clearStoredAdminToken, getAuthStatus } from '../../lib/adminApi';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import { ProfileEditor, ResumeManager } from '../../components/admin/ProfileAndResumeEditors';
import { SkillsManager } from '../../components/admin/SkillsManager';
import { ProjectsManager } from '../../components/admin/ProjectsManager';
import {
  AchievementsManager,
  CertificatesManager,
  EducationManager,
  ExperienceManager,
  SocialLinksManager,
} from '../../components/admin/ContentManagers';
import { ActivityHistoryPanel, SettingsPanel } from '../../components/admin/ActivityAndSettings';
import { CloudinaryFilesManager } from '../../components/admin/CloudinaryFilesManager';

type DashboardSection =
  | 'overview'
  | 'profile'
  | 'education'
  | 'skills'
  | 'certificates'
  | 'projects'
  | 'experience'
  | 'achievements'
  | 'social-links'
  | 'resume'
  | 'files'
  | 'activity'
  | 'settings';

const NAV_ITEMS: Array<{
  id: DashboardSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile & About', icon: User },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'skills', label: 'Skills', icon: Cpu },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'social-links', label: 'Social Links', icon: Link2 },
  { id: 'resume', label: 'Resume / CV', icon: FileText },
  { id: 'files', label: 'Files & Media', icon: FolderOpen },
  { id: 'activity', label: 'Activity History', icon: Activity },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { refreshPortfolio } = usePortfolioData();

  const [authChecking, setAuthChecking] = useState(true);
  const [adminEmail, setAdminEmail] = useState('');
  const [activeSection, setActiveSection] = useState<DashboardSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [overview, setOverview] = useState<AdminOverviewPayload | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const loadOverview = useCallback(async () => {
    try {
      const data = await adminFetch<AdminOverviewPayload>('/api/admin/overview');
      setOverview(data);
    } catch {
      // handled gracefully
    }
  }, []);

  useEffect(() => {
    let active = true;
    getAuthStatus()
      .then(async (status) => {
        if (!active) return;
        if (!status.authenticated || !status.admin) {
          navigate('/admin/login', { replace: true });
          return;
        }
        setAdminEmail(status.admin.email);
        setAuthChecking(false);
        await loadOverview();
      })
      .catch(() => {
        if (active) navigate('/admin/login', { replace: true });
      });
    return () => {
      active = false;
    };
  }, [navigate, loadOverview]);

  const handleDataChanged = useCallback(() => {
    void loadOverview();
    void refreshPortfolio();
  }, [loadOverview, refreshPortfolio]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await adminFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // redirect regardless
    } finally {
      clearStoredAdminToken();
      await refreshPortfolio();
      navigate('/admin/login', { replace: true });
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#060908] text-[#F4F7F1] flex items-center justify-center gap-3 text-sm">
        <Loader2 className="w-5 h-5 animate-spin text-[#00FF66]" />
        <span className="font-mono text-xs text-[#929B91]">Authenticating Owner Session...</span>
      </div>
    );
  }

  const cloudinaryConfigured = overview?.integrations.cloudinaryConfigured ?? false;
  const cloudinaryConnected = overview?.integrations.cloudinaryConnected ?? false;
  const cloudinaryCloudName = overview?.integrations.cloudinaryCloudName ?? null;
  const databaseConnected = overview?.integrations.databaseConnected ?? true;

  const statCards = [
    {
      label: 'Published Projects',
      value: overview?.counts.publishedProjects ?? 0,
      section: 'projects' as DashboardSection,
      icon: FolderGit2,
    },
    {
      label: 'Published Skills',
      value: overview?.counts.publishedSkills ?? 0,
      section: 'skills' as DashboardSection,
      icon: Cpu,
    },
    {
      label: 'Certificates',
      value: overview?.counts.publishedCertificates ?? 0,
      section: 'certificates' as DashboardSection,
      icon: Award,
    },
    {
      label: 'Shared Files',
      value: overview?.counts.publishedFiles ?? 0,
      section: 'files' as DashboardSection,
      icon: FolderOpen,
    },
    {
      label: 'Portfolio Visitors',
      value: overview?.counts.totalVisitors ?? 0,
      section: 'overview' as DashboardSection,
      icon: Users,
    },
    {
      label: 'Drafts Pending',
      value: overview?.counts.draftItems ?? 0,
      section: 'projects' as DashboardSection,
      icon: FileText,
    },
  ];

  const currentNav = NAV_ITEMS.find((item) => item.id === activeSection);

  return (
    <div className="min-h-screen bg-[#060908] text-[#F4F7F1] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-[#1A221E] bg-[#080B0A]">
        <div className="h-16 px-5 border-b border-[#1A221E] flex items-center justify-between">
          <div>
            <span className="font-mono text-sm font-bold text-[#00FF66]">&lt;/Aditya&gt;</span>
            <p className="font-mono text-[10px] text-[#7D897E] uppercase tracking-wider">
              Owner CMS
            </p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Dashboard sections">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#00FF66]/12 text-[#00FF66] border border-[#00FF66]/35'
                    : 'text-[#A5B1A4] hover:text-[#F4F7F1] hover:bg-[#101614] border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#1A221E] space-y-2">
          <div className="px-3 py-1.5 text-[11px] font-mono text-[#7D897E] truncate">
            {adminEmail}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-[#202824] text-xs font-semibold text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{loggingOut ? 'Signing Out...' : 'Logout'}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-68 max-w-[82vw] bg-[#080B0A] border-r border-[#1A221E] flex flex-col h-full">
            <div className="h-16 px-4 border-b border-[#1A221E] flex items-center justify-between">
              <span className="font-mono text-sm font-bold text-[#00FF66]">&lt;/Aditya&gt; CMS</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close sidebar"
                className="p-1.5 rounded-lg text-[#929B91] hover:text-[#F4F7F1]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium cursor-pointer ${
                      isActive
                        ? 'bg-[#00FF66]/12 text-[#00FF66] border border-[#00FF66]/35'
                        : 'text-[#A5B1A4] hover:text-[#F4F7F1]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-[#1A221E]">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-[#202824] text-xs font-semibold text-red-400"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 px-4 sm:px-8 border-b border-[#1A221E] bg-[#080B0A]/80 backdrop-blur-sm flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg border border-[#202824] text-[#D7E0D5]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="font-display text-lg font-bold text-[#F4F7F1] truncate">
              {currentNav?.label || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#202824] bg-[#0B0F0E] text-xs font-semibold text-[#D7E0D5] hover:border-[#00FF66] hover:text-[#00FF66] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View Live Portfolio</span>
              <span className="sm:hidden">Live Site</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-8">
          {activeSection === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {statCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.label}
                      type="button"
                      onClick={() => setActiveSection(card.section)}
                      className="text-left rounded-2xl border border-[#202824] bg-[#0B0F0E] p-5 hover:border-[#00FF66]/45 transition-colors cursor-pointer space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-[#929B91]">{card.label}</span>
                        <Icon className="w-4 h-4 text-[#00FF66]" />
                      </div>
                      <div className="font-display text-3xl font-bold text-[#F4F7F1] tabular-nums">
                        {card.value}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Quick Actions */}
              <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#F4F7F1]">
                  Quick Content Management
                </h2>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveSection('projects')}
                    className="px-4 py-2 rounded-xl bg-[#00FF66] text-[#060908] text-xs font-semibold cursor-pointer"
                  >
                    + Manage Projects
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection('skills')}
                    className="px-4 py-2 rounded-xl border border-[#202824] bg-[#101414] text-xs font-semibold text-[#F4F7F1] hover:border-[#00FF66] cursor-pointer"
                  >
                    Manage Tech Stack
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection('certificates')}
                    className="px-4 py-2 rounded-xl border border-[#202824] bg-[#101414] text-xs font-semibold text-[#F4F7F1] hover:border-[#00FF66] cursor-pointer"
                  >
                    Upload Certificate
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection('profile')}
                    className="px-4 py-2 rounded-xl border border-[#202824] bg-[#101414] text-xs font-semibold text-[#F4F7F1] hover:border-[#00FF66] cursor-pointer"
                  >
                    Edit Profile & Bio
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection('resume')}
                    className="px-4 py-2 rounded-xl border border-[#202824] bg-[#101414] text-xs font-semibold text-[#F4F7F1] hover:border-[#00FF66] cursor-pointer"
                  >
                    Manage Resume PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection('files')}
                    className="px-4 py-2 rounded-xl border border-[#202824] bg-[#101414] text-xs font-semibold text-[#F4F7F1] hover:border-[#00FF66] cursor-pointer"
                  >
                    Cloudinary Files ({cloudinaryConnected ? 'Connected' : 'Check Status'})
                  </button>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="rounded-2xl border border-[#202824] bg-[#0B0F0E] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-[#F4F7F1]">
                    Recent Activity
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveSection('activity')}
                    className="font-mono text-xs text-[#00FF66] hover:underline cursor-pointer"
                  >
                    View Full Log
                  </button>
                </div>

                {!overview?.recentActivity || overview.recentActivity.length === 0 ? (
                  <p className="text-xs text-[#929B91]">No recent events recorded yet.</p>
                ) : (
                  <div className="divide-y divide-[#161C19]">
                    {overview.recentActivity.map((log) => (
                      <div
                        key={log.id}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="font-mono font-semibold text-[#00FF66] shrink-0">
                            {log.action}
                          </span>
                          <span className="text-[#D7E0D5] truncate">{log.description}</span>
                        </div>
                        <span className="font-mono text-[11px] text-[#7D897E] shrink-0 tabular-nums">
                          {new Date(log.created_at).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === 'profile' && (
            <ProfileEditor
              cloudinaryConfigured={cloudinaryConfigured}
              onChanged={handleDataChanged}
            />
          )}
          {activeSection === 'education' && <EducationManager onChanged={handleDataChanged} />}
          {activeSection === 'skills' && (
            <SkillsManager
              cloudinaryConfigured={cloudinaryConfigured}
              onChanged={handleDataChanged}
            />
          )}
          {activeSection === 'certificates' && (
            <CertificatesManager
              cloudinaryConfigured={cloudinaryConfigured}
              onChanged={handleDataChanged}
            />
          )}
          {activeSection === 'projects' && (
            <ProjectsManager
              cloudinaryConfigured={cloudinaryConfigured}
              onChanged={handleDataChanged}
            />
          )}
          {activeSection === 'experience' && <ExperienceManager onChanged={handleDataChanged} />}
          {activeSection === 'achievements' && (
            <AchievementsManager
              cloudinaryConfigured={cloudinaryConfigured}
              onChanged={handleDataChanged}
            />
          )}
          {activeSection === 'social-links' && (
            <SocialLinksManager onChanged={handleDataChanged} />
          )}
          {activeSection === 'resume' && (
            <ResumeManager
              cloudinaryConfigured={cloudinaryConfigured}
              onChanged={handleDataChanged}
            />
          )}
          {activeSection === 'files' && <CloudinaryFilesManager onChanged={handleDataChanged} />}
          {activeSection === 'activity' && <ActivityHistoryPanel />}
          {activeSection === 'settings' && (
            <SettingsPanel
              adminEmail={adminEmail}
              databaseConnected={databaseConnected}
              cloudinaryConfigured={cloudinaryConfigured}
              cloudinaryConnected={cloudinaryConnected}
              cloudinaryCloudName={cloudinaryCloudName}
            />
          )}
        </main>
      </div>
    </div>
  );
}
