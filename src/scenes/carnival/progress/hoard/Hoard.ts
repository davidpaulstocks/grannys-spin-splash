/**
 * The villain's hoard (docs/CARNIVAL_PROGRESS_REWARDS_STRATEGY.md section 8): a small treasure chest
 * at the left end of the villain's health bar, shown only while his bar is on screen (his fight), with
 * a soft glint every six seconds. In the fight the bar is cut into three chunky parts and two gold padlocks
 * sit on it; at two thirds and at one third of his health a padlock smashes and a fistful of gold falls
 * from the chest into the purse (15% of his gold each). At his fall the shop hands the rest to the
 * spill (`HoardSpill.ts`). The total is the shop's own `villainGold`, to the coin. Nothing to press.
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { saveManager } from '../../../../systems/SaveManager';
import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';
import { view } from '../../../../utils/view';
import type { ExtrasHost } from '../../CarnivalExtras';
import { shopNextLauncher } from '../../shop/shopNext';
import { PURSE_ART as PAINTED } from '../../purse/purseArt.data';
import { LADDER, villainGold } from '../../shop/launcherEconomy';
import type { LauncherShop } from '../../shop/LauncherShop';
import { rewardOn } from '../../reward/rewardSwitch';
import { HOARD_CHEST, HOARD_DEPTH, HOARD_LINK } from './hoard.data';
import { HOARD_ART, bakeHoardArt } from './hoardArt';
import {
  glintShare,
  hoardShown,
  hoardSpots,
  linkGold,
  linksSnapped,
  spillOwed,
  type Pt,
} from './hoardRules';
import { HoardSpill } from './HoardSpill';
import { fitHeight, lockKey } from '../../purpose/padlockPip';
import { hoardSeam } from './hoardSeam';
import type { PayoutLink } from '../../payout/payoutLink';

const LINKS = 2;
const TOTAL_POLL_MS = 500;

/** A link's halves in flight after it snapped. */
interface Snap {
  readonly halves: [Phaser.GameObjects.Image, Phaser.GameObjects.Image];
  readonly at: Pt;
  t: number;
}

export class Hoard {
  private readonly _chest: Phaser.GameObjects.Image;
  private readonly _glint: Phaser.GameObjects.Image;
  private readonly _links: Phaser.GameObjects.Image[] = [];
  private readonly _notches: Phaser.GameObjects.Image[] = [];
  private readonly _snaps: Snap[] = [];
  private _spill: HoardSpill | null = null;
  private _round = -1;
  private _snapped = 0;
  private _paid = 0;
  private _total = 0;
  private _pollMs = 0;
  private _alpha = 0;
  private _t = 0;
  /** The chest has gone into this round's spill (it comes back with the next round). */
  private _spent = false;
  private _painted = false;
  /** The count-up (`payout/`): cuts his gold by how the fight went and counts it up (none: the plain total). */
  payout: PayoutLink | null = null;
  /** A link snapped: the Super sticker is offered (index 0 or 1, the chest's place). */
  onLink: ((index: number, at: Pt) => void) | null = null;
  private readonly _tick: (t: number, dt: number) => void;

  constructor(
    private readonly _h: ExtrasHost,
    private readonly _shop: LauncherShop | null,
  ) {
    const scene = _h.scene;
    bakeHoardArt(scene);
    this._chest = scene.add.image(0, 0, HOARD_ART.chest).setDepth(HOARD_DEPTH.bar + 1);
    this._glint = scene.add.image(0, 0, HOARD_ART.glint).setDepth(HOARD_DEPTH.bar + 2);
    for (let i = 0; i < LINKS; i++) {
      this._notches.push(scene.add.image(0, 0, HOARD_ART.notch).setDepth(HOARD_DEPTH.bar));
      this._links.push(scene.add.image(0, 0, lockKey(scene, false)).setDepth(HOARD_DEPTH.bar + 1));
    }
    this._hideAll();
    hoardSeam.fall = (at, total) => this._fall(at, total);
    hoardSeam.paid = () => this._paid;
    this._tick = (_t, dt) => this._frame(Math.min(dt, 50));
    scene.events.on(Phaser.Scenes.Events.UPDATE, this._tick);
  }

  /** Where the chest stands now (the Super sticker flies here). */
  get point(): Pt {
    return { x: this._chest.x, y: this._chest.y };
  }

  /** For the dev checks. */
  get debug(): Record<string, unknown> {
    return {
      round: this._round,
      total: this._total,
      snapped: this._snapped,
      paid: this._paid,
      shown: this._alpha > 0.01,
      spill: this._spill?.debug ?? null,
    };
  }

  private _frame(dtMs: number): void {
    this._t += dtMs;
    const p = this._h.pieces;
    const s = p.state;
    if (s.round !== this._round && !this._spill) this._newRound(s.round);
    this._pollMs -= dtMs;
    if (this._pollMs <= 0 && !this._spent) {
      this._pollMs = TOTAL_POLL_MS;
      const next = shopNextLauncher(saveManager.load().unlockedGuns, LADDER);
      this._total = villainGold(next, view.portrait, s.coinMul);
    }
    const boss = p.boss();
    const fight = boss?.state === 'fight';
    // With the new win all his gold falls at the killing blow: no links, no chest in the fight.
    const inFight = !rewardOn();
    if (inFight && fight && boss) this._snapTo(linksSnapped(boss.hp / boss.maxHp, this._snapped));
    const want =
      inFight &&
      hoardShown({
        spent: this._spent,
        total: this._total,
        coldOpen: s.coldOpenHolds,
        play: s.mode === 'play',
        fight,
      });
    const rate = dtMs / HOARD_CHEST.fadeMs;
    this._alpha = Math.max(0, Math.min(1, this._alpha + (want ? rate : -rate)));
    this._place(fight);
    this._stepSnaps(dtMs);
    if (this._spill?.update(dtMs)) {
      this._spill.destroy();
      this._spill = null;
    }
  }

  private _newRound(round: number): void {
    this._round = round;
    this._snapped = 0;
    this._paid = 0;
    this._spent = false;
  }

  /** Lays the chest, its glint, the notches and the links out for this frame. */
  private _place(fight: boolean): void {
    const at = hoardSpots(view);
    const on = this._alpha > 0.001;
    if (!this._painted && this._h.scene.textures.exists(PAINTED.chestIcon.key)) {
      this._painted = true;
      this._chest.setTexture(PAINTED.chestIcon.key);
    }
    const k = view.portrait ? 'portrait' : 'landscape';
    const scale = this._painted
      ? HOARD_CHEST.hPx[k] / PAINTED.chestIcon.h
      : (BAKED_SCALE * HOARD_CHEST.hPx[k]) / 56;
    const bob = Math.sin((this._t / HOARD_CHEST.bobMs) * Math.PI * 2) * HOARD_CHEST.bobPx;
    const tilt = this._snapped * 0.12;
    this._chest
      .setVisible(on)
      .setAlpha(this._alpha)
      .setPosition(at.chest.x, at.chest.y + bob)
      .setScale(scale)
      .setRotation(tilt);
    const g = glintShare(this._t);
    this._glint
      .setVisible(on && g > 0)
      .setAlpha(this._alpha * g)
      .setPosition(at.chest.x + 12, at.chest.y - 14 + bob)
      .setScale(BAKED_SCALE * (0.4 + 0.6 * g))
      .setRotation(g);
    at.links.forEach((l, i) => {
      const shown = on && fight;
      this._notches[i]?.setVisible(shown).setPosition(l.x, l.y).setScale(BAKED_SCALE).setAlpha(0.8);
      const lock = this._links[i];
      if (!lock) return;
      const key = lockKey(this._h.scene, false);
      if (lock.texture.key !== key) lock.setTexture(key);
      fitHeight(lock, HOARD_LINK.hPx);
      lock.setVisible(shown && i >= this._snapped).setPosition(l.x, l.y - HOARD_LINK.hPx * 0.05);
    });
  }

  /** Snaps links up to `n`: each pays its part from the chest into the purse. */
  private _snapTo(n: number): void {
    while (this._snapped < Math.min(LINKS, n)) {
      const i = this._snapped++;
      const at = hoardSpots(view);
      const l = at.links[i] ?? at.chest;
      this._snapFx(l);
      const gold = linkGold(this._total);
      this._pay(gold, at.chest, LOW_POWER ? HOARD_CHEST.partCoinsLow : HOARD_CHEST.partCoins);
      console.info(`[progress] link ${i + 1} gold=${gold}`);
      this.onLink?.(i, at.chest);
    }
  }

  private _snapFx(at: Pt): void {
    const scene = this._h.scene;
    // The padlock smashes: its top and bottom halves fly apart (cropped from the same picture).
    const key = lockKey(scene, false);
    const half = (top: boolean): Phaser.GameObjects.Image => {
      const img = scene.add.image(at.x, at.y, key).setDepth(HOARD_DEPTH.bar + 2);
      fitHeight(img, HOARD_LINK.hPx);
      const h = img.height / 2;
      return img.setCrop(0, top ? 0 : h, img.width, h);
    };
    const a = half(true);
    const b = half(false);
    this._snaps.push({ halves: [a, b], at, t: 0 });
    const fx = this._h.fx;
    fx.ring(at.x, at.y, 1.4, COLOUR.sunnyGold);
    fx.kick(false);
  }

  private _stepSnaps(dtMs: number): void {
    for (let i = this._snaps.length - 1; i >= 0; i--) {
      const s = this._snaps[i];
      if (!s) continue;
      s.t += dtMs;
      const k = s.t / HOARD_CHEST.snapMs;
      const fall = 900 * (s.t / 1000) ** 2;
      const [a, b] = s.halves;
      a.setPosition(s.at.x - 40 * k, s.at.y - 30 * k + fall)
        .setRotation(-2 * k)
        .setAlpha(1 - k);
      b.setPosition(s.at.x + 40 * k, s.at.y + 10 * k + fall)
        .setRotation(2 * k)
        .setAlpha(1 - k);
      if (k >= 1) {
        a.destroy();
        b.destroy();
        this._snaps.splice(i, 1);
      }
    }
  }

  /** `gold` into the purse, as the shop pays: the bank, the round's tally, READY's burst clock, and coins from `at`. */
  private _pay(gold: number, at: Pt, coins: number): void {
    if (gold <= 0) return;
    const p = this._h.pieces;
    p.state.gold += gold;
    p.state.roundGold += gold;
    this._paid += gold;
    this._shop?.gate?.burst(p.scene.time.now);
    this._h.fx.coins(at.x, at.y, coins, gold);
  }

  /** The villain fell: the rest of his gold spills from the chest (true), unless there is no hoard this round. */
  private _fall(at: Pt, total: number): boolean {
    if (this._spent || total <= 0 || this._spill) return false;
    const plan = this.payout?.plan(total) ?? null;
    const owed = spillOwed(plan?.total ?? total, this._paid);
    this._spent = true;
    const from = this._alpha > 0.01 ? this.point : at;
    this._spill = new HoardSpill(this._h, from, owed, this._painted, (gold) => {
      this._paid += gold;
      this._shop?.gate?.burst(this._h.scene.time.now);
    });
    if (plan) this.payout?.start(plan, this._spill);
    this._alpha = 0;
    this._hideAll();
    console.info(`[progress] fall total=${total} paid=${this._paid} spill=${owed}`);
    return true;
  }

  private _hideAll(): void {
    for (const o of [this._chest, this._glint, ...this._links, ...this._notches])
      o.setVisible(false);
  }

  destroy(): void {
    this._h.scene.events.off(Phaser.Scenes.Events.UPDATE, this._tick);
    if (hoardSeam.fall) hoardSeam.fall = null;
    hoardSeam.paid = null;
    this._spill?.destroy();
    for (const s of this._snaps) for (const h of s.halves) h.destroy();
    for (const o of [this._chest, this._glint, ...this._links, ...this._notches]) o.destroy();
  }
}
