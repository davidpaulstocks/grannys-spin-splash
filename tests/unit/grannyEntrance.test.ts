import { describe, expect, it } from 'vitest';

import { GRANNY_DEFS } from '../../src/entities/granny/granny.data';
import {
  hasGrannyNews,
  markGrannyMet,
  markGranniesSeen,
  needsEntrance,
  nextGrannyLine,
} from '../../src/systems/GrannyJoining';
import { SaveManager } from '../../src/systems/SaveManager';
import type { SaveData } from '../../src/types/save';
import {
  ENTRANCE_CUES,
  SPIN_HALF_MS,
  TURNED_AT,
  canSkip,
  entrancePose,
} from '../../src/ui/entrance/entranceTiming';

const fresh = (): SaveData => new SaveManager().load();
/** A save with `stars` stars, three a gig from the Garden's first gig on. */
function withStars(stars: number): SaveData {
  const perVenue = 24;
  const venues = ['garden', 'workshop', 'kitchen', 'funfair', 'disco', 'ship'];
  const gigStars: Record<string, number[]> = {};
  let left = stars;
  for (const v of venues) {
    const here = Math.min(perVenue, left);
    left -= here;
    gigStars[v] = Array.from({ length: 8 }, (_, i) => Math.max(0, Math.min(3, here - i * 3)));
  }
  return { ...fresh(), gigStars };
}

describe('the entrance clock', () => {
  it('runs its beats in order and reaches the button in about four seconds', () => {
    const c = ENTRANCE_CUES;
    const order = [
      c.spotlightAt,
      c.stepInAt,
      c.lightAt,
      c.armsAt,
      c.spinAt,
      c.nameAt,
      c.talentAt,
      c.buttonsAt,
    ];
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(c.buttonsAt).toBeGreaterThanOrEqual(3500);
    expect(c.buttonsAt).toBeLessThanOrEqual(4200);
  });

  it('brings her in from below as a silhouette seen from behind, then lights her', () => {
    const start = entrancePose(ENTRANCE_CUES.stepInAt);
    expect(start).toMatchObject({ pose: 'back', alpha: 0, shade: 1 });
    expect(start.drop).toBeGreaterThan(0);
    const lit = entrancePose(ENTRANCE_CUES.armsAt - 1);
    expect(lit).toMatchObject({ pose: 'back', alpha: 1, shade: 0, drop: 0, scaleX: 1 });
  });

  it('throws her arms out, then swaps to her front exactly when the squash reaches nothing', () => {
    expect(entrancePose(ENTRANCE_CUES.armsAt).pose).toBe('back_firing');
    const justBefore = entrancePose(TURNED_AT - 1);
    expect(justBefore.pose).toBe('back_firing');
    expect(justBefore.scaleX).toBeLessThan(0.02);
    const justAfter = entrancePose(TURNED_AT);
    expect(justAfter.pose).toBe('front');
    expect(justAfter.scaleX).toBe(0);
    expect(entrancePose(TURNED_AT + SPIN_HALF_MS).scaleX).toBe(1);
  });

  it('lands with a bounce that has settled before her name arrives', () => {
    let peak = 1;
    for (let t = TURNED_AT; t < ENTRANCE_CUES.nameAt; t += 10) {
      peak = Math.max(peak, entrancePose(t).size);
    }
    expect(peak).toBeGreaterThan(1.05);
    expect(entrancePose(ENTRANCE_CUES.nameAt).size).toBeCloseTo(1);
    expect(entrancePose(ENTRANCE_CUES.buttonsAt)).toMatchObject({
      pose: 'front',
      scaleX: 1,
      alpha: 1,
      shade: 0,
      drop: 0,
    });
  });

  it('can only be skipped once she has turned to face the player', () => {
    expect(canSkip(0)).toBe(false);
    expect(canSkip(ENTRANCE_CUES.spinAt)).toBe(false);
    expect(canSkip(TURNED_AT + SPIN_HALF_MS)).toBe(true);
  });
});

describe('who is new, and who gets an entrance', () => {
  it('shows NEW for a granny who joined at a milestone until the picker has been opened', () => {
    expect(hasGrannyNews(fresh())).toBe(false);
    const save = withStars(20);
    expect(hasGrannyNews(save)).toBe(true);
    expect(hasGrannyNews(markGranniesSeen(save))).toBe(false);
    // The next one to join brings the badge back.
    expect(hasGrannyNews({ ...withStars(40), grannySeen: markGranniesSeen(save).grannySeen })).toBe(
      true,
    );
  });

  it('plays an entrance once for a joined granny who is not already in use', () => {
    const save = withStars(20);
    expect(needsEntrance(save, 'punk')).toBe(true);
    expect(needsEntrance(save, save.selectedGrannyId)).toBe(false);
    expect(needsEntrance(save, 'joy')).toBe(false); // not joined yet
    expect(needsEntrance(save, 'nobody')).toBe(false);
    expect(needsEntrance(markGrannyMet(save, 'punk'), 'punk')).toBe(false);
  });

  it('names the next granny to join with the stars held, and nobody once all have', () => {
    expect(nextGrannyLine(withStars(31))).toBe('Nana Joy joins at 40 stars (you have 31)');
    const top = Math.max(...GRANNY_DEFS.map((g) => g.starsToJoin));
    expect(nextGrannyLine(withStars(top))).toBeNull();
  });
});
