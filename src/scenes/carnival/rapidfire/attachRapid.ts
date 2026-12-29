/**
 * Starts rapid fire for a Carnival scene (one line in `btHook.ts`): tells the reload gate where the
 * bolts are, keeps each creature's time since its last splash (the grace on its hit circle), and pays
 * a part of a creature's gold when it leaves the stage hurt. Nothing anywhere else.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { setDebugHook } from '../../../utils/debugHook';
import { view } from '../../../utils/view';
import type { ScenePieces } from '../sceneHosts';
import { rapidAir } from './rapidGate';
import { partialGold, rapidNow } from './rapidRules';
import { forgetHits, markHit, setClock } from './graceState';

interface Probe {
  _pieces(): ScenePieces;
}

interface Seen {
  hits: number;
  total: number;
  gold: number;
  x: number;
  y: number;
  live: boolean;
}

export function attachRapid(scene: Phaser.Scene): void {
  rapidAir.bolts = null;
  rapidAir.boss = null;
  forgetHits();
  if (!rapidNow()) return;
  const p = (scene as unknown as Probe)._pieces();
  rapidAir.bolts = () => p.fire()._bolts;
  rapidAir.boss = () => p.boss() != null;
  rapidAir.phone = LOW_POWER;
  const seen = new Map<number, Seen>();
  let paid = 0;
  let partials = 0;
  const after = (): void => {
    const time = scene.time.now;
    setClock(time);
    const list = p.field().list;
    const ids = new Set<number>();
    for (const t of list) {
      if (!t.alive || t.isBoss || t.def.kind === 'singer') continue;
      ids.add(t.id);
      const s = seen.get(t.id);
      if (s && t.hits > s.hits) markHit(t.id, time);
      seen.set(t.id, {
        hits: t.hits,
        total: t.maxHp + t.def.shield,
        gold: t.def.gold,
        x: t.x,
        y: t.y,
        live: t.state === 'live',
      });
    }
    for (const [id, s] of seen) {
      if (ids.has(id)) continue;
      seen.delete(id);
      const gold = s.live ? partialGold(s.gold, s.hits, s.total) : 0;
      if (gold <= 0) continue;
      const x = Math.max(view.left + 40, Math.min(view.right - 40, s.x));
      const y = Math.max(view.top + 60, Math.min(view.bottom - 200, s.y));
      p.hits().pay(gold, x, y, false);
      p.fx().float(x, y, `+${gold}`, '#FFC93C', false);
      paid += gold;
      partials++;
    }
  };
  const E = scene.events;
  E.on('update', after);
  E.once('shutdown', () => {
    E.off('update', after);
    rapidAir.bolts = null;
    rapidAir.boss = null;
    seen.clear();
    forgetHits();
  });
  setDebugHook('__rapid', () => ({ partials, paid, tracked: seen.size }));
}
