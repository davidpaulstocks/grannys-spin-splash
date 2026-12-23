/** Dev tools for the set pieces and big moments (`window.__setPieceDebug`): throw one now, list what is out, read the plan. */

import type { WaveDirector } from '../waveDirector';
import type { ScenePieces } from '../sceneHosts';
import { momentIds } from '../bigmoment/bigMomentRules';
import { MOMENT_KINDS } from '../bigmoment/bigMoment.data';
import { featurePlan, piecesOf } from './setPieceRules';
import type { SetPieceStage } from './SetPieceStage';
import { setDebugHook } from '../../../utils/debugHook';

/** Installs the hook. `what` below is a def id, a role (`star`, `costar`, `critter`) of this place, or a moment (`parade`, `pinata`). */
export function registerSetPieceDebug(
  p: ScenePieces,
  director: WaveDirector,
  stage: SetPieceStage,
): void {
  setDebugHook('__setPieceDebug', {
    spawn: (what: string): string[] => {
      const role = piecesOf(p.placeId).find((x) => x.role === what)?.id;
      const moment = (MOMENT_KINDS as readonly string[]).includes(what)
        ? momentIds(what as (typeof MOMENT_KINDS)[number])
        : [];
      const ids = moment.length > 0 ? moment : [role ?? what];
      return ids.flatMap((id) => {
        const t = p.field().spawn(id, { speedScale: 1, hpScale: 1 });
        return t ? [String(t.id)] : [];
      });
    },
    ids: () => stage.ids(),
    log: () => stage.log.slice(-30),
    plan: (round = 0) => featurePlan(p.placeId, round),
    wave: () => director.wave,
    place: () => p.placeId,
    targets: () =>
      p.field().list.map((t) => ({
        id: t.def.id,
        x: Math.round(t.x),
        y: Math.round(t.y),
        size: Math.round(t.size),
        hp: t.hp,
        shield: t.shield,
        show: t.m.show,
        state: t.state,
        solid: t.solid,
      })),
  });
}
