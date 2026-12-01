import type { FeaturedConfig } from '../lib/github';
import type { Visual } from './marks';

export type CuratedConfig = FeaturedConfig & { visual: Visual };

export interface SectionConfig {
  title: string;
  projects: readonly CuratedConfig[];
}

/**
 * Featured: what the home page shows, and first on /projects/. Tiko and what grows around it, the work
 * presented on LinkedIn. Display order = array order. These have a home of their own (`page: false`): Tiko its
 * product site, which covers the starter too, and the starter its template repo. A second copy of either here
 * would only drift from it.
 */
export const featured: readonly CuratedConfig[] = [
  {
    repo: 'tiko-di',
    blurb:
      'A compile-time orchestrator for Java and Kotlin on JDK 21+. An annotation processor validates and generates all the wiring: no reflection, no classpath scanning. DI and an event bus ship in the core; HTTP, databases and caches plug in directly via @Produces.',
    keyResult: 'On Maven Central · Java 21–27 · Kotlin through Gradle + KSP2',
    visual: { mark: 'graph', hue: 'teal', tagline: 'Compile-time orchestrator for Java and Kotlin' },
    page: false,
  },
  {
    repo: 'tiko-kotlin-starter',
    blurb:
      'A GitHub template for a Kotlin service on Tiko: Gradle and KSP2, one component, a main that boots the container, a @TikoTest, and context files for coding agents.',
    keyResult: 'Use this template · ./gradlew build run · Hello, world!',
    visual: { mark: 'starter', hue: 'indigo', tagline: 'Start a Kotlin service on Tiko' },
    page: false,
  },
];

/** Further curated sections on /projects/, after Featured. Each project has its own card and mark, and a page here. */
export const sections: readonly SectionConfig[] = [
  {
    title: 'Experiments',
    projects: [
      {
        repo: 'llm-framework-benchmark',
        blurb:
          'Can an AI coding agent build the same framework-neutral spec on different stacks? An external black-box oracle grades every run, so the only variable is the framework, and the agent.',
        keyResult: 'Spring Boot 4 failed 19 of 20 one-shot runs in July · current frontier models pass nearly every run · a fast model still hits the same missing bean',
        visual: { mark: 'bars', hue: 'violet', tagline: 'Same spec, different stacks, graded by an external oracle' },
      },
      {
        repo: 'causal-cone-engine',
        blurb:
          'An experimental GPU renderer in Rust + wgpu. Entities push light along a graph of connections, one hop per tick, and the screen is a receptor array those same pipes feed.',
        keyResult: 'No rays, no meshes, no lights: light is delivered, not gathered',
        visual: { mark: 'cone', hue: 'amber', tagline: 'Light is delivered, not gathered' },
      },
      {
        repo: 'tdm-demo',
        language: 'Rust',
        blurb:
          "A toy physics visualization I built for my kids' school project, running in the browser. Atoms and nuclei are networks of elastic connectors that soak up noise tick by tick, stretch, radiate what they can't hold, and snap. Uranium decays on its own.",
        keyResult: 'Rust → WebAssembly · integer-only, no floats · not real physics',
        visual: { mark: 'nucleus', hue: 'emerald', tagline: 'A toy atom, running in your browser' },
      },
      {
        repo: 'trie-memory',
        blurb:
          'An experimental MCP memory server in Rust: a delta-encoded recognition trie paired with a concept store, with explicit Answer / Partial / Unknown states instead of confident guesses.',
        keyResult: 'Binds words across languages into one concept, append-only, built not to fabricate',
        visual: { mark: 'trie', hue: 'rose', tagline: 'Memory for AI agents, built not to fabricate' },
      },
    ],
  },
];

/**
 * Every curated repo: each gets a README banner and a mark tile, and needs its own mark and hue (see marks.ts).
 * Each also gets /projects/<repo>/: a page rendered from the README, or a redirect for `page: false`.
 */
export const curated: readonly CuratedConfig[] = [...featured, ...sections.flatMap((s) => s.projects)];

/** Never shown: the profile README repo and this site's repo. */
export const exclude: readonly string[] = ['tomas-samek', 'tomas-samek.github.io'];

/**
 * Topic → section title for repos that aren't curated. First match in this order wins; unmatched → "Other".
 * A title that matches a curated section adds the repo to the end of that section.
 */
export const groups: Readonly<Record<string, string>> = {
  'pet-project': 'Experiments',
};
