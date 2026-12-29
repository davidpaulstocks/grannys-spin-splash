/** Stands the flats, the props, the lawn, the sky and their shadows on the stage as one geometry, farthest first. */

import type { BufferGeometry } from 'three';

import { AIR, TALL, WIDE, WILD, type PartName, type Place } from './diorama.data';
import { fenceOf, standAt, type Stage, type Stand } from './dioramaRules';
import type { Flat } from './flats';
import { coverPlaces, OCCLUDERS_ON } from './occluder.data';
import { airOn } from '../look/air/air.data';
import { MOTION } from './props.data';
import { activeKit } from '../worlds/stageKit';
import { groundOn } from '../look/ground/ground.data';
import { weatherBoards } from '../look/ground/fenceLook';
import { swapFoliage } from '../look/ground/foliage';
import { groundDecals, groundItems } from '../look/ground/groundPlan';
import type { LookItem } from '../look/ground/lookDraw';
import { Builder, WHITE, blob, hazeAt } from './stageBuilder';
import { lawn, rails, rays, sky } from './stageGround';
import { blades, drifters } from './stageMotion';
import { cloud, drawProp, propPlaces, propShadow, type PropStanding } from './stageProps';
import { KIND } from './stageMaterial';

export { Builder, blob } from './stageBuilder';

interface Standing extends Stand {
  readonly part: PartName;
  readonly turn: number;
  readonly flip: boolean;
  readonly lit: number;
  /** A board that leans: its top is this far across, a share of its height. */
  readonly roll?: number;
}

const RAD = Math.PI / 180;
/** How far the wind bends the top of each flat (0 leaves it still). */
const SWAY: Partial<Record<PartName, number>> = {
  blades: 1.1,
  tulips: 0.7,
  marigolds: 0.7,
  daisies: 0.7,
};

/** One flat, standing. */
function stand(b: Builder, s: Stage, f: Flat, p: Standing): void {
  const haze = hazeAt(s, p.z / s.d);
  const wood = p.part.startsWith('slat');
  const card = wood ? AIR.edgeWood : AIR.edgeCard;
  const c = Math.cos(p.turn * RAD);
  const n = Math.sin(p.turn * RAD);
  const first = b.at.length / 3;
  const side = p.flip ? -1 : 1;
  for (let i = 0; i < f.edge.length; i++) {
    const x = (f.at[i * 3] ?? 0) * p.h * side;
    const y = (f.at[i * 3 + 1] ?? 0) * p.h;
    const z = (f.at[i * 3 + 2] ?? 0) * p.h;
    const e = f.edge[i];
    // The foot of a flat stands in the grass's own shade.
    const foot = Math.min(1, 0.72 + (y / p.h) * 1.6);
    const lit = p.lit * foot;
    // Grass and flowers bend with the wind, more toward their tips.
    const bend = (SWAY[p.part] ?? 0) * Math.min(1, y / p.h) ** 1.6;
    b.point(
      [p.x + x * c + z * n + y * (p.roll ?? 0), p.y + y, p.z - x * n + z * c],
      f.uv[i * 2] ?? 0,
      f.uv[i * 2 + 1] ?? 0,
      e ? card.map((v) => v * lit) : [lit, lit, lit],
      1,
      e ? KIND.plain : KIND.paint,
      haze,
      bend,
      (p.x * 0.011 + p.z * 0.004) % 6.283,
    );
  }
  for (const i of f.index) b.index.push(first + i);
}

/** Its shadow, laid on the lawn away from the sun, and the dark where it meets the ground. */
function cast(b: Builder, s: Stage, f: Flat, p: Standing, strength: number): void {
  const first = b.at.length / 3;
  const c = Math.cos(p.turn * RAD) * (p.flip ? -1 : 1);
  const ids: number[] = [];
  for (let i = 0; i < f.edge.length; i++) {
    const x = (f.at[i * 3] ?? 0) * p.h * c;
    const y = (f.at[i * 3 + 1] ?? 0) * p.h + p.y - s.floorY;
    const fade = strength * Math.max(0.25, 1 - (y / p.h) * 0.6);
    ids.push(
      b.point(
        [p.x + x + y * AIR.falls.x, s.floorY, p.z + y * AIR.falls.z],
        f.uv[i * 2] ?? 0,
        f.uv[i * 2 + 1] ?? 0,
        WHITE,
        fade,
        KIND.cast,
        0,
      ),
    );
  }
  for (let i = 0; i < f.index.length; i += 3) {
    const t = [f.index[i] ?? 0, f.index[i + 1] ?? 0, f.index[i + 2] ?? 0];
    if (!t.some((j) => f.edge[j])) b.index.push(...t.map((j) => first + j));
  }
}

/** The whole still stage. `full` false leaves out the sunbeams and the extra flats. */
export function stageGeometry(
  s: Stage,
  flats: ReadonlyMap<PartName, Flat>,
  full: boolean,
): BufferGeometry {
  const b = new Builder();
  const kit = activeKit();
  const places: Standing[] = (!kit.flats ? [] : s.tall ? TALL : WIDE)
    .filter((p: Place) => full || !p.extra)
    .map((p) => ({
      ...standAt(s, p),
      part: p.part,
      turn: p.turn ?? 0,
      flip: !!p.flip,
      lit: p.lit ?? 1,
    }));
  if (full && kit.flats)
    WILD.at.forEach(([x, z, k], i) => {
      const h = (s.tall ? WILD.h.tall : WILD.h.wide) * k;
      places.push({
        ...standAt(s, { x, z, h }),
        part: WILD.parts[i % WILD.parts.length] ?? 'tulips',
        turn: ((i * 37) % 40) - 20,
        flip: i % 2 === 1,
        lit: 1.2,
      });
    });
  const ground = groundOn();
  const worn = weatherBoards(fenceOf(s), s);
  const boards: Standing[] = ground ? worn : fenceOf(s);
  // The painted blob bushes and crowns are swapped for leafy ones built from clustered cards.
  const leafy = ground ? swapFoliage(s, full, places, propPlaces(s, full)) : null;
  const props: PropStanding[] = leafy?.props ?? propPlaces(s, full);
  const extras: LookItem[] = leafy ? [...groundItems(s, full, worn), ...leafy.items] : [];
  const all: (Standing | PropStanding | LookItem)[] = [
    ...(leafy?.flats ?? places),
    ...boards,
    ...props,
    ...extras,
  ].sort((p, q) => p.z - q.z);
  const fenceZ = boards[0]?.z ?? (kit.shadowFrom ?? 0) * s.d;
  const draw = (list: readonly (Standing | PropStanding | LookItem)[]): void => {
    for (const p of list) {
      if ('look' in p) {
        p.draw(b);
        continue;
      }
      if ('prop' in p) {
        drawProp(b, s, p);
        continue;
      }
      const f = flats.get(p.part);
      if (f) stand(b, s, f, p);
    }
  };
  sky(b, s);
  if (full && kit.air) for (const d of MOTION.clouds.decks) cloud(b, s, d.y, d.z, d.alpha, d.speed);
  lawn(b, s);
  if (ground) groundDecals(b, s, full);
  draw(all.filter((p) => p.z < fenceZ));
  rails(b, s, boards);
  // Every shadow lies on the lawn before anything in front of the fence stands on it.
  const front = all.filter((p) => p.z >= fenceZ);
  for (const p of front) {
    if ('look' in p) {
      p.shade?.(b);
      continue;
    }
    if ('prop' in p) {
      propShadow(b, s, p);
      continue;
    }
    const f = flats.get(p.part);
    if (f) cast(b, s, f, p, AIR.cast);
    if (!p.part.startsWith('slat'))
      blob(b, [p.x, s.floorY, p.z + p.h * 0.05], p.h * 0.5, p.h * 0.22, AIR.blob);
  }
  if (OCCLUDERS_ON && kit.cover)
    for (const c of coverPlaces(s.tall)) {
      const at = standAt(s, c);
      const wide = c.id === 'tree' ? 0.2 : 0.8;
      blob(b, [at.x + at.h * 0.06, s.floorY, at.z + 10], at.h * wide, at.h * 0.16, AIR.blob * 1.3);
    }
  draw(front);
  if (full) {
    if (!airOn()) rays(b, s);
    if (kit.blades) blades(b, s);
    drifters(b, s);
  }
  return b.done();
}
