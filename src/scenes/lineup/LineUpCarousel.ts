/**
 * The Line-Up's carousel: the cards near the middle, swiped by a finger (a drag moves them, a flick
 * carries on a card or two, a release settles on the nearest), moved by the arrows, and a card
 * tapped is brought to the middle. Only the cards within `SHOWN_SPAN` of the middle exist; the one in
 * the middle asks for its big picture.
 */

import type Phaser from 'phaser';

import { isTap } from '../../ui/swipe/swipeScroll';
import type { LineUpArt } from './lineUpArt';
import { INTRO, introK, introPose } from './lineUpIntro';
import { LineUpCard } from './LineUpCard';
import { cardAt, cardPose, shownCards, snapTarget, type LineUpLayout } from './lineUpLayout';
import type { LineUpState } from './lineUpState';

/** How quickly the cards glide to where they are going (ms to cover most of the way). */
const GLIDE_MS = 90;
/** How far past either end a drag may stretch, in cards. */
const STRETCH = 0.35;
const SPEED_SMOOTH = 0.35;

export class LineUpCarousel {
  private readonly _cards = new Map<number, LineUpCard>();
  private _pos: number;
  private _target: number;
  private _drag: { x0: number; y0: number; pos0: number; lastX: number; at: number } | null = null;
  private _speed = 0;
  private _centre = -1;
  private _intro: { from: { x: number; y: number }; t: number } | null = null;
  /** Runs when a new card settles in the middle. */
  onCentre: (index: number) => void = () => undefined;
  /** Runs when the card already in the middle is tapped. */
  onTapMiddle: (index: number) => void = () => undefined;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _l: LineUpLayout,
    private _s: LineUpState,
    private readonly _art: LineUpArt,
    start: number,
  ) {
    this._pos = this._target = start;
    this._input();
    this._sync(true);
  }

  /** The card in the middle now. */
  get centre(): number {
    return this._centre;
  }

  /** The card `index`'s card object, if it is built (the opening and a sparkle read it). */
  card(index: number): LineUpCard | undefined {
    return this._cards.get(index);
  }

  /** The opening: the cards burst out of the point `from` (the pip that was held). */
  playIntro(from: { x: number; y: number }): void {
    this._intro = { from, t: 0 };
    this._sync(false);
  }

  /** Glides to card `index`. */
  goTo(index: number): void {
    this._target = Math.max(0, Math.min(this._s.entries.length - 1, index));
    this._speed = 0;
  }

  /** The state changed (a launcher put in her hands, one won): every card is built again. */
  refresh(s: LineUpState): void {
    this._s = s;
    for (const c of this._cards.values()) c.destroy();
    this._cards.clear();
    this._centre = -1;
    this._sync(true);
  }

  private _input(): void {
    const sw = this._l.swipe;
    const inside = (p: Phaser.Input.Pointer): boolean =>
      p.worldY >= sw.y && p.worldY <= sw.y + sw.height;
    const input = this._scene.input;
    input.on('pointerdown', (p: Phaser.Input.Pointer, over: unknown[]) => {
      if (!inside(p) || over.length > 0) return;
      this._speed = 0;
      this._drag = { x0: p.worldX, y0: p.worldY, pos0: this._pos, lastX: p.worldX, at: p.time };
    });
    input.on('pointermove', (p: Phaser.Input.Pointer) => {
      const d = this._drag;
      if (!d || !p.isDown) return;
      const dt = Math.max(1, p.time - d.at);
      const v = -(p.worldX - d.lastX) / this._l.step1 / dt;
      this._speed = this._speed * SPEED_SMOOTH + v * (1 - SPEED_SMOOTH);
      d.lastX = p.worldX;
      d.at = p.time;
      const n = this._s.entries.length;
      const raw = d.pos0 - (p.worldX - d.x0) / this._l.step1;
      this._pos = this._target = Math.max(-STRETCH, Math.min(n - 1 + STRETCH, raw));
    });
    const up = (p: Phaser.Input.Pointer): void => {
      const d = this._drag;
      this._drag = null;
      if (!d) return;
      const n = this._s.entries.length;
      if (isTap(p.worldX - d.x0, p.worldY - d.y0)) {
        const i = cardAt(this._l, this._pos, n, p.worldX);
        if (i < 0) return;
        if (i === this._centre) this.onTapMiddle(i);
        else this.goTo(i);
        return;
      }
      this._target = snapTarget(this._pos, this._speed, n);
      this._speed = 0;
    };
    input.on('pointerup', up);
    input.on('pointerupoutside', up);
  }

  /** One frame: the cards glide and turn. */
  update(dtMs: number): void {
    if (this._intro) {
      this._intro.t += dtMs;
      if (this._intro.t >= INTRO.doneMs) this._intro = null;
    }
    if (!this._drag) this._pos += (this._target - this._pos) * Math.min(1, dtMs / GLIDE_MS);
    if (Math.abs(this._target - this._pos) < 0.002) this._pos = this._target;
    this._sync(false);
    this._cards.get(this._centre)?.spin(dtMs);
  }

  private _sync(force: boolean): void {
    const n = this._s.entries.length;
    const want = new Set(shownCards(this._pos, n));
    for (const [i, c] of this._cards)
      if (!want.has(i)) {
        c.destroy();
        this._cards.delete(i);
      }
    const centre = Math.max(0, Math.min(n - 1, Math.round(this._pos)));
    const settled = !this._drag && Math.abs(this._target - this._pos) < 0.08;
    for (const i of want) {
      const e = this._s.entries[i];
      if (!e) continue;
      let c = this._cards.get(i);
      if (!c) {
        c = new LineUpCard(this._scene, i, e);
        this._cards.set(i, c);
      }
      const big = i === centre;
      if (force || c.stale(big)) c.build(e, big);
      const pose = cardPose(this._l, i - this._pos);
      const o = this._intro;
      c.place(o ? introPose(pose, o.from, introK(o.t, i - this._pos)) : pose, this._l.size);
    }
    if (force) this._askArt(centre, [...want]);
    if (centre !== this._centre && (settled || force)) {
      this._centre = centre;
      this._askArt(centre, [...want]);
      this.onCentre(centre);
    }
  }

  private _askArt(centre: number, shown: number[]): void {
    const ids = shown.map((i) => this._s.entries[i]?.id).filter((x): x is string => !!x);
    const mid = this._s.entries[centre];
    // A locked card shows only its shape: the small picture is enough.
    const big = mid && mid.state !== 'locked' ? mid.id : null;
    this._art.want(ids, big, () => this._sync(false));
  }

  destroy(): void {
    for (const c of this._cards.values()) c.destroy();
    this._cards.clear();
  }
}
