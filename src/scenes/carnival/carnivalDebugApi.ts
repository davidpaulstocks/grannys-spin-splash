/** The dev hook on the scene (`__carnivalScene.debug()`): read the run, spawn a target, start or hurt the boss. */

import type { ArcStage } from './ArcStage';
import type { CarnivalBoss } from './CarnivalBoss';
import type { CarnivalFire } from './CarnivalFire';
import type { Combo } from './carnivalRules';
import type { CarnivalState } from './carnivalState';
import { powerTier } from './powerRules';
import type { TargetField } from './TargetField';
import type { WaveDirector } from './waveDirector';

export interface DebugParts {
  readonly state: CarnivalState;
  director(): WaveDirector | undefined;
  readonly combo: Combo;
  field(): TargetField | undefined;
  boss(): CarnivalBoss | null;
  fire(): CarnivalFire | undefined;
  arc(): ArcStage | null;
  startBoss(): void;
}

export function debugApi(d: DebugParts): {
  state: () => Record<string, unknown>;
  spawn: (id: string) => boolean;
  startBoss: () => void;
  hurtBoss: (n: number) => void;
} {
  return {
    state: () => {
      const boss = d.boss();
      const field = d.field();
      return {
        gold: d.state.gold,
        runMs: Math.round(d.state.runMs),
        roundMs: Math.round(d.state.roundMs),
        mode: d.state.mode,
        wave: d.director()?.wave,
        phase: d.director()?.phase,
        chain: d.combo.chain,
        tier: powerTier(d.combo.chain, d.state.runMs),
        targets: field?.list.length ?? 0,
        kinds: field?.list.map((t) => t.def.id + ':' + (t.tf?.state ?? '-')).join(','),
        boss: boss ? { state: boss.state, hp: boss.hp, max: boss.maxHp } : null,
        kills: d.state.kills,
        drenches: d.state.drenches,
        locks: d.arc()?.broken ?? 0,
        perfects: d.state.perfects,
        round: d.state.round,
        shots: d.fire()?.shots,
      };
    },
    spawn: (id) => !!d.field()?.spawn(id, { speedScale: 1, hpScale: 1, inside: true }),
    // One boss at a time: a second call (or the waves' own boss later) never brings a twin.
    startBoss: () => {
      if (!d.boss()) d.startBoss();
    },
    hurtBoss: (n) => {
      const b = d.boss();
      if (!b) return;
      const w = b.weakNow();
      for (let i = 0; i < n; i++) b.hit(w.x, w.y, 1);
    },
  };
}
