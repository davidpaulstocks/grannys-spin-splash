/**
 * Wires FREE THE BAND's lasting pieces to a carnival scene that has just been built (called once from
 * `announceReady`): the three padlock pips under the corner cage, the villain peeking over it, and the
 * band strip of the musicians already freed. The opening's close-up lives in the cold open
 * (`makeCloseUp`). Nothing here when `PURPOSE_ON` is false.
 */

import Phaser from 'phaser';

import { setDebugHook } from '../../../utils/debugHook';
import { attachBandStrip } from '../band/attachBandStrip';
import type { ArcStage } from '../ArcStage';
import type { CageController } from '../CageController';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalFire } from '../CarnivalFire';
import type { CarnivalState } from '../carnivalState';
import { goalbarActive } from '../goalbar/goalbarActive';
import { hudLean } from '../hud/hudLeanState';
import { padlocksOn } from '../reward/rewardSwitch';
import type { WrapUp } from '../win/wrapUp';
import { CagePips } from './CagePips';
import { PURPOSE_ON } from './purpose.data';
import { cageHeld, landings } from './signals';
import { VillainPeek } from './VillainPeek';

interface Parts {
  state: CarnivalState;
  _placeId: string;
  _arc: ArcStage | null;
  _cage: CageController | null;
  _boss: unknown;
  _fx: CarnivalFx;
  _fire?: CarnivalFire;
  _freed?: WrapUp | null;
}

const MAX_STEP_MS = 50;

export function attachPurpose(scene: Phaser.Scene): void {
  if (!PURPOSE_ON) return;
  const s = scene as unknown as Parts;
  if (!s._fx || !s.state) return;
  const ended = (): boolean => s.state.mode === 'results' || !s._arc?.isCaged;
  const away = (): boolean =>
    hudLean() || cageHeld(scene) || ended() || (s._cage?.active ?? false) || s._boss !== null;
  const peek = new VillainPeek(scene, s._placeId, s.state.round);
  // The goal bar's milestones replace the pips under the corner cage.
  const pips =
    goalbarActive() || !padlocksOn()
      ? null
      : new CagePips(
          scene,
          s._fx,
          {
            centre: () => (s._arc?.isCaged ? s._arc.cageCentre() : null),
            broken: () => s._arc?.broken ?? 0,
            finaleBurst: () => s._cage?.bursting ?? false,
            away: () => hudLean() || cageHeld(scene) || ended() || (s._cage?.active ?? false),
          },
          () => peek.show('upset'),
        );
  const band = attachBandStrip(scene, s._placeId, s._fx, () => s._fire?.scheme ?? null);
  let seenLandings = 0;
  const tick = (_t: number, delta: number): void => {
    const dt = Math.min(delta, MAX_STEP_MS);
    if (landings(scene) > seenLandings) {
      seenLandings = landings(scene);
      peek.show('gloat');
    }
    pips?.update(dt);
    const c = s._arc?.isCaged ? s._arc.cageCentre() : null;
    peek.update(dt, c ? { x: c.x, y: c.y, h: c.r / 0.55 } : null, away());
    band.update(dt, s.state.mode === 'results' || (s._freed?.active ?? false));
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
  setDebugHook('__purposeDebug', { peek: (m: 'gloat' | 'upset') => peek.show(m) });
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
    pips?.destroy();
    peek.destroy();
    band.destroy();
  });
}
