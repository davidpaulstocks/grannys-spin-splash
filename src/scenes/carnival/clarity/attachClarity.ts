/** Starts the clear Garden for a Carnival scene (one line in `btHook.ts`): nothing at all anywhere else, or with every feature off. */

import Phaser from 'phaser';

import { coverBoard } from '../../../r3d/diorama/cover/CoverState';
import { setDebugHook } from '../../../utils/debugHook';
import { chestSeam } from '../chest/chestSeam';
import { lessonPackOut } from '../charge/packGuard';
import { first10Live } from '../first10/first10State';
import { activeGolden } from '../golden/attachGolden';
import { goldenAllowed } from '../golden/goldenRules';
import { levelBadgeUp } from '../level/levelBadgeGate';
import { activeMoments } from '../moments/momentSeam';
import { pickOpen } from '../pick/offerPick';
import type { ScenePieces } from '../sceneHosts';
import { activeSurprise } from '../surprise/attachSurprise';
import { CLARITY_FEATURES, type ClarityFeature } from './clarity.data';
import { ClarityDirector, type Now } from './ClarityDirector';
import { clarityEye } from './ClarityEye';
import { clarityFor, clear, enterClarity } from './clarityFlag';
import { clarityThings } from './claritySeam';
import { session } from './previewFade';

/** The scene's fields this reads (protected there, so reached through a cast). */
interface Probe {
  _pieces(): ScenePieces;
  _placeId: string;
  _rigId?: string | null;
  _rig?: { readonly _shown?: number } | null;
  _director: { phase: string; approaching: boolean; stage: { wave: number; inRound: number } };
  _freed: { active: boolean } | null;
}

function nowOf(s: Probe): Now {
  const p = s._pieces();
  const cage = p.cage();
  const on = p.state.mode === 'play' && s._director.phase === 'waves' && p.state.runMs > 0;
  const held = p.state.coldOpenHolds || (s._freed?.active ?? false);
  const boss = p.boss() !== null;
  const others =
    !!activeGolden()?.live ||
    (activeSurprise()?.hittables().length ?? 0) > 0 ||
    (activeMoments()?.hittables().length ?? 0) > 0;
  const facts = {
    playing: on,
    opening: first10Live(),
    boss,
    cage: !!cage && (cage.active || cage.final),
    levelBadge: levelBadgeUp(),
    pick: pickOpen(),
    chest: chestSeam.cardsFrom !== null,
    lessonPack: lessonPackOut(),
    held,
  };
  return {
    open: !s._director.approaching && goldenAllowed({ ...facts, busy: others }),
    playing: on && !boss && !facts.pick && !facts.chest && !held,
    wave: s._director.stage.wave,
    inRound: s._director.stage.inRound,
    pull: s._rig?._shown ?? 0,
  };
}

export function attachClarity(scene: Phaser.Scene): void {
  const s = scene as unknown as Probe;
  enterClarity(s._rigId ? undefined : s._placeId);
  if (s._rigId || clarityFor(s._placeId).size === 0) return;
  const d = new ClarityDirector(
    scene,
    () => s._pieces(),
    () => nowOf(s),
    s._placeId,
  );
  clarityThings.list = () => d.things();
  const E = Phaser.Scenes.Events;
  const onUpdate = (_t: number, dt: number): void => d.update(Math.min(dt, 100));
  const onAfter = (_t: number, dt: number): void => d.after(Math.min(dt, 100));
  scene.events.on(E.UPDATE, onUpdate);
  scene.events.on(E.POST_UPDATE, onAfter);
  scene.events.once(E.SHUTDOWN, () => {
    scene.events.off(E.UPDATE, onUpdate);
    scene.events.off(E.POST_UPDATE, onAfter);
    clarityThings.list = () => [];
    d.destroy();
    enterClarity(undefined);
  });
  setDebugHook('__clarity', {
    d,
    runner: () => d.sendRunner(),
    chest: () => d.putChest(true),
    cover: coverBoard,
    state: () => ({
      on: (Object.keys(CLARITY_FEATURES) as ClarityFeature[]).filter(clear),
      now: nowOf(s),
      shots: session.shots,
      slow: d.slow && { on: d.slow.on, ...d.slow.seen },
      lit: d.spot?.lit ?? null,
      eye: clarityEye.lean,
      runner: d.runner && { x: d.runner.hit.x, y: d.runner.hit.y, paid: d.runner.paid },
      runs: d.runs,
      ledge: d.ledge && { stage: d.ledge.stage, at: d.ledge.middle(), paid: d.ledge.paid },
      cover: coverBoard.covers.map((c) => [c.id, coverBoard.state?.stage(c.id) ?? 0]),
    }),
  });
}
