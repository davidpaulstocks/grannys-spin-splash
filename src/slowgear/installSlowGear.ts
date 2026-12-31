/** Installs the slow-gear watch on the game loop: sustained low frame rate asks for one gear lower, taken at the next safe moment (a crawl: at once). */

import Phaser from 'phaser';

import { lowerRenderScale } from '../config';
import { loadingScreenUp } from '../systems/loadingScreen';
import { tripLightFx } from '../systems/feelTier';
import { setDebugHook } from '../utils/debugHook';
import { slowBiteOn } from '../slowfight/fightGears';
import { waveFrame } from '../slowfight/paintFall';
import { BITE } from '../slowfight/slowfight.data';
import { crawlSteps } from '../slowfight/slowfightRules';
import { GearWatch } from './gearRules';
import type { GearSettings } from './gear.data';
import { gearCrawl, gearNow, gearSettingsNow, gearWanted, onGear, slowGearOn } from './slowGear';

/** `refit` re-fits the canvas and every running scene to a new density (main.ts knows how). */
export function installSlowGear(game: Phaser.Game, refit: () => void): void {
  const held = (): boolean => loadingScreenUp() || document.hidden;
  game.events.on(Phaser.Core.Events.STEP, () => waveFrame(game.loop.rawDelta, held()));
  if (!slowGearOn()) return;
  const bite = slowBiteOn();
  const fresh = (): GearWatch => (bite ? new GearWatch(BITE.crawlWindows, BITE.longestMs) : new GearWatch());
  let watch = fresh();
  const apply = (g: GearSettings): boolean => {
    if (g.light) tripLightFx();
    return g.renderScale !== null && lowerRenderScale(g.renderScale);
  };
  // A gear the session already held (a world later, a reload) is in force from the first frame.
  if (gearNow() > 0) apply(gearSettingsNow());
  onGear((g) => {
    if (apply(g)) refit();
    watch = fresh(); // the new gear gets its own grace
  });
  setDebugHook('__gearWatch', () => ({ fps: watch.fps }));
  game.events.on(Phaser.Core.Events.STEP, () => {
    const v = watch.frame(game.loop.rawDelta, held());
    if (v === 'down') gearWanted();
    else if (v === 'crawl') gearCrawl(bite ? crawlSteps(watch.fps) : 1);
  });
}
