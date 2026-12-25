/**
 * The musician card (owner, 2026-12-25): as the singer bursts free, a framed card flips in over the stage
 * (its border in a rarity colour by place, the bandleader's picture, its name, a round badge with its
 * instrument), holds about 1.2 s over slow rays with a chime, then shrinks and flies to its spot (the
 * corner cage, or the band strip once one names its own spot: `musicianCardTarget`). The frame is baked
 * once per size and colour; the rest are images. No sentences.
 */

import Phaser from 'phaser';

import { bandleaderFor } from '../../../entities/bandleader/bandleader.data';
import { rarityColour } from '../../../ui/gunRarity';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { LAUNCHER_RAYS, bakeLauncherRays } from '../prize/prizeArt';
import { unlockSound } from '../unlock/unlockSound';
import { singerPicture } from '../win/winKeys';
import { musicianCardTarget, type Pt } from './chestSeam';
import { LEADER_INSTRUMENT, MUSICIAN_CARD as C, cardRarity } from './musicianCard.data';

const instrumentKey = (name: string): string => `chest_instr_${name}`;

/** Fetches the instrument picture of `placeId`'s bandleader ahead (off the game's thread when it can). */
export function fetchMusicianArt(scene: Phaser.Scene, placeId: string): void {
  const name = LEADER_INSTRUMENT[placeId];
  if (!name || scene.textures.exists(instrumentKey(name))) return;
  scene.load.image(instrumentKey(name), `sprites/instruments/${name}.webp`);
  if (!scene.load.isLoading()) scene.load.start();
}

/** Bakes the card's frame (border, face, gold trim) and the badge once for this size and colour. */
function bakeFrame(scene: Phaser.Scene, w: number, h: number, colour: number): string {
  const key = `chest-card-${w}x${h}-${colour.toString(16)}`;
  if (scene.textures.exists(key)) return key;
  const s = BAKED_SCALE > 0 ? 1 / BAKED_SCALE : 1;
  const g = scene.make.graphics({}, false);
  const W = w * s;
  const H = h * s;
  const r = C.radius * s;
  const b = C.border * s;
  g.fillStyle(COLOUR.ink, 1).fillRoundedRect(0, 0, W, H, r);
  g.fillStyle(colour, 1).fillRoundedRect(3 * s, 3 * s, W - 6 * s, H - 6 * s, r - 3 * s);
  g.fillStyle(0xffffff, 0.25).fillRoundedRect(3 * s, 3 * s, W - 6 * s, H * 0.42, r - 3 * s);
  g.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(b, b, W - 2 * b, H - 2 * b, r - b);
  g.fillStyle(COLOUR.cloud, 1).fillRoundedRect(
    b + 4 * s,
    b + 4 * s,
    W - 2 * b - 8 * s,
    H - 2 * b - 8 * s,
    r - b - 4 * s,
  );
  g.fillStyle(colour, 0.22).fillCircle(W / 2, H * 0.42, W * 0.36);
  g.generateTexture(key, Math.ceil(W), Math.ceil(H));
  g.destroy();
  return key;
}

function bakeBadge(scene: Phaser.Scene, d: number, colour: number): string {
  const key = `chest-badge-${d}-${colour.toString(16)}`;
  if (scene.textures.exists(key)) return key;
  const s = BAKED_SCALE > 0 ? 1 / BAKED_SCALE : 1;
  const R = (d / 2) * s;
  const g = scene.make.graphics({}, false);
  g.fillStyle(COLOUR.ink, 1).fillCircle(R, R, R);
  g.fillStyle(colour, 1).fillCircle(R, R, R - 3 * s);
  g.fillStyle(COLOUR.cloud, 1).fillCircle(R, R, R - 8 * s);
  g.generateTexture(key, Math.ceil(2 * R), Math.ceil(2 * R));
  g.destroy();
  return key;
}

export class MusicianCard {
  private readonly _root: Phaser.GameObjects.Container;
  private readonly _rays: Phaser.GameObjects.Image;
  private readonly _w: number;
  private _t = 0;
  private _chimed = false;
  private _from: Pt = { x: 0, y: 0 };

  constructor(
    scene: Phaser.Scene,
    placeId: string,
    index: number,
    private readonly _centre: Pt,
    private readonly _fallback: Pt,
    private readonly _light: boolean,
  ) {
    const s = scene;
    const k = view.portrait ? 'portrait' : 'landscape';
    const w = C.w[k];
    const h = C.h[k];
    this._w = w;
    const colour = rarityColour(cardRarity(index));
    bakeLauncherRays(s);
    this._rays = s.add
      .image(_centre.x, _centre.y, LAUNCHER_RAYS)
      .setDepth(C.depth - 1)
      .setTint(colour === COLOUR.softSlate ? COLOUR.sunnyGold : colour)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0);
    this._root = s.add.container(_centre.x, _centre.y).setDepth(C.depth).setScale(0, 0.6);
    const frame = s.add.image(0, 0, bakeFrame(s, w, h, colour)).setScale(BAKED_SCALE);
    this._root.add(frame);
    const pic = singerPicture(placeId).key;
    const box = w - 2 * C.border - 30;
    if (s.textures.exists(pic)) {
      const img = s.add.image(0, -h * 0.08, pic);
      img.setScale(Math.min(box / img.width, (h * 0.58) / img.height));
      this._root.add(img);
    }
    const name = bandleaderFor(placeId)?.name ?? '';
    const t = s.add
      .text(0, h / 2 - C.border - 40, name, textStyle('displayM', COLOUR_HEX.ink, COLOUR_HEX.cloud))
      .setOrigin(0.5, 0.5);
    if (t.width > w - 2 * C.border - 20) t.setScale((w - 2 * C.border - 20) / t.width);
    this._root.add(t);
    const inst = LEADER_INSTRUMENT[placeId];
    if (inst) {
      const bx = w / 2 - C.border - C.badgePx * 0.35;
      const by = -h / 2 + C.border + C.badgePx * 0.35;
      this._root.add(s.add.image(bx, by, bakeBadge(s, C.badgePx, colour)).setScale(BAKED_SCALE));
      if (s.textures.exists(instrumentKey(inst))) {
        const ic = s.add.image(bx, by, instrumentKey(inst));
        ic.setScale((C.badgePx * 0.66) / Math.max(ic.width, ic.height));
        this._root.add(ic);
      }
    }
    this._rank = Math.min(4, Math.floor(index / 5));
  }

  private readonly _rank: number;

  /** Per frame (real ms); true when it has landed and gone. */
  update(dtMs: number): boolean {
    this._t += dtMs;
    const t = this._t - C.delayMs;
    const r = this._root;
    if (t < 0) return false;
    if (!this._chimed) {
      this._chimed = true;
      unlockSound.chime(this._rank, !this._light, false);
    }
    const flyAt = C.inMs + C.holdMs;
    if (t < C.inMs) {
      // A flip: edge-on to face-on, with a little overshoot.
      const k = t / C.inMs;
      const e = Phaser.Math.Easing.Back.Out(k);
      r.setScale(Math.max(0.01, e), 0.6 + 0.4 * e).setRotation((1 - k) * -0.12);
      this._rays.setAlpha(0.8 * k);
    } else if (t < flyAt) {
      const k = (t - C.inMs) / C.holdMs;
      r.setScale(1 + 0.03 * Math.sin(k * Math.PI * 2), 1).setRotation(0);
      r.y = this._centre.y + Math.sin(k * Math.PI * 2) * 4;
      this._from = { x: r.x, y: r.y };
    } else {
      const k = Math.min(1, (t - flyAt) / C.flyMs);
      const e = k * k * (3 - 2 * k);
      const to = musicianCardTarget(this._fallback);
      r.setPosition(
        this._from.x + (to.x - this._from.x) * e,
        this._from.y + (to.y - this._from.y) * e - Math.sin(e * Math.PI) * 60,
      );
      r.setScale(1 + (C.endScale - 1) * e)
        .setRotation(e * 0.3)
        .setAlpha(k > 0.85 ? (1 - k) / 0.15 : 1);
      this._rays.setAlpha(0.8 * (1 - k));
      if (k >= 1) return true;
    }
    this._rays
      .setPosition(r.x, r.y)
      .setRotation(this._t / 1400)
      .setScale((BAKED_SCALE * this._w * 2.2) / 440);
    return false;
  }

  destroy(): void {
    this._root.destroy();
    this._rays.destroy();
  }
}
