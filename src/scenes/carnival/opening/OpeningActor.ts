/**
 * The pictures of the villain from second 0: the place's villain (the boss fight's own poses, small), the
 * caged singer he carries and swings into the corner, the three padlocks that clank onto the corner's pip
 * places, and the speed lines of his wave. Plain images only (the lines are baked once); nothing per frame
 * is traced. Where things go is decided by `OpeningStory`.
 */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { CAGE_PICTURES } from '../../show/cageArt';
import { bossRowFor } from '../bosses/placeBossRules';
import { leaderKey, targetKey } from '../carnivalLoad';
import { fitHeight, lockKey } from '../purpose/padlockPip';
import { targetDef } from '../targets.data';
import { ACTOR, OPENING_DEPTH } from './opening.data';

export type Look = 'laugh' | 'cross' | 'shaken';
const LINE_KEY = 'opening_speed_line';

export class OpeningActor {
  readonly body: Phaser.GameObjects.Image | null;
  private readonly _looks: Readonly<Record<Look, string>>;
  private readonly _cage: { img: Phaser.GameObjects.Image; k: number; singer: boolean }[] = [];
  readonly locks: Phaser.GameObjects.Image[] = [];
  readonly lines: Phaser.GameObjects.Image[] = [];
  private _look: Look = 'laugh';

  constructor(
    _scene: Phaser.Scene,
    placeId: string,
    round: number,
    /** His height on screen at scale 1, and the corner cage's height. */
    readonly height: number,
    private readonly _cageH: number,
    lockPx: number,
  ) {
    const def = targetDef(bossRowFor(placeId, round).defId);
    const has = (k: string | undefined): k is string => !!k && _scene.textures.exists(k);
    const idle = def.poses?.idle ?? targetKey(def.art);
    const pick = (...keys: (string | undefined)[]): string => keys.find(has) ?? idle;
    this._looks = {
      laugh: pick(def.poses?.laugh, def.poses?.windup),
      cross: pick(def.poses?.windup, def.poses?.laugh),
      shaken: pick(def.poses?.hurt, def.hurt),
    };
    this.body = has(idle)
      ? _scene.add.image(0, 0, this._looks.laugh).setDepth(OPENING_DEPTH.actor).setVisible(false)
      : null;
    if (this.body) fitHeight(this.body, height);
    const [back, front] = CAGE_PICTURES;
    const singer = leaderKey(placeId);
    const parts: { key: string; k: number; singer: boolean }[] = [];
    if (back && has(back.key)) parts.push({ key: back.key, k: 1, singer: false });
    if (has(singer)) parts.push({ key: singer, k: 0.6, singer: true });
    if (front && has(front.key)) parts.push({ key: front.key, k: 1, singer: false });
    parts.forEach((p, i) => {
      const img = _scene.add
        .image(0, 0, p.key)
        .setDepth(OPENING_DEPTH.cage + i * 0.01)
        .setVisible(false);
      if (p.singer) img.setOrigin(0.5, 0.85);
      this._cage.push({ img, k: p.k, singer: p.singer });
    });
    for (let i = 0; i < 3; i++) {
      const l = _scene.add.image(0, 0, lockKey(_scene, false)).setDepth(OPENING_DEPTH.locks);
      fitHeight(l, lockPx);
      this.locks.push(l.setVisible(false));
    }
    bakeGraphics(_scene, LINE_KEY, ACTOR.lineLenPx / 2 + 4, (g) => {
      const h = ACTOR.lineLenPx / 2;
      g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-h - 2, -5, h * 2 + 4, 10, 5);
      g.fillStyle(COLOUR.cloud, 1).fillRoundedRect(-h, -3, h * 2, 6, 3);
    });
    for (let i = 0; i < ACTOR.lines; i++)
      this.lines.push(
        _scene.add.image(0, 0, LINE_KEY).setDepth(OPENING_DEPTH.actor).setVisible(false),
      );
  }

  get ready(): boolean {
    return this.body !== null;
  }

  /** Puts him at (x, y), turned `rot`, at `scale` (and a vertical `squashY` for his flap), in `look`. */
  place(
    x: number,
    y: number,
    rot: number,
    scale: number,
    squashY: number,
    look: Look,
    alpha = 1,
  ): void {
    const b = this.body;
    if (!b) return;
    if (look !== this._look) {
      this._look = look;
      b.setTexture(this._looks[look]);
    }
    const base = this.height / Math.max(1, b.height);
    b.setVisible(alpha > 0)
      .setPosition(x, y)
      .setRotation(rot)
      .setAlpha(alpha)
      .setScale(base * scale, base * scale * squashY);
  }

  hide(): void {
    this.body?.setVisible(false);
  }

  /** The caged singer centred at (x, y), `size` times the corner cage's height, squashed to `squashY`; `tremble` px shakes the singer. */
  cage(x: number, y: number, size: number, squashY: number, rot: number, tremble = 0): void {
    const h = this._cageH * size;
    for (const c of this._cage) {
      const s = (h * c.k) / Math.max(1, c.img.height);
      const dy = c.singer ? h * 0.36 * squashY : 0;
      c.img
        .setVisible(true)
        .setPosition(x + (c.singer ? tremble : 0), y + dy)
        .setRotation(rot)
        .setScale(s * (2 - squashY), s * squashY);
    }
  }

  hideCage(): void {
    for (const c of this._cage) c.img.setVisible(false);
  }

  destroy(): void {
    this.body?.destroy();
    for (const c of this._cage) c.img.destroy();
    for (const l of this.locks) l.destroy();
    for (const l of this.lines) l.destroy();
  }
}
