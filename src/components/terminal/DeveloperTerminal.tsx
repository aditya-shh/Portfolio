import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGitHubData } from '../../hooks/useGitHubData';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import { soundEngine } from '../../lib/audio';

interface TerminalEntry {
  id: string;
  command?: string;
  lines: Array<{
    text: string;
    tone?: 'accent' | 'muted' | 'normal' | 'error';
    linkTo?: string;
    externalHref?: string;
  }>;
}

const SUGGESTED_COMMANDS = [
  'help',
  'about',
  'projects',
  'skills',
  'github',
  'education',
  'experience',
  'resume',
  'contact',
  'neofetch',
  'clear',
];

const ROUTE_MAP: Record<string, string> = {
  home: '/',
  about: '/about',
  projects: '/projects',
  skills: '/skills',
  certificates: '/certificates',
  experience: '/experience',
  terminal: '/terminal',
  contact: '/contact',
  resume: '/resume',
};

interface DeveloperTerminalProps {
  compact?: boolean;
}

export function DeveloperTerminal({ compact = false }: DeveloperTerminalProps) {
  const navigate = useNavigate();
  const { data: githubData, loading: githubLoading } = useGitHubData();
  const { profile, projects, skills, education, experience, socialLinks } = usePortfolioData();
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const brand = profile?.brand || '</Aditya>';
  const fullName = profile?.full_name || 'Aditya Raj Shah';
  const role = profile?.role || 'Full-Stack Web Developer';
  const learningFocus = profile?.learning_focus || 'DevOps Learner';
  const subtitle = profile?.subtitle || 'DevOps Learner | BE Computer Engineering Student';
  const educationShort = profile?.education_short || 'BE Computer Engineering · NCIT';
  const location = profile?.location || 'Kathmandu, Nepal';
  const email = profile?.email || 'adityaraj.shh@gmail.com';
  const githubUsername = profile?.github_username || 'adityashah01';
  const githubUrl =
    socialLinks.find((s) => s.platform.toLowerCase().includes('github'))?.url ||
    `https://github.com/${githubUsername}`;
  const linkedinUrl =
    socialLinks.find((s) => s.platform.toLowerCase().includes('linkedin'))?.url || '';
  const intro =
    profile?.bio ||
    'I build modern web applications and practical digital experiences, while continuously expanding my knowledge of DevOps, cloud infrastructure, and software engineering.';

  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [entries, setEntries] = useState<TerminalEntry[]>([
    {
      id: 'init-1',
      lines: [
        { text: `${brand} Command Center ready.`, tone: 'accent' },
        {
          text: 'Type "help" to list commands or click a command suggestion below.',
          tone: 'muted',
        },
      ],
    },
  ]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [entries]);

  const executeCommand = (rawInput: string) => {
    const trimmed = rawInput.trim();
    if (!trimmed) return;

    soundEngine.playSelect();
    setHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
    setHistoryIdx(-1);

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ').toLowerCase();

    if (cmd === 'clear') {
      setEntries([]);
      return;
    }

    const pushEntry = (lines: TerminalEntry['lines']) => {
      setEntries((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          command: trimmed,
          lines,
        },
      ]);
    };

    switch (cmd) {
      case 'help':
        pushEntry([
          { text: 'Supported commands:', tone: 'accent' },
          { text: '  about       — Introduction and professional focus' },
          { text: '  projects    — Projects with case study, demo, and repo links' },
          { text: '  skills      — Stack by category and learning stage' },
          { text: '  github      — Public GitHub profile & repositories' },
          { text: '  education   — Academic credentials' },
          { text: '  experience  — Engineering milestones' },
          { text: '  resume      — Open resume viewer & PDF' },
          { text: '  contact     — Contact details and form link' },
          { text: '  open <page> — Navigate (e.g. "open certificates", "open projects")' },
          { text: '  ls | whoami | neofetch | clear' },
        ]);
        break;

      case 'about':
      case 'whoami':
        pushEntry([
          {
            text: `${brand} · ${fullName} — ${role}`,
            tone: 'accent',
          },
          { text: `${subtitle} · ${location}` },
          { text: intro, tone: 'muted' },
          { text: 'Open About page →', tone: 'accent', linkTo: '/about' },
        ]);
        break;

      case 'projects':
      case 'ls':
        pushEntry([
          { text: `Published Projects (${projects.length}):`, tone: 'accent' },
          ...(projects.length > 0
            ? projects.map((p) => ({
                text: `  ${p.title} [${p.status}] — ${p.liveUrl ? 'Live Demo available' : 'Demo coming soon'}`,
                linkTo: `/projects/${p.slug}`,
              }))
            : [{ text: '  No published projects yet.', tone: 'muted' as const }]),
          { text: 'Open 3D Project Galaxy →', tone: 'muted', linkTo: '/projects' },
        ]);
        break;

      case 'skills': {
        const categories = Array.from(new Set(skills.map((s) => s.category)));
        pushEntry([
          { text: `Published Skills (${skills.length}):`, tone: 'accent' },
          ...categories.map((cat) => {
            const items = skills
              .filter((s) => s.category === cat)
              .slice(0, 8)
              .map((s) =>
                s.learning_status === 'Experienced' ? s.name : `${s.name} (${s.learning_status})`,
              )
              .join(', ');
            return { text: `  ${cat}: ${items}` };
          }),
          { text: 'Open Tech Stack Showcase →', tone: 'muted', linkTo: '/skills' },
        ]);
        break;
      }

      case 'github':
        if (githubLoading) {
          pushEntry([{ text: `Fetching live GitHub profile for ${githubUsername}...`, tone: 'muted' }]);
        } else if (githubData) {
          pushEntry([
            {
              text: `GitHub @${githubData.profile.login} · ${githubData.profile.public_repos} public repos`,
              tone: 'accent',
              externalHref: githubData.profile.html_url,
            },
            ...githubData.repos.slice(0, 6).map((r) => ({
              text: `  ${r.name} (${r.language ?? 'Code'}) — ★ ${r.stargazers_count}`,
              externalHref: r.html_url,
            })),
            {
              text: `Open ${githubUrl} →`,
              tone: 'muted',
              externalHref: githubUrl,
            },
          ]);
        } else {
          pushEntry([
            {
              text: `GitHub Profile: ${githubUrl}`,
              tone: 'accent',
              externalHref: githubUrl,
            },
          ]);
        }
        break;

      case 'education':
        pushEntry([
          { text: 'Education:', tone: 'accent' },
          ...education.flatMap((ed) => [
            { text: `  ${ed.degree}` },
            { text: `  ${ed.institution} (${ed.university}) · ${ed.location}`, tone: 'muted' as const },
          ]),
        ]);
        break;

      case 'experience':
        pushEntry([
          { text: 'Engineering Milestones:', tone: 'accent' },
          ...experience.map((ex) => ({
            text: `  [${ex.period_label || ex.start_date}] ${ex.position} — ${ex.company}`,
          })),
          { text: 'Open Experience & Education Timeline →', tone: 'accent', linkTo: '/experience' },
        ]);
        break;

      case 'resume':
        pushEntry([
          { text: 'Resume & PDF Viewer:', tone: 'accent' },
          { text: '  Open /resume to view & download PDF →', linkTo: '/resume' },
        ]);
        break;

      case 'contact':
        pushEntry([
          { text: 'Contact Channels:', tone: 'accent' },
          { text: `  Email:    ${email}` },
          ...(githubUrl ? [{ text: `  GitHub:   ${githubUrl}`, externalHref: githubUrl }] : []),
          ...(linkedinUrl
            ? [{ text: `  LinkedIn: ${linkedinUrl}`, externalHref: linkedinUrl }]
            : []),
          { text: `  Location: ${location}` },
          { text: 'Open Contact Form →', tone: 'accent', linkTo: '/contact' },
        ]);
        break;

      case 'neofetch':
        pushEntry([
          { text: `${githubUsername} · ${brand}`, tone: 'accent' },
          { text: `Role:      ${role}` },
          { text: `Focus:     ${learningFocus}` },
          { text: `Education: ${educationShort}` },
          { text: `Location:  ${location}` },
          { text: `Projects:  ${projects.length} published` },
          { text: `Skills:    ${skills.length} published` },
        ]);
        break;

      case 'open':
        if (arg && ROUTE_MAP[arg]) {
          pushEntry([{ text: `Navigating to ${ROUTE_MAP[arg]}...`, tone: 'accent' }]);
          navigate(ROUTE_MAP[arg]);
        } else {
          pushEntry([
            {
              text: `Specify a valid route: ${Object.keys(ROUTE_MAP).join(', ')}`,
              tone: 'error',
            },
          ]);
        }
        break;

      default:
        pushEntry([
          {
            text: `Command not found: "${cmd}". Type "help" to view available commands.`,
            tone: 'error',
          },
        ]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const cmd = input;
    setInput('');
    executeCommand(cmd);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(historyIdx + 1, history.length - 1);
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const val = input.trim().toLowerCase();
      if (!val) return;
      const match = SUGGESTED_COMMANDS.find((c) => c.startsWith(val));
      if (match) setInput(match);
    }
  };

  return (
    <section
      aria-label="Developer command center terminal"
      onClick={() => inputRef.current?.focus()}
      className="rounded-2xl border border-[#202824] bg-[#080A0A] text-[#F4F7F1] overflow-hidden shadow-sm"
    >
      <div className="flex items-center justify-between px-4 py-3 bg-[#101414] border-b border-[#202824]">
        <div className="flex items-center gap-2 font-mono text-xs text-[#929B91]">
          <span className="text-[#B5F36B] font-semibold">aditya@dev</span>
          <span>:~</span>
        </div>
        <div className="text-[11px] font-mono text-[#929B91]">
          Interactive CLI · Tab to autocomplete
        </div>
      </div>

      <div
        ref={scrollRef}
        aria-live="polite"
        className={`p-4 sm:p-5 font-mono text-xs sm:text-sm space-y-4 overflow-y-auto ${
          compact ? 'h-72 sm:h-80' : 'h-[420px] sm:h-[480px]'
        }`}
      >
        {entries.map((entry) => (
          <div key={entry.id} className="space-y-1.5">
            {entry.command && (
              <div className="flex items-center gap-2 text-[#929B91]">
                <span className="text-[#B5F36B]">$</span>
                <span className="text-[#F4F7F1]">{entry.command}</span>
              </div>
            )}
            <div className="space-y-1 pl-0 sm:pl-3">
              {entry.lines.map((line, i) => {
                const colorClass =
                  line.tone === 'accent'
                    ? 'text-[#B5F36B]'
                    : line.tone === 'error'
                      ? 'text-red-400'
                      : line.tone === 'muted'
                        ? 'text-[#929B91]'
                        : 'text-[#E3EAE0]';

                if (line.linkTo) {
                  return (
                    <div key={i}>
                      <Link
                        to={line.linkTo}
                        onClick={(e) => e.stopPropagation()}
                        className={`${colorClass} underline underline-offset-4 hover:text-[#B5F36B] transition-colors`}
                      >
                        {line.text}
                      </Link>
                    </div>
                  );
                }

                if (line.externalHref) {
                  return (
                    <div key={i}>
                      <a
                        href={line.externalHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className={`${colorClass} underline underline-offset-4 hover:text-[#B5F36B] transition-colors`}
                      >
                        {line.text}
                      </a>
                    </div>
                  );
                }

                return (
                  <div key={i} className={`${colorClass} whitespace-pre-wrap leading-relaxed`}>
                    {line.text}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 px-4 sm:px-5 py-3 border-t border-[#202824] bg-[#0B0E0D] font-mono text-xs sm:text-sm"
      >
        <label htmlFor="terminal-cli-input" className="text-[#B5F36B] font-semibold shrink-0">
          $
        </label>
        <input
          id="terminal-cli-input"
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            soundEngine.playKeystroke();
          }}
          onKeyDown={handleKeyDown}
          placeholder="Type a command (help, about, projects, github)..."
          autoComplete="off"
          spellCheck={false}
          className="w-full bg-transparent text-[#F4F7F1] placeholder:text-[#5F695E] focus:outline-none"
        />
        <button
          type="submit"
          className="px-3 py-1.5 rounded-md bg-[#B5F36B] text-[#080A0A] text-xs font-semibold hover:bg-[#c8fa8b] transition-colors shrink-0 cursor-pointer"
        >
          Run
        </button>
      </form>

      <div className="px-4 sm:px-5 py-2.5 bg-[#101414] border-t border-[#202824] flex items-center gap-1.5 overflow-x-auto">
        {SUGGESTED_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              executeCommand(cmd);
              inputRef.current?.focus();
            }}
            className="px-2.5 py-1 rounded-md text-[11px] font-mono text-[#929B91] bg-[#080A0A] border border-[#202824] hover:border-[#B5F36B] hover:text-[#B5F36B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {cmd}
          </button>
        ))}
      </div>
    </section>
  );
}
