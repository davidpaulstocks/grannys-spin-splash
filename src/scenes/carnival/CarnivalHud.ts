/**
 * The carnival's HUD: the boss bar and the one big shout (and, with the cuts or the launcher shop off,
 * the old gold counter, chain meter and wave pips). With the shop on, the next launcher's gold bar is the
 * coin feedback (`hud/hud.data.ts`): there is no counter in play, and coins taken leave from the bar.
 */

import Phaser from 'phaser';

import { GlyphRow } from '../../ui/GlyphRow';
import { BAKED_SCALE } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { setTextOnce } from '../../utils/textOnce';
import { textStyle } from '../../utils/typography';
import { view } from '../../utils/view';
import { ART } from './carnivalArt';
import { bakeCarnivalCoins } from './coins/carnCoinArt';
import { bakeBossFrame } from './bossBarArt';
import { BOSS_BAR_H, BOSS_NAME_H, BOSS_NAME_STROKE_PX, bossBarLayout } from './bossBarRules';
import { BossBarTrail } from './BossBarTrail';
import { BossHearts } from './bosshit/BossHearts';
import { bossHeartsOn } from './bosshit/bossHitRuntime';
import { CALM_QUIET } from './calm/calm.data';
import { calmNow } from './calm/calmRules';
import { WAVES_PER_ROUND } from './carnival.data';
import { BannerQueue, bannerRank, type BannerAsk } from './words/bannerRules';
import { setBannerBand } from './words/bannerBand';
import { keepBanner } from './verb/simpleRules';
import { setBannerShout } from './words/bannerShout';
import { BannerFace } from './words/BannerFace';
import { prizeOn, simpleOn } from './verb/verbArms';
import { launcherLayout } from './hud/hudLayout';

const DEPTH = 70;
const MARGIN = 22;
const COUNT_EASE = 0.22;
const TEXT_REFRESH_MS = 45;
const CHAIN_BAR_W = 220;
const CHAIN_BAR_H = 14;
const PIP_GAP = 26;
const SHOUT_MS = 1100;
const BAR_PAD = 4;

function fmt(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}

export class CarnivalHud {
  private readonly _coin: Phaser.GameObjects.Image;
  /** The counter and the chain change many times a second: rows of baked glyphs, not Texts (ui/GlyphRow.ts). */
  private readonly _gold: GlyphRow;
  private readonly _chainText: GlyphRow;
  private readonly _chainBack: Phaser.GameObjects.Image;
  private readonly _chainBar: Phaser.GameObjects.Image;
  private readonly _pips: Phaser.GameObjects.Image[] = [];
  private readonly _bossRim: Phaser.GameObjects.Image;
  private readonly _bossBar: Phaser.GameObjects.Image;
  private readonly _bossName: Phaser.GameObjects.Text;
  /** The gold chunk a hit leaves on the bar, and the bar's pop. */
  private readonly _bossTrail: BossBarTrail;
  private _bossShare = 1;
  /** The boss's health as hearts (`bosshit/`), in place of the bar; null brings the bar back (`?bossheart=0`). */
  private readonly _bossHearts: BossHearts | null;
  private readonly _shout: Phaser.GameObjects.Text;
  private _shownGold = 0;
  private _lastText = 0;
  /** One banner at a time, by importance (words/bannerRules.ts). */
  private readonly _banner = new BannerQueue();
  private readonly _face: BannerFace;
  private _pop = 0;
  private _chainShown = 0;
  private _bossUp = false;
  private _clear = false;
  /** Kept simple (`?arm=simple:on`): the coin counter and the boss bar are the whole HUD. */
  private readonly _simple = simpleOn();
  /** The launcher shop's gold bar shows the coins (`prize`, on for the Carnival): no counter. */
  private readonly _counterOn = !prizeOn();

  constructor(scene: Phaser.Scene) {
    setBannerShout((text, colour, ms) => this.shout(text, colour, ms));
    const left = view.left + MARGIN;
    const top = view.top + MARGIN;
    this._coin = scene.add
      .image(left + 20, top + 22, bakeCarnivalCoins(scene).hud)
      .setDepth(DEPTH)
      .setScale(BAKED_SCALE * 1.7)
      .setVisible(this._counterOn);
    this._gold = new GlyphRow(scene, left + 50, top + 22, 'displayM', '#FFC93C', '#1F2138', 'left')
      .setText('0')
      .setDepth(DEPTH)
      .setVisible(this._counterOn);
    const cx = view.centreX;
    this._chainText = new GlyphRow(scene, cx, top + 18, 'displayL', '#F5F2E8', '#1F2138', 'centre')
      .setDepth(DEPTH)
      .setVisible(false);
    this._chainBack = scene.add
      .image(cx, top + 58, ART.dim)
      .setDepth(DEPTH)
      .setDisplaySize(CHAIN_BAR_W + BAR_PAD * 2, CHAIN_BAR_H + BAR_PAD * 2)
      .setAlpha(0.6)
      .setVisible(false);
    this._chainBar = scene.add
      .image(cx - CHAIN_BAR_W / 2, top + 58, ART.white)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH + 1)
      .setTint(COLOUR.sunnyGold)
      .setVisible(false);
    for (let i = 0; i < WAVES_PER_ROUND; i++) {
      this._pips.push(
        scene.add
          .image(
            view.right - MARGIN - 14 - (WAVES_PER_ROUND - 1 - i) * PIP_GAP,
            top + 22,
            ART.droplet,
          )
          .setDepth(DEPTH)
          .setScale(BAKED_SCALE * 1.1)
          .setTint(COLOUR.softSlate)
          .setVisible(!this._simple),
      );
    }
    this._bossRim = scene.add.image(cx, 0, ART.white).setDepth(DEPTH).setVisible(false);
    this._bossBar = scene.add
      .image(0, 0, ART.white)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH + 1)
      .setTint(COLOUR.danger)
      .setVisible(false);
    this._bossTrail = new BossBarTrail(scene);
    this._bossHearts = bossHeartsOn() ? new BossHearts(scene) : null;
    this._bossName = scene.add
      .text(cx, 0, '', textStyle('displayM', '#F5F2E8', '#1F2138'))
      .setStroke('#1F2138', BOSS_NAME_STROKE_PX)
      .setOrigin(0.5)
      .setDepth(DEPTH)
      .setVisible(false);
    this._shout = scene.add
      .text(cx, view.centreY - 40, '', textStyle('displayXL', '#FFC93C', '#1F2138'))
      .setOrigin(0.5)
      .setDepth(DEPTH + 2)
      .setVisible(false);
    this._face = new BannerFace(scene, DEPTH + 2);
  }

  /** Moves the wave dots down by `dy` px (the heart row takes their place at the top right). */
  dropPips(dy: number): void {
    for (const p of this._pips) p.y += dy;
  }

  /** Where flying coins go when nothing else takes them, and where coins taken leave from: the counter, or with no counter the gold bar's middle. */
  get counterPoint(): { x: number; y: number } {
    if (this._counterOn) return { x: this._coin.x, y: this._coin.y };
    const l = launcherLayout(view);
    return { x: l.barLeft + l.barW / 2, y: l.barY };
  }

  /** Bounces the counter (a coin arrived). */
  bump(): void {
    this._pop = 1;
  }

  /** The one big word on the stage. */
  shout(text: string, colour = '#FFC93C', ms = SHOUT_MS): void {
    if (this._simple && !keepBanner(text)) return;
    if (calmNow() && CALM_QUIET.includes(text)) return;
    if (this._banner.offer({ text, colour, ms, rank: bannerRank(text) })) this._show(text, colour);
  }

  private _show(text: string, colour: string): void {
    setTextOnce(this._shout, text, colour);
    this._face.show(this._shout);
    this._shout
      .setVisible(true)
      .setAlpha(1)
      .setScale(1.2 * this._face.fit);
    const w = this._shout.displayWidth;
    const h = this._shout.displayHeight;
    setBannerBand({ x: this._shout.x, y: this._shout.y, w, h });
    this._shout.setScale(0.4);
  }

  private _bannerFrame(dtMs: number): void {
    const next: BannerAsk | null = this._banner.tick(dtMs);
    if (next) this._show(next.text, next.colour);
    const cur = this._banner.current;
    if (!cur) {
      if (this._shout.visible) {
        this._shout.setVisible(false);
        setBannerBand(null);
      }
      return;
    }
    const k = this._banner.shownMs / cur.ms;
    this._shout.setScale(Math.min(1.2, 0.4 + k * 6) * this._face.fit);
    this._shout.setAlpha(Math.min(1, (cur.ms - this._banner.shownMs) / 300));
  }

  /** A boss has the stage: the wave dots and the chain meter are put away until it is gone. */
  setClear(on: boolean): void {
    this._clear = on;
    for (const p of this._pips) p.setVisible(!on && !this._bossUp && !this._simple);
  }

  /** The one boss bar: name above a chunky bar (hide with `share < 0`). The wave dots step aside while it shows. */
  boss(name: string, share: number): void {
    const on = share >= 0;
    const hearts = this._bossHearts;
    this._bossRim.setVisible(on && !hearts);
    this._bossBar.setVisible(on && !hearts);
    this._bossName.setVisible(on);
    this._bossUp = on;
    for (const p of this._pips) p.setVisible(!on && !this._clear && !this._simple);
    if (!on) {
      hearts?.hide();
      return this._bossTrail.hide();
    }
    const l = bossBarLayout(view.left, view.right, view.top, view.portrait);
    if (hearts) hearts.show(l, share);
    else {
      this._bossRim
        .setTexture(bakeBossFrame(this._bossRim.scene, l.width))
        .setPosition(l.cx, l.barY)
        .setScale(BAKED_SCALE);
      this._bossBar.setPosition(l.cx - l.width / 2, l.barY);
      this._bossShare = share;
      this._bossTrail.show(l, share);
    }
    this._bossName.setPosition(l.nameX, l.nameY).setText(name).setScale(1);
    // A long name is shrunk to fit over the bar (upright the bar is narrower: it sits beside the cage).
    const fit = l.nameMaxW / Math.max(1, this._bossName.width);
    this._bossName.setScale(Math.min(1, fit, l.nameH / BOSS_NAME_H));
  }

  /** The bar's health and its pop: drawn each frame so a hit's chunk drains and the bar jumps. */
  private _bossFrame(dtMs: number): void {
    if (!this._bossUp) return;
    if (this._bossHearts) return this._bossHearts.update(dtMs);
    const pop = this._bossTrail.update(dtMs);
    const w = bossBarLayout(view.left, view.right, view.top, view.portrait).width;
    this._bossBar.setDisplaySize(Math.max(1, w * this._bossShare), (BOSS_BAR_H - 6) * (1 + pop));
  }

  /** Per frame (real seconds). */
  update(dtMs: number, gold: number, chain: number, fill: number, wave: number): void {
    this._bossFrame(dtMs);
    this._shownGold += (gold - this._shownGold) * COUNT_EASE;
    if (Math.abs(gold - this._shownGold) < 1) this._shownGold = gold;
    this._lastText += dtMs;
    if (this._lastText >= TEXT_REFRESH_MS && this._counterOn) {
      this._lastText = 0;
      this._gold.setText(fmt(this._shownGold));
    }
    this._pop = Math.max(0, this._pop - dtMs / 160);
    if (this._counterOn) this._coin.setScale(BAKED_SCALE * 1.7 * (1 + 0.35 * this._pop));
    const on = chain >= 2 && !this._clear && !this._simple;
    this._chainText.setVisible(on);
    this._chainBack.setVisible(on);
    this._chainBar.setVisible(on);
    if (on) {
      if (chain !== this._chainShown) {
        this._chainText.setText(`x${chain}`).setScale(1.35);
        this._chainShown = chain;
      }
      this._chainText.setScale(Math.max(1, this._chainText.scaleX - dtMs / 400));
      this._chainBar.setDisplaySize(Math.max(1, CHAIN_BAR_W * fill), CHAIN_BAR_H);
    } else {
      this._chainShown = 0;
    }
    if (!this._bossUp && !this._clear)
      this._pips.forEach((p, i) => {
        const cur = ((wave - 1) % WAVES_PER_ROUND) + 1;
        p.setTint(
          i + 1 < cur ? COLOUR.mintGreen : i + 1 === cur ? COLOUR.sunnyGold : COLOUR.softSlate,
        );
      });
    this._bannerFrame(dtMs);
    this._face.frame(this._shout);
  }

  destroy(): void {
    setBannerShout(null);
    setBannerBand(null);
    this._bossTrail.destroy();
    this._bossHearts?.destroy();
    this._face.destroy();
    for (const o of [
      this._coin,
      this._gold,
      this._chainText,
      this._chainBack,
      this._chainBar,
      this._bossRim,
      this._bossBar,
      this._bossName,
      this._shout,
      ...this._pips,
    ])
      o.destroy();
  }
}
