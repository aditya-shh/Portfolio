import { ExternalLink, GitFork, Github, RefreshCw, Star } from 'lucide-react';
import { useGitHubData } from '../../hooks/useGitHubData';
import { usePortfolioData } from '../../context/PortfolioDataContext';

export function GitHubActivitySection() {
  const { data, loading, error, refetch } = useGitHubData();
  const { profile, socialLinks } = usePortfolioData();
  const githubUsername = profile?.github_username || 'adityashah01';
  const githubUrl =
    socialLinks.find((s) => s.platform.toLowerCase().includes('github'))?.url ||
    `https://github.com/${githubUsername}`;

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-[#477D23] dark:text-[#B5F36B]">
            GitHub Public API
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111612] dark:text-[#F4F7F1]">
            Open Source & Repositories
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={refetch}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E4E8E0] dark:border-[#202824] text-xs font-medium text-[#111612] dark:text-[#F4F7F1] hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111612] dark:bg-[#F4F7F1] text-white dark:text-[#080A0A] text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            <Github className="w-3.5 h-3.5" />
            <span>@{githubUsername}</span>
          </a>
        </div>
      </div>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-36 rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-5"
            >
              <div className="h-4 w-32 bg-[#E4E8E0] dark:bg-[#202824] rounded mb-3" />
              <div className="h-3 w-full bg-[#E4E8E0] dark:bg-[#202824] rounded mb-2" />
              <div className="h-3 w-2/3 bg-[#E4E8E0] dark:bg-[#202824] rounded" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#111612] dark:text-[#F4F7F1]">{error}</p>
            <p className="mt-1 text-xs text-[#525C52] dark:text-[#929B91]">
              You can browse repositories directly on GitHub.
            </p>
          </div>
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#477D23] dark:bg-[#B5F36B] text-white dark:text-[#080A0A] text-xs font-semibold whitespace-nowrap"
          >
            <span>Open GitHub</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}

      {!loading && !error && data && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono text-[#525C52] dark:text-[#929B91] tabular-nums">
            <span>Account: @{data.profile.login}</span>
            <span aria-hidden="true">·</span>
            <span>Public Repositories: {data.profile.public_repos}</span>
            <span aria-hidden="true">·</span>
            <span>Followers: {data.profile.followers}</span>
            {data.stale && (
              <>
                <span aria-hidden="true">·</span>
                <span>Cached snapshot</span>
              </>
            )}
          </div>

          {data.repos.length === 0 ? (
            <div className="rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-6 text-sm text-[#525C52] dark:text-[#929B91]">
              No public repositories returned at the moment. Visit{' '}
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-[#477D23] dark:text-[#B5F36B]"
              >
                github.com/{githubUsername}
              </a>
              .
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.repos.slice(0, 6).map((repo) => (
                <a
                  key={repo.id}
                  href={repo.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-xl border border-[#E4E8E0] dark:border-[#202824] bg-white dark:bg-[#101414] p-5 hover:border-[#477D23] dark:hover:border-[#B5F36B] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-base font-semibold text-[#111612] dark:text-[#F4F7F1] group-hover:text-[#477D23] dark:group-hover:text-[#B5F36B] transition-colors truncate">
                        {repo.name}
                      </h3>
                      <ExternalLink className="w-3.5 h-3.5 text-[#525C52] dark:text-[#929B91] shrink-0 mt-1" />
                    </div>
                    <p className="mt-2 text-xs sm:text-sm text-[#525C52] dark:text-[#929B91] line-clamp-2 leading-relaxed">
                      {repo.description || 'Repository on GitHub.'}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E4E8E0] dark:border-[#202824] flex items-center justify-between text-xs font-mono text-[#525C52] dark:text-[#929B91] tabular-nums">
                    <span>{repo.language || 'Code'}</span>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5" />
                        {repo.stargazers_count}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="w-3.5 h-3.5" />
                        {repo.forks_count}
                      </span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
