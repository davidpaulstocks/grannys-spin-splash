/**
 * Law 3 of docs/FINAL_STRATEGY.md: the player's hand is the only clock. Nothing under
 * src/scenes/restore/ may schedule content with a timer, except the script's beat queue and the
 * guide's stillness check (tweens are fine).
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '../../src/scenes/restore');
const ALLOWED = [/^script\/beatQueue\.ts$/, /^guide\/stillness[A-Za-z]*\.ts$/];
const TIMERS = /\b(delayedCall|addEvent|setTimeout|setInterval)\s*\(/;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : path.endsWith('.ts') ? [path] : [];
  });
}

describe('the Colour-In Tour keeps no clock of its own', () => {
  it('uses timers only in the beat queue and the stillness check', () => {
    const offenders = files(ROOT)
      .map((path) => relative(ROOT, path).split('\\').join('/'))
      .filter((rel) => !ALLOWED.some((re) => re.test(rel)))
      .filter((rel) => TIMERS.test(readFileSync(join(ROOT, rel), 'utf8')));
    expect(offenders).toEqual([]);
  });
});
