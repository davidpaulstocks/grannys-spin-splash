/**
 * A returning launch whose last world was won: the world's card and its claim over the Carnival, which is
 * already built underneath and stands still, deaf to every press, until the card has been claimed. The
 * overlay then melts into the world's own backdrop, and the launcher is live on that first frame.
 */

import type Phaser from 'phaser';

import { preloadWorldBackground } from '../../../entities/world/worldBackgrounds';
import { lightFx } from '../../../systems/lightFx';
import { whenLoadingScreenGone } from '../../../systems/loadingScreen';
import type { WheelNext } from '../../../types/save';
import { loaderHasPicture } from '../../../utils/decodeAhead';
import { queuePicture } from '../../../utils/onDemandArt';
import { view } from '../../../utils/view';
import { liteFor } from '../reward/rewardRules';
import { startReveal } from '../reward/rewardSeam';
import '../reward/reveal/startRevealPart';
import { sadPicture } from '../win/winKeys';
import { queueFlightPanels } from './flyPanels';
import { queueThumbs, queueWheelArt } from './wheelArt';
import { setWheelCovers } from './wheelCover';

const CARNIVAL = 'CarnivalScene';
/** Kept topped up on the Carnival's own hit-stop while it is covered, ms (as the curtain does). */
const HOLD_MS = 120;
/** The loading screen covers everything until the world is built; past this the card comes anyway. */
const LOADING_CAP_MS = 20000;
const POLL_MS = 30;
const MELT_MS = 220;
/** The loading screen fades over the first of this, so the card's pop is seen. */
const CLEAR_MS = 320;
const WALL = 0x5d5a86;

/** Stands the Carnival still and deaf; the function it returns lets it go. */
function holdCarnival(scene: Phaser.Scene): () => void {
  let on = true;
  const each = (): void => {
    if (!on) return;
    const c = scene.scene.get(CARNIVAL) as (Phaser.Scene & { state?: { freezeMs: number } }) | null;
    if (c?.state) c.state.freezeMs = Math.max(c.state.freezeMs, HOLD_MS);
    if (c?.input?.keyboard) c.input.keyboard.enabled = false;
  };
  const free = (): void => {
    if (!on) return;
    on = false;
    scene.events.off('update', each);
    const c = scene.scene.get(CARNIVAL) as (Phaser.Scene & { state?: { freezeMs: number } }) | null;
    if (c?.state) c.state.freezeMs = 0;
    if (c?.input?.keyboard) c.input.keyboard.enabled = true;
    setWheelCovers(false);
  };
  scene.events.on('update', each);
  scene.events.once('shutdown', free);
  each();
  return free;
}

const reducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

export function runLaunchReveal(scene: Phaser.Scene, choice: WheelNext, from: string): void {
  setWheelCovers(true);
  const free = holdCarnival(scene);
  const wall = scene.add.rectangle(
    view.centreX,
    view.centreY,
    view.width + 8,
    view.height + 8,
    WALL,
  );
  // The overlay owns every press: nothing below it hears one.
  const zone = scene.add
    .zone(view.centreX, view.centreY, view.width + 8, view.height + 8)
    .setInteractive();
  const mode = liteFor(0, lightFx(), reducedMotion());
  // What the world itself does not fetch for its first frame; whatever is late is left out.
  queueThumbs(scene, [choice.id]);
  const carnival = scene.scene.get(CARNIVAL);
  const sad = sadPicture(choice.id);
  if (!carnival || !loaderHasPicture(carnival.load as never, sad.key))
    queuePicture(scene, sad.key, sad.path);
  if (mode.flight === 'map') {
    queueWheelArt(scene, ['jet']);
    queueFlightPanels(scene, from, choice.id, view.width, view.height);
  }
  if (scene.load.list.size > 0) scene.load.start();
  const melt = (): void => {
    free();
    zone.destroy();
    wall.destroy();
    scene.tweens.add({
      targets: scene.cameras.main,
      alpha: 0,
      duration: MELT_MS,
      onComplete: () => scene.scene.stop(),
    });
  };
  const show = (): void => {
    if (!scene.sys.isActive()) return;
    preloadWorldBackground(scene, choice.id);
    if (scene.load.list.size > 0 && !scene.load.isLoading()) scene.load.start();
    const ctx = {
      scene,
      choice,
      fromId: from,
      first: false,
      launch: true,
      mode,
      card: null,
      depth: 1,
    };
    if (!startReveal(ctx, melt)) melt();
  };
  whenLoadingScreenGone(() => window.setTimeout(show, CLEAR_MS), LOADING_CAP_MS, POLL_MS);
}
