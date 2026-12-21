/**
 * Dev-only robot for the Colour-In Tour (`window.__restoreRobot`, lane 14). It plays the REAL scene
 * with mouse events on the canvas, as a model player of `restoreSim.data.ts` (notice and hop delays,
 * the real water), steps the game by hand so a throttled tab cannot skew it, and logs the marks of
 * docs/FINAL_STRATEGY.md 3.3 so they can be set beside the sim's:
 *
 *   __restoreRobot.play('quick', 'busLeaves')   // a promise of the marks, seconds from the first input
 *   __restoreRobot.marks()                       // the marks so far (poll while a long play runs)
 */

import type Phaser from 'phaser';

import { SIM_PLAYERS, SIM_STEP_MS, type SimPlayer } from '../scenes/restore/restoreSim.data';
import type { RestoreKit } from '../scenes/restore/restoreKit';
import type { RestoreScene } from '../scenes/RestoreScene';
import { RESTORE_SCENE } from '../scenes/restore/restoreRouting';
import { stepGame } from './stepper';

/** The marks the robot logs, seconds from its first input (null: not reached). */
export interface RobotMarks {
  firstColourS: number | null;
  firstBackS: number | null;
  padlockS: (number | null)[];
  leaderBackS: number | null;
  busLeavesS: number | null;
  /** The next place's first playable frame (a new scene with the next place's id). */
  nextPlayableS: number | null;
  placeId: string;
  elapsedS: number;
  done: boolean;
}

export interface RestoreRobot {
  play(player?: SimPlayer['name'], until?: keyof RobotMarks, maxS?: number): Promise<RobotMarks>;
  marks(): RobotMarks;
}

interface Affine {
  readonly ax: number;
  readonly bx: number;
  readonly ay: number;
  readonly by: number;
}

/** Yield to the browser every this many steps so a long play does not freeze the page. */
const YIELD_EVERY = 20;
/** Where the pointer waits when there is nothing to do: this share of the view across and down. */
const PARK_SHARE = { x: 0.08, y: 0.1 } as const;
/** The probes that fit the game-to-page mapping: shares of the canvas. */
const PROBES = [
  { x: 0.25, y: 0.3 },
  { x: 0.75, y: 0.7 },
] as const;
const FRAME_MS = 17;

const freshMarks = (): RobotMarks => ({
  firstColourS: null,
  firstBackS: null,
  padlockS: [],
  leaderBackS: null,
  busLeavesS: null,
  nextPlayableS: null,
  placeId: '',
  elapsedS: 0,
  done: false,
});

/** Builds the robot over the running game. */
export function installRestoreRobot(game: Phaser.Game): RestoreRobot {
  let marks = freshMarks();
  const scene = (): RestoreScene | null =>
    game.scene.isActive(RESTORE_SCENE)
      ? (game.scene.getScene(RESTORE_SCENE) as RestoreScene)
      : null;
  const kitOf = (s: RestoreScene | null): RestoreKit | null =>
    (s as unknown as { _kit: RestoreKit | null } | null)?._kit ?? null;
  const canvas = game.canvas;

  const fire = (
    type: 'mousemove' | 'mousedown' | 'mouseup' | 'mouseover',
    x: number,
    y: number,
  ): void => {
    canvas.dispatchEvent(
      new MouseEvent(type, {
        clientX: x,
        clientY: y,
        bubbles: true,
        button: 0,
        buttons: type === 'mouseup' ? 0 : 1,
      }),
    );
  };
  const frame = (ms = FRAME_MS): void => stepGame(game, ms);

  /** Fits page = a * world + b by moving the mouse to two probes and reading where the game's own input manager puts it. */
  const calibrate = (kit: RestoreKit): Affine => {
    const r = canvas.getBoundingClientRect();
    // The real mouse may have left the page: tell Phaser it is over the game again.
    fire('mouseover', r.left + r.width / 2, r.top + r.height / 2);
    const seen = PROBES.map((p) => {
      const cx = r.left + r.width * p.x;
      const cy = r.top + r.height * p.y;
      fire('mousemove', cx, cy);
      frame();
      const ptr = kit.input.getPointer();
      return { cx, cy, wx: ptr.x, wy: ptr.y };
    });
    const [a, b] = seen;
    if (!a || !b) return { ax: 1, bx: 0, ay: 1, by: 0 };
    const ax = (b.cx - a.cx) / (b.wx - a.wx);
    const ay = (b.cy - a.cy) / (b.wy - a.wy);
    return { ax, bx: a.cx - ax * a.wx, ay, by: a.cy - ay * a.wy };
  };

  const play = async (
    name: SimPlayer['name'] = 'quick',
    until: keyof RobotMarks = 'nextPlayableS',
    maxS = 400,
  ): Promise<RobotMarks> => {
    marks = freshMarks();
    const player = SIM_PLAYERS[name];
    let s = scene();
    let kit = kitOf(s);
    if (!s || !kit) throw new Error('no Colour-In Tour is running (open the game with ?restore=1)');
    const map = calibrate(kit);
    const startPlace = kit.ctx.run.placeId;
    marks.placeId = startPlace;
    const toPage = (wx: number, wy: number): { x: number; y: number } => ({
      x: map.ax * wx + map.bx,
      y: map.ay * wy + map.by,
    });
    const park = (): { x: number; y: number } => {
      const r = canvas.getBoundingClientRect();
      return { x: r.left + r.width * PARK_SHARE.x, y: r.top + r.height * PARK_SHARE.y };
    };
    let t = 0;
    let focus = '';
    let readyAt = Number.POSITIVE_INFINITY;
    let lastFinishAt = Number.NEGATIVE_INFINITY;
    const seenAt = new Map<string, number>();
    let lastPress = -1e9;
    let steps = 0;
    let prevBack = 0;
    const cover0 = kit.ports.wash.coverage();
    while (t / 1000 < maxS) {
      const run = kit.ctx.run;
      if (run.placeId !== startPlace && marks.nextPlayableS === null) {
        marks.nextPlayableS = t / 1000;
        marks.done = true;
        break;
      }
      const members = kit.ports.cast.members;
      const faded = members.find((m) => m.state === 'faded' || m.state === 'soaking');
      let key = '';
      let at = park();
      let press = false;
      if (faded) {
        key = `m${faded.seat}`;
        at = toPage(faded.x, faded.y);
      } else if (run.leader === 'open' || run.leader === 'soaking') {
        key = 'leader';
        const b = kit.ports.leader.cageBox();
        at = toPage(b.x + b.width / 2, b.y + b.height / 2);
      } else if (run.bus === 'boarding' && player.pressesBus) {
        key = 'bus';
        at = toPage(kit.ctx.scene.cameras.main.midPoint.x, kit.ctx.scene.cameras.main.midPoint.y);
        press = true;
      }
      if (key && !seenAt.has(key)) seenAt.set(key, t);
      if (key !== focus) {
        focus = key;
        readyAt = key
          ? Math.max(
              lastFinishAt + player.hopS * 1000,
              (seenAt.get(key) ?? t) + player.noticeS * 1000,
            )
          : Infinity;
      }
      const ready = key !== '' && t >= readyAt;
      const dest = ready ? at : park();
      fire('mousemove', dest.x, dest.y);
      if (ready && press && t - lastPress > 300) {
        lastPress = t;
        fire('mousedown', dest.x, dest.y);
        fire('mouseup', dest.x, dest.y);
      }
      frame(SIM_STEP_MS);
      t += SIM_STEP_MS;
      steps++;
      s = scene();
      kit = kitOf(s) ?? kit;
      const now = t / 1000;
      const state = s ? kit.ctx.run : run;
      if (marks.firstColourS === null && kit.ports.wash.coverage() > cover0 + 1e-4)
        marks.firstColourS = now;
      const back = kit.ports.cast.backCount();
      if (back > prevBack) lastFinishAt = t;
      prevBack = back;
      if (back > 0 && marks.firstBackS === null) marks.firstBackS = now;
      while (marks.padlockS.length < state.padlocks && marks.padlockS.length < 3)
        marks.padlockS.push(now);
      if (state.leader === 'back' && marks.leaderBackS === null) {
        marks.leaderBackS = now;
        lastFinishAt = t;
      }
      if (state.bus === 'leaving' && marks.busLeavesS === null) marks.busLeavesS = now;
      marks.elapsedS = now;
      if (
        marks[until] !== null &&
        marks[until] !== undefined &&
        until !== 'padlockS' &&
        until !== 'done'
      )
        break;
      if (steps % YIELD_EVERY === 0) await new Promise((r) => setTimeout(r, 0));
    }
    marks.done = true;
    return marks;
  };

  return { play, marks: () => marks };
}
