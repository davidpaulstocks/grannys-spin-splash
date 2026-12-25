/**
 * The one sticker on screen (docs/CARNIVAL_PROGRESS_REWARDS_STRATEGY.md section 4,
 * docs/CARNIVAL_LEGIBILITY_2026-12-24.md "Stickers, the bold style"): a die-cut picture (drawn, or one
 * of the painted ones once loaded) and, when it has one, a shout in chunky extruded letters on a word
 * plate (`StickerWord`); a typographic sticker is the plate alone. A chain sticker carries the chain's
 * length in its middle. Since 2026-12-25 it rides a flat gold award ribbon that slides down over the
 * top strip of the HUD (`stickerBanner.ts`), never in the play field among the creatures (the owner:
 * they "feel like things you can hit"); the picture is a rosette at the ribbon's left end, the word on
 * the right. A shine sweeps the rosette and sparkles twinkle (`StickerFlair`), then the rosette flies to
 * where that progress lives (the cage, the hearts, the villain's hoard) as the ribbon fades, or the
 * ribbon slides back up. Nothing to press, and nothing a throw can touch.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR_HEX } from '../../../../utils/colour';
import { loadPictures } from '../../../../utils/onDemandArt';
import { view } from '../../../../utils/view';
import { WordFace } from '../../words/WordFace';
import { bakeSticker, STICKER_R, stickerScale } from './stickerArt';
import { StickerFlair } from './StickerFlair';
import { StickerWord } from './StickerWord';
import {
  PAINTED,
  isPainted,
  paintedKey,
  paintedPath,
  type PaintedArt,
} from './paintedStickers.data';
import { STICKER, type StickerArt, type StickerKind } from './stickers.data';
import type { Pt } from './stickerRules';
import { bakeBanner } from './stickerBanner';
import {
  BANNER,
  bannerParts,
  bannerSpot,
  bannerWidth,
  type BannerSpot,
} from './stickerBannerRules';
import type { Toast } from './toastPool.data';

interface Live {
  readonly kind: StickerKind;
  readonly toast: Toast;
  readonly at: BannerSpot;
  readonly home: Pt | null;
  readonly tilt: number;
  readonly painted: boolean;
  t: number;
}

const COUNT_COLOUR = COLOUR_HEX.sunnyGold;
/** The chain's length in the middle, a share of the sticker's height. */
const COUNT_SHARE = 0.34;
/** The shine's reach, a share of the sticker's height: a drawn badge, and a painted picture (narrower shapes). */
const SHINE_R = { drawn: 0.4, painted: 0.3 } as const;

export class StickerStage {
  private readonly _box: Phaser.GameObjects.Container;
  /** The gold award ribbon under the sticker (`stickerBanner.ts`). */
  private readonly _ribbon: Phaser.GameObjects.Image;
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _word: StickerWord;
  private readonly _count: WordFace;
  private readonly _flair: StickerFlair;
  private readonly _trail: Phaser.GameObjects.Image | null;
  private _live: Live | null = null;
  private _side = 1;
  /** A sticker reached its home: the home is told (it may pop). */
  onLanded: ((kind: StickerKind) => void) | null = null;

  constructor(private readonly _scene: Phaser.Scene) {
    const r = bannerSpot(view);
    this._ribbon = _scene.add
      .image(0, 0, bakeBanner(_scene, r.w, r.h))
      .setDepth(STICKER.depth - 1)
      .setVisible(false);
    this._box = _scene.add
      .container(0, 0)
      .setDepth(STICKER.depth + 2)
      .setVisible(false);
    this._img = _scene.add.image(0, 0, bakeSticker(_scene, 'stone'));
    this._box.add(this._img);
    this._word = new StickerWord(_scene, STICKER.depth + 1);
    this._count = new WordFace(_scene).setDepth(STICKER.depth + 5);
    this._flair = new StickerFlair(_scene, STICKER.depth + 6);
    // Every glyph a sticker can show is drawn now, so none is drawn in a busy frame.
    this._count.setWord('x0123456789', COUNT_COLOUR).setVisible(false);
    // A faint copy that trails the flight home (left out on a slow phone).
    this._trail = LOW_POWER
      ? null
      : _scene.add
          .image(0, 0, bakeSticker(_scene, 'stone'))
          .setDepth(STICKER.depth - 1)
          .setVisible(false);
    // The painted pictures come behind the play; until each is in, its sticker wears its drawn fallback.
    const arts = Object.keys(PAINTED) as PaintedArt[];
    loadPictures(
      _scene,
      arts.map((a) => ({ key: paintedKey(a), path: paintedPath(a) })),
      () => undefined,
    );
  }

  /** A sticker is on screen. */
  get showing(): boolean {
    return this._live !== null;
  }

  /** The sticker's height for this screen, px. */
  static height(): number {
    return STICKER.hPx[view.portrait ? 'portrait' : 'landscape'];
  }

  /** The texture for `art` now: the painted picture once loaded, else the drawn one. */
  private _texture(art: Toast['art']): { key: string; painted: boolean } {
    if (isPainted(art)) {
      const key = paintedKey(art);
      if (this._scene.textures.exists(key)) return { key, painted: true };
      return { key: bakeSticker(this._scene, PAINTED[art].fallback), painted: false };
    }
    return { key: bakeSticker(this._scene, art as StickerArt), painted: false };
  }

  /** Shows `kind` wearing `toast` on a ribbon at `at`; it flies to `home` (null: it fades); `count` is a chain's length for its middle. */
  show(kind: StickerKind, toast: Toast, spot: BannerSpot, home: Pt | null, count = 0): void {
    const tex = this._texture(toast.art);
    const big = toast.art === 'word';
    this._img.setTexture(tex.key).setVisible(!big);
    this._trail?.setTexture(tex.key);
    this._word.set(
      toast.word,
      isPainted(toast.art) ? 'trophy' : (toast.art as StickerArt),
      toast.id.length,
    );
    // The ribbon is as long as what it carries (a medal alone is a short ribbon).
    const unit = (spot.h * BANNER.wordUnitShare) / (STICKER_R * 2);
    const wordPx = toast.word ? this._word.fit(unit, 1e6).half * 2 : 0;
    const at = { ...spot, w: bannerWidth(spot, !big, wordPx, view.portrait) };
    this._ribbon.setTexture(bakeBanner(this._scene, at.w, at.h));
    const showCount = count > 0 && toast.art === 'chain';
    this._count.setWord(showCount ? `x${count}` : '', COUNT_COLOUR);
    this._side = -this._side;
    this._live = {
      kind,
      toast,
      at,
      home,
      tilt: STICKER.tilt * this._side,
      t: 0,
      painted: tex.painted,
    };
    this._place(this._live);
  }

  /** Per frame, `dtMs` real ms. */
  update(dtMs: number): void {
    const l = this._live;
    if (!l) return;
    l.t += dtMs;
    if (this._place(l)) {
      this._live = null;
      this._box.setVisible(false);
      this._ribbon.setVisible(false);
      this._word.hide();
      this._count.setVisible(false);
      this._flair.hide();
      this._trail?.setVisible(false);
      if (l.home) this.onLanded?.(l.kind);
    }
  }

  /** Lays the sticker out at its age; true when it is over. */
  private _place(l: Live): boolean {
    const spot = l.at;
    const big = l.toast.art === 'word';
    const parts = bannerParts(spot, !big, l.toast.word !== null);
    const h = spot.h * BANNER.rosetteShare;
    const base =
      stickerScale(this._scene, this._img.texture.key, h) * (l.painted ? STICKER.paintedGrow : 1);
    const inEnd = STICKER.inMs;
    const holdEnd = inEnd + STICKER.holdMs;
    const outMs = l.home ? STICKER.flyMs : STICKER.fadeMs;
    if (l.t >= holdEnd + outMs) return true;
    // The ribbon slides down from above the top edge with a little overshoot, holds, then leaves.
    let dy = 0;
    let a = 1;
    let s = 1;
    let fly = 0;
    if (l.t < inEnd) {
      const k = l.t / inEnd;
      dy = -BANNER.dropPx * (1 - k) * (1 - k) + Math.sin(k * Math.PI) * 6;
      s = 0.9 + 0.1 * k;
    } else if (l.t >= holdEnd) {
      const k = (l.t - holdEnd) / outMs;
      if (l.home) fly = k * k * (3 - 2 * k);
      else {
        dy = -BANNER.dropPx * 0.5 * k * k;
        a = 1 - k;
      }
    }
    const y = spot.y + dy;
    // The ribbon itself fades as the rosette flies home.
    this._ribbon
      .setVisible(true)
      .setPosition(spot.x, y)
      .setScale(BAKED_SCALE * s)
      .setAlpha(a * (1 - fly));
    // The rosette: on the ribbon, or on its way home (shrinking, over a little arc).
    let px = parts.picX;
    let py = y;
    let ps = s;
    if (l.home && fly > 0) {
      px = parts.picX + (l.home.x - parts.picX) * fly;
      py = y + (l.home.y - y) * fly - Math.sin(fly * Math.PI) * 40;
      ps = 1 + (STICKER.landScale - 1) * fly;
    }
    const rot =
      l.tilt * 0.4 + Math.sin(l.t / 140) * 0.03 * Math.exp(-Math.max(0, l.t - inEnd) / 500);
    this._box
      .setVisible(!big)
      .setPosition(px, py)
      .setScale(base * ps)
      .setRotation(rot)
      .setAlpha(a);
    const wa = a * (1 - fly);
    const fit = this._word.fit(
      (spot.h * BANNER.wordUnitShare * s) / (STICKER_R * 2),
      Math.max(1, parts.wordMaxW),
    );
    this._word.lay(parts.wordX, y + 2, fit.unit, 0, wa);
    const shineR = big ? 0 : h * (l.painted ? SHINE_R.painted : SHINE_R.drawn) * ps;
    this._flair.lay(px, py, h * ps, rot, l.t < holdEnd ? l.t - inEnd : -1, shineR, a);
    const cs = (h * COUNT_SHARE * ps) / Math.max(1, this._count.height);
    this._count
      .setVisible(this._count.text !== '' && a > 0.01)
      .setPosition(px, py)
      .setScale(cs)
      .setRotation(rot)
      .setAlpha(a);
    if (this._trail) {
      this._trail
        .setVisible(fly > 0.15 && !big)
        .setPosition(parts.picX + (px - parts.picX) * 0.7, y + (py - y) * 0.7)
        .setScale(base * ps * 0.9)
        .setAlpha(0.35 * (1 - fly));
    }
    return false;
  }

  destroy(): void {
    this._box.destroy();
    this._ribbon.destroy();
    this._word.destroy();
    this._count.destroy();
    this._flair.destroy();
    this._trail?.destroy();
  }
}
