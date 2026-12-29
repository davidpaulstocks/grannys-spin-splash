/**
 * Starts the Garden's big moments for a Carnival scene (one line in `btHook.ts`), and reads the test
 * link: `?moments=0` never, `?moments=1` in every place (test-link builds only). Nothing at all where
 * they are off.
 */

import Phaser from 'phaser';

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { setDebugHook } from '../../../utils/debugHook';
import { chestSeam } from '../chest/chestSeam';
import { lessonPackOut } from '../charge/packGuard';
import { first10Live } from '../first10/first10State';
import { levelBadgeUp } from '../level/levelBadgeGate';
import { pickOpen } from '../pick/offerPick';
import type { ScenePieces } from '../sceneHosts';
import type { WaveDirector } from '../waveDirector';
import { paceFor } from '../waves/placePace';
import { busyNow, lockIsSoon } from './busyBudget';
import { MomentDirector } from './MomentDirector';
import { momentsFor } from './momentRules';
import { setActiveMoments } from './momentSeam';

interface Probe {
  _pieces(): ScenePieces;
  _placeId: string;
  _rigId?: string | null;
  _director: Pick<WaveDirector, 'phase' | 'approaching' | 'stage'>;
  _freed: { active: boolean } | null;
}

function momentOf(s: Probe): ReturnType<ConstructorParameters<typeof MomentDirector>[2]> {
  const p = s._pieces();
  const cage = p.cage();
  const freed = s._freed?.active ?? false;
  return {
    playing: p.state.mode === 'play' && s._director.phase === 'waves' && p.state.runMs > 0,
    opening: first10Live(),
    boss: p.boss() !== null,
    cage: !!cage && (cage.active || cage.final),
    levelBadge: levelBadgeUp(),
    pick: pickOpen(),
    chest: chestSeam.cardsFrom !== null,
    lessonPack: lessonPackOut(),
    held: p.state.coldOpenHolds || freed,
    freed,
    // The last few of the last wave, and the calm after it: the villain is next.
    ending: s._director.approaching,
    lockSoon:
      s._director.phase === 'waves' && lockIsSoon(s._director.stage, paceFor(s._placeId).lockAfter),
  };
}

export function attachMoments(scene: Phaser.Scene): void {
  const s = scene as unknown as Probe;
  const forced = TEST_LINKS_ENABLED ? new URLSearchParams(pageSearch()).get('moments') : null;
  if (s._rigId || !momentsFor(s._placeId, forced)) return;
  const d = new MomentDirector(
    scene,
    () => s._pieces(),
    () => momentOf(s),
  );
  setActiveMoments(d);
  const onUpdate = (_time: number, delta: number): void => d.update(Math.min(delta, 100));
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate);
    setActiveMoments(null);
    d.destroy();
  });
  setDebugHook('__moments', {
    state: () => d.state(),
    runner: () => d.sendRunner(),
    rainbow: () => d.startRainbow(),
    big: () => busyNow().log,
  });
}
