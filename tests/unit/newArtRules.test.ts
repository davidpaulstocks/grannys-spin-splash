/**
 * The new launcher art's rules. Art is passed daily, so nothing here names today's passes: the rules
 * are fed made-up tables, the real data is checked by what holds for every entry, and an example of
 * a launcher not yet passed is picked at run time (the check skips once every launcher has passed).
 */

import { describe, expect, it } from 'vitest';

import {
  NEW_LAUNCHER_ART,
  type NewLauncherArt,
} from '../../src/scenes/carnival/launchers/art/newArt.data';
import {
  FULL_POSE,
  HIDE_MAX,
  PAINTED_POSE,
  PAINTED_WOBBLE,
} from '../../src/scenes/carnival/launchers/art/newArtLook.data';
import {
  blendSeat,
  muzzleShare,
  newArtAmmo,
  newArtCard,
  newArtLift,
  newArtOf,
  newArtPlayExtras,
  newLauncherStates,
  newRigFrame,
  newRigRest,
  paintedTexR,
  paintedWobble,
  poseScaleOf,
  tinyGrannyOf,
  tinyGrannyPlace,
} from '../../src/scenes/carnival/launchers/art/newArtRules';
import {
  LAUNCHER_CATALOG,
  hasNewArt,
  rowOf,
} from '../../src/scenes/carnival/launchers/catalogRules';
import { SCALE_CLASSES, rigHeightShare } from '../../src/scenes/carnival/launchers/scaleRules';
import { launcherFrame, type Seat } from '../../src/scenes/carnival/rig/frameRules';
import { PULL_SQUASH, launcherPose } from '../../src/scenes/carnival/rig/launcherRules';
import { rigSpecFor } from '../../src/scenes/carnival/rig/rigSpec';
import { rigArtFor } from '../../src/scenes/show/rig/rigArt';
import { RIG_LIFT_PX, RIG_LIFT_PX_WIDE } from '../../src/scenes/show/rig/rigRules';

const READY = Object.keys(NEW_LAUNCHER_ART);
/** Catalogue launchers whose new art is not in today (empty once every launcher has passed). */
const NOT_READY = LAUNCHER_CATALOG.filter((r) => !hasNewArt(r.id)).map((r) => r.id);
const seats: readonly [Seat, Seat, Seat] = [
  [0.5, 0.1],
  [0.5, 0.3],
  [0.4, 0.02],
];

/** A made-up launcher with no band: its cup is drawn back in frame b and flung forward in c. */
function cupArt(): NewLauncherArt {
  return {
    frames: 3,
    top: 0.05,
    seat: seats[0],
    seats,
    ties: null,
    aspect: 0.7,
    cardAspect: 1,
    ammo: true,
  };
}

/** A made-up launcher with a band tied at its prong tips. */
function bandArt(): NewLauncherArt {
  const t = [0.2, 0.05, 0.8, 0.05] as const;
  return { ...cupArt(), ties: [t, [0.25, 0.08, 0.75, 0.08], [0.1, 0.06, 0.9, 0.06]] };
}

/** A made-up table: the rules are tested on it whatever is passed today. */
const TABLE: Readonly<Record<string, NewLauncherArt>> = {
  cupper: cupArt(),
  bander: bandArt(),
  plain: { ...cupArt(), frames: 1, ammo: false },
};

describe('which launchers wear their new art', () => {
  it('is exactly those in the table: any other id keeps its old pictures', () => {
    expect(newArtOf('cupper', TABLE)).toBe(TABLE.cupper);
    expect(newArtOf('nobody', TABLE)).toBeUndefined();
    expect(newArtOf('constructor', TABLE)).toBeUndefined();
    for (const id of READY) expect(newArtOf(id), id).toBe(NEW_LAUNCHER_ART[id]);
    for (const id of NOT_READY) expect(newArtOf(id), id).toBeUndefined();
  });

  it('keeps its rig frames apart from the old ones (own key, own folder)', () => {
    expect(newRigFrame('anyid', 'b')).toEqual({
      key: 'launcher_rig_anyid_b',
      path: 'sprites/launchers/rig/anyid_b.webp',
    });
    for (const f of ['a', 'b', 'c'] as const)
      expect(newRigFrame('anyid', f).key).not.toBe(launcherFrame('anyid', f).key);
  });

  it('reads the rest frame as the rig reads a picture: its seat across, its headroom', () => {
    const art = cupArt();
    expect(newRigRest('cupper', art)).toEqual({
      key: 'launcher_rig_cupper_a',
      path: 'sprites/launchers/rig/cupper_a.webp',
      muzzleX: art.seat[0],
      top: art.top,
    });
  });
});

describe('the shot between the frames', () => {
  it('sits where the frame on show has its seat', () => {
    expect(blendSeat(seats, 0, 0)).toEqual(seats[0]);
    expect(blendSeat(seats, 1, 0)).toEqual(seats[1]);
    expect(blendSeat(seats, 1, 1)).toEqual(seats[2]);
    expect(blendSeat(seats, 0, 1)).toEqual(seats[2]);
    expect(blendSeat(seats, 0.5, 0)[1]).toBeCloseTo(0.2);
    expect(blendSeat(seats, 9, -3)).toEqual(seats[1]);
    expect(blendSeat(seats, NaN, NaN)).toEqual(seats[0]);
  });

  it('leaves a band launcher from its rest seat, and rides the cup of one with no band', () => {
    const band = bandArt();
    const cup = cupArt();
    expect(muzzleShare(band, 1, 0)).toEqual(band.seat);
    expect(muzzleShare(band, 0, 1)).toEqual(band.seat);
    expect(muzzleShare(cup, 0, 0)).toEqual(cup.seats[0]);
    expect(muzzleShare(cup, 1, 0)).toEqual(cup.seats[1]);
    expect(muzzleShare(cup, 1, 1)).toEqual(cup.seats[2]);
    // And for every launcher passed: one with ties keeps its rest seat, one without follows its frames.
    for (const id of READY) {
      const art = NEW_LAUNCHER_ART[id];
      if (!art) continue;
      expect(muzzleShare(art, 1, 0), id).toEqual(art.ties ? art.seat : art.seats[1]);
    }
  });

  it('gives the rig its frames: no band without ties, the upper frames only where painted', () => {
    for (const art of [...Object.values(TABLE), ...Object.values(NEW_LAUNCHER_ART)]) {
      const s = newLauncherStates('anyid', art);
      expect(s.ties).toBe(art.ties);
      expect(s.upper).toEqual(art.frames === 3 ? ['b', 'c'] : []);
      expect(s.pic?.('c')).toEqual(newRigFrame('anyid', 'c'));
      expect(s.muzzle?.(0, 0)).toEqual(muzzleShare(art, 0, 0));
    }
  });
});

describe('how the code moves a picture that is painted in frames', () => {
  it('barely squashes or widens it (the frames show the motion), but still draws it back', () => {
    expect(poseScaleOf(cupArt())).toBe(PAINTED_POSE);
    expect(poseScaleOf({ ...cupArt(), frames: 1 })).toBe(FULL_POSE);
    const old = launcherPose(1, 1);
    const painted = launcherPose(1, 1, PAINTED_POSE);
    expect(old.squash).toBeCloseTo(1 - PULL_SQUASH);
    expect(painted.squash).toBeCloseTo(1 - PULL_SQUASH * PAINTED_POSE.squash);
    expect(painted.squash).toBeGreaterThan(old.squash);
    expect(painted.backPx).toBe(old.backPx);
    expect(launcherPose(0.4, 0.45, FULL_POSE)).toEqual(launcherPose(0.4, 0.45));
  });

  it('never sinks a new launcher more than HIDE_MAX of its height below the bottom edge', () => {
    // Upright the usual lift already hides less than that.
    expect(newArtLift(RIG_LIFT_PX, 440)).toBe(RIG_LIFT_PX);
    // Sideways a pocket launcher used to lose a third of itself, hands and all.
    expect(newArtLift(RIG_LIFT_PX_WIDE, 265)).toBeCloseTo(-HIDE_MAX * 265);
    expect(newArtLift(RIG_LIFT_PX_WIDE, 1000)).toBe(RIG_LIFT_PX_WIDE);
    expect(newArtLift(RIG_LIFT_PX_WIDE, -5)).toBe(-0);
  });
});

describe('the rig spec of a launcher with new art', () => {
  it('stands at its class, with its own frames, no single-picture band, gentle squash', () => {
    for (const id of READY) {
      const art = NEW_LAUNCHER_ART[id];
      const row = rowOf(id);
      if (!art || !row) continue;
      const spec = rigSpecFor(id, 'soaker', true);
      expect(spec.art, id).toEqual(newRigRest(id, art));
      expect(rigArtFor(id, 'soaker', true), id).toEqual(newRigRest(id, art));
      expect(spec.forks, id).toBeNull();
      expect(spec.states?.ties, id).toBe(art.ties);
      expect(spec.heightShare(true), id).toBe(rigHeightShare(row.scale, true));
      expect(spec.heightShare(false), id).toBe(rigHeightShare(row.scale, false));
      expect(spec.lift(false, 265), id).toBeCloseTo(-HIDE_MAX * 265);
      expect(spec.pose, id).toBe(poseScaleOf(art));
    }
  });

  it('is only in the Carnival: the Show and the Concert keep their blaster pictures', () => {
    for (const id of READY) {
      const spec = rigSpecFor(id, 'pistol', false);
      expect(spec.art, id).toEqual(rigArtFor(id, 'pistol', false));
      expect(spec.states, id).toBeNull();
      expect(spec.forks, id).toBeNull();
      expect(spec.pose, id).toBe(FULL_POSE);
      expect(spec.lift(false, 300), id).toBe(RIG_LIFT_PX_WIDE);
    }
  });
});

describe('what is fetched for a launcher with new art', () => {
  it('in play: its drawn and released frames and its projectile, beside the rest frame the rig fetches', () => {
    expect(newArtPlayExtras('cupper', TABLE).map((p) => p.path)).toEqual([
      'sprites/launchers/rig/cupper_b.webp',
      'sprites/launchers/rig/cupper_c.webp',
      'sprites/launchers/ammo/cupper.webp',
    ]);
    expect(newArtAmmo('cupper', TABLE)).toEqual({
      key: 'launcher_ammo_cupper',
      path: 'sprites/launchers/ammo/cupper.webp',
    });
    expect(newArtPlayExtras('plain', TABLE)).toEqual([]);
    expect(newArtAmmo('plain', TABLE)).toBeNull();
  });

  it('on a screen: its card, or its hero picture for a big panel', () => {
    expect(newArtCard('cupper', false, TABLE)).toEqual({
      key: 'launcher_card_cupper',
      path: 'sprites/launchers/cupper/card.webp',
    });
    expect(newArtCard('cupper', true, TABLE)?.path).toBe('sprites/launchers/cupper/hero.webp');
  });

  it('nothing at all for a launcher whose new art is not in', () => {
    for (const id of ['nobody', ...NOT_READY]) {
      const table = id === 'nobody' ? TABLE : NEW_LAUNCHER_ART;
      expect(newArtPlayExtras(id, table), id).toEqual([]);
      expect(newArtAmmo(id, table), id).toBeNull();
      expect(newArtCard(id, false, table), id).toBeNull();
      expect(newArtCard(id, true, table), id).toBeNull();
    }
  });
});

describe('the painted projectile', () => {
  it('spans what the baked body of its shape spans, knot and all', () => {
    // The bombs draw a body of radius r at scale (r / texR) * bakedScale: the picture's longest side is then 2 x reach x r.
    const texR = paintedTexR(160, 1.62, 0.5);
    const r = 30;
    const shown = 160 * (r / texR) * 0.5;
    expect(shown).toBeCloseTo(2 * 1.62 * r);
    // A longer shape (a dart) draws the same picture smaller across, a shorter one bigger.
    expect(paintedTexR(160, 2.3, 0.5)).toBeLessThan(paintedTexR(160, 1.4, 0.5));
    expect(Number.isFinite(paintedTexR(0, 0, 0.5))).toBe(true);
  });

  it("keeps only a little of the water bag's wobble and rock", () => {
    expect(paintedWobble(1.4, 1)).toBeCloseTo(1 + 0.4 * PAINTED_WOBBLE);
    expect(paintedWobble(0.2, 0)).toBeCloseTo(0.2 * PAINTED_WOBBLE);
    expect(paintedWobble(1, 1)).toBe(1);
  });
});

describe("a giant's tiny Granny", () => {
  const giant = { ...cupArt(), granny: [0.4, 0.9] as const };

  it('stands only on a giant whose point is named, a tenth (S5) or a twentieth (S6) of it', () => {
    expect(tinyGrannyOf(giant, 5)).toEqual({ at: [0.4, 0.9], share: 0.1 });
    expect(tinyGrannyOf(giant, 6)).toEqual({ at: [0.4, 0.9], share: 0.05 });
    expect(tinyGrannyOf(giant, 4)).toBeNull();
    expect(tinyGrannyOf(giant, 1)).toBeNull();
    expect(tinyGrannyOf(cupArt(), 6)).toBeNull();
    expect(newLauncherStates('robo_rex', giant).granny).toEqual({ at: [0.4, 0.9], share: 0.05 });
    // Every launcher passed: she stands exactly on a giant whose point is named.
    for (const id of READY) {
      const art = NEW_LAUNCHER_ART[id];
      const scale = rowOf(id)?.scale ?? 1;
      if (!art) continue;
      const want = art.granny && SCALE_CLASSES[scale].tinyGranny > 0;
      expect(newLauncherStates(id, art).granny !== undefined, id).toBe(!!want);
    }
  });

  it('stands with her feet on her point, turning and moving with the rig', () => {
    const rig = { x: 400, y: 900, width: 300, height: 500, rotation: 0, top: 0.1 };
    const p = tinyGrannyPlace(rig, [0.4, 0.9], 0.1);
    expect(p.x).toBeCloseTo(400 - 0.1 * 300);
    expect(p.y).toBeCloseTo(900 - 0.1 * 500);
    expect(p.height).toBeCloseTo(0.1 * 500 * 0.9);
    const turned = tinyGrannyPlace({ ...rig, rotation: Math.PI / 2 }, [0.5, 0], 0.05);
    // Turned a quarter right (pointing right), the picture's top is to the right of its pivot.
    expect(turned.x).toBeCloseTo(900);
    expect(turned.y).toBeCloseTo(900);
    expect(turned.rotation).toBeCloseTo(Math.PI / 2);
  });
});
