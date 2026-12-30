/**
 * Vite config — bundles everything locally. Poki rejects external requests
 * (CLAUDE.md §3 rule 3). The only allowed external script is the Poki SDK
 * itself, which is injected via index.html's <script> tag, not imported.
 *
 * Also carries Vitest's config (the `test` key below) so unit tests share
 * one config file — see the triple-slash reference for its types.
 */

/// <reference types="vitest/config" />
import { defineConfig } from 'vite';

import { chunkFileNames } from './tools/vite/placeChunks';
import { preload3d } from './tools/vite/preload3d';

export default defineConfig({
  /**
   * Relative asset URLs. Required for GitHub Pages, which serves a project
   * site from `/<repo>/` rather than the domain root, and correct for the
   * real target too: Poki serves games from its own CDN path, so nothing
   * should assume it lives at `/`.
   */
  base: './',
  plugins: [preload3d()],
  server: { port: 5173, strictPort: false },
  test: {
    // jsdom gives Systems/ tests (e.g. SaveManager) a real `localStorage` global.
    environment: 'jsdom',
    // The later worlds' gangs are fetched with their place in the game; the tests of the tables want them all in.
    setupFiles: ['tests/setup/allPacks.ts'],
    // The property tests are heavy and the machine is shared with builders: a roomy limit stops load-only timeouts.
    testTimeout: 120000,
    // Helper agents build in git worktrees under .claude/worktrees/; their copies of the tests are not this checkout's.
    exclude: ['**/node_modules/**', '**/dist/**', '.claude/**'],
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    // Inline small assets directly into JS to avoid extra network requests.
    assetsInlineLimit: 4096,
    rollupOptions: {
      // Explicitly no externals: phaser, fonts, etc. all get bundled.
      external: [],
      output: {
        // Phaser in its own file: it downloads beside the game's code and stays cached across releases.
        manualChunks: (id: string) => (id.includes('node_modules/phaser') ? 'phaser' : undefined),
        // A later world's own code is named `place-...`, which the size check knows as fetched where it is played.
        chunkFileNames,
      },
    },
  },
  /**
   * Phaser keeps a licence block on every one of its 1,500-odd modules (about 270 KB of the same few
   * lines). `eof` gathers them at the end of the file and keeps each distinct notice once, so the MIT
   * notices still ship with the code.
   */
  esbuild: { legalComments: 'eof' },
  optimizeDeps: {
    include: ['phaser'],
  },
});
