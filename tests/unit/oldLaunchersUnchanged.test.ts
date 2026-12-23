/**
 * Every launcher NOT in NEW_LAUNCHER_ART looks and plays exactly as it did before its neighbours got
 * their new art: the same rig picture, frames, ties, height, sink, pull pose, prize picture and bomb.
 * The old functions and generated tables these compare against are not touched by the new art, and a
 * few launchers are pinned to literal values as well, so a change to either is caught.
 */

import { describe, expect, it } from 'vitest';

import { FULL_POSE } from '../../src/scenes/carnival/launchers/art/newArtLook.data';
import {
  newArtAmmo,
  newArtCard,
  newArtPlayExtras,
} from '../../src/scenes/carnival/launchers/art/newArtRules';
import { LAUNCHER_CATALOG, artIdOf } from '../../src/scenes/carnival/launchers/catalogRules';
import { LAUNCHER_ART } from '../../src/scenes/carnival/rig/launcherArt.data';
import { LAUNCHER_FORKS } from '../../src/scenes/carnival/rig/launcherForks.data';
import {
  launcherArt,
  launcherForks,
  launcherPose,
  launcherStates,
} from '../../src/scenes/carnival/rig/launcherRules';
import { LAUNCHER_STATE_FORKS } from '../../src/scenes/carnival/rig/launcherStateForks.data';
import { LAUNCHER_STATES } from '../../src/scenes/carnival/rig/launcherStates.data';
import { rigSpecFor } from '../../src/scenes/carnival/rig/rigSpec';
import { rigArtFor } from '../../src/scenes/show/rig/rigArt';
import {
  RIG_HEIGHT_SHARE,
  RIG_HEIGHT_SHARE_UPRIGHT,
  rigKindFor,
  rigLift,
} from '../../src/scenes/show/rig/rigRules';

const OLD = LAUNCHER_CATALOG.filter((r) => !r.artReady);

describe('the launchers whose new art is not in', () => {
  it('are most of the ninety (the rest wear their new art)', () => {
    expect(OLD.length).toBeGreaterThan(80);
  });

  it('keep their old rig picture, frames, ties, height, sink and pull pose', () => {
    for (const r of OLD) {
      const kind = rigKindFor(r.rarity);
      const spec = rigSpecFor(r.id, kind, true);
      const art = launcherArt(r.id, LAUNCHER_ART, LAUNCHER_STATES);
      expect(spec.art, r.id).toEqual(art);
      expect(rigArtFor(r.id, kind, true), r.id).toEqual(art);
      expect(spec.art.key.startsWith(`launcher_${artIdOf(r.id)}`), r.id).toBe(true);
      expect(spec.art.path.startsWith('sprites/rig/launchers/'), r.id).toBe(true);
      expect(spec.states, r.id).toEqual(
        launcherStates(r.id, LAUNCHER_STATES, LAUNCHER_STATE_FORKS),
      );
      expect(spec.forks, r.id).toEqual(launcherForks(r.id, LAUNCHER_FORKS));
      expect(spec.heightShare(true), r.id).toBe(RIG_HEIGHT_SHARE_UPRIGHT);
      expect(spec.heightShare(false), r.id).toBe(RIG_HEIGHT_SHARE);
      for (const h of [120, 300, 900]) {
        expect(spec.lift(true, h), r.id).toBe(rigLift(true));
        expect(spec.lift(false, h), r.id).toBe(rigLift(false));
      }
      expect(spec.pose, r.id).toBe(FULL_POSE);
      for (const f of [0, 0.3, 0.6, 1])
        expect(launcherPose(f, 0.45, spec.pose), r.id).toEqual(launcherPose(f, 0.45));
    }
  });

  it('are pinned to their old values (a launcher painted in frames, one cut but not passed, a borrower)', () => {
    const splash = rigSpecFor('splashjr', 'soaker', true);
    expect(splash.art).toEqual({
      key: 'launcher_splashjr_a',
      path: 'sprites/rig/launchers/splashjr_a.webp',
      muzzleX: 0.498,
      top: 0.069,
    });
    expect(splash.states).toEqual({
      gunId: 'splashjr',
      top: 0.069,
      ties: [
        [0.413, 0.109, 0.584, 0.111],
        [0.41, 0.188, 0.584, 0.19],
        [0.413, 0.039, 0.584, 0.043],
      ],
    });
    expect(splash.forks).toEqual({ l: { x: 0.408, y: 0.102 }, r: { x: 0.52, y: 0.039 } });
    // Cut by the new kit but not passed: still its old pictures.
    const plane = rigSpecFor('paper_plane_launcher', 'soaker', true);
    expect(plane.art.key).toBe('launcher_paper_plane_launcher_a');
    expect(plane.states?.ties?.[0]).toEqual([0.058, 0.306, 0.94, 0.304]);
    // A new launcher borrowing an older one's pictures until its own are in.
    const castle = rigSpecFor('castle_crasher', 'cannon', true);
    expect(castle.art).toEqual({
      key: 'launcher_castle_cannon_a',
      path: 'sprites/rig/launchers/castle_cannon_a.webp',
      muzzleX: 0.505,
      top: 0.01,
    });
    expect(castle.forks).toEqual({ l: { x: 0.451, y: 0.072 }, r: { x: 0.541, y: 0.045 } });
  });

  it('throw their baked bomb and fetch nothing new (no painted projectile, frames or card)', () => {
    for (const r of OLD) {
      expect(newArtAmmo(r.id), r.id).toBeNull();
      expect(newArtPlayExtras(r.id), r.id).toEqual([]);
      expect(newArtCard(r.id), r.id).toBeNull();
      expect(newArtCard(r.id, true), r.id).toBeNull();
    }
  });
});
