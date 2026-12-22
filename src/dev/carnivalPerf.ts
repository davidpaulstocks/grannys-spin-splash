/**
 * `window.__carnivalPerf()` (development and test-link builds only): what each part of the
 * carnival costs a frame. It times every method of the scene's parts (inclusive of what they
 * call), the whole update and the whole render, counts what is on the display list, and keeps the
 * slow frames with the parts that made them slow.
 *
 *   __carnivalPerf()            first call: start measuring. After that: the read-out since the
 *                               last reset (also printed as tables)
 *   __carnivalPerf({ reset })   the read-out, then start again
 *   __carnivalPerf({ slowdown: 6 })  also shows each spike scaled to a device six times slower
 *
 * The timing is CPU-side: what the graphics chip does with the frame is not in it.
 */

import Phaser from 'phaser';

import { countDisplay, EMPTY_COUNTS, type Counts } from './perfCounts';
import { PerfWindow, scaledFrame, type Quantiles, type Spike, type SystemCost } from './perfStats';

interface PerfOptions {
  reset?: boolean;
  slowdown?: number;
  quiet?: boolean;
}

export interface PerfReport {
  frames: number;
  update: Quantiles;
  render: Quantiles;
  systems: SystemCost[];
  spikes: (Spike & { scaledMs?: number })[];
  counts: Counts;
  made: Record<string, number>;
  /** Every texture baked or canvas made since the last reset: which, how long it took, what the game was doing. */
  lateTextures: { key: string; ms: number; during: string }[];
}

type AnyFn = (...args: unknown[]) => unknown;
const WRAPPED = Symbol('carnivalPerf');
/** Parts of parts are followed this deep from the scene. */
const DEPTH = 2;

let perf: PerfWindow | null = null;
let active: Phaser.Scene | null = null;
let made: Record<string, number> = {};
const lateTextures: { key: string; ms: number; during: string }[] = [];
const MAX_LATE = 300;
/** How deep inside timed factories the call is: a bake makes a canvas, and only the outer one is logged. */
let lateDepth = 0;

/**
 * Puts `__carnivalPerf` on the window for `scene`. Nothing is timed (and nothing slowed) until the
 * first call: that call starts the measuring, later calls read it out. Safe to call for every new world.
 */
export function installCarnivalPerf(scene: Phaser.Scene): void {
  active = scene;
  if (perf) instrument(scene);
  (window as unknown as { __carnivalPerf?: (o?: PerfOptions) => PerfReport }).__carnivalPerf = (
    o = {},
  ) => {
    if (!perf) {
      perf = new PerfWindow();
      hookGame(scene.game);
      if (active) instrument(active);
      if (!o.quiet) console.info('[carnival perf] measuring from now; call again for the read-out');
    }
    return report(o);
  };
}

function instrument(scene: Phaser.Scene): void {
  // The scene's own methods too (its build, the boss's start, the round's end), down to Phaser's own.
  if (!(scene as { [WRAPPED]?: boolean })[WRAPPED]) wrapObject(scene, Phaser.Scene.prototype);
  wrapFactories(scene);
}

function hookGame(game: Phaser.Game): void {
  let t0 = 0;
  let t1 = 0;
  game.events.on(Phaser.Core.Events.PRE_STEP, () => {
    t0 = performance.now();
    if (active?.sys.isActive()) wrapParts(active, active, 0);
    lateDepth = 0;
  });
  game.events.on(Phaser.Core.Events.POST_STEP, () => (t1 = performance.now()));
  game.events.on(Phaser.Core.Events.POST_RENDER, () => {
    if (active) perf?.end(t1 - t0, performance.now() - t1, label(active));
  });
  // Texture bakes are the usual first-use hitch: count and time every one.
  const proto = Phaser.GameObjects.Graphics.prototype as unknown as Record<string, AnyFn>;
  timeMethod(proto, 'generateTexture', 'bake(generateTexture)', 'bakes');
  const tm = game.textures as unknown as Record<string, AnyFn>;
  timeMethod(tm, 'createCanvas', 'textures.createCanvas', 'canvases');
  timeMethod(tm, 'addCanvas', 'textures.addCanvas', 'canvases');
  wrapRenders();
}

/** A draw slower than this is named with its picture, so a first-use hitch (an upload, a shader) can be traced to the object. */
const SLOW_DRAW_MS = 1;

/** Times every kind of game object's draw; containers include what they hold. */
function wrapRenders(): void {
  const kinds = Phaser.GameObjects as unknown as Record<string, { prototype?: unknown }>;
  for (const kind of Object.keys(kinds)) {
    const proto = kinds[kind]?.prototype as Record<string, unknown> | undefined;
    if (!proto || !Object.prototype.hasOwnProperty.call(proto, 'renderWebGL')) continue;
    const original = proto.renderWebGL as AnyFn;
    if (typeof original !== 'function') continue;
    proto.renderWebGL = function (this: unknown, ...args: unknown[]): unknown {
      const a = performance.now();
      try {
        return original.apply(this, args);
      } finally {
        const ms = performance.now() - a;
        const o = args[1] as { texture?: { key?: string }; name?: string } | undefined;
        perf?.add(`draw ${kind}`, ms);
        if (ms > SLOW_DRAW_MS)
          perf?.add(`slow draw ${kind} ${o?.texture?.key ?? o?.name ?? ''}`, ms);
      }
    };
  }
}

/** The scene's own factories: a Text is a canvas drawn and uploaded, a Graphics is re-traced every frame. */
function wrapFactories(scene: Phaser.Scene): void {
  const add = scene.add as unknown as Record<string, AnyFn>;
  timeMethod(add, 'text', 'add.text', 'texts');
  timeMethod(add, 'graphics', 'add.graphics', 'graphics');
  timeMethod(add, 'particles', 'add.particles', 'emitters');
  timeMethod(scene.tweens as unknown as Record<string, AnyFn>, 'add', 'tweens.add', 'tweens');
}

function timeMethod(owner: Record<string, AnyFn>, key: string, name: string, tally: string): void {
  const original = owner[key];
  if (typeof original !== 'function' || (original as { [WRAPPED]?: boolean })[WRAPPED]) return;
  const timed = function (this: unknown, ...args: unknown[]): unknown {
    const a = performance.now();
    const outer = lateDepth++ === 0;
    try {
      return original.apply(this, args);
    } finally {
      lateDepth = Math.max(0, lateDepth - 1);
      const ms = performance.now() - a;
      perf?.add(name, ms);
      made[tally] = (made[tally] ?? 0) + 1;
      // Textures made while playing are the first-use hitches: keep which, how long, and when.
      if (outer && (tally === 'bakes' || tally === 'canvases') && lateTextures.length < MAX_LATE)
        lateTextures.push({
          key: String(args[0]),
          ms: Math.round(ms * 10) / 10,
          during: active ? label(active) : '',
        });
    }
  };
  (timed as { [WRAPPED]?: boolean })[WRAPPED] = true;
  owner[key] = timed;
}

/** Wraps every method of every part hanging off `owner` (its `_name` fields), once each. */
function wrapParts(scene: Phaser.Scene, owner: object, depth: number): void {
  for (const key of Object.keys(owner)) {
    if (!key.startsWith('_')) continue;
    const part = (owner as Record<string, unknown>)[key];
    if (!isPart(part, scene)) continue;
    if (!(part as { [WRAPPED]?: boolean })[WRAPPED]) wrapObject(part);
    if (depth + 1 < DEPTH) wrapParts(scene, part, depth + 1);
  }
}

function isPart(value: unknown, scene: Phaser.Scene): value is object {
  if (typeof value !== 'object' || value === null || value === scene) return false;
  if (Array.isArray(value) || value instanceof Phaser.GameObjects.GameObject) return false;
  const proto = Object.getPrototypeOf(value) as object | null;
  return proto !== null && proto !== Object.prototype && !(value instanceof Phaser.Scene);
}

function wrapObject(part: object, stopAt?: object): void {
  (part as { [WRAPPED]?: boolean })[WRAPPED] = true;
  let proto = Object.getPrototypeOf(part) as Record<string, unknown> | null;
  const cls = (proto?.constructor as { name?: string } | undefined)?.name ?? 'part';
  const seen = new Set<string>();
  // A part's own class only; the scene's classes down to (not including) `stopAt`.
  while (proto && proto !== Object.prototype && proto !== stopAt) {
    wrapProto(part, proto, cls, seen);
    if (!stopAt) break;
    proto = Object.getPrototypeOf(proto) as Record<string, unknown> | null;
  }
}

function wrapProto(
  part: object,
  proto: Record<string, unknown>,
  cls: string,
  seen: Set<string>,
): void {
  for (const key of Object.getOwnPropertyNames(proto)) {
    if (key === 'constructor' || seen.has(key)) continue;
    seen.add(key);
    const d = Object.getOwnPropertyDescriptor(proto, key);
    if (!d || typeof d.value !== 'function') continue;
    const original = d.value as AnyFn;
    const name = `${cls}.${key}`;
    (part as Record<string, AnyFn>)[key] = function (this: unknown, ...args: unknown[]): unknown {
      const a = performance.now();
      try {
        return original.apply(this, args);
      } finally {
        perf?.add(name, performance.now() - a);
      }
    };
  }
}

/** What the game is doing, for a spike's label: the mode, the boss or the wave, and the place. */
function label(scene: Phaser.Scene): string {
  const s = scene as unknown as {
    state?: { mode?: string };
    _boss?: { state?: string } | null;
    _director?: { wave?: number; phase?: string };
    _placeId?: string;
    _built?: boolean;
  };
  if (!s._built) return `building/${s._placeId}`;
  const what = s._boss ? `boss:${s._boss.state}` : `${s._director?.phase}:w${s._director?.wave}`;
  return `${s.state?.mode}/${what}/${s._placeId}`;
}

function report(o: PerfOptions): PerfReport {
  const w = perf ?? new PerfWindow();
  const scene = active;
  const out: PerfReport = {
    frames: w.frames,
    update: w.update(),
    render: w.render(),
    systems: w.systems().slice(0, 40),
    spikes: w.spikes.map((s) =>
      o.slowdown
        ? { ...s, scaledMs: scaledFrame(s.updateMs + s.renderMs, o.slowdown).ms }
        : { ...s },
    ),
    counts: scene ? countDisplay(scene) : EMPTY_COUNTS,
    made: { ...made },
    lateTextures: [...lateTextures],
  };
  if (!o.quiet) {
    console.info('[carnival perf] frames', out.frames, 'update', out.update, 'render', out.render);
    console.info(out.systems.slice(0, 20));
    console.info(out.spikes.map((s) => ({ ...s, top: JSON.stringify(s.top) })));
    console.info('[carnival perf] on screen', out.counts, 'made', out.made);
  }
  if (o.reset) {
    w.reset();
    made = {};
    lateTextures.length = 0;
  }
  return out;
}
