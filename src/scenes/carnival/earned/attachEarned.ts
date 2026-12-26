/**
 * Wires THE EARNED BOSS to a carnival scene (one line in `btHook.ts`): through the round's last wave the
 * creatures linger (nothing leaves by itself), LAST ONES shows when a few are left, the safety valve pops
 * them one by one if the field is still not clear `EARNED.valveMs` after the last throw, and the last pop
 * plays the beat before the boss. The wave's end and the boss's arrival are the director's (`WaveFlow`,
 * `lastWaveClear`): this only keeps the creatures, cues and pops. Nothing when `BOSS_EARNED_ON` is false.
 */

import Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { setDebugHook } from '../../../utils/debugHook';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalHits } from '../CarnivalHits';
import type { CarnivalState } from '../carnivalState';
import type { CarnivalTarget } from '../CarnivalTarget';
import type { TargetField } from '../TargetField';
import { BossBeat } from './BossBeat';
import { BOSS_EARNED_ON } from './earned.data';
import { lastOnesShown, steerBack, valveDue, valveOpen } from './earnedRules';
import { LastOnesCue } from './LastOnesCue';
import { setLingering } from './lingerState';

interface Parts {
  state: CarnivalState;
  _field: TargetField;
  _hits: CarnivalHits;
  _fx: CarnivalFx;
  _boss: { target: { x: number; y: number } } | null;
  _director: {
    phase: string;
    _flow: { phase: string; allOut: boolean; setup: { lastWave: boolean } };
  };
}

const MAX_STEP_MS = 50;

/** A creature the last wave must see popped: live, not the boss, not the band. */
function counts(t: CarnivalTarget): boolean {
  return t.alive && t.state === 'live' && !t.isBoss && t.def.kind !== 'singer';
}

/** A creature lingering may be steered: not riding an instrument, not in a set piece's moves, not an anchor. */
function steerable(t: CarnivalTarget): boolean {
  return !t.host && t.m.show === undefined && t.def.behaviour !== 'anchor';
}

export function attachEarned(scene: Phaser.Scene): void {
  if (!BOSS_EARNED_ON) return;
  const s = scene as unknown as Parts;
  if (!s._field || !s._director) return;
  const light = lightFx();
  const cue = new LastOnesCue(scene, light);
  const beat = new BossBeat(scene, s._fx, light);
  let outMs = 0;
  let valveMs = 0;
  let valvePopped = 0;
  let had = 0;
  let valveTotal = 0;
  const tick = (_t: number, delta: number): void => {
    const dt = Math.min(delta, MAX_STEP_MS);
    const d = s._director;
    const f = d._flow;
    const final = d.phase === 'waves' && f.setup.lastWave && f.phase === 'run';
    setLingering(final);
    beat.update(dt, s._boss ? s._boss.target : null);
    if (!final) {
      cue.hide();
      had = 0;
      outMs = valveMs = valvePopped = 0;
      return;
    }
    if (s.state.freezeMs > 0) return;
    const left = s._field.list.filter(counts);
    for (const t of left) if (steerable(t)) steerBack(t.m, s._field.bounds, t.size);
    outMs = f.allOut ? outMs + dt : 0;
    // The last creature has just popped: the beat before the boss (freeze, drum, darkening).
    if (f.allOut && had > 0 && left.length === 0)
      s.state.freezeMs = Math.max(s.state.freezeMs, beat.start());
    had = left.length;
    // Special: a set piece's creature not yet shown (it cannot be hit, so it is not pointed at).
    const special = left.filter((t) => t.m.show !== undefined && t.m.show < 1).length;
    cue.update(dt, lastOnesShown(f.allOut, left.length, special) ? left : []);
    if (!valveOpen(outMs, left.length)) return;
    valveMs += dt;
    for (let n = valveDue(valveMs, valvePopped); n > 0 && left.length > 0; n--) {
      const t = left.shift();
      if (!t) break;
      valvePopped++;
      valveTotal++;
      puffPop(s, t);
    }
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
  setDebugHook('__earnedDebug', {
    state: () => ({
      phase: s._director.phase,
      flow: s._director._flow.phase,
      lastWave: s._director._flow.setup.lastWave,
      allOut: s._director._flow.allOut,
      left: s._field.list.filter(counts).length,
      who: s._field.list
        .filter(counts)
        .map((t) => `${t.def.id}${t.m.show !== undefined ? '*' : ''}${t.m.leaving ? '>' : ''}`),
      outMs,
      cue: cue.up,
      beats: beat.played,
      valvePopped: valveTotal,
    }),
    /** Pretends the last throw was `ms` ago (to see the valve). */
    outFor: (ms: number) => (outMs = ms),
  });
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
    setLingering(false);
    cue.destroy();
    beat.destroy();
  });
}

/** The safety valve pops `t` with a puff, as an ordinary pop that pays. */
function puffPop(s: Parts, t: CarnivalTarget): void {
  t.shield = 0;
  t.hp = Math.min(t.hp, 0.01);
  t.m.leaving = false;
  s._fx.ring(t.x, t.y, 1.2);
  s._fx.splash(t.x, t.y, 10, 1);
  s._hits.hitTarget(t, t.hitRadius * 0.4, t.x, t.y, 0, -1, false, 0.9);
}
