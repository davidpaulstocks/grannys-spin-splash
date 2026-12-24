import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * CLAUDE.md section 7.3, rule 1: no source file over 300 lines. Lines are counted as `wc -l` counts
 * them: every line, blank lines and comments included (counting only the lines with code on them let
 * two files slip past the rule on 2026-12-24).
 */
const LIMIT = 300;

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sources(path);
    return entry.name.endsWith('.ts') ? [path] : [];
  });
}

/** The newlines in a file: what `wc -l` prints. */
function lineCount(path: string): number {
  return readFileSync(path, 'utf8').split('\n').length - 1;
}

describe('the 300-line rule', () => {
  it('holds for every TypeScript file under src/', () => {
    const files = sources('src');
    expect(files.length).toBeGreaterThan(100);
    const over = files
      .map((path) => ({ path, lines: lineCount(path) }))
      .filter((file) => file.lines > LIMIT)
      .map(
        (file) => `${file.path}: ${file.lines} lines (split it: new files, hooks only in the old)`,
      );
    expect(over).toEqual([]);
  });
});
