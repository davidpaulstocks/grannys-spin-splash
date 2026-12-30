/**
 * Starts the surprises for a Carnival scene (one line in `btHook.ts`) and gives the blaster's host its
 * one-line seam (`withExtras`: what the water can reach, the golden creature and the surprises both).
 * The conga's members and the rainbow's giants are props, so the lock-on finds them with the scene's
 * other props. Absent with `CONGA_ON` and `RAINBOW_ON` both false.
 */

import Phaser from 'phaser';

import { TEST_LINKS_ENABLED } from '../../../systems/testSave';
import { withClarity } from '../clarity/claritySeam';
import type { Hittable } from '../controls/fire.types';
import { withMoments } from '../moments/momentSeam';
import type { ScenePieces } from '../sceneHosts';
import type { WaveStage } from '../waves/waveSpec';
import { chestSeam } from '../chest/chestSeam';
import { lessonPackOut } from '../charge/packGuard';
import { first10Live } from '../first10/first10State';
import { levelBadgeUp } from '../level/levelBadgeGate';
import { pickOpen } from '../pick/offerPick';
import { activeGolden, withGolden } from '../golden/attachGolden';
import type { GoldenMoment } from '../golden/goldenRules';
import { SurpriseDirector } from './SurpriseDirector';
import { CONGA_ON, RAINBOW_ON } from './surprise.data';
import { attachBig, activeBig } from './attachBig';

let active: SurpriseDirector | null = null;

/** What the blaster may hit: `base` with the golden creature and the surprise alive. */
export function withExtras(base: Hittable[]): Hittable[] {
  const big = activeBig();
  const kept = big?.busy ? base.filter((h) => h.kind !== 'target' || !big.shadows(h.x, h.y)) : base;
  const withG = withGolden(withMoments(withClarity(kept)));
  const extra = [...(active?.hittables() ?? []), ...(big?.hittables() ?? [])];
  return extra.length > 0 ? [...withG, ...extra] : withG;
}

/** The live director (debug), or null. */
export function activeSurprise(): SurpriseDirector | null {
  return active;
}

/** The scene's fields the moment is read from (protected on the scene, so reached through a cast). */
interface Probe {
  _pieces(): ScenePieces;
  _placeId: string;
  _director: { phase: string; stage: WaveStage };
  _freed: { active: boolean } | null;
}

function momentOf(probe: Probe): Omit<GoldenMoment, 'busy'> {
  const p = probe._pieces();
  const s = p.state;
  const cage = p.cage();
  return {
    playing: s.mode === 'play' && probe._director.phase === 'waves' && s.runMs > 0,
    opening: first10Live(),
    boss: p.boss() !== null,
    cage: !!cage && (cage.active || cage.final),
    levelBadge: levelBadgeUp(),
    pick: pickOpen(),
    chest: chestSeam.cardsFrom !== null,
    lessonPack: lessonPackOut(),
    held: s.coldOpenHolds || (probe._freed?.active ?? false),
  };
}

const goldenBusy = (): boolean => {
  const g = activeGolden();
  return !!g && (!!g.live || g.frenzy.active);
};

export function attachSurprise(scene: Phaser.Scene): void {
  const probe = scene as unknown as Probe;
  attachBig(
    scene,
    () => probe._pieces(),
    () => momentOf(probe),
    () => !!active?.busy || goldenBusy(),
    probe._placeId ?? 'garden',
    () => probe._director.stage,
  );
  if (!CONGA_ON && !RAINBOW_ON) return;
  const director = new SurpriseDirector(
    scene,
    () => probe._pieces(),
    () => momentOf(probe),
    () => goldenBusy() || !!activeBig()?.busy,
    probe._placeId ?? 'garden',
  );
  active = director;
  if (TEST_LINKS_ENABLED && typeof window !== 'undefined')
    (window as unknown as { __surprise?: unknown }).__surprise = director;
  const onUpdate = (_time: number, delta: number): void => director.update(Math.min(delta, 100));
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate);
    director.destroy();
    if (active === director) active = null;
  });
}
