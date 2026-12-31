/**
 * Starts one bomb a throw for a Carnival scene (one line in `btHook.ts`): the bomb in the air and its
 * rim, the creatures' shadows on their rows, the push and jolt of the release, the thump of the
 * landing, the count of hits in a row. Nothing anywhere else.
 */

import Phaser from 'phaser';

import { gardenSound } from '../../../audio/garden/gardenSound';
import { setDebugHook } from '../../../utils/debugHook';
import type { Bolt } from '../controls/fire.types';
import { depthFire } from '../depthfire/DepthFire';
import { drawRadius } from '../projlook/lookRules';
import type { ScenePieces } from '../sceneHosts';
import { shownBomb } from '../hitfeel/throw/shownBomb';
import { BombHalo } from './BombHalo';
import { airMs, oneAir, oneRow, rowAt } from './oneAir';
import { oneBombNow } from './onebombRules';
import { recoilSeam } from './recoil';
import { ReleasePush } from './ReleasePush';
import { RowShadows } from './RowShadows';
import { glassOn } from '../../../ui/glass/glassOn';
import { StreakPill } from '../glasshud/StreakPill';
import { winShown } from '../reward/winPlay';
import { StreakCount } from './StreakCount';
import { attachSuper } from '../superbomb/attachSuper';

/** The scene's own piece this reads (protected there). */
interface Probe {
  _pieces(): ScenePieces;
}

/** How the last throw came down (the read-out): its row, and its creature's. */
interface Down {
  readonly hit: boolean;
  readonly x: number;
  readonly row: number;
  readonly of: number | null;
}

export function attachOneBomb(scene: Phaser.Scene): void {
  oneAir.bolts = null;
  oneRow.place = null;
  recoilSeam.px = null;
  if (!oneBombNow()) return;
  const p = (scene as unknown as Probe)._pieces();
  const bolts = (): readonly Bolt[] => p.fire()._bolts;
  oneAir.bolts = bolts;
  oneRow.place = () => depthFire.live?.place ?? null;
  const halo = new BombHalo(scene);
  const shadows = new RowShadows(scene);
  const push = new ReleasePush(scene);
  recoilSeam.px = () => push.recoil;
  const count = new (glassOn() ? StreakPill : StreakCount)(scene, () => p.fire().host.muzzle());
  let peak = 0;
  let shots = 0;
  /** Where the creature a bomb is on its way to was a frame ago. */
  let aimedY = NaN;
  let down: Down | null = null;
  const live = depthFire.live;
  const land = live?.onLand ?? null;
  if (live)
    live.onLand = (b, f, u) => {
      land?.(b, f, u);
      const hit = b.hits.size > 0;
      gardenSound.landed(u, hit);
      down = { hit, x: b.x, row: live.shadow(b, 1)?.y ?? 0, of: rowAt(aimedY)?.y ?? null };
    };
  attachSuper(scene, p, bolts);
  const after = (_t: number, dt: number): void => {
    let up = 0;
    for (const b of bolts()) {
      if (!b.alive || b.held) continue;
      if (up++ > 0) continue;
      const c = live?.flights.get(b)?.chase;
      aimedY = p.field().list.find((t) => t.id === c?.id)?.y ?? NaN;
      const way = c ? c.flown / Math.max(1, live?.flights.get(b)?.meet ?? 1) : 0;
      halo.show(b.img, shownBomb(drawRadius(b.size) * (live?.scale(b) ?? 1)), way, p.combo.chain);
    }
    peak = Math.max(peak, up);
    if (up === 0) halo.hide();
    const n = p.fire().shots;
    if (n > shots) push.thrown(bolts().find((b) => b.alive)?.shot?.power ?? null);
    shots = n;
    push.update(dt);
    shadows.update(p.field());
    count.update(dt, p.combo.chain, p.state.mode === 'play' && !winShown() && p.boss()?.state !== 'defeat');
  };
  const E = Phaser.Scenes.Events;
  scene.events.on(E.POST_UPDATE, after);
  scene.events.once(E.SHUTDOWN, () => {
    scene.events.off(E.POST_UPDATE, after);
    halo.destroy();
    shadows.destroy();
    push.destroy();
    count.destroy();
    if (oneAir.bolts === bolts) oneAir.bolts = null;
    oneRow.place = null;
    recoilSeam.px = null;
  });
  setDebugHook('__onebomb', () => ({
    peak,
    airMs: airMs(),
    chain: p.combo.chain,
    down,
    count: count.at,
  }));
}
