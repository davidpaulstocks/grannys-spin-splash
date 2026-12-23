/**
 * Every launcher NOT in NEW_LAUNCHER_ART looks and plays exactly as it did before its neighbours got
 * their new art: the same rig picture, frames, ties, height, sink, pull pose, prize picture and bomb.
 * The old functions and generated tables these compare against are not touched by the new art. Art
 * is passed daily, so the launchers checked are those not passed at run time, and each literal pin
 * skips itself once its launcher passes (a check over no launchers at all skips too).
 */

import { describe, expect, it } from 'vitest';

import { FULL_POSE, TODAYS_MOTION } from '../../src/scenes/carnival/launchers/art/newArtLook.data';
import {
  newArtAmmo,
  newArtCard,
  newArtPlayExtras,
} from '../../src/scenes/carnival/launchers/art/newArtRules';
import {
  LAUNCHER_CATALOG,
  artIdOf,
  hasNewArt,
} from '../../src/scenes/carnival/launchers/catalogRules';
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
/** A new launcher still borrowing an older one's pictures today, if any is left. */
const BORROWER = OLD.find((r) => r.isNew);

describe('the launchers whose new art is not in', () => {
  it.skipIf(OLD.length === 0)(
    'keep their old rig picture, frames, ties, height, sink and pull pose',
    () => {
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
        for (const h of [360, 720, 1558]) {
          expect(spec.stand(true, h, 1), r.id).toEqual({
            height: h * RIG_HEIGHT_SHARE_UPRIGHT,
            lift: rigLift(true),
          });
          expect(spec.stand(false, h, 1.2), r.id).toEqual({
            height: h * RIG_HEIGHT_SHARE * 1.2,
            lift: rigLift(false),
          });
        }
        expect(spec.pose, r.id).toBe(FULL_POSE);
        expect(spec.motion, r.id).toBe(TODAYS_MOTION);
        for (const f of [0, 0.3, 0.6, 1])
          expect(launcherPose(f, 0.45, spec.pose), r.id).toEqual(launcherPose(f, 0.45));
      }
    },
  );

  it.skipIf(BORROWER === undefined)(
    "wear the older launcher's pictures while their own are not in (a borrower)",
    () => {
      if (!BORROWER) return;
      const spec = rigSpecFor(BORROWER.id, rigKindFor(BORROWER.rarity), true);
      expect(BORROWER.artId).not.toBe(BORROWER.id);
      expect(spec.art.key.startsWith(`launcher_${BORROWER.artId}`)).toBe(true);
      expect(spec.art.path.startsWith(`sprites/rig/launchers/${BORROWER.artId}`)).toBe(true);
    },
  );

  it.skipIf(hasNewArt('splashjr'))('pin: Splash Jr keeps its old frames and ties', () => {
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
  });

  it.skipIf(hasNewArt('popcorn_popper'))(
    "pin: the Popcorn Popper wears the Strike Popper's old pictures",
    () => {
      const pop = rigSpecFor('popcorn_popper', 'soaker', true);
      expect(pop.art).toEqual({
        key: 'launcher_strike_popper_a',
        path: 'sprites/rig/launchers/strike_popper_a.webp',
        muzzleX: 0.504,
        top: 0,
      });
      expect(pop.states?.ties?.[0]).toEqual([0.24, 0.146, 0.768, 0.146]);
      expect(pop.forks).toEqual({ l: { x: 0.234, y: 0.153 }, r: { x: 0.771, y: 0.149 } });
    },
  );

  it.skipIf(OLD.length === 0)(
    'throw their baked bomb and fetch nothing new (no painted projectile, frames or card)',
    () => {
      for (const r of OLD) {
        expect(newArtAmmo(r.id), r.id).toBeNull();
        expect(newArtPlayExtras(r.id), r.id).toEqual([]);
        expect(newArtCard(r.id), r.id).toBeNull();
        expect(newArtCard(r.id, true), r.id).toBeNull();
      }
    },
  );
});
