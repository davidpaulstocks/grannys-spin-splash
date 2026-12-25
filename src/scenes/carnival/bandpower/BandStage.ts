/**
 * The band on stage: the line-up's singers standing beside the launcher, each on a soft shadow with its
 * perk badge at its feet, bobbing on the beat in turn. One who has just joined jumps in from below and its
 * badge pops. A toss is a hop and (not in the light mode) a glint on its instrument; the drop itself is
 * `BandDrops`. Pictures are the bandleaders' own, fetched on demand; nothing is drawn until one arrives.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { loadPictures } from '../../../utils/onDemandArt';
import { view } from '../../../utils/view';
import { singerPicture } from '../win/winKeys';
import { STAGE } from './bandpower.data';
import { familyOf } from './bandPowerRules';
import { BADGE_R, GLINT_KEY, SHADOW_KEY, badgeKey } from './perkArt';
import type { StageSpot } from './stageLayout';

interface Member {
  readonly id: string;
  readonly spot: StageSpot;
  readonly root: Phaser.GameObjects.Container;
  readonly body: Phaser.GameObjects.Container;
  readonly badge: Phaser.GameObjects.Image;
  pic: Phaser.GameObjects.Image | null;
  hopMs: number;
}

export class BandStage {
  private readonly _m: Member[] = [];
  private _ms = 0;
  private _dead = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    ids: readonly string[],
    spots: readonly StageSpot[],
    joined: ReadonlySet<string>,
    private readonly _beatMs: number,
    private readonly _light: boolean,
  ) {
    const k = spotKey();
    ids.forEach((id, i) => {
      const spot = spots[i] as StageSpot;
      const shadow = _scene.add.image(0, 0, SHADOW_KEY).setScale(BAKED_SCALE * (spot.height / 92));
      const body = _scene.add.container(0, 0);
      const badge = _scene.add
        .image(0, STAGE[k].iconPx * 0.55, badgeKey(familyOf(id)))
        .setScale((BAKED_SCALE * STAGE[k].iconPx) / BADGE_R);
      // The furthest from Granny is drawn first, so the nearest stands in front.
      const root = _scene.add
        .container(spot.x, spot.y, [shadow, body, badge])
        .setDepth(STAGE.depth + spot.y / 100_000);
      const m: Member = { id, spot, root, body, badge, pic: null, hopMs: 0 };
      this._m.push(m);
      if (joined.has(id)) this._joinIn(m);
    });
    loadPictures(
      _scene,
      ids.map((id) => singerPicture(id)),
      () => this._dress(),
    );
  }

  /** How many stand on stage. */
  get count(): number {
    return this._m.length;
  }

  /** Where musician `i`'s drop leaves from (its hands, about two thirds up). */
  hand(i: number): { x: number; y: number } | null {
    const m = this._m[i];
    if (!m) return null;
    return { x: m.spot.x + m.body.x, y: m.spot.y + m.body.y - m.spot.height * 0.62 };
  }

  /** The id of musician `i`. */
  idAt(i: number): string {
    return this._m[i]?.id ?? '';
  }

  /** Musician `i` throws: a hop and a glint on its instrument. */
  toss(i: number): void {
    const m = this._m[i];
    if (!m) return;
    m.hopMs = 1;
    if (this._light) return;
    const h = this.hand(i);
    if (!h) return;
    const g = this._scene.add
      .image(h.x + 10, h.y, GLINT_KEY)
      .setDepth(STAGE.depth + 1)
      .setScale(BAKED_SCALE * 0.4);
    this._scene.tweens.add({
      targets: g,
      scale: BAKED_SCALE * 1.1,
      angle: 90,
      alpha: 0,
      duration: 360,
      ease: 'Quad.Out',
      onComplete: () => g.destroy(),
    });
  }

  /** Each frame: the bob on the beat, each a quarter beat after the one before; the hop of a toss. */
  update(dtMs: number, hidden: boolean): void {
    this._ms += dtMs;
    for (const [i, m] of this._m.entries()) {
      m.root.setVisible(!hidden);
      const beat = ((this._ms + i * (this._beatMs / 4)) % this._beatMs) / this._beatMs;
      let dy = -Math.abs(Math.sin(beat * Math.PI)) * STAGE.bobPx;
      if (m.hopMs > 0) {
        m.hopMs += dtMs;
        const p = m.hopMs / 260;
        if (p >= 1) m.hopMs = 0;
        else dy -= Math.sin(p * Math.PI) * STAGE.tossHopPx;
      }
      m.body.setY(dy);
      // A squash on landing of each bob, so it reads as a dance and not a float.
      const sq = 1 + Math.max(0, Math.cos(beat * Math.PI * 2)) * 0.04;
      m.body.setScale(1 / sq, sq);
    }
  }

  /** The pictures have arrived: each stands on its shadow, fitted to its height (never wider than tall). */
  private _dress(): void {
    if (this._dead) return;
    for (const m of this._m) {
      const key = singerPicture(m.id).key;
      if (m.pic || !this._scene.textures.exists(key)) continue;
      const img = this._scene.add.image(0, 0, key).setOrigin(0.5, 0.96);
      img.setScale(m.spot.height / Math.max(1, img.height, img.width * 0.95));
      m.body.add(img);
      m.pic = img;
    }
  }

  /** Jumps in from below the screen, lands with a squash, then its badge pops. */
  private _joinIn(m: Member): void {
    const s = this._scene;
    const y = m.spot.y;
    m.root.setY(y + m.spot.height * 1.6).setAlpha(0);
    m.badge.setScale(0);
    const badgeScale = (BAKED_SCALE * STAGE[spotKey()].iconPx) / BADGE_R;
    s.tweens.add({
      targets: m.root,
      y,
      alpha: 1,
      delay: STAGE.joinDelayMs,
      duration: STAGE.joinMs,
      ease: 'Back.Out',
      onComplete: () => {
        if (this._dead) return;
        s.tweens.add({
          targets: m.badge,
          scale: badgeScale * 1.6,
          duration: 180,
          ease: 'Quad.Out',
          yoyo: true,
          onComplete: () => m.badge.setScale(badgeScale),
        });
        if (!this._light) {
          const g = s.add
            .image(m.spot.x, m.spot.y, GLINT_KEY)
            .setDepth(STAGE.depth + 1)
            .setScale(BAKED_SCALE);
          s.tweens.add({
            targets: g,
            scale: BAKED_SCALE * 2.4,
            alpha: 0,
            angle: 120,
            duration: 520,
            onComplete: () => g.destroy(),
          });
        }
      },
    });
  }

  destroy(): void {
    this._dead = true;
    for (const m of this._m) m.root.destroy();
    this._m.length = 0;
  }
}

function spotKey(): 'portrait' | 'landscape' {
  return view.portrait ? 'portrait' : 'landscape';
}
