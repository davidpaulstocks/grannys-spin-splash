/** Game-wide constants: logical canvas size + scale config. See CLAUDE.md §3 rule 1, §7.2. */

import Phaser from 'phaser';

import { renderCap } from './phone1/phoneScale';
import { noteRefit } from './utils/cameraNudge';
import { COLOUR_HEX } from './utils/colour';
import { setViewSize, view, viewSizeFor, type ViewSize } from './utils/view';

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

/** Never render more than this many canvas pixels per logical pixel: 4x the fill rate is the most a mid-range phone should be asked for. */
const MAX_RENDER_SCALE = 2;
/**
 * The same cap on a phone or tablet (2026-12-07, Poki's playtests: on upright phones the picture
 * froze a few seconds into the first gig, four recordings in four, and an earlier phone showed the
 * count-in stalling for eight seconds). An upright phone at 2x was being asked for a canvas of
 * about 1440 x 3000 pixels; at 1.5x it is a little over half the pixels to fill and to hold in
 * memory, and on a screen that small the difference in sharpness is slight.
 */
const HANDHELD_MAX_RENDER_SCALE = 1.25;
/** Render scale is rounded to this step so a 1.37x display doesn't produce a 1753.6px canvas. */
const RENDER_SCALE_STEP = 0.25;

/**
 * A phone or tablet (a touchscreen whose main pointer is a finger). Poki's playtests, 2026-12-07:
 * on upright phones the picture stopped moving two to four seconds into a Splash Frenzy, five
 * recordings in six over three builds, while desktops never did; the Frenzy is the heaviest
 * moment the game draws. So a handheld gets the light version: fewer canvas pixels, no light show
 * (halos and glow redrawn every frame), no camera flash or punch at the Frenzy, and progress rings
 * redrawn every third frame.
 */
export const LOW_POWER: boolean =
  typeof window !== 'undefined' &&
  (navigator.maxTouchPoints ?? 0) > 0 &&
  (window.matchMedia?.('(pointer: coarse)').matches ?? false);

/**
 * Canvas pixels per logical pixel. The game is laid out at 1280x720, but a
 * canvas that size shown on a high-density screen — or simply shown larger
 * than 1280 CSS px — is stretched by the browser, and stretched text is
 * blurred text (2026-11-25, direct user feedback: "the fonts are quite hard
 * to read", with a screenshot of a button label smeared by the upscale).
 *
 * So the canvas is created at the size it will actually be shown at, in
 * device pixels, up to MAX_RENDER_SCALE, and every scene's camera zooms by
 * the same factor (`fitCameraToLogicalSize`). All layout stays in 1280x720
 * logical coordinates; only the number of pixels drawn changes. Measured
 * once at boot: a later resize just scales the canvas, as before (the view's
 * width, though, follows the window: see `windowViewWidth`).
 */
export let RENDER_SCALE = ((): number => {
  if (typeof window === 'undefined') return 1;
  // A tab opened in the background reports a 0x0 viewport until it is first
  // shown; the screen's own size is the safe stand-in (it can only over-
  // estimate, and the result is capped).
  const viewWidth = window.innerWidth || window.screen.width;
  const viewHeight = window.innerHeight || window.screen.height;
  // The screen's short side shows 720 logical px whichever way up it is held (unless the screen is
  // squarer than 16:9, when it is letterboxed by its long side).
  const short = Math.min(viewWidth, viewHeight);
  const long = Math.max(viewWidth, viewHeight);
  const shownShort = Math.min(short, (long * GAME_HEIGHT) / GAME_WIDTH);
  const needed = (shownShort * (window.devicePixelRatio || 1)) / GAME_HEIGHT;
  const stepped = Math.round(needed / RENDER_SCALE_STEP) * RENDER_SCALE_STEP;
  const cap = LOW_POWER ? renderCap(HANDHELD_MAX_RENDER_SCALE) : MAX_RENDER_SCALE;
  return Math.min(cap, Math.max(1, stepped));
})();

/** Drops the canvas to `scale` pixels per logical px (a phone too slow to draw more): every camera zoom reads the new value; pictures baked at the old density just show a little smaller in pixels. Never raises it. */
export function lowerRenderScale(scale: number): boolean {
  if (!(scale >= 0.5) || scale >= RENDER_SCALE) return false;
  RENDER_SCALE = scale;
  return true;
}

/**
 * Whether an upright screen gets the portrait layout. On since 2026-11-30: every screen is laid
 * out for it and the "turn your phone" gate is gone from index.html. Set it to false and an
 * upright screen shows the sideways layout letterboxed, as before.
 */
export const PORTRAIT_ENABLED = true;

export { DRY_SPELL_ENABLED } from './dryFlag';

/** The view this window should show (utils/view.ts): 1280x720 on 16:9, wider on a phone held sideways, taller on one held upright. */
export function windowViewSize(): ViewSize {
  if (typeof window === 'undefined') return viewSizeFor(GAME_WIDTH, GAME_HEIGHT, false);
  return viewSizeFor(
    window.innerWidth || window.screen.width,
    window.innerHeight || window.screen.height,
    PORTRAIT_ENABLED,
  );
}
setViewSize(windowViewSize());

export const SCALE_CONFIG: Phaser.Types.Core.ScaleConfig = {
  mode: Phaser.Scale.FIT,
  // index.html's #game already centres the canvas; centring it here as well pushed it off-centre whenever it was letterboxed.
  autoCenter: Phaser.Scale.NO_CENTER,
  width: view.width * RENDER_SCALE,
  height: view.height * RENDER_SCALE,
  parent: 'game',
};

/**
 * Points a scene's camera at the 1280x720 design box, at the render scale.
 * Centred, so camera zoom effects (the Frenzy punch) still zoom about the
 * middle of the screen, and a wider view (utils/view.ts) shows the same
 * amount extra on each side. Applied to every scene from main.ts.
 */
export function fitCameraToLogicalSize(scene: Phaser.Scene): void {
  // A scene that is shutting down has already given its camera up (an overlay handing the camera back as its scene changes).
  const camera = scene.cameras?.main;
  if (!camera) return;
  camera.setZoom(RENDER_SCALE);
  camera.setScroll(-(camera.width - GAME_WIDTH) / 2, -(camera.height - GAME_HEIGHT) / 2);
  SCENE_FITS.get(scene)?.(camera);
  noteRefit(camera);
}

/** A scene's own adjustment to the standard fit, re-applied whenever the fit is (a start, a resize). */
const SCENE_FITS = new WeakMap<Phaser.Scene, (camera: Phaser.Cameras.Scene2D.Camera) => void>();

/** The fit `scene` has been given with `setSceneCameraFit`, or null: so an overlay can borrow the camera and hand it back. */
export function sceneCameraFit(
  scene: Phaser.Scene,
): ((camera: Phaser.Cameras.Scene2D.Camera) => void) | null {
  return SCENE_FITS.get(scene) ?? null;
}

/**
 * Gives `scene` its own camera fit on top of the standard one (the results screen upright shows
 * its design a little smaller and centred lower), or takes it away with null. It is applied at
 * once and again on every later fit.
 */
export function setSceneCameraFit(
  scene: Phaser.Scene,
  fit: ((camera: Phaser.Cameras.Scene2D.Camera) => void) | null,
): void {
  if (fit) SCENE_FITS.set(scene, fit);
  else SCENE_FITS.delete(scene);
  fitCameraToLogicalSize(scene);
}

/** Cloud — CLAUDE.md §5.1 backgrounds. */
export const BACKGROUND_COLOUR: string = COLOUR_HEX.cloud;

/** Round length lives in data/worlds.ts (ROUND_LENGTH_SECONDS) — worlds own pacing, not config. */

export * from './aimConfig';

export * from './actorConfig';

/** Default fire cadence in ms while no gun is selectable yet (Sprint 1; guns.ts picks per-gun from Sprint 5). */
export const DEFAULT_FIRE_INTERVAL_MS = 220;
/** Default hit power in ms while no gun is selectable yet — mirrors GUN_DEFS' `pistol` entry. */
export const DEFAULT_FIRE_POWER = 6;

/** How long the SPLASH FRENZY bonus window locks spinners at FULL, in ms (CLAUDE.md §2). */
export const FRENZY_DURATION_MS = 5000;
/** Camera shake on Frenzy trigger — duration ms + intensity (prototype: `shake(500, 0.012)`). */
export const FRENZY_SHAKE_DURATION_MS = 500;
export const FRENZY_SHAKE_INTENSITY = 0.012;
/** Screen-flash on Frenzy trigger, ms — fades from full white to transparent. */
export const FRENZY_FLASH_DURATION_MS = 400;

/** How long the water-tank pump refill takes once it runs dry, in ms (CLAUDE.md §2 — "2-second pump refill"). */
export const PUMP_REFILL_MS = 2000;

/**
 * Final-countdown urgency (restored 2026-09-12 from the prototype's own
 * `updateTimer` — direct user feedback that the game had lost the
 * "urgency building as the clock counts down" the prototype had). Below
 * this many seconds remaining: a pulsing red vignette, a scale-pulsing
 * red timer, a per-second tick sound + camera shake, and a big popping
 * countdown number. `TWENTY_SECOND_CALLOUT_AT` is a one-time "20 SECONDS!"
 * heads-up shown exactly once per round, matching the prototype's own
 * single early warning before the real urgency phase begins.
 */
/**
 * A full band wins the gig (2026-12-07). Poki's playtesters kept leaving at the game's best
 * moment: the whole band gold, SPLASH FRENZY on the wall, and then five seconds of a locked wall
 * with nothing left to do. So when every instrument is at full speed the Frenzy plays for
 * `FULL_BAND_FINALE_MS`, the time left on the clock is paid out as coins, the gig is won with
 * three stars and play goes straight on to the next, bigger band. Set to false for the old rule
 * (a gig always runs its whole clock).
 */
export const FULL_BAND_WINS = true;
export const FULL_BAND_FINALE_MS = 2600;

export const URGENT_COUNTDOWN_SECONDS = 5; // was 10: big numbers and a shake a second covered half of a 20-second gig
export const TWENTY_SECOND_CALLOUT_AT = 20;
/** The final 3 seconds get the loudest tick + biggest shake + reddest number (prototype: `secs<=3`). */
export const FINAL_COUNTDOWN_SECONDS = 3;
export const COUNTDOWN_TICK_SHAKE_DURATION_MS = { normal: 150, final: 300 } as const;
export const COUNTDOWN_TICK_SHAKE_INTENSITY = { normal: 0.006, final: 0.012 } as const;

/**
 * The spinner wall's play-field rectangle — spinners cover ~60% of the
 * visible area, Granny + HUD take the rest (CLAUDE.md §5.8). Sprint 2's
 * FrenzyMeterUI/HUDScene may recompute this more carefully; Sprint 1 just
 * needs a sensible fixed inset.
 */
export const WALL_AREA = {
  x: 96,
  y: 96,
  width: GAME_WIDTH - 192,
  height: GAME_HEIGHT * 0.56,
} as const;

/**
 * Water bar layout (CLAUDE.md §5.8's bottom-8% HUD strip) — lives here
 * rather than inside HUDScene.ts so Granny's standing position can be
 * derived against it (GRANNY_Y_FROM_BOTTOM keeps her feet clear of the bar).
 */
export const WATER_BAR_MARGIN_X = 96;
/**
 * 48 rather than 32 (2026-09-12): the tank was rebuilt as a live body of
 * water — sloshing meniscus, rising bubbles, a colour that warms as it
 * drains (see ui/WaterBar.ts) — and at 32px none of that detail survived
 * the scale down to Poki's 640x360 canonical size, where a logical px is
 * half a CSS px. Still inside §5.8's "8% bottom" HUD band (48/720 = 6.7%),
 * and still clear of Granny's feet at y 644.
 */
export const WATER_BAR_HEIGHT = 48;
export const WATER_BAR_Y = GAME_HEIGHT - WATER_BAR_HEIGHT - 24;

/** Pivot of the mouse reach assist: bottom-centre of the spinner wall. */
export const AIM_REACH_PIVOT = {
  x: WALL_AREA.x + WALL_AREA.width / 2,
  y: WALL_AREA.y + WALL_AREA.height,
} as const;

/** The Breakthrough factorial switch lives in `systems/experiments.data.ts` (Phaser-free, so tests can read it). */
export { BT_TEST } from './systems/experiments.data';
