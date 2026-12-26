/**
 * Starts the golden creatures for a Carnival scene (one line in `btHook.ts`) and gives the scene's hosts
 * their one-line seams: what the water can reach (`withGolden`), where the lock-on aims
 * (`goldenAssistTargets`), a throw made (`goldenShot`) and a charged blast made (`noteChargeBlast`, so a
 * charge release during a frenzy is not also a frenzy blast). Absent with `GOLDEN_ON = false`.
 */

import Phaser from 'phaser';

import { TEST_LINKS_ENABLED } from '../../../systems/testSave';
import type { Hittable } from '../controls/fire.types';
import type { AssistTarget } from '../powerRules';
import type { ScenePieces } from '../sceneHosts';
import { chestSeam } from '../chest/chestSeam';
import { lessonPackOut } from '../charge/packGuard';
import { first10Live } from '../first10/first10State';
import { levelBadgeUp } from '../level/levelBadgeGate';
import { pickOpen } from '../pick/offerPick';
import { GoldenDirector } from './GoldenDirector';
import { GOLDEN_ID } from './GoldenCreature';
import { GOLDEN_ON } from './golden.data';
import { isPulseId, pulseAssist, pulseHittables, pulseShot } from '../pulse/pulseSeam';
import type { GoldenMoment } from './goldenRules';

let active: GoldenDirector | null = null;
let chargeAt = -1;

/** `id` is the golden creature's (or the pulse's present, aimed at the same way: ahead of it, a prize). */
export const isGoldenId = (id: number): boolean => id === GOLDEN_ID || isPulseId(id);

/** What the blaster may hit: `base` with the golden creature in flight. */
export function withGolden(base: Hittable[]): Hittable[] {
  const extra = [...(active?.hittables() ?? []), ...pulseHittables()];
  return extra.length > 0 ? [...base, ...extra] : base;
}

/** The lock-on's targets for the golden creature (aimed ahead of it, a prize, the bomb homes on it). */
export function goldenAssistTargets(): { id: number; t: AssistTarget }[] {
  const a = active?.assist();
  const own = a ? [{ id: a.id, t: { x: a.x, y: a.y, r: a.r, prize: true, body: a.r * 0.8 } }] : [];
  return [...own, ...pulseAssist()];
}

/** A charged blast is being released (the throw that follows it is not also a frenzy blast). */
export function noteChargeBlast(): void {
  chargeAt = performance.now();
}

/** A throw was made at (ax, ay): during GOLDEN FRENZY it is also a golden blast. */
export function goldenShot(ax: number, ay: number): void {
  if (performance.now() - chargeAt < 50) return;
  pulseShot(ax, ay);
  if (!active) return;
  active.thrown(ax, ay);
}

/** The live director (debug), or null. */
export function activeGolden(): GoldenDirector | null {
  return active;
}

/** The scene's fields the moment is read from (protected on the scene, so reached through a cast). */
interface Probe {
  _pieces(): ScenePieces;
  _placeId: string;
  _director: { phase: string };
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

export function attachGolden(scene: Phaser.Scene): void {
  if (!GOLDEN_ON) return;
  const probe = scene as unknown as Probe;
  const director = new GoldenDirector(
    scene,
    () => probe._pieces(),
    () => momentOf(probe),
    probe._placeId ?? 'garden',
  );
  active = director;
  if (TEST_LINKS_ENABLED && typeof window !== 'undefined')
    (window as unknown as { __golden?: unknown }).__golden = director;
  const onUpdate = (_time: number, delta: number): void => director.update(Math.min(delta, 100));
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate);
    director.destroy();
    if (active === director) active = null;
  });
}
