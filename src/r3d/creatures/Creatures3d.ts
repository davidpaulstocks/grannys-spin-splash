/**
 * The Garden's creatures as modelled bodies on the diorama's stage. The game's own creature stays the
 * body that moves, is aimed at and is hit; this only draws a model where its picture is and keeps the
 * picture out of that one drawing. Anyone with no model (yet) goes on as a sticker, and all of them do
 * if the device is slow.
 */

import Phaser from 'phaser';
import { DirectionalLight, type Scene } from 'three';

import type { CarnivalTarget } from '../../scenes/carnival/CarnivalTarget';
import type { TargetField } from '../../scenes/carnival/TargetField';
import { bodyLook, nearness } from '../../scenes/carnival/depth/depthRules';
import { view } from '../../utils/view';
import { actorSize } from '../diorama/dioramaRules';
import { COVER_DEPTH } from '../diorama/occluder.data';
import { MID } from '../project';
import { TOON } from '../r3d.data';
import { CreatureBatch } from './CreatureBatch';
import {
  CREATURES,
  LIFTED_DEPTH,
  POSE,
  type CreatureId,
  type CreatureKind,
  type Rgb,
} from './creatures.data';
import { CoverQuads } from './CoverQuads';
import { poseFor, slotsFor, yawFor } from './creaturePose';
import { hasCreature, loadCreature } from './loadCreatures';

type Img = Phaser.GameObjects.Image;
interface Life {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ageS: number;
  yaw: number;
  flungS: number;
  /** 0 before the bushes, 1 behind them, eased. */
  back: number;
}
interface Eye {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
interface Aim {
  readonly aimX: number;
  readonly aimY: number;
}

const FOLLOW_MS = 110;
const isBehind = (t: CarnivalTarget): number => (t.image.depth < COVER_DEPTH ? 1 : 0);
const PLAIN: Rgb = [1, 1, 1];
/** A sticker's tint (0xRRGGBB as seen) as the light it lets through. */
const lightOf = (hex: number): Rgb => {
  const [r, g, b] = [hex >> 16, hex >> 8, hex].map((v) => ((v & 255) / 255) ** 2.2);
  return [r ?? 1, g ?? 1, b ?? 1];
};

export class Creatures3d {
  /** How many were drawn last frame (the test hook reads it). */
  shown = 0;
  private readonly _batches = new Map<CreatureId, CreatureBatch>();
  private readonly _life = new WeakMap<CarnivalTarget, Life>();
  private readonly _light = new DirectionalLight(0xffffff, Math.PI);
  private readonly _quads: CoverQuads;
  /** The pictures the models stand in for, and those of them put out of this drawing. */
  private readonly _mine: Img[] = [];
  private readonly _out: Img[] = [];
  private _over = false;

  constructor(
    private readonly _game: Phaser.Scene,
    private readonly _stage: Scene,
    sharp: boolean,
    private readonly _field: () => TargetField | undefined,
    private readonly _covers: () => readonly Img[],
    /** Called when a new body has arrived: its shaders are made before it is wanted. */
    onBody: () => void,
  ) {
    this._light.position.set(TOON.light.x, TOON.light.y, TOON.light.z);
    _stage.add(this._light);
    this._quads = new CoverQuads(_stage);
    for (const id of Object.keys(CREATURES) as CreatureId[])
      void loadCreature(id).then((shape) => {
        if (!shape || this._over) return;
        this._batches.set(id, new CreatureBatch(CREATURES[id], shape, _stage, sharp));
        onBody();
      });
    const e = Phaser.Scenes.Events;
    _game.events.on(e.PRE_RENDER, this._hide, this);
    _game.events.on(e.RENDER, this._unhide, this);
  }

  private _batchOf(t: CarnivalTarget): CreatureBatch | undefined {
    const { art } = t.def;
    if (t.isBoss || (art.type !== 'visitor' && art.type !== 'regular')) return undefined;
    if (!hasCreature(art.id)) return undefined;
    return t.image.depth > LIFTED_DEPTH ? undefined : this._batches.get(art.id);
  }

  /** Stands everyone up for this frame; before the stage is drawn. */
  step(eye: Eye, aim: Aim | null, dtMs: number): void {
    const dt = Math.min(dtMs, 50) / 1000;
    this._mine.length = 0;
    this.shown = 0;
    for (const b of this._batches.values()) b.begin(view);
    const field = this._field();
    const line: { t: CarnivalTarget; b: CreatureBatch; life: Life; behind: boolean }[] = [];
    for (const t of field?.list ?? []) {
      const b = this._batchOf(t);
      if (!b || !t.alive || !t.image.visible) continue;
      const life = this._follow(t, b.kind, aim, dt);
      line.push({ t, b, life, behind: isBehind(t) === 1 });
    }
    // Nearest first: those before the bushes, then those behind; lower on the wall is nearer.
    line.sort((a, b) => Number(a.behind) - Number(b.behind) || b.t.image.y - a.t.image.y);
    const front = line.filter((l) => !l.behind).length;
    const sizes = line.map((l) => l.t.size);
    sizes.splice(front, 0, 0);
    const slots = slotsFor(sizes, eye.z);
    const cover = slots[front] ?? { z: 0, k: 1 };
    this._quads.step(this._covers(), eye, cover);
    line.forEach((l, i) => {
      const slot = slots[i < front ? i : i + 1] ?? cover;
      if (field && this._draw(l.t, l.b, l.life, field, eye, slot, aim)) this._mine.push(l.t.image);
    });
    for (const b of this._batches.values()) b.end();
    this.shown = this._mine.length;
  }

  private _aimFrom(t: CarnivalTarget, aim: Aim | null): { x: number; y: number } | null {
    return aim ? { x: aim.aimX - t.image.x, y: aim.aimY - t.image.y } : null;
  }

  private _poseIn(t: CarnivalTarget, l: Life, aim: Aim | null) {
    return {
      vx: l.vx,
      vy: l.vy,
      ageS: l.ageS,
      phase: (t.id * 0.37) % 1,
      aim: this._aimFrom(t, aim),
      squash: t.squash,
      flungS: l.flungS,
    };
  }

  private _follow(t: CarnivalTarget, kind: CreatureKind, aim: Aim | null, dt: number): Life {
    let l = this._life.get(t);
    if (!l) {
      l = { x: t.x, y: t.y, vx: t.m.vx, vy: t.m.vy, ageS: 0, yaw: 0, flungS: 0, back: isBehind(t) };
      l.yaw = yawFor(kind, this._poseIn(t, l, aim));
      this._life.set(t, l);
    }
    if (dt > 0) {
      const k = 1 - Math.exp((-dt * 1000) / FOLLOW_MS);
      l.vx += ((t.x - l.x) / dt - l.vx) * k;
      l.vy += ((t.y - l.y) / dt - l.vy) * k;
      l.ageS += dt;
      l.back += (isBehind(t) - l.back) * (1 - Math.exp((-dt * 1000) / POSE.easeMs));
      if (t.state === 'flung') l.flungS += dt;
      else
        l.yaw +=
          (yawFor(kind, this._poseIn(t, l, aim)) - l.yaw) *
          (1 - Math.exp((-dt * 1000) / POSE.easeMs));
    }
    l.x = t.x;
    l.y = t.y;
    return l;
  }

  private _draw(
    t: CarnivalTarget,
    b: CreatureBatch,
    l: Life,
    field: TargetField,
    eye: Eye,
    slot: { readonly z: number; readonly k: number },
    aim: Aim | null,
  ): boolean {
    const img = t.image;
    const p = poseFor(b.kind, this._poseIn(t, l, aim), l.yaw);
    const flung = t.state === 'flung';
    const body = flung ? { sx: 1, sy: 1, rot: 0 } : bodyLook(l.vx, l.vy, l.ageS, (t.id * 0.37) % 1);
    // As big as its sticker is made by the stage, squash and all.
    const size =
      t.size * actorSize(nearness(img.y, field.bounds)) * slot.k * (1 - (1 - POSE.behind) * l.back);
    const wide = (size * img.scaleX * body.sx) / t.baseScale;
    const tall = (size * img.scaleY * body.sy) / t.baseScale;
    const x = img.x - MID.x;
    const y = MID.y - img.y + p.rise * t.size;
    return b.add({
      at: { x: eye.x + (x - eye.x) * slot.k, y: eye.y + (y - eye.y) * slot.k, z: slot.z },
      wide,
      tall,
      deep: Math.min(wide, tall) * p.deep,
      yaw: p.yaw,
      pitch: p.pitch,
      roll: p.roll - img.rotation - body.rot,
      swing: p.swing,
      splashed: t.state !== 'live',
      solid: img.alpha,
      tint: flung ? b.kind.wet : img.isTinted ? lightOf(img.tintTopLeft) : PLAIN,
    });
  }

  private _hide(): void {
    for (const img of [...this._mine, ...this._covers()]) {
      if (!img.active || !img.visible) continue;
      img.setVisible(false);
      this._out.push(img);
    }
  }

  private _unhide(): void {
    for (const img of this._out) if (img.active) img.setVisible(true);
    this._out.length = 0;
  }

  destroy(): void {
    this._over = true;
    const e = Phaser.Scenes.Events;
    this._game.events.off(e.PRE_RENDER, this._hide, this);
    this._game.events.off(e.RENDER, this._unhide, this);
    this._unhide();
    this._mine.length = 0;
    this._quads.destroy();
    for (const b of this._batches.values()) b.destroy();
    this._batches.clear();
    this._stage.remove(this._light);
  }
}
