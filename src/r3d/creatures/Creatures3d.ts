/**
 * The Garden's creatures as modelled bodies on the diorama's stage. The game's own creature stays the
 * body that moves, is aimed at and is hit; this only draws a model where its picture is and keeps the
 * picture out of that one drawing. Anyone with no model (yet) is laid on the same stage as a picture,
 * at its own depth, so nobody is ever drawn over someone they stand behind; and all of them go back to
 * stickers if the device is slow.
 */

import Phaser from 'phaser';
import { DirectionalLight, type Scene, type WebGLRenderer } from 'three';

import type { TargetField } from '../../scenes/carnival/TargetField';
import { bodyLook } from '../../scenes/carnival/depth/depthRules';
import { view } from '../../utils/view';
import { MID } from '../project';
import { TOON } from '../r3d.data';
import { CREATURES, type CreatureId, type Rgb } from './cast.data';
import { gather, type Actor, type Img } from './castList';
import { CreatureBatch } from './CreatureBatch';
import { live, newLife, poseIn, type Aim, type Life } from './creatureLife';
import { poseFor, slotsFor } from './creaturePose';
import { CROWD, POSE } from './creatures.data';
import type { CreatureShape } from './creatureShape';
import { easeCrowd, inkFor, type Eased } from './crowd';
import { loadCreature } from './loadCreatures';
import { portraitFrame } from './portraitRules';
import { Portraits, Worn } from './Portraits';
import { StickerQuads } from './StickerQuads';

interface Eye {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
interface Slot {
  readonly z: number;
  readonly k: number;
}

/** A sticker's tint (0xRRGGBB as seen) as the light it lets through. */
const lightOf = (hex: number): Rgb => {
  const [r, g, b] = [hex >> 16, hex >> 8, hex].map((v) => ((v & 255) / 255) ** 2.2);
  return [r ?? 1, g ?? 1, b ?? 1];
};
const shaded = (c: Rgb, crowd: number): Rgb => {
  const [r, g, b] = CROWD.shade.map((s) => 1 + (s - 1) * crowd);
  return [c[0] * (r ?? 1), c[1] * (g ?? 1), c[2] * (b ?? 1)];
};

export class Creatures3d {
  /** How many models were drawn last frame, and how many pictures were laid among them (the test hook reads them). */
  shown = 0;
  laid = 0;
  private readonly _batches = new Map<CreatureId, CreatureBatch>();
  private readonly _shapes = new Map<CreatureId, CreatureShape>();
  private readonly _life = new WeakMap<Img, Life>();
  private _born = 0;
  private readonly _light = new DirectionalLight(0xffffff, Math.PI);
  private readonly _quads: StickerQuads;
  private readonly _portraits: Portraits;
  private readonly _worn = new Worn();
  private _above: { img: Img; key: string; turn: number }[] = [];
  /** The pictures drawn on the stage instead, and those of them put out of this drawing. */
  private readonly _mine: Img[] = [];
  private readonly _out: Img[] = [];
  private _ms = 0;
  private _over = false;

  constructor(
    private readonly _game: Phaser.Scene,
    private readonly _stage: Scene,
    gl: WebGLRenderer,
    private readonly _sharp: boolean,
    private readonly _field: () => TargetField | undefined,
    private readonly _covers: () => readonly Img[],
    /** Called when a new body has arrived: its shaders are made before it is wanted. */
    onBody: () => void,
  ) {
    this._light.position.set(TOON.light.x, TOON.light.y, TOON.light.z);
    _stage.add(this._light);
    this._quads = new StickerQuads(_stage);
    this._portraits = new Portraits(_game, gl, (id) => this._shapes.get(id));
    for (const id of Object.keys(CREATURES) as CreatureId[])
      void loadCreature(id).then((shape) => {
        if (!shape || this._over) return;
        this._shapes.set(id, shape);
        this._batches.set(id, new CreatureBatch(CREATURES[id], shape, _stage, _sharp));
        onBody();
      });
    const e = Phaser.Scenes.Events;
    _game.events.on(e.PRE_RENDER, this._hide, this);
    _game.events.on(e.RENDER, this._unhide, this);
  }

  /** Stands everyone up for this frame; before the stage is drawn. */
  step(eye: Eye, aim: Aim | null, dtMs: number): void {
    const dt = Math.min(dtMs, 50) / 1000;
    this._ms += dtMs;
    this._mine.length = 0;
    this.shown = this.laid = 0;
    const { actors, halos, glows, above } = gather(this._game, this._field());
    const ink = inkFor(actors.length, this._sharp);
    for (const b of this._batches.values()) b.begin(view, ink);
    this._quads.begin();

    // Nearest first: those before the bushes, then those behind; lower on the wall is nearer.
    actors.sort((a, b) => Number(a.behind) - Number(b.behind) || b.y - a.y);
    const lives = actors.map((a) => this._follow(a, aim, dt));
    const front = actors.filter((a) => !a.behind).length;
    const sizes = actors.map((a) => (this._batchOf(a) ? a.size * Math.max(a.sx, a.sy) : 4));
    sizes.splice(front, 0, 0);
    const slots = slotsFor(sizes, eye.z);
    const eased = easeCrowd(actors);
    this._under(glows, eye, slots.at(-1));
    // Farthest first, as what is half clear must be.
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
    for (const b of this._batches.values()) b.end();
    this._quads.end();
    this._portraits.step();
    this._above = above.flatMap(({ img, body }, i) => {
      const key = this._portraits.keyFor(body);
      return key ? [{ img, key, turn: portraitFrame(this._ms, i * 0.27) }] : [];
    });
  }

  private _batchOf(a: Actor): CreatureBatch | undefined {
    return a.body ? this._batches.get(a.body.id) : undefined;
  }

  private _follow(a: Actor, aim: Aim | null, dt: number): Life {
    let l = this._life.get(a.img);
    if (!l) this._life.set(a.img, (l = newLife(a, (this._born++ * 0.37) % 1)));
    live(l, a, this._batchOf(a)?.kind ?? null, aim, dt);
    return l;
  }

  /** The bush and the tree stand on their feet, the pictures' bottom middle. */
  private _cover(eye: Eye, slot: Slot | undefined): void {
    if (!slot) return;
    for (const img of this._covers()) {
      if (!img.visible) continue;
      this._lay(img, eye, slot, img.x, img.y - img.displayHeight / 2, 1);
      this._mine.push(img);
    }
  }

  /** A singer's glow, just behind it. */
  private _halo(a: Actor, halos: readonly Img[], eye: Eye, slot: Slot): void {
    if (!a.target?.tf) return;
    for (const h of halos) {
      if (Math.abs(h.x - a.target.x) > 2 || Math.abs(h.y - a.target.y) > 2) continue;
      const z = slot.z - a.size * 0.45;
      this._lay(h, eye, { z, k: (eye.z - z) / eye.z }, h.x, h.y, 1);
      this._mine.push(h);
    }
  }

  /** The lights under the field, behind everyone. */
  private _under(glows: readonly Img[], eye: Eye, last: Slot | undefined): void {
    if (!last) return;
    for (const g of glows) {
      this._lay(g, eye, last, g.x, g.y, 1);
      this._mine.push(g);
    }
  }

  private _lay(img: Img, eye: Eye, slot: Slot, x: number, y: number, grow: number, shade?: Rgb) {
    const [px, py] = [x - MID.x, MID.y - y];
    // The stage's lit copy of the picture, when there is one.
    const lit = `${img.texture.key}__vol`;
    const frame = this._game.textures.exists(lit) ? this._game.textures.getFrame(lit) : img.frame;
    this._quads.lay(
      img,
      {
        x: eye.x + (px - eye.x) * slot.k,
        y: eye.y + (py - eye.y) * slot.k,
        z: slot.z,
        wide: img.displayWidth * grow * slot.k,
        tall: img.displayHeight * grow * slot.k,
        rotation: img.rotation,
        ...(shade && { shade }),
      },
      frame,
    );
    this.laid++;
  }

  private _stand(a: Actor, l: Life, e: Eased, eye: Eye, slot: Slot, aim: Aim | null): boolean {
    const { img, body } = a;
    const shy = (1 - (1 - POSE.behind) * l.back) * (1 - CROWD.smaller * e.crowd);
    const tint = img.isTinted ? lightOf(img.tintTopLeft) : ([1, 1, 1] as const);
    const b = this._batchOf(a);
    const look =
      a.lively && !a.flung ? bodyLook(l.vx, l.vy, l.ageS, l.phase) : { sx: 1, sy: 1, rot: 0 };
    if (!b || !body) {
      if (!a.target) return false;
      const grow = (a.size / a.target.size) * shy;
      this._lay(img, eye, slot, a.x + e.dx, a.y + e.dy, grow, shaded([1, 1, 1], e.crowd));
      return true;
    }
    const p = poseFor(b.kind, poseIn(a, l, aim), l.yaw, body.face);
    const size = a.size * slot.k * shy;
    const wide = size * a.sx * look.sx;
    const tall = size * a.sy * look.sy;
    const x = a.x + e.dx - MID.x;
    const y = MID.y - a.y - e.dy + p.rise * a.size;
    const drawn = b.add({
      at: { x: eye.x + (x - eye.x) * slot.k, y: eye.y + (y - eye.y) * slot.k, z: slot.z },
      wide,
      tall,
      deep: Math.min(wide, tall) * p.deep,
      yaw: p.yaw,
      pitch: p.pitch,
      roll: p.roll - img.rotation - look.rot,
      swing: p.swing,
      face: body.face,
      solid: img.alpha,
      tint: shaded(a.flung ? b.kind.wet : tint, e.crowd),
    });
    if (drawn) this.shown++;
    return drawn;
  }

  private _hide(): void {
    for (const img of this._mine) {
      if (!img.active || !img.visible) continue;
      img.setVisible(false);
      this._out.push(img);
    }
    for (const { img, key, turn } of this._above) if (img.active) this._worn.put(img, key, turn);
  }

  private _unhide(): void {
    this._worn.off();
    for (const img of this._out) if (img.active) img.setVisible(true);
    this._out.length = 0;
  }

  destroy(): void {
    this._over = true;
    const e = Phaser.Scenes.Events;
    this._game.events.off(e.PRE_RENDER, this._hide, this);
    this._game.events.off(e.RENDER, this._unhide, this);
    this._unhide();
    this._mine.length = this._above.length = 0;
    this._quads.destroy();
    this._portraits.destroy();
    for (const b of this._batches.values()) b.destroy();
    this._batches.clear();
    this._stage.remove(this._light);
  }
}
