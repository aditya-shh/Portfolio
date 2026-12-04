import { useState } from 'react';
import {
  siApple,
  siBootstrap,
  siC,
  siCloudinary,
  siCplusplus,
  siCss,
  siDocker,
  siExpress,
  siFigma,
  siFirebase,
  siFramer,
  siGit,
  siGithub,
  siGithubactions,
  siHomebrew,
  siHtml5,
  siJavascript,
  siJsonwebtokens,
  siKubernetes,
  siLinux,
  siMongodb,
  siNextdotjs,
  siNginx,
  siNodedotjs,
  siNpm,
  siPnpm,
  siPostgresql,
  siPostman,
  siPython,
  siReact,
  siRedis,
  siRender,
  siSharp,
  siSocketdotio,
  siSupabase,
  siTailwindcss,
  siTypescript,
  siVercel,
  siVite,
  siZod,
} from 'simple-icons';

interface SimpleIconDef {
  path: string;
  hex: string;
  title: string;
}

const SIMPLE_ICON_MAP: Record<string, SimpleIconDef> = {
  html5: siHtml5,
  css3: siCss,
  javascript: siJavascript,
  typescript: siTypescript,
  react: siReact,
  nextjs: siNextdotjs,
  tailwind: siTailwindcss,
  bootstrap: siBootstrap,
  framer: siFramer,
  vite: siVite,
  nodejs: siNodedotjs,
  express: siExpress,
  jwt: siJsonwebtokens,
  firebase: siFirebase,
  zod: siZod,
  socketio: siSocketdotio,
  postgresql: siPostgresql,
  supabase: siSupabase,
  mongodb: siMongodb,
  redis: siRedis,
  cloudinary: siCloudinary,
  linux: siLinux,
  docker: siDocker,
  kubernetes: siKubernetes,
  'github-actions': siGithubactions,
  nginx: siNginx,
  vercel: siVercel,
  render: siRender,
  python: siPython,
  c: siC,
  cpp: siCplusplus,
  csharp: siSharp,
  git: siGit,
  github: siGithub,
  postman: siPostman,
  npm: siNpm,
  pnpm: siPnpm,
  figma: siFigma,
  macos: siApple,
  homebrew: siHomebrew,
};

const MONOCHROME_ADAPTIVE_KEYS = new Set([
  'nextjs',
  'express',
  'socketio',
  'vercel',
  'render',
  'github',
  'macos',
]);

const COLOR_HEX_OVERRIDES: Record<string, string> = {
  linux: '#EAB308',
};

export const AVAILABLE_TECH_ICON_KEYS = [
  ...Object.keys(SIMPLE_ICON_MAP),
  'neon',
  'aws',
  'vscode',
  'rest-apis',
  'cicd',
  'terminal',
];

interface TechLogoProps {
  iconKey: string;
  name: string;
  logoUrl?: string | null;
  className?: string;
}

export function TechLogo({ iconKey, name, logoUrl, className = 'w-7 h-7' }: TechLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (logoUrl && !imgFailed) {
    return (
      <img
        src={logoUrl}
        alt={`${name} logo`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${className} object-contain rounded`}
      />
    );
  }

  const icon = SIMPLE_ICON_MAP[iconKey];

  if (icon) {
    if (MONOCHROME_ADAPTIVE_KEYS.has(iconKey)) {
      return (
        <svg
          role="img"
          aria-label={`${name} logo`}
          viewBox="0 0 24 24"
          className={`${className} text-[#111612] dark:text-[#F4F7F1]`}
          fill="currentColor"
        >
          <path d={icon.path} />
        </svg>
      );
    }

    const color = COLOR_HEX_OVERRIDES[iconKey] ?? `#${icon.hex}`;
    return (
      <svg
        role="img"
        aria-label={`${name} logo`}
        viewBox="0 0 24 24"
        className={className}
        fill={color}
      >
        <path d={icon.path} />
      </svg>
    );
  }

  switch (iconKey) {
    case 'neon':
      return (
        <svg
          role="img"
          aria-label={`${name} logo`}
          viewBox="0 0 24 24"
          className={`${className} text-[#477D23] dark:text-[#00FF66]`}
          fill="none"
        >
          <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="1.9" />
          <path
            d="M8.5 16V8l7 8V8"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'aws':
      return (
        <svg role="img" aria-label={`${name} logo`} viewBox="0 0 24 24" className={className} fill="none">
          <path
            d="M6.8 11.4c0-2.1 1.7-3.8 3.9-3.8 1.5 0 2.8.8 3.4 2.1.4-.2.9-.3 1.4-.3 1.8 0 3.2 1.4 3.2 3.1 0 1.7-1.4 3-3.2 3H7.4c-1.5 0-2.6-1.1-2.6-2.5 0-1.1.8-2 2-2.2v.6Z"
            stroke="#FF9900"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M4.5 18.2c4.4 2.3 10.6 2.3 15 0"
            stroke="#FF9900"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M17.8 17l2.1 1-.9 2"
            stroke="#FF9900"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'vscode':
      return (
        <svg role="img" aria-label={`${name} logo`} viewBox="0 0 24 24" className={className} fill="none">
          <path
            d="M16.8 3.4 9.5 10.1 5.2 6.9 3.4 7.8v8.4l1.8.9 4.3-3.2 7.3 6.7 3.8-1.6V5l-3.8-1.6Z"
            stroke="#007ACC"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M16.8 7.6v8.8L11.9 12l4.9-4.4Z" fill="#007ACC" fillOpacity="0.35" />
        </svg>
      );

    case 'rest-apis':
      return (
        <svg role="img" aria-label={`${name} logo`} viewBox="0 0 24 24" className={className} fill="none">
          <path
            d="M7.5 7 3.5 12l4 5M16.5 7l4 5-4 5"
            stroke="#0284C7"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="9.5" cy="12" r="1.2" fill="#477D23" />
          <circle cx="14.5" cy="12" r="1.2" fill="#477D23" />
          <path d="M10.7 12h2.6" stroke="#477D23" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'cicd':
      return (
        <svg
          role="img"
          aria-label={`${name} logo`}
          viewBox="0 0 24 24"
          className={`${className} text-[#477D23] dark:text-[#00FF66]`}
          fill="none"
        >
          <path
            d="M12 12c-1.8-2.4-3.7-3.6-5.5-3.6a3.6 3.6 0 1 0 0 7.2c1.8 0 3.7-1.2 5.5-3.6Zm0 0c1.8-2.4 3.7-3.6 5.5-3.6a3.6 3.6 0 1 1 0 7.2c-1.8 0-3.7-1.2-5.5-3.6Z"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'terminal':
    default:
      return (
        <svg
          role="img"
          aria-label={`${name} logo`}
          viewBox="0 0 24 24"
          className={`${className} text-[#477D23] dark:text-[#00FF66]`}
          fill="none"
        >
          <rect x="3" y="4.5" width="18" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M7.5 9.5 10.5 12l-3 2.5M12.5 14.5h4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
