import { DeveloperTerminal } from '../components/terminal/DeveloperTerminal';

export function TerminalPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <div className="space-y-2">
        <p className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B]">
          Developer Command Center
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1]">
          Interactive CLI Terminal
        </h1>
        <p className="text-sm sm:text-base text-[#525C52] dark:text-[#929B91] max-w-2xl">
          Query profile details, inspect project links, fetch live GitHub repository data, or jump between routes using keyboard commands.
        </p>
      </div>

      <DeveloperTerminal />
    </div>
  );
}
