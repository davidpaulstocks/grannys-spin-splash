/**
 * The theatre around a place villain (owner: bosses should be the most dramatic characters): a big
 * name card as it lands, wordless taunt bubbles, an entrance flyby and a flock of henchmen that
 * circle it and scatter when it falls. Pure looks over the boss's target; it never decides damage.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { COLOUR } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import type { CarnivalTarget } from '../CarnivalTarget';
import { BossEmote } from './BossEmote';
import { asVisitorId, villainOf, type Villain } from './villains.data';

export const BOSS_SHOW = {
  /** The name card: how long, ms, and the share of the intro at which it lands. */
  cardMs: 1000,
  cardAt: 0.55,
  /** Taunt bubbles: how long one stays, ms, and the gap between idle taunts, ms. */
  emoteMs: 1300,
  tauntEveryMs: 6500,
  /** Henchmen: bob height px and orbit speed rad/s. */
  bobPx: 14,
  orbitSpeed: 1.1,
  scatterMs: 900,
  /** The entrance flyby: how far above the top edge it cruises, px, and its size. */
  flybyDrop: 90,
  flybyPx: 150,
} as const;

const DEPTH_FLOCK = 14;
const DEPTH_CARD = 46;
const key = (file: string): string => SPRITE_KEYS.visitor(asVisitorId(file));

export class BossShow {
  private readonly _v: Villain | undefined;
  private readonly _emote: BossEmote;
  private readonly _flock: Phaser.GameObjects.Image[] = [];
  private readonly _card: Phaser.GameObjects.Text;
  private readonly _band: Phaser.GameObjects.Image;
  private readonly _flyby: Phaser.GameObjects.Image | null = null;
  private _t = 0;
  private _cardLeft = 0;
  private _cardShown = false;
  private _taunt = BOSS_SHOW.tauntEveryMs;
  private _wasTell = false;
  private _scatter = -1;

  constructor(
    _scene: Phaser.Scene,
    placeId: string,
    private readonly _target: CarnivalTarget,
    _name: string,
    private readonly _onTaunt: (ms: number) => void = () => undefined,
  ) {
    this._v = villainOf(placeId);
    this._emote = new BossEmote(_scene);
    this._card = _scene.add
      .text(view.centreX, view.centreY - 40, _name, textStyle('displayXL', '#FFC93C', '#1F2138'))
      .setOrigin(0.5)
      .setDepth(DEPTH_CARD + 1)
      .setVisible(false);
    this._band = _scene.add
      .image(view.centreX, view.centreY - 40, ART.dim)
      .setDepth(DEPTH_CARD)
      .setTint(COLOUR.ink)
      .setVisible(false);
    const r = this._v?.retinue;
    if (r) {
      for (let i = 0; i < r.count; i++) {
        const f = r.files[i % r.files.length];
        const k = f ? key(f) : '';
        if (!k || !_scene.textures.exists(k)) continue;
        this._flock.push(
          _scene.add.image(0, 0, k).setDepth(DEPTH_FLOCK).setDisplaySize(r.sizePx, r.sizePx),
        );
      }
    }
    const e = this._v?.entrance;
    const ek = e ? key(e) : '';
    if (ek && _scene.textures.exists(ek))
      this._flyby = _scene.add
        .image(view.left - 200, view.top + BOSS_SHOW.flybyDrop, ek)
        .setDepth(DEPTH_FLOCK + 1)
        .setDisplaySize(BOSS_SHOW.flybyPx, BOSS_SHOW.flybyPx);
  }

  /** Per intro frame: `k` is how far through the intro it is (0 to 1). */
  intro(k: number, dt: number): void {
    if (!this._cardShown && k >= BOSS_SHOW.cardAt) {
      this._cardShown = true;
      this._cardLeft = BOSS_SHOW.cardMs;
      this._emote.show('silence', BOSS_SHOW.emoteMs);
      this._onTaunt(BOSS_SHOW.cardMs);
    }
    if (this._flyby) {
      const f = Math.min(1, k / BOSS_SHOW.cardAt);
      const x = view.left - 200 + (this._target.x - view.left + 200) * f;
      this._flyby
        .setPosition(x, view.top + BOSS_SHOW.flybyDrop + Math.sin(f * Math.PI * 2) * 30)
        .setAlpha(k < 0.95 ? 1 : 0)
        .setFlipX(false);
      if (k >= BOSS_SHOW.cardAt)
        this._flyby.setPosition(this._flyby.x + 420 * dt, this._flyby.y - 260 * dt);
    }
  }

  /** Per frame (world seconds) while the fight or its end runs. */
  update(dt: number, fighting: boolean): void {
    this._t += dt;
    const t = this._target;
    this._cardFrame(dt);
    const tell = t.tell;
    if (fighting) {
      if (tell && !this._wasTell) this._emote.show('anger', BOSS_SHOW.emoteMs * 0.7);
      this._taunt -= dt * 1000;
      if (this._taunt <= 0 && !tell && !this._emote.visible) {
        this._taunt = BOSS_SHOW.tauntEveryMs;
        this._emote.show('silence', BOSS_SHOW.emoteMs);
        this._onTaunt(BOSS_SHOW.emoteMs);
      }
    }
    this._wasTell = tell;
    this._emote.update(dt, t.x + t.size * 0.3, t.y - t.size * 0.46);
    this._flockFrame(dt);
  }

  private _cardFrame(dt: number): void {
    if (this._cardLeft <= 0) {
      this._card.setVisible(false);
      this._band.setVisible(false);
      return;
    }
    this._cardLeft -= dt * 1000;
    const k = 1 - Math.max(0, this._cardLeft) / BOSS_SHOW.cardMs;
    const pop = Math.min(1, k / 0.18);
    const fade = Math.min(1, (1 - k) / 0.2);
    this._card
      .setVisible(true)
      .setScale(pop * (1 + 0.2 * Math.sin(Math.min(1, k * 4) * Math.PI)))
      .setAlpha(fade);
    this._band
      .setVisible(true)
      .setDisplaySize(view.width + 8, 150 * pop)
      .setAlpha(0.6 * fade);
  }

  private _flockFrame(dt: number): void {
    const r = this._v?.retinue;
    if (!r) return;
    const t = this._target;
    if (this._scatter >= 0) this._scatter += dt * 1000;
    this._flock.forEach((c, i) => {
      if (this._scatter >= 0) {
        const s = this._scatter / BOSS_SHOW.scatterMs;
        const side = i % 2 === 0 ? -1 : 1;
        c.x += side * 520 * dt;
        c.y -= (240 + 90 * i) * dt;
        c.setAlpha(Math.max(0, 1 - s)).setVisible(s < 1);
        return;
      }
      const a = this._t * BOSS_SHOW.orbitSpeed + (i / this._flock.length) * Math.PI * 2;
      const rad = t.size * r.orbit;
      c.setPosition(
        t.x + Math.cos(a) * rad,
        t.y -
          t.size * 0.12 +
          Math.sin(a) * rad * 0.45 +
          Math.sin(this._t * 5 + i) * BOSS_SHOW.bobPx,
      ).setFlipX(Math.sin(a) < 0);
    });
  }

  /** The villain falls: the henchmen scatter, the bubbles go. */
  defeat(): void {
    this._scatter = 0;
    // A beaten villain stops taunting at once (its bubble hung on over BOSS DOWN!).
    this._emote.hide();
  }

  destroy(): void {
    this._emote.destroy();
    this._card.destroy();
    this._band.destroy();
    this._flyby?.destroy();
    for (const c of this._flock) c.destroy();
  }
}
