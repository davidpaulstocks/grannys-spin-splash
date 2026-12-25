/**
 * Wires THE ENCORE to a carnival world (called once from `attachBandPower` with the line-up on duty): the
 * player's own pops fill the meter round the line-up's faces in the strip, and the instant it is full the
 * Encore fires by itself, unless a pick is up or a level-up or the boss's wind-up is on (it waits for them,
 * at most `CHARGE.holdMaxMs`), and never twice within `CHARGE.gapMs`. The perk cues listen while the world
 * plays. Nothing when `ENCORE_ON` is false or the line-up is empty (then only the cues).
 */

import Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { setDebugHook } from '../../../utils/debugHook';
import type { CarnivalBoss } from '../CarnivalBoss';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalHits } from '../CarnivalHits';
import type { CarnivalState } from '../carnivalState';
import { levelNow } from '../level/levelState';
import { pickOpen } from '../pick/offerPick';
import type { TargetField } from '../TargetField';
import { CHARGE, ENCORE_ON } from './encore.data';
import { bakeEncore } from './encoreArt';
import { chargeAfter, shouldFire } from './encoreRules';
import { EncoreMeter } from './EncoreMeter';
import { EncoreShow } from './EncoreShow';
import { PerkCues } from './PerkCues';
import { perkCue } from './perkCue';

export interface EncoreParts {
  state: CarnivalState;
  _field: TargetField;
  _hits: CarnivalHits;
  _fx: CarnivalFx;
  _boss: CarnivalBoss | null;
  _cage: { active: boolean } | null;
  _coldOpen: { holdsWaves: boolean } | null;
  _freed?: { active: boolean } | null;
}

interface WindUp {
  _big?: { windingUp?: boolean };
}

const MAX_STEP_MS = 50;

export function attachEncore(scene: Phaser.Scene, ids: readonly string[], keysPerk: boolean): void {
  const s = scene as unknown as EncoreParts;
  const light = lightFx();
  const cues = new PerkCues(scene, s._fx, ids, light);
  const on = ENCORE_ON && ids.length > 0;
  if (on) bakeEncore(scene);
  const meter = on ? new EncoreMeter(scene, ids) : null;
  let charge = 0;
  let kills = s.state.kills;
  let gold = s.state.gold;
  let since = Infinity;
  let held = 0;
  let level = levelNow();
  let levelMs = 0;
  let show: EncoreShow | null = null;
  let fired = 0;
  const stopped = (): boolean =>
    !s.state.live ||
    s.state.mode !== 'play' ||
    (s._cage?.active ?? false) ||
    (s._coldOpen?.holdsWaves ?? false) ||
    (s._freed?.active ?? false);
  const fire = (): void => {
    show = new EncoreShow(
      { scene, field: s._field, hits: s._hits, fx: s._fx, boss: () => s._boss },
      ids,
      light,
    );
    charge = 0;
    since = 0;
    held = 0;
    fired++;
  };
  const tick = (_t: number, delta: number): void => {
    const dt = Math.min(delta, MAX_STEP_MS);
    // The Encore's own pops never charge it (a show is on while they happen).
    // Keys: a coin paid more shines on the keys' face now and then.
    if (keysPerk && s.state.gold > gold) perkCue('keys');
    gold = s.state.gold;
    if (!meter) return;
    if (levelNow() > level) levelMs = CHARGE.levelUpMs;
    level = levelNow();
    levelMs = Math.max(0, levelMs - dt);
    since += dt;
    const popsNow = s.state.kills - kills;
    kills = s.state.kills;
    if (show) {
      show.update(dt);
      if (show.done) show = null;
    } else if (!stopped()) charge = chargeAfter(charge, popsNow);
    const boss = s._boss;
    const busy =
      levelMs > 0 ||
      (boss !== null && boss.state !== 'fight') ||
      !!(boss?.atk as unknown as WindUp | undefined)?._big?.windingUp;
    const blocked = show !== null || stopped() || pickOpen();
    held = charge >= 1 && !blocked ? held + dt : 0;
    if (shouldFire({ charge, sinceMs: since, heldMs: held, blocked, busy })) fire();
    meter.update(dt, charge, show !== null || s.state.mode !== 'play');
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
  setDebugHook('__encoreDebug', {
    state: () => ({
      ids,
      charge,
      since,
      held,
      fired,
      showing: show !== null,
      pops: show?.pops ?? 0,
      cues: cues.shown,
    }),
    charge: (c: number) => (charge = Math.max(0, Math.min(1, c))),
    fire: () => (show ? false : (fire(), true)),
    cue: (f: Parameters<typeof perkCue>[0], x?: number, y?: number) => cues.cue(f, x, y),
  });
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
    show?.destroy();
    meter?.destroy();
    cues.destroy();
  });
}
