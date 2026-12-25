/**
 * Dev only (loaded by hand from a headless check, never imported by the game): steps the Carnival on a
 * hand clock and plays it simply (a throw at the nearest live target, or the villain's weak point, every
 * `everyMs`), so the chest package's frames can be shot at exact moments (`window.__chestDrive`).
 */

import type Phaser from 'phaser';

interface LoopLike {
  time: number;
  callback: (time: number, delta: number) => void;
  sleep(): void;
  step(time: number): void;
}
interface Live {
  game: Phaser.Game;
  cameras: Phaser.Cameras.Scene2D.CameraManager;
  scale: Phaser.Scale.ScaleManager;
  _field?: { list: { alive: boolean; x: number; y: number }[] };
  _boss?: { state: string; weakNow(): { x: number; y: number } } | null;
  _cage?: { final: boolean; target(): { x: number; y: number } | null } | null;
}

const FRAME_MS = 1000 / 60;
let clock = 0;
let draw: LoopLike['callback'] | null = null;
let sinceThrow = 0;

const scene = (): Live => (window as unknown as { __carnivalScene: Live }).__carnivalScene;

/** Advances `ms` of game time, drawing the last frame. */
function step(ms: number): void {
  if (!scene()) return;
  const game = scene().game;
  const loop = game.loop as unknown as LoopLike;
  if (!draw) {
    loop.sleep();
    clock = loop.time + 100;
    draw = loop.callback;
  }
  const head = (game as unknown as { headlessStep(t: number, d: number): void }).headlessStep.bind(
    game,
  );
  const n = Math.max(1, Math.round(ms / FRAME_MS));
  for (let i = 0; i < n; i++) {
    clock += FRAME_MS;
    loop.callback = i === n - 1 ? draw : head;
    loop.step(clock);
  }
}

/** A press and release at world point (wx, wy). */
function tap(wx: number, wy: number, touch: boolean): void {
  const s = scene();
  const canvas = s.game.canvas;
  const rect = canvas.getBoundingClientRect();
  const m = (
    s.cameras.main as unknown as {
      matrix: { transformPoint(x: number, y: number, o: object): { x: number; y: number } };
    }
  ).matrix;
  const p = m.transformPoint(wx, wy, { x: 0, y: 0 });
  const cx = rect.left + (p.x / s.scale.width) * rect.width;
  const cy = rect.top + (p.y / s.scale.height) * rect.height;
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
    return;
  }
  const o = { bubbles: true, cancelable: true, clientX: cx, clientY: cy, button: 0, view: window };
  canvas.dispatchEvent(new MouseEvent('mousemove', o));
  canvas.dispatchEvent(new MouseEvent('mousedown', { ...o, buttons: 1 }));
  window.dispatchEvent(new MouseEvent('mouseup', o));
}

/** Plays `ms` of game time, throwing every `everyMs` at the nearest target (none when `everyMs` is 0). */
function play(ms: number, everyMs: number, touch: boolean): void {
  for (let t = 0; t < ms; t += 100) {
    step(100);
    sinceThrow += 100;
    if (!scene()) continue;
    if (!everyMs || sinceThrow < everyMs) continue;
    const s = scene();
    const boss = s._boss;
    const cage = s._cage?.final ? s._cage.target() : null;
    const live = s._field?.list.find((x) => x.alive);
    const at =
      cage ??
      (boss && boss.state === 'fight' ? boss.weakNow() : live ? { x: live.x, y: live.y } : null);
    if (!at) continue;
    sinceThrow = 0;
    tap(at.x, at.y, touch);
  }
}

(window as unknown as { __chestDrive: unknown }).__chestDrive = { step, tap, play };
