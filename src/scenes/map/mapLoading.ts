/**
 * The small rounded loading bar (the one BootScene uses), centred, shown while the map's opening
 * panels load: on a slow link the screen would otherwise be blank until they arrive. It takes
 * itself away when loading is complete. `initialPanels` says which panels those are: only the ones
 * around where Granny starts (the rest are fetched as she walks, `MapPanels.ts`).
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { COLOUR } from '../../utils/colour';
import { coverFit } from '../../utils/coverFit';
import { view } from '../../utils/view';

const BAR_WIDTH = 480;
const BAR_HEIGHT = 20;

/** The key the loading painting is stored under (made once, kept for every later wait). */
const PICTURE_KEY = 'loading_art';
/** The painting is part of the first download, so by now it is in the browser's cache. */
const PICTURE_PATH = { wide: 'loading/loading_wide.webp', tall: 'loading/loading_tall.webp' };
/** How far the bar stands above the bottom of the screen when the painting is behind it. */
const BAR_BOTTOM_GAP = 96;
const PICTURE_DEPTH = -10;
const BAR_DEPTH = 10;
/** Granny riding the bar's end: her height, and how the bar keeps creeping so it never looks stuck (the share it creeps toward, and how long that takes, ms). */
const RIDER_HEIGHT = 120;
const CREEP = { to: 0.9, ms: 4000 } as const;

/**
 * Puts the loading painting full-bleed behind the bar (cover fit), once it has been read from the
 * browser's cache; calls `onReady` once it is on screen. A picture that is
 * missing leaves the plain look as it was.
 */
function addPainting(
  scene: Phaser.Scene,
  onReady: (picture: Phaser.GameObjects.Image) => void,
): void {
  const tall = view.portrait;
  const key = `${PICTURE_KEY}_${tall ? 'tall' : 'wide'}`;
  const place = (): void => {
    const source = scene.textures.get(key).getSourceImage();
    const fit = coverFit(source.width, source.height, {
      x: view.left,
      y: view.top,
      width: view.width,
      height: view.height,
    });
    const picture = scene.add
      .image(fit.x, fit.y, key)
      .setOrigin(0, 0)
      .setDisplaySize(fit.width, fit.height)
      .setDepth(PICTURE_DEPTH);
    onReady(picture);
  };
  if (scene.textures.exists(key)) {
    place();
    return;
  }
  const img = new Image();
  img.onload = (): void => {
    if (!scene.sys.isActive()) return;
    if (!scene.textures.exists(key)) scene.textures.addImage(key, img);
    place();
  };
  img.src = tall ? PICTURE_PATH.tall : PICTURE_PATH.wide;
}

/** Draws the bar (over the loading painting when it can be had) and fills it as the scene's loader reports progress. */
export function showLoadingBar(scene: Phaser.Scene): void {
  const x = view.centreX - BAR_WIDTH / 2;
  let y = view.centreY - BAR_HEIGHT / 2;
  const track = scene.add.graphics().setDepth(BAR_DEPTH);
  const fill = scene.add.graphics().setDepth(BAR_DEPTH);
  let real = 0;
  let shown = 0;
  const born = scene.time.now;
  const rider = scene.textures.exists(SPRITE_KEYS.grannyPose('classic', 'front'))
    ? scene.add
        .image(x, y, SPRITE_KEYS.grannyPose('classic', 'front'))
        .setOrigin(0.5, 1)
        .setDepth(BAR_DEPTH + 1)
    : null;
  if (rider) rider.setScale(RIDER_HEIGHT / rider.height);
  const draw = (): void => {
    const creep = CREEP.to * (1 - Math.exp(-(scene.time.now - born) / (CREEP.ms / 2)));
    shown = Math.max(shown, real, creep);
    const fraction = shown;
    track.clear();
    track.fillStyle(COLOUR.cloud, 1);
    track.fillRoundedRect(x, y, BAR_WIDTH, BAR_HEIGHT, BAR_HEIGHT / 2);
    track.lineStyle(3, COLOUR.ink, 1);
    track.strokeRoundedRect(x, y, BAR_WIDTH, BAR_HEIGHT, BAR_HEIGHT / 2);
    fill.clear();
    const w = Math.max(BAR_HEIGHT, BAR_WIDTH * fraction);
    fill.fillStyle(COLOUR.waterBlue, 1);
    fill.fillRoundedRect(x, y, w, BAR_HEIGHT, BAR_HEIGHT / 2);
    // Light stripes slide along the fill so it is always visibly moving.
    fill.fillStyle(0xffffff, 0.35);
    const phase = (scene.time.now / 20) % 36;
    for (let sx = x + phase - 36; sx < x + w - 10; sx += 36) {
      const left = Math.max(sx, x + 6);
      const right = Math.min(sx + 14, x + w - 6);
      if (right > left) fill.fillRect(left, y + 4, right - left, BAR_HEIGHT - 8);
    }
    rider?.setPosition(x + w, y + 4 - Math.abs(Math.sin(scene.time.now / 160)) * 8);
  };
  draw();
  let painting: Phaser.GameObjects.Image | undefined;
  let finished = false;
  addPainting(scene, (picture) => {
    if (finished) {
      picture.destroy();
      return;
    }
    painting = picture;
    y = view.bottom - BAR_BOTTOM_GAP - BAR_HEIGHT;
    draw();
  });
  const onProgress = (value: number): void => {
    real = value;
  };
  scene.load.on(Phaser.Loader.Events.PROGRESS, onProgress);
  const tick = scene.time.addEvent({ delay: 33, loop: true, callback: draw });
  scene.load.once(Phaser.Loader.Events.COMPLETE, () => {
    scene.load.off(Phaser.Loader.Events.PROGRESS, onProgress);
    tick.remove();
    track.destroy();
    fill.destroy();
    rider?.destroy();
    finished = true;
    painting?.destroy();
  });
}

export { initialPanels } from './panelRules';
