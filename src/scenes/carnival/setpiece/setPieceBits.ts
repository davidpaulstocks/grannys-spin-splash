/** The small, separate jobs of the set-piece stage: a swing's rope, a shield's fall, a landing's thump. */

import Phaser from 'phaser';

import { view } from '../../../utils/view';
import type { Bounds } from '../behaviours';
import type { CarnivalTarget } from '../CarnivalTarget';
import type { FlairHost, ParadeTally } from './PieceFlair';
import type { SetPiece } from './setPieceRules';
import { beatOf, swingGeom } from './setPieceMotion';
import { sfxClink, sfxThump } from './setPieceSound';
import { SWING_ROPE } from './swingRope.data';
import type { SwingRope } from './SwingRope';

const ROPE_COLOUR = 0x6b4a2e;
const ROPE_W = 5;
const THUMP_MIN_SHOW = 0.5;

/** What the stage keeps about one thing on the wall. */
export interface Track {
  readonly t: CarnivalTarget;
  readonly piece: SetPiece | null;
  readonly kind: 'piece' | 'balloon' | 'pinata';
  readonly nominal: number;
  readonly cue: Phaser.GameObjects.Image;
  rope: SwingRope | null;
  /** The old single line, only when the rope art is off. */
  line: Phaser.GameObjects.Graphics | null;
  shield: Phaser.GameObjects.Image | null;
  readonly tally: ParadeTally | null;
  cueOn: boolean;
  beat: number;
  glitter: number;
  done: boolean;
}

export function drawRope(k: Track, b: Bounds): void {
  k.rope?.clear();
  const g = k.line;
  g?.clear();
  const t = k.t;
  if ((t.m.show ?? 1) <= 0) return;
  const geo = swingGeom(t.m, b, k.nominal);
  const topY = Math.min(geo.py, b.top - 10);
  if (SWING_ROPE.on && k.rope) {
    k.rope.draw(geo.px, topY, t.x, t.y, t.size);
    return;
  }
  if (!g) return;
  g.lineStyle(ROPE_W, k.piece?.extras.rope ?? ROPE_COLOUR, 1);
  g.beginPath();
  g.moveTo(geo.px, topY);
  g.lineTo(t.x, t.y - t.size * 0.42);
  g.strokePath();
}

export function updateShield(scene: Phaser.Scene, k: Track): void {
  const s = k.shield;
  if (!s) return;
  const t = k.t;
  if (t.shield <= 0) {
    scene.tweens.add({
      targets: s,
      y: s.y + 160,
      x: s.x + t.m.dir * 120,
      angle: 220,
      alpha: 0,
      duration: 520,
      onComplete: () => s.destroy(),
    });
    sfxClink();
    k.shield = null;
    return;
  }
  s.setPosition(t.x - (t.m.vx >= 0 ? -1 : 1) * t.size * 0.3, t.y + t.size * 0.05);
  s.setFlipX(t.m.vx < 0);
}

export function thump(host: FlairHost, k: Track, b: Bounds): void {
  const t = k.t;
  const n = beatOf(t.def.behaviour as 'hop' | 'drop' | 'sidestep', t.m, b, k.nominal);
  if (n <= k.beat) return;
  k.beat = n;
  if ((t.m.show ?? 1) < THUMP_MIN_SHOW) return;
  const fx = host.fx();
  sfxThump(
    Math.min(1, k.nominal / 340),
    Math.max(-1, Math.min(1, ((t.x - view.left) / view.width) * 2 - 1)),
  );
  fx.splash(t.x, t.y + t.size * 0.4, 5, 0.8);
  if (k.nominal >= 240) fx.kick(false);
}
