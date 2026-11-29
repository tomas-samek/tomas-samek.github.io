import { curated, exclude, featured, groups, sections } from '../data/projects';
import {
  fetchRepos,
  filterRepos,
  groupRest,
  mergeFeatured,
  mergeSections,
  type FeaturedProject,
  type ProjectGroup,
} from './github';

export interface LoadedProjects {
  /** Home page, and first on /projects/. */
  featured: FeaturedProject[];
  /** The sections after Featured on /projects/: the curated ones, then the auto-discovered rest. */
  groups: ProjectGroup[];
  /** Every curated project, featured or not: each has its own page, README banner and mark tile. */
  curated: FeaturedProject[];
}

let cache: Promise<LoadedProjects> | undefined;

/** One API round-trip per build, shared by every page that needs project data. A failure is not cached. */
export function loadProjects(): Promise<LoadedProjects> {
  cache ??= (async () => {
    const repos = filterRepos(await fetchRepos('tomas-samek', process.env.GITHUB_TOKEN), exclude);
    const top = mergeFeatured(repos, featured);
    const curatedSections = sections.map((s) => ({ title: s.title, projects: mergeFeatured(repos, s.projects) }));
    return {
      featured: top,
      groups: mergeSections(
        curatedSections,
        groupRest(
          repos,
          curated.map((c) => c.repo),
          groups,
        ),
      ),
      curated: [...top, ...curatedSections.flatMap((s) => s.projects)],
    };
  })().catch((err: unknown) => {
    cache = undefined;
    throw err;
  });
  return cache;
}
