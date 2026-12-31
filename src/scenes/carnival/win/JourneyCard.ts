/**
 * The tour card: a window of the painted map on paper. What has been freed is in colour and the rest
 * is a pencil drawing; colour floods the place just freed, Granny's jet flies the road to the next
 * place leaving colour behind it, and the next villain hangs over that place with the next singer in
 * a rattling cage; a gold record (or the crown) marks it when it completes a band of five. At the end
 * the card is flown into, toward that place. Pure looks; the rules are in `journeyRules.ts` and the
 * pictures are cut by `tools/cut-journey.py`.
 */

import Phaser from 'phaser';

import { BAKED_SCALE, textureIsLive } from '../../../utils/bake';
import { RENDER_SCALE } from '../../../config';
import { BLOT_BODY_PX, BLOT_KEY_PREFIX, bakeBlots } from '../../show/blotArt';
import { bakeCrown, bakeRecord } from '../progress/progressArt';
import { jetTilt } from '../wheel/jetTilt';
import { cardColour, roadAt, roadHeading, villainSpot, type Pt } from './journeyRules';
import { WIN_DEPTH, WIN_LOOK } from './win.data';
import { bakeCard } from './winArt';
import {
  JET_PICTURE,
  CAGE_BACK,
  CAGE_FRONT,
  journeyPicture,
  pencilPicture,
  placeAt,
  sadPicture,
  singerPicture,
  villainPicture,
} from './winKeys';
import type { Rect } from './winLayout';
import { diveScale } from './winRules';
import { addNextPrize } from '../chest/nextPrizeOnCard';

const SLIDE_FROM_PX = 520;
const ROAD_STEPS = 9;
/** The pencil layer is drawn at this many texels a logical px at most (it is a drawing: it need not be sharper). */
const PENCIL_DENSITY = 1.5;
/** The milestone mark stands this far right of and below the next place (shares of the picture). */
const MARK_AT = { x: 0.085, y: 0.085 } as const;

export class JourneyCard {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _pencil: Phaser.GameObjects.RenderTexture | null = null;
  private readonly _brush: Phaser.GameObjects.Image | null = null;
  private readonly _bus: Phaser.GameObjects.Image | null;
  private readonly _villain: Phaser.GameObjects.Container;
  private readonly _cage: Phaser.GameObjects.Image[] = [];
  private _mark: Phaser.GameObjects.Image | null = null;
  private readonly _a: Pt;
  private readonly _b: Pt;
  private readonly _q: number;
  private readonly _lit: Pt[];
  private _bloomed = 0;
  private _trailK = 0;
  /** False when the hop's picture has not arrived: the moment then plays without the card. */
  readonly ready: boolean;
  /** Multiplies the card's opacity (the welcome back fades it as it is flown into). */
  fade = 1;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _rect: Rect,
    private readonly _hop: number,
    freed: ReadonlySet<number>,
    depth: number = WIN_DEPTH.card,
    mark: 'record' | 'crown' | null = null,
  ) {
    const { w, h } = _rect;
    const colour = cardColour(_hop, freed);
    this._a = colour.from ?? { x: 0.3, y: 0.6 };
    this._b = colour.to ?? { x: 0.7, y: 0.4 };
    this._lit = colour.lit;
    this._q = Math.min(RENDER_SCALE, PENCIL_DENSITY);
    this._box = _scene.add.container(_rect.x, _rect.y).setDepth(depth).setVisible(false);
    const map = journeyPicture(_hop).key;
    this.ready = _scene.textures.exists(map);
    this._villain = _scene.add.container(0, 0);
    this._bus = null;
    if (!this.ready) return;
    this._box.add(_scene.add.image(0, 0, bakeCard(_scene, w, h)).setScale(BAKED_SCALE));
    this._box.add(_scene.add.image(0, 0, map).setDisplaySize(w, h));
    const pencil = pencilPicture(_hop).key;
    if (_scene.textures.exists(pencil)) {
      const rt = _scene.add.renderTexture(0, 0, Math.round(w * this._q), Math.round(h * this._q));
      rt.setOrigin(0.5).setDisplaySize(w, h);
      const stamp = _scene.make.image({ key: pencil, add: false }).setOrigin(0, 0);
      stamp.setDisplaySize(rt.width, rt.height);
      rt.draw(stamp, 0, 0);
      stamp.destroy();
      this._pencil = rt;
      this._box.add(rt);
      bakeBlots(_scene);
      this._brush = _scene.make.image({ key: `${BLOT_KEY_PREFIX}0`, add: false });
      // What is already free is in colour from the first frame: its places, and the roads between them.
      for (const p of colour.lit) this._erase(p, w * WIN_LOOK.bloomShare);
      for (const r of colour.roads)
        for (let i = 0; i <= ROAD_STEPS; i++)
          this._erase(roadAt(r.a, r.b, i / ROAD_STEPS, w / h), w * WIN_LOOK.trailShare);
    }
    this._bus = _scene.textures.exists(JET_PICTURE.key)
      ? _scene.add.image(0, 0, JET_PICTURE.key)
      : null;
    if (this._bus) {
      this._bus.setScale((h * WIN_LOOK.busShare) / this._bus.height);
      this._box.add(this._bus);
    }
    this._buildVillain(h);
    if (mark) this._addMark(mark, h);
    this._box.add(this._villain);
  }

  /** The next place completes a band: a small gold record (the crown at the journey's end) beside it. */
  private _addMark(mark: 'record' | 'crown', h: number): void {
    // Baked at the size it is shown (the road's own record is a 24 px pip).
    const r = Math.round((h * WIN_LOOK.markShare) / 2);
    const key = `win-mark-${mark}-${r}`;
    if (mark === 'crown') bakeCrown(this._scene, key, r);
    else bakeRecord(this._scene, key, r);
    const at = this._local({ x: this._b.x + MARK_AT.x, y: this._b.y + MARK_AT.y });
    this._mark = this._scene.add.image(at.x, at.y, key).setScale(BAKED_SCALE);
    this._box.add(this._mark);
  }

  /** The next villain with the next singer in its cage under him. */
  private _buildVillain(h: number): void {
    const scene = this._scene;
    const next = placeAt(this._hop + 1);
    const pic = villainPicture(next);
    const vh = h * WIN_LOOK.villainShare;
    const ch = h * WIN_LOOK.cageShare;
    const add = (
      key: string,
      x: number,
      y: number,
      height: number,
      oy = 0.5,
    ): Phaser.GameObjects.Image | null => {
      if (!scene.textures.exists(key)) return null;
      const img = scene.add.image(x, y, key).setOrigin(0.5, oy);
      img.setScale(height / img.height);
      this._villain.add(img);
      return img;
    };
    const cx = -vh * 0.42;
    const cy = vh * 0.36;
    const back = add(CAGE_BACK, cx, cy + ch / 2, ch, 1);
    const sad = sadPicture(next).key;
    const singer = add(
      scene.textures.exists(sad) ? sad : singerPicture(next).key,
      cx,
      cy + ch * 0.42,
      ch * 0.62,
      1,
    );
    const front = add(CAGE_FRONT, cx, cy + ch / 2, ch, 1);
    for (const c of [back, singer, front]) if (c) this._cage.push(c);
    if (pic) add(pic.key, 0, 0, vh);
    addNextPrize(scene, this._villain, vh); // the next prize in his claws (`chest/`)
    this._villain.setVisible(false);
  }

  /** A point of the picture (shares) in the card's own px, from its middle. */
  private _local(p: Pt): Pt {
    return { x: (p.x - 0.5) * this._rect.w, y: (p.y - 0.5) * this._rect.h };
  }

  /** Rubs the pencil out round `p` (shares of the picture) to `radius` logical px: colour shows through. */
  private _erase(p: Pt, radius: number): void {
    const rt = this._pencil;
    const brush = this._brush;
    if (!rt || !brush || radius <= 1 || !textureIsLive(this._scene, brush.texture.key)) return;
    brush
      .setScale((BAKED_SCALE * radius * this._q) / BLOT_BODY_PX)
      .setRotation(p.x * 9 + p.y * 5)
      .setPosition(p.x * rt.width, p.y * rt.height);
    rt.erase(brush);
  }

  /**
   * Per frame. `cardIn`, `villain`, `bloom`, `bus` and `dive` are the moment's 0 to 1 progress values,
   * `tMs` its time, `to` the point on the screen the next place is flown to and `baseY` where the
   * card's middle stands now.
   */
  update(
    p: { cardIn: number; villain: number; bloom: number; bus: number; dive: number; tMs: number },
    to: Pt,
    baseY: number = this._rect.y,
  ): void {
    if (!this.ready) return;
    const { w, h } = this._rect;
    const aspect = w / h;
    if (p.bloom > this._bloomed) {
      this._bloomed = p.bloom;
      this._erase(this._a, w * WIN_LOOK.bloomShare * p.bloom);
    }
    // The bus paints the road behind it: every step it has passed since the last frame.
    const along = WIN_LOOK.busFrom + (WIN_LOOK.busTo - WIN_LOOK.busFrom) * p.bus;
    while (p.bus > 0 && this._trailK < along) {
      this._trailK = Math.min(along, this._trailK + 1 / (ROAD_STEPS * 2));
      this._erase(roadAt(this._a, this._b, this._trailK, aspect), w * WIN_LOOK.trailShare);
    }
    if (this._bus) {
      const at = this._local(roadAt(this._a, this._b, along, aspect));
      const heading = roadHeading(this._a, this._b, along, aspect) + Math.PI / 2;
      const tilt = jetTilt(heading, this._b.x - this._a.x);
      const wobble = p.bus > 0 && p.bus < 1 ? Math.sin(p.tMs / 45) * 0.05 : 0;
      this._bus
        .setPosition(at.x, at.y + (p.bus <= 0 ? Math.sin(p.tMs / 130) * 2 : 0))
        .setRotation(tilt + wobble);
    }
    const spot = this._local(villainSpot(this._b));
    // He laughs over the place he holds; when the bus arrives he bolts up and off the top of the card.
    const flee = p.dive * p.dive * h * 1.6;
    this._villain
      .setVisible(p.villain > 0 && p.dive < 0.9)
      .setPosition(spot.x, spot.y + Math.sin(p.tMs / 210) * 6 - flee)
      .setScale(p.villain)
      .setRotation(Math.sin(p.tMs / 150) * 0.05);
    const cycle = p.tMs % 900;
    const shake = cycle < 360 ? Math.sin(p.tMs / 24) * 0.14 * (1 - cycle / 360) : 0;
    for (const c of this._cage) c.setRotation(shake);
    this._mark?.setRotation(Math.sin(p.tMs / 260) * 0.12);
    // In from above; then flown into: the card swells from the next place, which travels to `to`.
    const scale = diveScale(p.dive, WIN_LOOK.diveZoom);
    const b = this._local(this._b);
    const k = p.dive * p.dive * (3 - 2 * p.dive);
    const bx = this._rect.x + b.x + (to.x - this._rect.x - b.x) * k;
    const by = baseY + b.y + (to.y - baseY - b.y) * k;
    this._box
      .setVisible(true)
      .setScale(scale)
      .setPosition(bx - b.x * scale, by - b.y * scale - (1 - p.cardIn) * SLIDE_FROM_PX)
      .setRotation((1 - p.cardIn) * -0.06)
      .setAlpha(Math.min(1, p.cardIn * 2) * this.fade);
  }

  /** The card's container: what is added to it moves, scales and fades with the card (`progress/card/`). */
  get box(): Phaser.GameObjects.Container {
    return this._box;
  }

  /** In the card's own px from its middle: the place just freed, the next place, where its villain hangs, the places freed before; and the card's height. */
  get spots(): { from: Pt; to: Pt; villain: Pt; lit: Pt[]; h: number } {
    return {
      from: this._local(this._a),
      to: this._local(this._b),
      villain: this._local(villainSpot(this._b)),
      lit: this._lit.map((p) => this._local(p)),
      h: this._rect.h,
    };
  }

  /** The jet on the card (null when its picture is not in). */
  get bus(): Phaser.GameObjects.Image | null {
    return this._bus;
  }

  hide(): void {
    this._box.setVisible(false);
  }

  destroy(): void {
    this._brush?.destroy();
    this._box.destroy();
  }
}
