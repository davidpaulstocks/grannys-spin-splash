/**
 * Wires THE BAND FIGHTS WITH YOU to a carnival scene that has just been built (called once from the
 * breakthrough hook, with the jeopardy it made): the line-up's perks are set for the world, its singers
 * stand beside the launcher and help on the beat, and a woodwind gives a heart back now and then. A
 * singer freed at the last place joins the line-up when there is room, and jumps in. Nothing when
 * `BANDPOWER_ON` is false.
 */

import Phaser from 'phaser';

import { resolveScore } from '../../../audio/scores';
import { saveManager } from '../../../systems/SaveManager';
import { lightFx } from '../../../systems/lightFx';
import { setDebugHook } from '../../../utils/debugHook';
import { view } from '../../../utils/view';
import type { Bounds } from '../behaviours';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalHits } from '../CarnivalHits';
import type { CarnivalState } from '../carnivalState';
import type { Jeopardy } from '../jeopardy/Jeopardy';
import type { TargetField } from '../TargetField';
import { BANDPOWER_ON, LIGHT_STAGE_SIZE, LINEUP_SIZE } from './bandpower.data';
import {
  familyOf,
  freedInOrder,
  lineupOf,
  perksFor,
  regenStep,
  stageOf,
  type RegenState,
} from './bandPowerRules';
import { BandHelpers } from './BandHelpers';
import { BandStage } from './BandStage';
import { bakeBandPower } from './perkArt';
import { setBandPerks } from './perkState';
import { stageSpots } from './stageLayout';

interface Parts {
  state: CarnivalState;
  _placeId: string;
  _field: TargetField;
  _hits: CarnivalHits;
  _fx: CarnivalFx;
  _bounds: Bounds;
  _cage: { active: boolean } | null;
  _coldOpen: { holdsWaves: boolean } | null;
  _freed?: { active: boolean } | null;
}

interface HeartHudLike {
  gain(hearts: number, x: number, y: number): void;
}

/** Who stood on stage last world, and who was freed then (kept between worlds, never saved). */
let lastStage: readonly string[] | null = null;
let lastFreed: readonly string[] | null = null;

const MAX_STEP_MS = 50;

export function attachBandPower(scene: Phaser.Scene, jeop: Jeopardy | null): void {
  if (!BANDPOWER_ON) return;
  const s = scene as unknown as Parts;
  if (!s.state || !s._field || !s._hits) return;
  const save = joinNewlyFreed();
  const lineup = stageOf(lineupOf(save), s._placeId, LINEUP_SIZE);
  const perks = perksFor(lineup);
  setBandPerks(perks);
  const ids = lineup.slice(0, lightFx() ? LIGHT_STAGE_SIZE : LINEUP_SIZE);
  const joined = new Set(lastStage ? ids.filter((id) => !lastStage?.includes(id)) : []);
  lastStage = ids;
  const beatMs = 60_000 / (resolveScore(s._placeId).bpm || 100);
  bakeBandPower(scene);
  const stage = new BandStage(scene, ids, stageSpots(ids.length, view), joined, beatMs, lightFx());
  const helpers = new BandHelpers(
    {
      scene,
      state: s.state,
      field: s._field,
      hits: s._hits,
      fx: s._fx,
      bounds: () => s._bounds,
      held: () =>
        (s._cage?.active ?? false) ||
        (s._coldOpen?.holdsWaves ?? false) ||
        (s._freed?.active ?? false),
    },
    stage,
    beatMs,
    lightFx(),
  );
  let regen: RegenState = { ms: 0, hearts: jeop?.health.hearts ?? 0 };
  const woodwind = Math.max(
    0,
    ids.findIndex((id) => familyOf(id) === 'woodwind'),
  );
  const tick = (_t: number, delta: number): void => {
    const dt = Math.min(delta, MAX_STEP_MS);
    stage.update(dt, s.state.mode === 'results' || (s._freed?.active ?? false));
    helpers.update(dt);
    if (!jeop || perks.regenMs <= 0 || !s.state.live) return;
    const r = regenStep(regen, dt, jeop.health.hearts, jeop.health.max, perks.regenMs);
    regen = r.state;
    if (r.heal && jeop.health.heal() === 'heart') {
      const at = stage.hand(woodwind) ?? { x: view.centreX, y: view.bottom - 100 };
      (jeop as unknown as { _hud: HeartHudLike })._hud.gain(jeop.health.hearts, at.x, at.y);
      regen = { ms: 0, hearts: jeop.health.hearts };
    }
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
  setDebugHook('__bandPowerDebug', {
    state: () => ({ ids, perks, thrown: helpers.thrown, popped: helpers.popped }),
    throwFrom: (i: number) => helpers.throwFrom(i),
    regenSoon: () => (regen = { ...regen, ms: perks.regenMs - 100 }),
  });
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
    setBandPerks(null);
    helpers.destroy();
    stage.destroy();
  });
}

/** A singer freed since the last world joins a saved line-up that has room (an unsaved one takes the newest anyway). */
function joinNewlyFreed() {
  const save = saveManager.load();
  const freed = freedInOrder(save);
  const fresh = lastFreed ? freed.filter((id) => !lastFreed?.includes(id)) : [];
  lastFreed = freed;
  const saved = save.carnivalLineup;
  if (!saved || fresh.length === 0 || saved.length >= LINEUP_SIZE) return save;
  const next = { ...save, carnivalLineup: [...saved, ...fresh].slice(0, LINEUP_SIZE) };
  saveManager.save(next);
  return next;
}
