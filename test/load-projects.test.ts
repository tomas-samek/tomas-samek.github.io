import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { GhRepo } from '../src/lib/github';

const fetchRepos = vi.fn<(user: string, token?: string) => Promise<GhRepo[]>>();
vi.mock('../src/lib/github', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../src/lib/github')>()),
  fetchRepos: (user: string, token?: string) => fetchRepos(user, token),
}));

const featuredRepo = (name: string): GhRepo => ({
  name,
  html_url: `https://github.com/tomas-samek/${name}`,
  description: 'd',
  homepage: null,
  language: 'Java',
  stargazers_count: 0,
  topics: [],
  pushed_at: '2026-01-01T00:00:00Z',
  fork: false,
  archived: false,
  private: false,
});
const allCurated = ['tiko-di', 'tiko-kotlin-starter', 'llm-framework-benchmark', 'causal-cone-engine', 'tdm-demo', 'trie-memory'].map(featuredRepo);

describe('loadProjects', () => {
  beforeEach(() => {
    vi.resetModules();
    fetchRepos.mockReset();
  });

  it('fetches once and shares the result across calls', async () => {
    fetchRepos.mockResolvedValue(allCurated);
    const { loadProjects } = await import('../src/lib/load-projects');
    const [a, b] = await Promise.all([loadProjects(), loadProjects()]);
    expect(a).toBe(b);
    expect(fetchRepos).toHaveBeenCalledTimes(1);
  });

  it('does not keep a failed fetch: the next call retries (astro dev stays usable after a blip)', async () => {
    fetchRepos.mockRejectedValueOnce(new Error('GitHub API 403')).mockResolvedValueOnce(allCurated);
    const { loadProjects } = await import('../src/lib/load-projects');
    await expect(loadProjects()).rejects.toThrow('GitHub API 403');
    const second = await loadProjects();
    expect(second.curated.map((p) => p.name)).toEqual(allCurated.map((r) => r.name));
    expect(fetchRepos).toHaveBeenCalledTimes(2);
  });

  it('features only Tiko; the rest of the curated repos form the Experiments section', async () => {
    fetchRepos.mockResolvedValue(allCurated);
    const { loadProjects } = await import('../src/lib/load-projects');
    const { featured, groups } = await loadProjects();
    expect(featured.map((p) => p.name)).toEqual(['tiko-di', 'tiko-kotlin-starter']);
    expect(groups.map((g) => g.title)).toEqual(['Experiments']);
    expect(groups[0]?.projects.map((p) => p.name)).toEqual(['llm-framework-benchmark', 'causal-cone-engine', 'tdm-demo', 'trie-memory']);
  });

  it('links Tiko to its own homes and gives every experiment a page here', async () => {
    const withSite = allCurated.map((r) => (r.name === 'tiko-di' ? { ...r, homepage: 'https://tomas-samek.github.io/tiko-di/' } : r));
    fetchRepos.mockResolvedValue(withSite);
    const { loadProjects } = await import('../src/lib/load-projects');
    const { projectHref } = await import('../src/lib/readme');
    const { curated } = await loadProjects();
    expect(Object.fromEntries(curated.map((p) => [p.name, projectHref(p)]))).toEqual({
      'tiko-di': 'https://tomas-samek.github.io/tiko-di/',
      'tiko-kotlin-starter': 'https://github.com/tomas-samek/tiko-kotlin-starter',
      'llm-framework-benchmark': '/projects/llm-framework-benchmark/',
      'causal-cone-engine': '/projects/causal-cone-engine/',
      'tdm-demo': '/projects/tdm-demo/',
      'trie-memory': '/projects/trie-memory/',
    });
  });
});
