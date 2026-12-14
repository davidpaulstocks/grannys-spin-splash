/**
 * The ring each musician on stage wears, which shows its gesture and its progress. Held: a plain
 * ring that fills clockwise with the charge and turns thick gold at full speed. Tapped: the same
 * with four notches at the quarter points and two curved impact strokes above it that flash on
 * every beat, and on the instrument being aimed at a thin second
 * ring that closes onto it once a beat, so the moment to tap can be seen. Swept: two arcs with
 * gaps at left and right, like quotation marks, and a chevron either side pointing in until it is
 * at full speed. Once more than half the band is at full speed the ones still missing pulse in
 * Mint Green. Each ring is a render texture redrawn only when its look changes; moving and
 * pulsing are done by position, scale and alpha on pictures.
 */

import type Phaser from 'phaser';

import { RENDER_SCALE } from '../../config';
import { MAX_SPINNER_SPEED } from '../../entities/spinner/spinner.data';
import type { Spinner } from '../../entities/spinner/Spinner';
import { SpinnerState } from '../../entities/spinner/spinner.types';
import { strokeArc } from '../../utils/cheapShapes';
import { BAKED_SCALE, bakeGraphics } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { hintsMissing } from '../game/lightShowRules';
import type { Gesture } from './gestures';
import {
  MARK_REST_ALPHA,
  MARK_SWELL,
  NOTCH_ANGLES,
  arcsFor,
  fillPieces,
  markFlash,
} from './ringShape';
import { IMPACT_MARK_KEY, MARK_RISE, ensureStrikeTextures } from './StrikeFx';

const DEPTH = 6;
/** The ring sits this far outside the instrument; the texture reaches this far beyond that for chevrons and notches. */
const PAD = 8;
const REACH = 40;
/** A neat outline round the instrument: about 6 px at full speed, thinner while it fills. */
const STROKE = { empty: 4, filling: 5, full: 6, outline: 4 } as const;
const EMPTY_ALPHA = 0.3;
const FILL_STEPS = 16;
const NOTCH = { half: 9, width: 4 } as const;
const CHEVRON = { gap: 16, size: 9, width: 4 } as const;
const COLOUR_BY_STATE: Readonly<Partial<Record<SpinnerState, number>>> = {
  [SpinnerState.SLOW]: COLOUR.heatOrange,
  [SpinnerState.MEDIUM]: COLOUR.waterBlue,
  [SpinnerState.FULL]: COLOUR.sunnyGold,
};
/** The second ring that closes on the aimed tap instrument: how far out it starts (x the ring), and the pulsing hint ring. */
const BEAT = { key: 'show-ring-beat', unit: 64, startGrowth: 0.35, stroke: 3 } as const;
const HINT = {
  key: 'show-ring-hint',
  unit: 64,
  stroke: 5,
  gap: 8,
  breathe: 5,
  periodMs: 520,
  alpha: 0.9,
} as const;
/** How near the hand must be to count as aiming at a musician, in radii, plus a margin. */
const AIM_RADII = 1.5;
const AIM_MARGIN = 30;

interface Entry {
  readonly texture: Phaser.GameObjects.RenderTexture;
  readonly hint: Phaser.GameObjects.Image;
  /** The tap mark over a struck instrument's ring, flashing on the beat. */
  readonly mark: Phaser.GameObjects.Image;
  look: string;
}

export interface ShowRingsDeps {
  readonly scene: Phaser.Scene;
  readonly spinners: () => readonly Spinner[];
  readonly gestureOf: (spinner: Spinner) => Gesture;
}

export class ShowRings {
  private readonly _entries = new Map<Spinner, Entry>();
  private readonly _pen: Phaser.GameObjects.Graphics;
  private readonly _beat: Phaser.GameObjects.Image;

  constructor(private readonly _d: ShowRingsDeps) {
    const scene = _d.scene;
    ensureStrikeTextures(scene);
    this._pen = scene.make.graphics({ x: 0, y: 0 }, false);
    bakeGraphics(scene, BEAT.key, BEAT.unit + 4, (g) => {
      g.lineStyle(BEAT.stroke + 3, COLOUR.ink, 1);
      g.strokeCircle(0, 0, BEAT.unit);
      g.lineStyle(BEAT.stroke, COLOUR.cloud, 1);
      g.strokeCircle(0, 0, BEAT.unit);
    });
    bakeGraphics(scene, HINT.key, HINT.unit + HINT.stroke, (g) => {
      g.lineStyle(HINT.stroke, COLOUR.mintGreen, 1);
      g.strokeCircle(0, 0, HINT.unit);
    });
    this._beat = scene.add
      .image(0, 0, BEAT.key)
      .setDepth(DEPTH + 1)
      .setVisible(false);
  }

  /** One frame. `beatPhase` is where the music is in its beat (0 to 1); `hand` is where the aim is, if it has moved. */
  update(time: number, beatPhase: number, hand: { x: number; y: number } | null): void {
    const band = this._d.spinners();
    for (const [spinner, entry] of this._entries) {
      if (spinner.active && band.includes(spinner)) continue;
      entry.texture.destroy();
      entry.hint.destroy();
      entry.mark.destroy();
      this._entries.delete(spinner);
    }
    const full = band.filter((s) => s.playingState === SpinnerState.FULL).length;
    const hint = hintsMissing(full, band.length);
    const breath = (Math.sin((time / HINT.periodMs) * Math.PI * 2) + 1) / 2;
    let aimedTap: Spinner | null = null;
    for (const spinner of band) {
      const gesture = this._d.gestureOf(spinner);
      const entry = this._entry(spinner);
      entry.texture.setPosition(spinner.x, spinner.y);
      this._redrawIfChanged(spinner, gesture, entry);
      const r = spinner.def.r * spinner.scaleX;
      const atFull = spinner.playingState === SpinnerState.FULL;
      entry.hint
        .setVisible(hint && !atFull)
        .setPosition(spinner.x, spinner.y)
        .setAlpha(HINT.alpha)
        .setScale((r + PAD + HINT.gap + breath * HINT.breathe) / HINT.unit);
      const tapped = gesture === 'tap';
      const flash = markFlash(beatPhase);
      entry.mark
        .setVisible(tapped)
        .setPosition(spinner.x, spinner.y - r - PAD - MARK_RISE)
        .setAlpha(MARK_REST_ALPHA + (1 - MARK_REST_ALPHA) * flash)
        .setScale(BAKED_SCALE * (1 + MARK_SWELL * flash));
      const near = hand ? Math.hypot(hand.x - spinner.x, hand.y - spinner.y) : Infinity;
      if (gesture === 'tap' && near < r * AIM_RADII + AIM_MARGIN) aimedTap = spinner;
    }
    this._beat.setVisible(aimedTap !== null);
    if (aimedTap) {
      const r = aimedTap.def.r * aimedTap.scaleX + PAD;
      const grow = 1 + BEAT.startGrowth * (1 - beatPhase);
      this._beat.setPosition(aimedTap.x, aimedTap.y).setScale((r * grow) / BEAT.unit);
    }
  }

  /** Takes the rings off the scene. */
  destroy(): void {
    for (const entry of this._entries.values()) {
      entry.texture.destroy();
      entry.hint.destroy();
      entry.mark.destroy();
    }
    this._entries.clear();
    this._beat.destroy();
    this._pen.destroy();
  }

  private _entry(spinner: Spinner): Entry {
    const existing = this._entries.get(spinner);
    if (existing) return existing;
    const half = spinner.def.r * spinner.scaleX + PAD + REACH;
    const size = Math.ceil(half * 2 * RENDER_SCALE);
    const texture = this._d.scene.add
      .renderTexture(spinner.x, spinner.y, size, size)
      .setScale(BAKED_SCALE)
      .setDepth(DEPTH);
    const hint = this._d.scene.add.image(0, 0, HINT.key).setDepth(DEPTH).setVisible(false);
    const mark = this._d.scene.add
      .image(0, 0, IMPACT_MARK_KEY)
      .setScale(BAKED_SCALE)
      .setDepth(DEPTH + 1)
      .setVisible(false);
    const entry: Entry = { texture, hint, mark, look: '' };
    this._entries.set(spinner, entry);
    return entry;
  }

  private _redrawIfChanged(spinner: Spinner, gesture: Gesture, entry: Entry): void {
    const share = Math.min(1, spinner.playingSpeed / MAX_SPINNER_SPEED);
    const state = spinner.playingState;
    const step = state === SpinnerState.FULL ? FILL_STEPS : Math.floor(share * FILL_STEPS);
    const look = `${gesture}|${state}|${step}`;
    if (look === entry.look) return;
    entry.look = look;
    const r = spinner.def.r * spinner.scaleX + PAD;
    const size = entry.texture.width;
    const g = this._pen;
    g.clear();
    g.translateCanvas(size / 2, size / 2);
    g.scaleCanvas(RENDER_SCALE, RENDER_SCALE);
    this._drawRing(g, gesture, r, state, step / FILL_STEPS);
    entry.texture.clear();
    entry.texture.draw(g, 0, 0);
  }

  private _drawRing(
    g: Phaser.GameObjects.Graphics,
    gesture: Gesture,
    r: number,
    state: SpinnerState,
    share: number,
  ): void {
    const full = state === SpinnerState.FULL;
    const arcs = arcsFor(gesture);
    const stroke = (
      colour: number,
      width: number,
      alpha: number,
      from: number,
      to: number,
    ): void => {
      g.lineStyle(width, colour, alpha);
      strokeArc(g, 0, 0, r, from, to);
    };
    if (full) {
      for (const arc of arcs) stroke(COLOUR.ink, STROKE.full + STROKE.outline, 1, arc.from, arc.to);
      for (const arc of arcs) stroke(COLOUR.sunnyGold, STROKE.full, 1, arc.from, arc.to);
    } else {
      for (const arc of arcs) stroke(COLOUR.ink, STROKE.empty, EMPTY_ALPHA, arc.from, arc.to);
      const colour = COLOUR_BY_STATE[state] ?? COLOUR.heatOrange;
      for (const piece of fillPieces(arcs, share)) {
        stroke(colour, STROKE.filling, 1, piece.from, piece.to);
      }
    }
    if (gesture === 'tap') this._notches(g, r, full);
    if (gesture === 'sweep' && !full) this._chevrons(g, r);
  }

  /** Four short ticks across the ring at its quarter points: this one is tapped. */
  private _notches(g: Phaser.GameObjects.Graphics, r: number, full: boolean): void {
    g.lineStyle(NOTCH.width, COLOUR.ink, 1);
    for (const angle of NOTCH_ANGLES) {
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      g.beginPath();
      g.moveTo(c * (r - NOTCH.half), s * (r - NOTCH.half));
      g.lineTo(c * (r + NOTCH.half + (full ? 3 : 0)), s * (r + NOTCH.half + (full ? 3 : 0)));
      g.strokePath();
    }
  }

  /** A short chevron either side of a swept musician, pointing in. */
  private _chevrons(g: Phaser.GameObjects.Graphics, r: number): void {
    for (const side of [-1, 1]) {
      const x = side * (r + CHEVRON.gap);
      const pts = [
        { x: x - side * CHEVRON.size, y: -CHEVRON.size },
        { x, y: 0 },
        { x: x - side * CHEVRON.size, y: CHEVRON.size },
      ];
      for (const [width, colour] of [
        [CHEVRON.width + 4, COLOUR.ink],
        [CHEVRON.width, COLOUR.waterBlue],
      ] as const) {
        g.lineStyle(width, colour, 1);
        g.beginPath();
        pts.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
        g.strokePath();
      }
    }
  }
}
