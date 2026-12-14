/** Game-wide constants: logical canvas size + scale config. See CLAUDE.md §3 rule 1, §7.2. */

import Phaser from 'phaser';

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
export const RENDER_SCALE = ((): number => {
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
  const cap = LOW_POWER ? HANDHELD_MAX_RENDER_SCALE : MAX_RENDER_SCALE;
  return Math.min(cap, Math.max(1, stepped));
})();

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

/** Auto-aim snap radius in px, desktop (CLAUDE.md §6.4). Mobile scales this at call sites. */
export const AIM_SNAP_RADIUS = 96;

/**
 * Free aim with a soft snap (2026-11-27). Owner: "when you're aiming at the
 * spinny things, you kind of aim and they seem to just get stuck on one
 * predetermined point of each of the spinners rather than giving you free
 * aim, which makes it harder to hit the treats or hit the barriers, because
 * it's almost like your aim is semi-controlled." The day before he had said
 * aiming at the top row was "hard work", so the help stays but is local:
 * the water goes where the pointer is, and only inside an instrument's
 * capture radius does it snap to that instrument's centre (ring shown).
 * Capture radius = the larger of radius x AIM_CAPTURE_SCALE and
 * radius + AIM_CAPTURE_EXTRA px. Once snapped, it holds until the pointer is
 * AIM_MAGNET_MARGIN beyond the capture radius, so it does not flicker.
 * Kept only a little bigger than the instrument itself (they were 1.6 and 36,
 * which left no free band between two rows of large instruments, where
 * blockers park and treats fly).
 */
export const AIM_CAPTURE_SCALE = 1.2;
export const AIM_CAPTURE_EXTRA = 14;
export const AIM_MAGNET_MARGIN = 28;
/**
 * Free aim (2026-12-07): the water no longer snaps to an instrument's centre and is no longer
 * clamped into the band; it goes where the pointer is. A pointer in an instrument's outer rim
 * (between this share of its radius and its capture radius) is drawn in to this share, so water
 * aimed at the very edge still lands on the body.
 */
export const AIM_BODY_EDGE = 0.85;
/**
 * A finger's snap (Poki's first playtest, 2026-12-07: phone players' water flew past the
 * instruments and they earned a fifth of what mouse players did). Wider than the mouse's ever was:
 * the larger of radius x this and radius + this many px.
 */
export const AIM_TOUCH_CAPTURE_SCALE = 1.5;
export const AIM_TOUCH_CAPTURE_EXTRA = 30;
/**
 * Mouse/trackpad reach assist: the aim point is the pointer pushed away from
 * a pivot at the wall's bottom-centre by this factor, so the top row is
 * reachable without the hand travelling the whole way. 1 turns it off. Touch
 * is always 1:1 (a finger must hit what it touches).
 */
export const AIM_REACH_GAIN = 1.15;
/**
 * The aim cannot leave the band (2026-11-27). Owner, watching children on a
 * trackpad: "they often end up pushing a bit too high". The aim point is
 * clamped into the box around the instruments' centres, grown by this
 * fraction of an instrument's radius, so an overshoot lands on the top row
 * (or the outer column) instead of empty sky. The reach boost was lowered
 * from 1.3 to 1.15 with it: the clamp now absorbs the overshoot, and a big
 * boost only made small hand movements sloppy for little fingers while the
 * top row was already within reach.
 */
export const AIM_BOX_GROW = 0.5;
/** Extra px around a power-up pickup within which aim goes to the pickup instead of the magnet. */
export const AIM_PICKUP_MARGIN = 16;
/** How close a water particle must pass to collect a power-up pickup, px (mirrors PowerUp.ts). */
export const AIM_PICKUP_RADIUS = 22;
/**
 * The Golden Spinner takes the aim like a visitor (2026-11-30; the owner: "your
 * aim snaps to the nearest actual spinner" when going for it): always within
 * its radius plus the pad, and out to the reach while the pointer is not on an
 * instrument's body. Its ring is gold and this thick.
 */
export const AIM_BONUS_PAD = 12;
export const AIM_BONUS_REACH = 90;
export const AIM_BONUS_RING_STROKE = 6;
/** Targeting ring: gap outside the spinner's radius, stroke width, and scale-in time on a new target. */
export const AIM_RING_PADDING = 6;
export const AIM_RING_STROKE = 4;
export const AIM_RING_POP_MS = 100;
/** The ring starts this much larger than its final size when it lands on a new target. */
export const AIM_RING_POP_FROM = 1.4;
/** Reticle at the free aim point (mouse and touch; hidden while snapped): radius and stroke, px. */
export const AIM_RETICLE_RADIUS = 11;
export const AIM_RETICLE_STROKE = 3;
/** The Ink outline around the reticle's Cloud ring, and the centre dot's radius, px. */
export const AIM_RETICLE_OUTLINE = 3;
export const AIM_RETICLE_DOT_RADIUS = 3;
/**
 * The mouse crosshair (2026-12-07, the owner: "quite hard to see where your cursor is"). The OS
 * cursor is hidden while a mouse steers, so this stands in for it the whole time, snapped or not:
 * a ring with four ticks through it, Cloud on a thick Ink outline with a Heat Orange centre, big
 * enough to find at Poki's smallest size (640x360, where 1 logical px is half a screen px).
 */
export const CROSSHAIR_RING_RADIUS = 20;
export const CROSSHAIR_STROKE = 5;
export const CROSSHAIR_OUTLINE = 4;
/** Each tick runs from this far out to this far out from the centre, px. */
export const CROSSHAIR_TICK_FROM = 12;
export const CROSSHAIR_TICK_TO = 34;
export const CROSSHAIR_DOT_RADIUS = 5;
/** Where free-aimed water lands is splashed this often while it flows (ms), so a child sees where it is going. */
export const AIM_LANDING_SPLASH_MS = 130;
/** The landing pulse ring: start radius, how far it grows (x), its stroke and how long it lasts (ms). */
export const AIM_LANDING_RING_RADIUS = 12;
export const AIM_LANDING_RING_GROWTH = 2.6;
export const AIM_LANDING_RING_STROKE = 4;
export const AIM_LANDING_RING_MS = 320;
/** Depth of the reticle: above the wall, below floating text. */
export const AIM_RETICLE_DEPTH = 160;

/** Granny's on-screen size (CLAUDE.md §8.1 sprite art, wired Sprint 3). */
export const GRANNY_WIDTH = 96;
/**
 * How tall Granny stands, in logical px (her sprite is scaled to exactly
 * this — `Granny._fitToHeight`). 216 is 30% of the 720 canvas, above §5.8's
 * "~12% of vertical real estate", which was written before any art existed
 * and reads far too small once she is an illustrated character rather than
 * a placeholder rectangle (direct user feedback, 2026-09-12: "she just
 * looks really small").
 *
 * Raised 160 → 216 together with GRANNY_Y_FROM_BOTTOM below. The two
 * compound: at 160 tall sitting at y 624 her feet landed at 704, which is
 * 56px BELOW the water bar's top edge — a third of her was hidden behind
 * the HUD, so she only ever read as ~104px. Un-hiding her and scaling up
 * together roughly doubles her on-screen presence (104 → 216), which is
 * what the feedback was actually asking for.
 *
 * She is drawn in front of the spinner wall and will overlap its bottom row
 * in the centre column on some worlds. That matches the reference prototype,
 * where the same overlap exists, and she is narrow (~111px) against a
 * 1060px-wide wall. Since she no longer walks, the overlap is fixed rather
 * than transient — worth a look if a bottom-centre spinner ever reads as
 * hard to see, though auto-aim snaps to it regardless.
 */
export const GRANNY_HEIGHT = 216;
/**
 * Vertical gap between the bottom edge and Granny's centre. Chosen so her
 * FEET (centre + GRANNY_HEIGHT/2) land just above the water bar's top edge
 * rather than 56px behind it — see GRANNY_HEIGHT. 184 puts her feet at 644
 * against a bar top of 648.
 */
export const GRANNY_Y_FROM_BOTTOM = 184;
/** Idle breath cycle duration, ms — one full scale-up-and-back (CLAUDE.md §5.6: "scale 1.0 ↔ 1.02"). */
export const GRANNY_BREATH_CYCLE_MS = 2000;
export const GRANNY_BREATH_SCALE = 1.02;

/**
 * Gun's longest on-screen dimension, px — its one picture (turned in code to
 * face the aim) targets roughly this size. Scaled with GRANNY_HEIGHT (160 → 216) by
 * the same 1.35x so the gun stays in proportion to the hands holding it.
 */
export const GUN_LENGTH_PX = 148;

/**
 * Water particle arc physics — from the reference prototype's `_spawnWater`,
 * **rescaled into this game's larger coordinate space** (2026-09-12).
 *
 * The prototype runs on a 960x540 canvas; this game runs on 1280x720, which
 * is 4/3 larger in both axes (§3 rule 1). Its speed (650) and gravity (90)
 * were originally copied across verbatim, so water crossed a 33% wider wall
 * at the prototype's speed while every spinner decay rate stayed byte-for-byte
 * identical — silently making the whole game harder than the version that was
 * actually playtested, and measurably contributing to Splash Frenzy being
 * unreachable (see BACKLOG.md's balance note). A bot firing continuously for a
 * full round could hold only 4 of Garden's 12 spinners at FULL at once.
 *
 * Scaling both by 4/3 restores the prototype's *geometry*: for a trajectory to
 * stay the same shape when positions scale by k, velocity and acceleration
 * both scale by k, and flight duration is unchanged. Particle lifetime derives
 * from speed (`WaterParticle._lifeSeconds`), so it follows automatically.
 */
const PROTOTYPE_SCALE = 4 / 3;
/**
 * 2026-11-26: speed raised 1.6x (867 -> 1387 px/s). Owner: "The actual
 * gameplay of aiming isn't very fun. As you move your finger around on the
 * cursor it just doesn't feel very good. It's quite hard work to reach the
 * spinners at the top." The water took about half a second to reach the top
 * row, so it lagged the hand. Gravity is scaled by the square of the same
 * factor: droop is g*t^2/2 and flight time shrinks by 1.6, so this keeps the
 * same gentle sag as before rather than a dead-straight line.
 */
const WATER_SPEED_BOOST = 1.6;
export const WATER_PARTICLE_SPEED = Math.round(650 * PROTOTYPE_SCALE * WATER_SPEED_BOOST);
export const WATER_PARTICLE_GRAVITY = Math.round(
  90 * PROTOTYPE_SCALE * WATER_SPEED_BOOST * WATER_SPEED_BOOST,
);
export const WATER_PARTICLE_RADIUS = 5;
export const WATER_PARTICLE_MAX_POOL = 160;
/** Random horizontal wobble added to each shot's direction, in radians. */
export const WATER_PARTICLE_WOBBLE = 0.04;
/** Super Soaker power-up: horizontal shear on its two extra side streams (prototype: `wobbleExtra`, ±0.12). */
export const SOAKER_EXTRA_WOBBLE = 0.12;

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

/** A mouse may aim this far below the band (a single row used to pin it to one line); past it the crosshair stops, so it never rests on the grass. */
export const AIM_BELOW_BAND_PX = 300;
/** Inside an instrument's capture, the water leans this share of the way to its centre (the soft help that keeps the aim free). */
export const AIM_MOUSE_MAGNET = 0.35;
