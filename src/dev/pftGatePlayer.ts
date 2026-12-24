/**
 * Dev-only: the scripted casual player of the PFT gate (docs/PFT_PASS_PLAN_2026-12-24.md P9), run inside
 * the page by `tools/pft-gate.mjs` (`await import('/src/dev/pftGatePlayer.ts')`, so it shares the game's
 * module instances). The game is stepped by hand (`stepGame`, 100 ms a tick, 60 frames a second drawn), so
 * the result is the same on a slow machine; throws are synthetic touch or mouse events on the canvas, which
 * reach the game through Phaser's own input path. It records one `GateTick` a step and the events around it.
 * Read progress with `window.__pftGateLog`; it is set up by `startGate`.
 */

import type Phaser from 'phaser';

import { activeJeopardy } from '../scenes/carnival/jeopardy/jeopardyRuntime';
import {
  CASUAL,
  CHILD,
  paused,
  rng,
  wantsThrow,
  type GateProfile,
  type GateTick,
} from './pftGateRules';

const TICK_MS = 100;
const FRAME_MS = 1000 / 60;
/** One frame in this many is drawn; the others only update (a software-rendered Chrome draws about 20 frames a second). */
const DRAW_EVERY = 6;
const PLAY_X = [0.12, 0.88] as const;
const PLAY_Y = [0.2, 0.6] as const;

interface AnyScene extends Phaser.Scene {
  _placeId?: string;
  _field?: { list: { alive: boolean; solid: boolean; x: number; y: number }[] };
  _boss?: { weakNow(): { x: number; y: number }; hp: number; maxHp: number } | null;
  _coldOpen?: unknown;
  _fire?: { launcher: { id: string } };
  state?: { mode: string; lendTier?: number };
  debug?: () => { state(): Record<string, unknown> };
}

export interface GateLog {
  ticks: GateTick[];
  events: { t: number; what: string; detail?: string }[];
  counts: { t: number; children: number; textures: number; targets: number }[];
  /** Once a second: gold, mode, the boss's state and the buy card (`__ctaDebug`), for reading a stall. */
  trace: { t: number; gold: number; mode: string; boss: string; cta: string }[];
  /** The game's own `[shop]` and `[unlock]` console lines, timed. */
  shopLines: { t: number; line: string }[];
  errors: string[];
  done: boolean;
  throws: number;
  hits: number;
}

export interface GateOptions {
  profile: 'casual' | 'child';
  touch: boolean;
  seconds: number;
  seed: number;
}

interface LoopLike {
  time: number;
  callback: (time: number, delta: number) => void;
  sleep(): void;
  step(time: number): void;
}
let clock = 0;
let frameNo = 0;
let drawStep: LoopLike['callback'] | null = null;

/** Advances the game by `ms` on a hand clock (the loop asleep), drawing one frame in `DRAW_EVERY`. */
function stepFrames(game: Phaser.Game, ms: number): void {
  const loop = game.loop as unknown as LoopLike;
  if (!drawStep) {
    loop.sleep();
    clock = loop.time + 100;
    drawStep = loop.callback;
  }
  const head = (game as unknown as { headlessStep(t: number, d: number): void }).headlessStep.bind(
    game,
  );
  for (let e = 0; e < ms; e += FRAME_MS) {
    clock += FRAME_MS;
    loop.callback = ++frameNo % DRAW_EVERY === 0 ? drawStep : head;
    loop.step(clock);
  }
}

/** Sends a press-and-release at game-world point (wx, wy) as a touch or a mouse click. */
function tapAt(scene: Phaser.Scene, wx: number, wy: number, touch: boolean): void {
  const canvas = scene.game.canvas;
  const rect = canvas.getBoundingClientRect();
  const cam = scene.cameras.main;
  const m = (
    cam as unknown as {
      matrix: { transformPoint(x: number, y: number, o: object): { x: number; y: number } };
    }
  ).matrix;
  const p = m.transformPoint(wx, wy, { x: 0, y: 0 });
  const cx = rect.left + (p.x / scene.scale.width) * rect.width;
  const cy = rect.top + (p.y / scene.scale.height) * rect.height;
  if (touch && typeof Touch === 'function') {
    const mk = (): Touch =>
      new Touch({ identifier: 7, target: canvas, clientX: cx, clientY: cy, pageX: cx, pageY: cy });
    const base = { bubbles: true, cancelable: true, view: window };
    canvas.dispatchEvent(
      new TouchEvent('touchstart', {
        ...base,
        touches: [mk()],
        targetTouches: [mk()],
        changedTouches: [mk()],
      }),
    );
    canvas.dispatchEvent(
      new TouchEvent('touchend', {
        ...base,
        touches: [],
        targetTouches: [],
        changedTouches: [mk()],
      }),
    );
  } else {
    const o = {
      bubbles: true,
      cancelable: true,
      clientX: cx,
      clientY: cy,
      button: 0,
      view: window,
    };
    canvas.dispatchEvent(new MouseEvent('mousemove', o));
    canvas.dispatchEvent(new MouseEvent('mousedown', { ...o, buttons: 1 }));
    window.dispatchEvent(new MouseEvent('mouseup', o));
  }
}

function observe(scene: AnyScene | undefined, t: number): GateTick {
  const live = !!scene && scene.sys?.isActive() && !!scene._field && !!scene.state;
  const j = activeJeopardy() as unknown as { health?: { hearts: number } } | null;
  const dbg = live ? scene?.debug?.().state() : undefined;
  return {
    t,
    place: scene?._placeId ?? '',
    wave: Number(dbg?.wave ?? 0),
    targets: live ? (scene?._field?.list.filter((x) => x.alive).length ?? 0) : 0,
    boss: live && !!scene?._boss,
    coldOpen: live && !!scene?._coldOpen,
    mode: live ? (scene?.state?.mode ?? '') : '',
    launcher: scene?._fire?.launcher.id ?? '',
    hearts: j?.health ? j.health.hearts : null,
    locks: Number(dbg?.locks ?? 0),
    loading: !live,
    ...(live && scene?._boss ? { bossHp: scene._boss.hp / Math.max(1, scene._boss.maxHp) } : {}),
    lent: live && (scene?.state?.lendTier ?? 0) > 0,
  };
}

/** Starts the run; returns at once, the log fills in as the page steps. */
export function startGate(o: GateOptions): GateLog {
  const profile: GateProfile = o.profile === 'child' ? CHILD : CASUAL;
  const rand = rng(o.seed);
  const log: GateLog = {
    ticks: [],
    events: [],
    counts: [],
    trace: [],
    shopLines: [],
    errors: [],
    done: false,
    throws: 0,
    hits: 0,
  };
  (window as unknown as { __pftGateLog: GateLog }).__pftGateLog = log;
  window.addEventListener('error', (e) => log.errors.push(String(e.message)));
  window.addEventListener('unhandledrejection', (e) => log.errors.push(String(e.reason)));
  const origError = console.error;
  console.error = (...a: unknown[]): void => {
    log.errors.push(a.map(String).join(' ').slice(0, 300));
    origError(...a);
  };
  const game = (window as unknown as { __carnivalScene: AnyScene }).__carnivalScene.game;
  let t = 0;
  // A commercial break waits wall time while the run steps game time by hand (one wall second is about
  // 2.5 game seconds here), so a 40 s break read as a 100 s stall: it is answered at once and logged.
  const sdkWin = window as unknown as { PokiSDK?: { commercialBreak: (b?: () => void) => Promise<void> } };
  if (sdkWin.PokiSDK)
    sdkWin.PokiSDK.commercialBreak = (): Promise<void> => {
      log.events.push({ t: t / 1000, what: 'ad' });
      return Promise.resolve();
    };
  const origInfo = console.info;
  console.info = (...a: unknown[]): void => {
    const line = a.map(String).join(' ');
    if (/^\[(shop|unlock|prize|handover)\]/.test(line))
      log.shopLines.push({ t: t / 1000, line: line.slice(0, 160) });
    origInfo(...a);
  };
  let lastThrow = -1e9;
  let prev: GateTick | null = null;
  const marks = [30, 180];
  const step = (): void => {
    for (let n = 0; n < 20 && t < o.seconds * 1000; n++) {
      const scene = (window as unknown as { __carnivalScene?: AnyScene }).__carnivalScene;
      stepFrames(game, TICK_MS);
      t += TICK_MS;
      const k = observe(scene, t / 1000);
      log.ticks.push(k);
      note(log, prev, k);
      prev = k;
      if (scene && !k.loading && wantsThrow(profile, t, lastThrow) && !paused(profile, t)) {
        lastThrow = t;
        const aim = pickAim(scene, rand, profile.onTarget);
        log.throws++;
        if (aim.onTarget) log.hits++;
        tapAt(scene, aim.x, aim.y, o.touch);
      }
      if (t % 1000 === 0 && scene) traceOf(log, scene, t / 1000);
      for (const m of marks) {
        if (t === m * 1000 && scene) {
          log.counts.push({
            t: m,
            children: scene.children.length,
            textures: scene.textures.getTextureKeys().length,
            targets: k.targets,
          });
        }
      }
    }
    if (t >= o.seconds * 1000) log.done = true;
    else setTimeout(step, 0);
  };
  setTimeout(step, 0);
  return log;
}

/** One trace line: gold, mode, the boss's state and the buy card. */
function traceOf(log: GateLog, scene: AnyScene, t: number): void {
  try {
    const d = scene.debug?.().state() ?? {};
    const boss = d.boss as { state?: string } | null | undefined;
    const ctaHook = (window as unknown as { __ctaDebug?: () => { id: string | null; shown: boolean } })
      .__ctaDebug;
    const c = ctaHook?.();
    log.trace.push({
      t,
      gold: Math.round(Number(d.gold ?? 0)),
      mode: String(d.mode ?? ''),
      boss: boss?.state ?? '-',
      cta: c ? `${c.shown ? 'shown' : 'hidden'}:${c.id ?? '-'}` : 'none',
    });
  } catch {
    /* the scene is between worlds */
  }
}

function pickAim(
  scene: AnyScene,
  rand: () => number,
  onTarget: number,
): { x: number; y: number; onTarget: boolean } {
  const w = scene.scale.width;
  const h = scene.scale.height;
  if (rand() < onTarget) {
    const boss = scene._boss;
    if (boss) {
      const p = boss.weakNow();
      return { x: p.x, y: p.y, onTarget: true };
    }
    const live = (scene._field?.list ?? []).filter((x) => x.alive && x.solid);
    const pick = live[Math.floor(rand() * live.length)];
    if (pick) return { x: pick.x, y: pick.y, onTarget: true };
  }
  return {
    x: w * (PLAY_X[0] + rand() * (PLAY_X[1] - PLAY_X[0])),
    y: h * (PLAY_Y[0] + rand() * (PLAY_Y[1] - PLAY_Y[0])),
    onTarget: false,
  };
}

/** Phase changes as events: a world, a wave, the boss, a launcher, a heart. */
function note(log: GateLog, a: GateTick | null, b: GateTick): void {
  const ev = (what: string, detail?: string): number =>
    log.events.push({ t: b.t, what, ...(detail ? { detail } : {}) });
  if (b.loading) {
    // The world is torn down: a boss still out when it went has ended with it.
    if (a && !a.loading && a.boss) ev('boss-end', a.place);
    return;
  }
  if (!a || a.loading || a.place !== b.place) ev('world', b.place);
  if (a && !a.loading && a.place === b.place) {
    if (b.wave !== a.wave) ev('wave', String(b.wave));
    if (b.boss !== a.boss) ev(b.boss ? 'boss-start' : 'boss-end', b.place);
    if (b.coldOpen !== a.coldOpen) ev(b.coldOpen ? 'coldopen-start' : 'coldopen-end', b.place);
    // A lent launcher is not one of hers (P4): it is not counted.
    if (b.launcher !== a.launcher && b.launcher && !b.lent && !a.lent) ev('launcher', b.launcher);
    if (a.hearts !== null && b.hearts !== null && b.hearts < a.hearts)
      ev('heart-lost', String(b.hearts));
    if (b.locks !== a.locks) ev('lock', String(b.locks));
    if (!!b.lent !== !!a.lent) ev(b.lent ? 'lend-start' : 'lend-end', b.place);
    if (b.bossHp !== undefined && b.bossHp <= 0 && (a.bossHp ?? 1) > 0) ev('boss-beaten', b.place);
  } else if (b.launcher) ev('launcher', b.launcher);
}
