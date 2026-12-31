/**
 * The Carnival factorial (docs/CARNIVAL_VERB_DESIGN.md section 7): when true, the four dealt factors
 * (chain, prize, simple, jeop) are live in `LIVE_EXPERIMENTS` and every player is dealt an arm of each.
 * The lead flips it for the fit test; `?arm=<factor>:on|off` forces a factor in test-link builds
 * either way, and the Carnival prototype always reports its factors.
 */
export const BT_TEST = false;

/**
 * The live experiments. Several can run at once: each arm is dealt from an independent hash of the
 * player's seed and the experiment's name (docs/BREAKTHROUGH_STRATEGY.md E1), so every factor's main
 * effect is read on half the plays against the other half. Each lists its arms; the first arm is
 * today's behaviour. Poki's Game Events then shows a funnel per arm. Names stay short and fixed:
 * Poki never forgets an event name.
 */

/** One experiment: its name and its arms (the first is the control). */
export interface ExperimentDef {
  readonly name: string;
  readonly arms: readonly string[];
}

/**
 * The opening experiment (Colour-In Tour): `gust` opens a place with the opening gust that starts the
 * colour, `faded` opens it faded and waits for the first stroke. Defined but not live: the lead adds it
 * to `LIVE_EXPERIMENTS` for a fit test. The colour experiment it replaces is retired.
 */
export const OPENING_EXPERIMENT: ExperimentDef = { name: 'opening', arms: ['gust', 'faded'] };

/**
 * The phone control, decided by the owner (2026-12-19): arm B, one thumb (the drag itself fires), is the
 * control on every touch device; arm A (grab-the-gun drag plus a FIRE button) is only reachable with
 * `?arm=control:A` in a test build. Not a live experiment: no arm is dealt or saved.
 */
export const CONTROL_EXPERIMENT: ExperimentDef = { name: 'control', arms: ['A', 'B'] };

/** How the one-thumb aim behaves after a lift: stays (none), halfway back (half) or all the way (full). Test-link only, not dealt. */
export const RETURN_EXPERIMENT: ExperimentDef = { name: 'return', arms: ['none', 'half', 'full'] };

/**
 * The settled factors of the Carnival: decided, so no longer dealt. The cold open and the tempo lock
 * are on for everyone and the static fixtures (fuse) are off; a test link can still force any of them.
 */
export const OPEN_EXPERIMENT: ExperimentDef = { name: 'open', arms: ['off', 'on'] };
export const FUSE_EXPERIMENT: ExperimentDef = { name: 'fuse', arms: ['off', 'on'] };
export const TEMPO_EXPERIMENT: ExperimentDef = { name: 'tempo', arms: ['off', 'on'] };
export const BT_SETTLED: readonly ExperimentDef[] = [
  OPEN_EXPERIMENT,
  FUSE_EXPERIMENT,
  TEMPO_EXPERIMENT,
];

/**
 * Core loop v2 (docs/CARNIVAL_VERB_DESIGN.md; the owner's go-ahead, 2026-12-22): Chain Splash, a
 * launcher won at every padlock, and the cuts. Each is a factor a fit test can deal; `off` is the
 * carnival as it was before them.
 */
export const CHAIN_EXPERIMENT: ExperimentDef = { name: 'chain', arms: ['off', 'on'] };
export const PRIZE_EXPERIMENT: ExperimentDef = { name: 'prize', arms: ['off', 'on'] };
export const SIMPLE_EXPERIMENT: ExperimentDef = { name: 'simple', arms: ['off', 'on'] };
/** `?arm=v2:on|off` forces all three at once; one named beside it still wins for itself. Never dealt or reported. */
export const V2_EXPERIMENT: ExperimentDef = { name: 'v2', arms: ['off', 'on'] };
export const V2_FACTORS: readonly string[] = ['chain', 'prize', 'simple'];
/** Hearts, knock-outs and heart balloons in the carnival (docs/CARNIVAL_JEOPARDY_DESIGN.md); `on` is the survival game (the only loss is a heart), `off` is the old coin losses. */
export const JEOP_EXPERIMENT: ExperimentDef = { name: 'jeop', arms: ['off', 'on'] };
/**
 * Depth firing in the Garden (docs/DEPTH_FIRING_DESIGN_2026-12-28.md): dealt 50/50 by `armOf` and kept
 * in the save, but not in `LIVE_EXPERIMENTS`, which would tag every mark (the name budget holds one more
 * name, `depthfire/on/start`). Its kill switch is `DEPTHFIRE_ON` in `carnival/depthfire/depthfire.data.ts`.
 */
export const DEPTHFIRE_EXPERIMENT: ExperimentDef = { name: 'depthfire', arms: ['off', 'on'] };
/**
 * The Garden's length (docs/GARDEN_FIRST30_2026-12-29.md): five waves or three before the villain. Dealt
 * by `armOf` only while `GARDENLEN_DEALT` is true (`carnival/gardenlen/gardenLen.data.ts`), and not in
 * `LIVE_EXPERIMENTS`: its two names are `gardenlen/quick/start|complete`.
 */
export const GARDENLEN_EXPERIMENT: ExperimentDef = { name: 'gardenlen', arms: ['long', 'quick'] };
/** The dealt 3D game (docs/SHIP3D_2026-12-30.md; its numbers are in `src/r3d/world3d/world3d.data.ts`): off is today's 2D game. Dealt by `armOf` and kept in the save; not in `LIVE_EXPERIMENTS` (its own funnel tags it). */
export const WORLD3D_EXPERIMENT: ExperimentDef = { name: 'world3d', arms: ['off', 'on'] };
/** The wheel of worlds (docs/WHEEL_OF_WORLDS_STRATEGY_2026-12-31.md): after a win a prize wheel picks the next world; off is the linear journey. Dealt by `armOf` and kept in the save; not in `LIVE_EXPERIMENTS` (no new event names). */
export const WHEEL_EXPERIMENT: ExperimentDef = { name: 'wheel', arms: ['off', 'on'] };
/** The boss duel, "splat it back" (docs/BOSS_DUEL_ASSESSMENT_2026-12-31.md): off is the old fight. Dealt by `armOf` only while `DUEL_DEALT` is true (`carnival/duel/duel.data.ts`), else on for everyone; not in `LIVE_EXPERIMENTS` (no new event names). */
export const DUEL_EXPERIMENT: ExperimentDef = { name: 'duel', arms: ['off', 'on'] };
/** Teach a finger to tap first (docs/WP3_TAPFIRST_2026-12-30.md): dealt by `armOf` to finger players only, saved; not in `LIVE_EXPERIMENTS` (its own marks tag it). */
export const TAPFIRST_EXPERIMENT: ExperimentDef = { name: 'tapfirst', arms: ['off', 'on'] };
/** The Gong lost its place in the factorial to `jeop`; it stays forceable with `?arm=gong:on`. */
export const GONG_EXPERIMENT: ExperimentDef = { name: 'gong', arms: ['off', 'on'] };

/**
 * The four factors a factorial fit test deals (each at 50%, independently) and tags the survival
 * marks with, in a fixed order. Four is the most the event-name budget holds: every dealt factor
 * costs two names a survival mark (`funnelBreakthrough.MAX_EVENT_NAMES`).
 */
export const BT_EXPERIMENTS: readonly ExperimentDef[] = [
  CHAIN_EXPERIMENT,
  PRIZE_EXPERIMENT,
  SIMPLE_EXPERIMENT,
  JEOP_EXPERIMENT,
];

/** Every Carnival factor, dealt or settled. */
export const BT_FACTOR_DEFS: readonly ExperimentDef[] = [...BT_EXPERIMENTS, ...BT_SETTLED];

/**
 * What the Carnival plays when nothing forces or deals a factor (every launch into the Carnival, and
 * the settled factors in a fit test): core loop v2 with hearts, the cold open and the tempo lock;
 * no static fixtures.
 */
export const CARNIVAL_ARMS: Readonly<Record<string, 'on' | 'off'>> = {
  chain: 'on',
  prize: 'on',
  simple: 'on',
  jeop: 'on',
  open: 'on',
  tempo: 'on',
  fuse: 'off',
};

/**
 * What a factor reads where the Carnival is not the game (a test-link build playing an older flow
 * such as `?verb=concert`): nothing is on. A plain build plays the Carnival, so it reads
 * `CARNIVAL_ARMS` (core loop v2 on, hearts on) and never deals a factor (`BT_TEST` is false).
 */
export const PLAIN_BUILD_ARM = 'off';

/** Every experiment running in this build: the four dealt factors when `BT_TEST` is on, else none. */
export const LIVE_EXPERIMENTS: readonly ExperimentDef[] = BT_TEST ? BT_EXPERIMENTS : [];

/** The test link that forces an arm: `?arm=opening:faded` (test links only). */
export const ARM_PARAM = 'arm';

/** Every experiment a test link may force with `?arm=`, live or not. */
export const FORCEABLE_EXPERIMENTS: readonly ExperimentDef[] = [
  ...BT_FACTOR_DEFS,
  V2_EXPERIMENT,
  GONG_EXPERIMENT,
  DEPTHFIRE_EXPERIMENT,
  WORLD3D_EXPERIMENT,
  WHEEL_EXPERIMENT,
  DUEL_EXPERIMENT,
  GARDENLEN_EXPERIMENT,
  TAPFIRST_EXPERIMENT,
  OPENING_EXPERIMENT,
  CONTROL_EXPERIMENT,
  RETURN_EXPERIMENT,
];
