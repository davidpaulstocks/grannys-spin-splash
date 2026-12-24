import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import {
  NEW_LAUNCHER_ART,
  type NewLauncherArt,
} from '../../src/scenes/carnival/launchers/art/newArt.data';
import { LAUNCHER_CATALOG } from '../../src/scenes/carnival/launchers/catalogRules';

/** The engines the game ties a band to (docs/LAUNCHER_PIPELINE.md, the machine grammar). */
const BAND_ENGINES: readonly string[] = ['sling', 'wrist', 'crossbow', 'ballista'];
const ROOT = 'public/sprites/launchers';
const entries = Object.entries(NEW_LAUNCHER_ART);
const rows = new Map(LAUNCHER_CATALOG.map((r) => [r.id, r]));

/**
 * Launchers whose own painted net or sling is the pouch (the Goal Getter's goal net): the kit's design
 * (`noBand` in tools/launcherkit/specs.json) paints it in every rig frame, so no band is tied in code
 * and the shot rides the frames' seats like a cup's.
 */
const OWN_POUCH = new Set(
  (
    JSON.parse(readFileSync('tools/launcherkit/specs.json', 'utf8')) as {
      launchers: { id: string; noBand?: boolean }[];
    }
  ).launchers
    .filter((spec) => spec.noBand === true)
    .map((spec) => spec.id),
);

/** Every share an entry holds (each must lie between 0 and 1). */
function sharesOf(art: NewLauncherArt): number[] {
  const out = [art.top, ...art.seat, ...(art.granny ?? [])];
  for (const q of art.seats) out.push(...q);
  for (const t of art.ties ?? []) out.push(...t);
  if (art.parts) out.push(...(art.parts.pivot ?? []), ...art.parts.armFar, ...art.parts.armNear);
  return out;
}

/** The pictures an entry says are cut. */
function filesOf(id: string, art: NewLauncherArt): string[] {
  const files = [`${ROOT}/${id}/card.webp`, `${ROOT}/${id}/hero.webp`, `${ROOT}/rig/${id}_a.webp`];
  if (art.frames === 3) files.push(`${ROOT}/rig/${id}_b.webp`, `${ROOT}/rig/${id}_c.webp`);
  if (art.ammo) files.push(`${ROOT}/ammo/${id}.webp`);
  const parts = art.parts ? ['body', 'armfar', 'armnear'] : [];
  for (const p of parts) files.push(`${ROOT}/rig/${id}_${p}.webp`);
  return files;
}

describe('the new launcher art (tools/launcherkit, passed the identity gate)', () => {
  it('names only launchers of the catalogue, in ladder order', () => {
    for (const [id] of entries) expect(rows.has(id), id).toBe(true);
    const orders = entries.map(([id]) => rows.get(id)?.order ?? 0);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
  });

  it('has every picture it names on disk', () => {
    for (const [id, art] of entries) {
      for (const file of filesOf(id, art)) expect(existsSync(file), file).toBe(true);
    }
  });

  it('keeps every share between 0 and 1, and every aspect positive', () => {
    for (const [id, art] of entries) {
      for (const v of sharesOf(art)) {
        expect(v, id).toBeGreaterThanOrEqual(0);
        expect(v, id).toBeLessThanOrEqual(1);
      }
      expect(art.aspect, id).toBeGreaterThan(0);
      expect(art.cardAspect, id).toBeGreaterThan(0);
    }
  });

  it('seats the shot in every frame, frame a being where it sits at rest', () => {
    for (const [id, art] of entries) {
      expect(art.seats, id).toHaveLength(3);
      expect(art.seats[0], id).toEqual(art.seat);
      if (art.frames === 1) for (const q of art.seats) expect(q, id).toEqual(art.seat);
    }
  });

  it('names a tiny Granny only on a giant (scale classes 5 and 6)', () => {
    for (const [id, art] of entries) {
      if (art.granny) expect(rows.get(id)?.scale ?? 0, id).toBeGreaterThanOrEqual(5);
    }
  });

  it('ties a band only on a band engine, and always on one whose pouch is not its own painted net', () => {
    for (const [id, art] of entries) {
      const band = BAND_ENGINES.includes(rows.get(id)?.engine ?? '') && !OWN_POUCH.has(id);
      expect(art.ties !== null, id).toBe(band);
    }
  });

  it('lets only a band engine carry its shot in a painted net of its own', () => {
    for (const id of OWN_POUCH) {
      expect(BAND_ENGINES, id).toContain(rows.get(id)?.engine ?? '');
    }
  });
});
