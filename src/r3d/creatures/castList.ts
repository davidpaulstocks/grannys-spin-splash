/** Everyone the stage stands up this frame: the field's creatures, and the pictures the scene flies about beside them (the villain's crows, the villain as he makes his entrance). */

import Phaser from 'phaser';

import type { CarnivalTarget } from '../../scenes/carnival/CarnivalTarget';
import type { TargetField } from '../../scenes/carnival/TargetField';
import { ART } from '../../scenes/carnival/carnivalArt';
import { SPLAT_KEY } from '../../scenes/carnival/depthfire/fenceSplat.data';
import { nearness } from '../../scenes/carnival/depth/depthRules';
import { polish2On } from '../../polish2/polish2';
import { actorSize } from '../diorama/dioramaRules';
import { GLOW_KEY } from '../../scenes/carnival/cast2/cast2.data';
import { COVER_DEPTH } from '../diorama/occluder.data';
import { FIELD_DEPTH, FLOCK_DEPTH, LIFTED_DEPTH } from './creatures.data';
import type { Seen } from './creatureLife';
import { BOSS_CLIP } from '../bossrig/bossB.data';
import { bossOf, type BossRead } from '../bossrig/bossB';
import { isBossRig } from '../rigged/boss/bossRig';
import { bodyOf, type Body } from './pictures';
import type { Wear } from './portraits/Worn';
import { canLay } from './StickerQuads';

export type Img = Phaser.GameObjects.Image;

export interface Actor extends Seen {
  readonly img: Img;
  /** The model that stands in for it, null for a picture that stays one. */
  readonly body: Body | null;
  /** One of the two villains with a rig and no other model (`bossrig/`), and what his picture shows him at. */
  readonly boss?: BossRead | null;
  /** How far the picture is turned on the screen when it hangs in a turning box (else its own turn). */
  readonly rot?: number;
  readonly target: CarnivalTarget | null;
  /** Its longest side as drawn, before it stretches and squashes. */
  readonly size: number;
  /** How the scene has stretched it this frame. */
  readonly sx: number;
  readonly sy: number;
  /** It breathes and leans as it goes (the villain and his kind keep their own size). */
  readonly lively: boolean;
}

export interface Gathered {
  readonly actors: Actor[];
  /** Glows behind the singers. */
  readonly halos: Img[];
  /** Soft lights drawn under the field (the villain's warm glow). */
  readonly glows: Img[];
  /** Pictures of a creature drawn above the field, wherever they are. */
  readonly above: { img: Img; body: Body }[];
  /** Pictures of a skeleton's creature that nothing on the stage stands for: they wear its still. */
  readonly flat: { img: Img; wear: Wear }[];
}

function ofField(t: CarnivalTarget, field: TargetField): Actor | null {
  const img = t.image;
  if (!t.alive || !img.visible || img.depth > LIFTED_DEPTH) return null;
  const read = bodyOf(img.texture.key);
  const body = read && (t.isBoss || t.state === 'live') ? read : read && { ...read, face: 'hit' };
  const boss = bossOf(img.texture.key);
  if (!body && !boss && !canLay(img) && !t.struck) return null;
  return {
    img,
    body: body as Body | null,
    boss,
    target: t,
    x: img.x,
    y: img.y,
    squash: t.squash,
    // Under the blow it is still itself: it tumbles when it is let go, unless its exit poses it.
    flung: t.state === 'flung' && !t.held && t.exit?.tumble !== false,
    behind: img.depth < COVER_DEPTH,
    size: t.size * (t.isBoss ? 1 : actorSize(nearness(img.y, field.bounds))),
    sx: img.scaleX / t.baseScale,
    sy: img.scaleY / t.baseScale,
    lively: !t.isBoss,
  };
}

function loose(img: Img, body: Body | null): Actor {
  const size = Math.max(img.width, img.height);
  return {
    img,
    body,
    target: null,
    x: img.x + (0.5 - img.originX) * img.displayWidth,
    y: img.y + (0.5 - img.originY) * img.displayHeight,
    squash: 0,
    flung: false,
    behind: false,
    size: size * img.scaleY,
    sx: img.scaleX / img.scaleY,
    sy: 1,
    lively: false,
  };
}

/** A villain's picture wherever it hangs (the cold open holds it in a box): stood where it is seen. */
function looseBoss(img: Img, boss: BossRead | null, body: Body | null = null): Actor {
  const m = img.getWorldTransformMatrix();
  const own = loose(img, body);
  return { ...own, boss, x: m.tx, y: m.ty, size: Math.max(img.width, img.height) * m.scaleY, rot: m.rotation };
}

/** Reads the scene as it is now. */
export function gather(
  scene: Phaser.Scene,
  field: TargetField | undefined,
  wearOf: (key: string) => Wear | null = () => null,
  /** Whether a big surprise's picture is one of the place's skeletons: it is stood up like the rest, not left a painting. */
  rigged: (key: string) => boolean = () => false,
): Gathered {
  const out: Gathered = { actors: [], halos: [], glows: [], above: [], flat: [] };
  const taken = new Set<Img>();
  for (const t of field?.list ?? []) {
    taken.add(t.image);
    const a = field && ofField(t, field);
    if (a) out.actors.push(a);
  }
  const look = (o: Phaser.GameObjects.GameObject, inside: boolean, depth: number): void => {
    if (o instanceof Phaser.GameObjects.Container) {
      if (o.visible && o.alpha > 0) for (const c of o.list) look(c, true, depth);
      return;
    }
    if (!(o instanceof Phaser.GameObjects.Image) || !o.visible || o.alpha <= 0) return;
    if (o.texture.key === ART.halo || o.texture.key === GLOW_KEY) {
      if (!inside && canLay(o)) out.halos.push(o);
      return;
    }
    if (o.texture.key.startsWith(SPLAT_KEY)) {
      if (canLay(o)) out.glows.push(o);
      return;
    }
    if (o.texture.key === ART.glow) {
      if (!inside && o.depth >= COVER_DEPTH && o.depth < FIELD_DEPTH && canLay(o))
        out.glows.push(o);
      return;
    }
    if (taken.has(o) || o.tintFill || o.isCropped) return;
    const boss = depth <= BOSS_CLIP.stageDepth ? bossOf(o.texture.key) : null;
    if (boss) {
      out.actors.push(looseBoss(o, boss));
      return;
    }
    if (!inside && o.depth <= LIFTED_DEPTH && rigged(o.texture.key)) {
      out.actors.push(loose(o, bodyOf(o.texture.key)));
      return;
    }
    const wear = wearOf(o.texture.key);
    if (wear) {
      out.flat.push({ img: o, wear });
      return;
    }
    const body = bodyOf(o.texture.key);
    if (!body) return;
    // A villain with a skeleton enters as himself: his turning portrait is still to be taken as the curtain parts.
    if (inside && depth <= BOSS_CLIP.stageDepth && isBossRig(body.id) && polish2On('curtain')) {
      out.actors.push(looseBoss(o, null, body));
      return;
    }
    const flock = body.id === 'crow_dive' || body.id === 'crow_cage';
    if (!inside && !body.gold && o.depth <= (flock ? FLOCK_DEPTH : LIFTED_DEPTH))
      out.actors.push(loose(o, body));
    else out.above.push({ img: o, body });
  };
  for (const o of scene.children.list) look(o, false, (o as Img).depth);
  return out;
}
