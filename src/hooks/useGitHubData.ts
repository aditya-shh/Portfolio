import { useCallback, useEffect, useState } from 'react';
import type { GitHubDataPayload } from '../types/portfolio';

export function useGitHubData() {
  const [data, setData] = useState<GitHubDataPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGitHub = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/github');
      const json = (await res.json()) as GitHubDataPayload & { error?: string };
      if (!res.ok) {
        setError(json.error || 'Unable to load GitHub repositories.');
      } else {
        setData(json);
      }
    } catch {
      setError('Could not connect to the GitHub API endpoint.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGitHub();
  }, [fetchGitHub]);

  return { data, loading, error, refetch: fetchGitHub };
}
