/**
 * The Garden's creatures as modelled bodies on the diorama's stage. The game's own creature stays the
 * body that moves, is aimed at and is hit; this only draws a model where its picture is. Anyone with no
 * model is laid on the same stage as a picture at its own depth; all go back to stickers if slow.
 */

import Phaser from 'phaser';
import type { Scene, WebGLRenderer } from 'three';

import type { TargetField } from '../../scenes/carnival/TargetField';
import { flashed, lifted } from '../../scenes/carnival/cast2/castLift';
import { worldPictures } from '../../scenes/carnival/clarity/inWorld';
import { holdPose } from '../../scenes/carnival/grounded/heading';
import { lookFor, NO_LOOK } from '../../scenes/carnival/grounded/groundedLook';
import { view } from '../../utils/view';
import { MID } from '../project';
import { arrival, loomOf } from '../stage/dramaRules';
import { ARRIVE, stage3dOn } from '../stage/stage3d.data';
import { cutoutWobble } from '../theatre/paperRules';
import type { CreatureKind, Rgb } from './cast.data';
import { gather, type Actor, type Img } from './castList';
import type { CreatureBatch, CreatureView } from './CreatureBatch';
import { live, newLife, poseIn, type Aim, type Life } from './creatureLife';
import { poseFor, slotsFor } from './creaturePose';
import { CROWD, POSE } from './creatures.data';
import type { CreatureStock } from './CreatureStock';
import { easeCrowd, inkFor, type Eased } from './crowd';
import { holdsBack } from './holdRules';
import { portraitFrame } from './portraitRules';
import { isVillain } from './pictures';
import { Portraits, turnOf } from './Portraits';
import { STILL } from './portraits/portraits.data';
import { Stills } from './portraits/Stills';
import { Worn, type Wear } from './portraits/Worn';
import { StickerQuads } from './StickerQuads';
import { dyed, lightOf, shaded } from './tints';
import { isAiming } from '../rigged/aimSeam';
import { inkScale } from '../../scenes/carnival/readable/readableRules';

interface Eye {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
interface Slot {
  readonly z: number;
  readonly k: number;
}

export class Creatures3d {
  /** Models drawn last frame, and pictures laid among them (the test hook). */
  shown = 0;
  laid = 0;
  /** A villain (the boss, or the scarecrow of the opening) is in view: the stage does not give the models up under him. */
  villain = false;
  private readonly _life = new WeakMap<Img, Life>();
  private _born = 0;
  private readonly _quads: StickerQuads;
  private readonly _portraits: Portraits;
  private readonly _stills: Stills;
  private readonly _worn = new Worn();
  private _above: { img: Img; wear: Wear }[] = [];
  /** The pictures drawn on the stage instead, and those of them put out of this drawing. */
  private readonly _mine: Img[] = [];
  private readonly _out: Img[] = [];
  private _ms = 0;
  constructor(
    private readonly _game: Phaser.Scene,
    stage: Scene,
    gl: WebGLRenderer,
    private readonly _stock: CreatureStock,
    private readonly _sharp: boolean,
    private readonly _field: () => TargetField | undefined,
    private readonly _covers: () => readonly Img[],
    /** Called when a new body has been stood up: its shaders are made before it is wanted. */
    private readonly _onBody: () => void,
    place: string,
  ) {
    this._quads = new StickerQuads(stage);
    this._portraits = new Portraits(_game, gl, (id) => _stock.shapes.get(id));
    this._stills = new Stills(_game, gl, _stock, place);
    const e = Phaser.Scenes.Events;
    _game.events.on(e.PRE_RENDER, this._hide, this);
    _game.events.on(e.RENDER, this._unhide, this);
  }

  step(eye: Eye, aim: Aim | null, dtMs: number): void {
    const dt = Math.min(dtMs, 50) / 1000;
    this._ms += dtMs;
    if (this._stock.step()) this._onBody();
    const { batches } = this._stock;
    this._mine.length = 0;
    this.shown = this.laid = 0;
    const { actors, halos, glows, above, flat } = gather(this._game, this._field(), (k) => this._stills.wearOf(k), (k) => !!this._stock.rigs?.surprise(k));
    this.villain = actors.some((a) => a.boss || a.target?.isBoss || isVillain(a.body?.id ?? ''));
    const ink = inkFor(actors.length, this._sharp) * inkScale();
    for (const b of batches.values()) b.begin(view, ink * (b.kind.ink ?? 1));
    this._stock.rigs?.begin(view, ink, dt);
    this._quads.begin();

    actors.sort((a, b) => Number(a.behind) - Number(b.behind) || b.y - a.y);
    this._stock.choose(actors);
    const lives = actors.map((a) => this._follow(a, aim, dt));
    const front = actors.filter((a) => !a.behind).length;
    const sizes = actors.map((a) => (this._kindOf(a) ? a.size * Math.max(a.sx, a.sy) : 4));
    sizes.splice(front, 0, 0);
    const slots = slotsFor(sizes, eye.z);
    const eased = easeCrowd(actors);
    this._under(glows, eye, slots.at(-1));
    for (let i = actors.length; i >= 0; i--) {
      if (i === front) this._cover(eye, slots[i]);
      const a = actors[i];
      const l = lives[i];
      const slot = slots[i < front ? i : i + 1];
      const e = eased[i];
      if (!a || !l || !slot || !e) continue;
      this._halo(a, halos, eye, slot);
      if (this._stand(a, l, e, eye, slot, aim)) this._mine.push(a.img);
    }
    for (const b of batches.values()) b.end();
    this._stock.rigs?.end();
    this._quads.end();
    this._portraits.step();
    this._stills.step(actors);
    this._above = above.flatMap(({ img, body }, i) => {
      const key = this._portraits.keyFor(body);
      return key ? [{ img, wear: turnOf(key, portraitFrame(this._ms, i * 0.27)) }] : [];
    });
    this._above.push(...flat);
  }

  private _batchOf(a: Actor): CreatureBatch | undefined {
    return this._stock.batchFor(a);
  }

  /** How it holds itself: its model's, or its skeleton's where it has no model (the gang). */
  private _kindOf(a: Actor): CreatureKind | null {
    if (this._stock.beyond(a)) return null;
    return this._batchOf(a)?.kind ?? this._stock.rigs?.kindOf(a) ?? null;
  }

  private _follow(a: Actor, aim: Aim | null, dt: number): Life {
    let l = this._life.get(a.img);
    if (!l) this._life.set(a.img, (l = newLife(a, (this._born++ * 0.37) % 1)));
    live(l, a, this._kindOf(a), aim, dt);
    return l;
  }

  private _cover(eye: Eye, slot: Slot | undefined): void {
    if (!slot) return;
    for (const img of this._covers()) {
      if (!img.visible) continue;
      this._lay(img, eye, slot, img.x, img.y - img.displayHeight / 2, 1);
      this._mine.push(img);
    }
  }

  private _halo(a: Actor, halos: readonly Img[], eye: Eye, slot: Slot): void {
    if (!a.target?.tf) return;
    for (const h of halos) {
      if (Math.abs(h.x - a.target.x) > 2 || Math.abs(h.y - a.target.y) > 2) continue;
      const z = slot.z - a.size * 0.45;
      this._lay(h, eye, { z, k: (eye.z - z) / eye.z }, h.x, h.y, 1);
      this._mine.push(h);
    }
  }

  private _under(glows: readonly Img[], eye: Eye, last: Slot | undefined): void {
    if (!last) return;
    for (const g of [...worldPictures(), ...glows]) {
      this._lay(g, eye, last, g.x, g.y, 1);
      this._mine.push(g);
    }
  }

  private _lay(
    img: Img,
    eye: Eye,
    slot: Slot,
    x: number,
    y: number,
    grow: number,
    shade?: Rgb,
    lean = 0,
    still: Phaser.Textures.Frame | null = null,
  ) {
    const [px, py] = [x - MID.x, MID.y - y];
    // The stage's lit copy of the picture, when there is one.
    const lit = `${img.texture.key}__vol`;
    const own = this._game.textures.exists(lit) ? this._game.textures.getFrame(lit) : img.frame;
    // A still is a square with room round it; the model fills its picture's longest side.
    const box = still ? Math.max(img.width, img.height) * STILL.room : 0;
    this._quads.lay(
      img,
      {
        x: eye.x + (px - eye.x) * slot.k,
        y: eye.y + (py - eye.y) * slot.k,
        z: slot.z,
        wide: (still ? box * Math.abs(img.scaleX) : img.displayWidth) * grow * slot.k,
        tall: (still ? box * Math.abs(img.scaleY) : img.displayHeight) * grow * slot.k,
        rotation: img.rotation + lean,
        ...(shade && { shade }),
      },
      still ?? own,
    );
    this.laid++;
  }

  private _stand(a: Actor, l: Life, e: Eased, eye: Eye, slot: Slot, aim: Aim | null): boolean {
    const { img, body } = a;
    const shy = (1 - (1 - POSE.behind) * l.back) * (1 - CROWD.smaller * e.crowd);
    const worn = img.isTinted ? lightOf(img.tintTopLeft) : ([1, 1, 1] as const);
    const tint = lifted(a.target?.def.id, worn);
    const b = this._batchOf(a);
    const kind = this._kindOf(a);
    const look = a.lively && !a.flung ? lookFor(a, l) : NO_LOOK;
    const rock = cutoutWobble(a.squash, l.flungS);
    const face = body?.face ?? a.boss?.face ?? (isAiming(a.target) ? 'wind' : 'ok');
    if (!kind) return this._held(a) || this._sticker(a, l, e, eye, slot, look.lift, rock);
    const p = holdPose(poseFor(kind, poseIn(a, l, aim), l.yaw, face), a, l);
    const come =
      stage3dOn() && !a.flung
        ? arrival(l.ageS, a.target?.isBoss ? ARRIVE.boss : ARRIVE.small, ARRIVE.overshoot)
        : null;
    const zb = come ? slot.z - come.back * a.size * ARRIVE.depth : slot.z;
    const kk = come ? (eye.z - zb) / eye.z : slot.k;
    const loom = stage3dOn() && !a.flung && a.target && !a.target.isBoss ? loomOf(l.vy) : 1;
    const size = a.size * kk * shy * (come?.scale ?? 1) * loom;
    const wide = size * a.sx * look.sx;
    const tall = size * a.sy * look.sy;
    const x = a.x + e.dx - MID.x;
    const y = MID.y - a.y - e.dy + p.rise * a.size * look.riseMul + look.lift;
    const v: CreatureView = {
      at: { x: eye.x + (x - eye.x) * kk, y: eye.y + (y - eye.y) * kk, z: zb },
      wide,
      tall,
      deep: Math.min(wide, tall) * p.deep,
      yaw: p.yaw,
      pitch: p.pitch,
      roll: p.roll - (a.rot ?? img.rotation) - look.rot - rock,
      swing: p.swing,
      face,
      solid: img.alpha * (come?.solid ?? 1),
      tint: flashed(a.target, shaded(a.flung ? kind.wet : dyed(tint, kind.dye), e.crowd)),
    };
    const drawn = (this._stock.rigs?.put(a, l, v) ?? false) || (b?.add(v) ?? false);
    if (drawn) this.shown++;
    return drawn || (!b && (this._held(a) || this._sticker(a, l, e, eye, slot, look.lift, rock)));
  }

  /** Whose body is on its way: no sticker meanwhile. */
  private _held = (a: Actor): boolean =>
    holdsBack(true, this._stock.coming(a), this._stock.ageMs, undefined, undefined, isVillain(a.body?.id ?? ''));

  /** One the stage draws no body for, laid at its own depth: its model's still when it has a model, or its own picture. */
  private _sticker(
    a: Actor,
    l: Life,
    e: Eased,
    eye: Eye,
    slot: Slot,
    lift: number,
    rock: number,
  ): boolean {
    if (!a.target) return false;
    const shy = (1 - (1 - POSE.behind) * l.back) * (1 - CROWD.smaller * e.crowd);
    const grow = (a.size / a.target.size) * shy;
    const shade = flashed(a.target, shaded([1, 1, 1], e.crowd));
    const still = this._stills.frameOf(a);
    this._lay(a.img, eye, slot, a.x + e.dx, a.y + e.dy - lift, grow, shade, rock, still);
    return true;
  }

  private _hide(): void {
    for (const img of this._mine) {
      if (!img.active || !img.visible) continue;
      img.setVisible(false);
      this._out.push(img);
    }
    for (const { img, wear } of this._above) if (img.active) this._worn.put(img, wear);
  }

  private _unhide(): void {
    this._worn.off();
    for (const img of this._out) if (img.active) img.setVisible(true);
    this._out.length = 0;
  }

  destroy(): void {
    const e = Phaser.Scenes.Events;
    this._game.events.off(e.PRE_RENDER, this._hide, this);
    this._game.events.off(e.RENDER, this._unhide, this);
    this._unhide();
    this._mine.length = this._above.length = 0;
    this._quads.destroy();
    this._portraits.destroy();
    this._stills.destroy();
    this._stock.destroy();
  }
}
