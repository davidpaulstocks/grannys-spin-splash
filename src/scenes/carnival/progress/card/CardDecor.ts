/**
 * What the map card gains at a win (docs/CARNIVAL_PROGRESS_REWARDS_STRATEGY.md section 3), all inside
 * the card's own container so it moves, scales and is flown into with it, and all inside its beat:
 * Granny's flag planted on the place just freed as its colour floods in (and on the places freed
 * before), its stars stamped one by one, the band's faces riding the bus (the one just freed hopping
 * in as it sets off), and the next villain's hoard with its gold on a tag. Pictures are baked or the
 * purse's painted chest; faces are drawn from the singers' pictures already loaded.
 */

import type Phaser from 'phaser';

import { saveManager } from '../../../../systems/SaveManager';
import { BAKED_SCALE } from '../../../../utils/bake';
import { view } from '../../../../utils/view';
import { shopNextLauncher } from '../../shop/shopNext';
import { PriceTag } from '../../purse/PriceTag';
import { PURSE_ART as PAINTED } from '../../purse/purseArt.data';
import { LADDER, villainGold } from '../../shop/launcherEconomy';
import { cueK } from '../../win/beatRules';
import type { CardContext, CardDecor } from '../../win/cardSeam';
import type { JourneyCard } from '../../win/JourneyCard';
import { WIN_BEATS, WIN_LOOK } from '../../win/win.data';
import { placeAt, singerPicture } from '../../win/winKeys';
import type { WinFrame } from '../../win/winRules';
import { HOARD_ART, bakeHoardArt } from '../hoard/hoardArt';
import { bakeFace } from '../progressArt';
import { stickerNote } from '../stickers/stickerSound';
import { CARD_ART, CARD_ART_PX, bakeCardArt } from './cardArt';
import { CARD_CUES, CARD_LOOK, STAR_CUES, bandFaces, stampScale, starSpot } from './cardRules';

const MOST_STARS = 3;

export class CardDecorView implements CardDecor {
  private readonly _flags: Phaser.GameObjects.Image[] = [];
  private readonly _flag: Phaser.GameObjects.Image;
  private readonly _stars: Phaser.GameObjects.Image[] = [];
  private readonly _ride: Phaser.GameObjects.Container;
  private readonly _faces: Phaser.GameObjects.Image[] = [];
  private readonly _hoard: Phaser.GameObjects.Container;
  private readonly _tag: PriceTag | null;
  private readonly _h: number;
  private _starsShown = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _card: JourneyCard,
    ctx: CardContext,
  ) {
    bakeCardArt(_scene);
    bakeHoardArt(_scene);
    const s = _card.spots;
    const h = s.h;
    this._h = h;
    const box = _card.box;
    const flagAt = (p: { x: number; y: number }): Phaser.GameObjects.Image =>
      _scene.add
        .image(p.x + h * 0.02, p.y - h * CARD_LOOK.flagShare * 0.45, CARD_ART.flag)
        .setScale((BAKED_SCALE * h * CARD_LOOK.flagShare) / CARD_ART_PX.flag);
    for (const p of s.lit) {
      const f = flagAt(p);
      this._flags.push(f);
      box.add(f);
    }
    this._flag = flagAt(s.from).setScale(0);
    box.add(this._flag);
    for (let n = 0; n < MOST_STARS; n++) {
      const at = starSpot(n, h);
      const won = n < ctx.stars;
      const img = _scene.add
        .image(s.from.x + at.x, s.from.y + at.y, won ? CARD_ART.star : CARD_ART.starPale)
        .setScale(0);
      this._stars.push(img);
      box.add(img);
    }
    this._ride = _scene.add.container(0, 0);
    this._buildFaces(ctx);
    box.add(this._ride);
    this._hoard = _scene.add.container(0, 0).setScale(0);
    this._tag = this._buildHoard(ctx);
    box.add(this._hoard);
    console.info(`[progress] card stars=${ctx.stars} riders=${this._faces.length}`);
  }

  /** The faces behind the jet, from the singers' pictures already loaded (a missing one is left out). */
  private _buildFaces(ctx: CardContext): void {
    const px = Math.max(8, Math.round(this._h * CARD_LOOK.faceShare));
    for (const i of bandFaces(ctx.index, ctx.freed)) {
      const key = bakeFace(this._scene, singerPicture(placeAt(i)).key, 'colour', px);
      if (!key) continue;
      const img = this._scene.add.image(0, 0, key).setScale(BAKED_SCALE);
      img.setData('fresh', i === ctx.index);
      this._faces.push(img);
      this._ride.add(img);
    }
  }

  /** The next villain's hoard: the overflowing chest and its gold (none when every launcher is owned). */
  private _buildHoard(ctx: CardContext): PriceTag | null {
    const next = shopNextLauncher(saveManager.load().unlockedGuns, LADDER);
    const gold = villainGold(next, view.portrait, this._coinMul());
    if (gold <= 0 || !placeAt(ctx.index + 1)) return null;
    const s = this._card.spots;
    const vh = this._h * WIN_LOOK.villainShare;
    this._hoard.setPosition(s.villain.x + vh * 0.62, s.villain.y + vh * 0.28);
    const painted = this._scene.textures.exists(PAINTED.chest5.key);
    const chest = this._scene.add.image(0, 0, painted ? PAINTED.chest5.key : HOARD_ART.chest);
    chest.setScale((this._h * CARD_LOOK.hoardShare) / Math.max(1, chest.height));
    const tag = new PriceTag(this._scene);
    tag.setValue(gold);
    tag.box.setPosition(0, this._h * CARD_LOOK.hoardShare * 0.62);
    tag.box.setScale((this._h * CARD_LOOK.tagShare) / 34);
    this._hoard.add([chest, tag.box]);
    return tag;
  }

  /** The coin multiple of the launcher in hand, read as the shop sets it (1 when unknown). */
  private _coinMul(): number {
    const st = (this._scene as unknown as { state?: { coinMul?: number } }).state;
    return st?.coinMul ?? 1;
  }

  update(f: WinFrame, tMs: number): void {
    const k = (c: (typeof STAR_CUES)[number]): number => (f.skipped ? 1 : cueK(WIN_BEATS, c, tMs));
    this._flag.setScale(
      (BAKED_SCALE * this._h * CARD_LOOK.flagShare * stampScale(f.skipped ? 1 : f.bloom)) /
        CARD_ART_PX.flag,
    );
    const starPx = (BAKED_SCALE * this._h * CARD_LOOK.starShare) / CARD_ART_PX.star;
    this._stars.forEach((img, n) => {
      const cue = STAR_CUES[n];
      const kk = cue ? k(cue) : 1;
      img.setScale(starPx * stampScale(kk)).setRotation((1 - Math.min(1, kk)) * 0.6);
      // Three rising ticks on the band's chime as the stars land (silent for a skipped moment).
      if (kk > 0 && n >= this._starsShown && !f.skipped) {
        this._starsShown = n + 1;
        stickerNote([3, 5, 8][n] ?? 8);
      }
    });
    this._rideBus(f, k(CARD_CUES.hopIn));
    this._hoard.setScale(f.skipped ? 1 : Math.max(0, f.villain));
    this._tag?.update(16, 1);
  }

  /** The faces follow the jet in a line behind it, upright; the one just freed hops in. */
  private _rideBus(f: WinFrame, hopIn: number): void {
    const bus = this._card.bus;
    const n = this._faces.length;
    if (!bus || n === 0) {
      this._ride.setVisible(false);
      return;
    }
    this._ride.setVisible(true).setPosition(bus.x, bus.y).setRotation(bus.rotation);
    this._faces.forEach((img, i) => {
      // Nose up in the picture, Granny at the controls: they are towed behind, the newest at the front.
      const y = bus.displayHeight * 0.5 + (n - 0.5 - i) * this._h * CARD_LOOK.faceShare;
      const fresh = img.getData('fresh') === true;
      const s = fresh ? stampScale(f.skipped ? 1 : hopIn) : 1;
      const hop = fresh && hopIn > 0 && hopIn < 1 ? Math.sin(hopIn * Math.PI) * this._h * 0.03 : 0;
      img
        .setPosition(hop, y)
        .setRotation(-bus.rotation)
        .setScale(BAKED_SCALE * s);
    });
  }

  destroy(): void {
    // Everything lives in the card's container, which the card destroys; only the tag's own parts are ours.
    this._tag?.destroy();
  }
}

/** The card seam's builder (set by the late chunk). */
export function buildCardDecor(
  scene: Phaser.Scene,
  card: JourneyCard,
  ctx: CardContext,
): CardDecor | null {
  return new CardDecorView(scene, card, ctx);
}
