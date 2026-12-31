/** Starting the wheel overlay at a launch (the Carnival itself starts as usual underneath: the wheel adds no wait). */

import type Phaser from 'phaser';

import { skipsOpeningWheel } from '../../../slowfight/quickStart';
import { saveManager } from '../../../systems/SaveManager';
import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { SHOWCASE, WHEEL_FIRST_INTRO, WHEEL_LAUNCH_SCENE } from './wheel.data';
import { rewardOn } from '../reward/rewardSwitch';
import { wheelOn } from './wheelArm';
import { launchPlan } from './wheelState';
import type { WheelNext } from '../../../types/save';
import { isFirstLaunch } from '../resume';

/** `?wheelintro=0` (test-link builds) turns the first-ever intro off. */
export function introSwitchedOff(search: string): boolean {
  return TEST_LINKS_ENABLED && new URLSearchParams(search).get('wheelintro') === '0';
}

/** Where the intro's bus flies from: a far-off world, so the first spin shows the whole map and lands on the Garden. */
const INTRO_FROM = 'castle';

/** A fixed choice for the intro: it always lands on the Garden, which is what the first-ever launch plays. */
export function introChoice(): WheelNext {
  const others = SHOWCASE.filter((id) => id !== 'garden').slice(0, 7);
  const ring = [{ id: 'garden', gold: false }, ...others.map((id) => ({ id, gold: false }))];
  return { id: 'garden', from: 'garden', gold: false, ring, spin: 0 };
}

/** `?wheeldemo=1` (test-link builds): spins the wheel at any launch, to a random showcase world, for looking at it. */
export function demoChoice(search: string): WheelNext | null {
  if (!TEST_LINKS_ENABLED || new URLSearchParams(search).get('wheeldemo') !== '1') return null;
  const ids = SHOWCASE.slice(0, 8);
  const win = ids[Math.floor(Math.random() * ids.length)] ?? 'sea';
  return {
    id: win,
    from: 'garden',
    gold: false,
    ring: ids.map((id) => ({ id, gold: id === ids[5] })),
    spin: 0,
  };
}

/** Launches the overlay when the wheel has something to show at this launch. */
export function startWheelOverlay(scene: Phaser.Scene, place: string): void {
  if (!wheelOn()) return;
  const save = saveManager.load();
  const demo = demoChoice(pageSearch());
  if (demo) {
    scene.scene.launch(WHEEL_LAUNCH_SCENE, { choice: demo, from: 'garden', intro: false });
    return;
  }
  if (isFirstLaunch(save)) {
    // Never with the new win and wheel: a spin answers a win.
    if (!WHEEL_FIRST_INTRO || rewardOn() || skipsOpeningWheel() || introSwitchedOff(pageSearch())) return;
    scene.scene.launch(WHEEL_LAUNCH_SCENE, {
      choice: introChoice(),
      from: INTRO_FROM,
      intro: true,
    });
    return;
  }
  const plan = launchPlan(save);
  const choice = plan.choice;
  if (!(plan.spin || plan.reveal) || plan.place !== place || !choice) return;
  // Kept, so a reload cannot land somewhere else.
  if (save.wheelNext?.id !== choice.id) saveManager.save({ ...save, wheelNext: choice });
  scene.scene.launch(WHEEL_LAUNCH_SCENE, {
    choice,
    from: plan.from,
    intro: false,
    reveal: plan.reveal,
  });
}
