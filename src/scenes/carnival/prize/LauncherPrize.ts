/**
 * The show of a launcher just bought (`prize`, on for the Carnival; the purchase itself is the shop's,
 * `shop/LauncherShop.ts`). It bursts out of the shop's picture over turning rays in its rarity's colour,
 * hangs for a moment while the world runs slow (longer, the rarer it is), and flies into Granny's hands,
 * where her launcher changes there and then and fires its own way from the next shot; the rarer, the
 * bigger the landing. A press sends it on its way sooner. No words. Padlocks no longer hand launchers
 * over (owner, 2026-12-23: gold buys them); rules in `prizeRules.ts`. New art shows its card (art/showcase.ts).
 */

import Phaser from 'phaser';

import { saveManager } from '../../../systems/SaveManager';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { CarnivalFire } from '../CarnivalFire';
import type { CarnivalFx } from '../CarnivalFx';
import { bakeFreedArt } from '../freed/freedArt';
import type { ScenePieces } from '../sceneHosts';
import { LAUNCHER_RAYS, bakeLauncherRays, fetchPrizeArt, swapRig } from './prizeArt';
import { PrizePulse } from './PrizePulse';
import { heldSpot, takePickLanding } from './prizeSpot';
import { stagedShow, type PrizePose, type PrizeStage, type Pt } from './prizeStage';
import {
  PADLOCK_SHOW,
  PRIZE_ART_WAIT_MS,
  PRIZE_SHOW,
  popScale,
  prizeBeat,
  skipTo,
  type PrizeShow,
} from './prizeRules';
import { launcherDef } from '../launchers/launcherDefs';
import { isShowcaseArt, prizeWaitsFor, showcaseFit, showcaseKey } from '../launchers/art/showcase';
import { CARNIVAL_LADDER } from '../launchers/catalogRules';
import { shopNextLaunchers } from '../shop/shopNext';

export interface PrizeHost {
  readonly scene: Phaser.Scene;
  readonly fx: CarnivalFx;
  readonly fire: CarnivalFire;
  /** Live views of the scene: the cage, the rig in Granny's hands, the round. */
  readonly pieces: ScenePieces;
}

/** A launcher waiting for, or in, its show. */
interface Prize {
  readonly id: string;
  /** Where it bursts out (the shop's picture). */
  readonly from: { x: number; y: number };
  /** Its rarity's colour, and its rarity's rank (0 for common, up the ladder). */
  readonly colour: number;
  readonly tier: number;
  readonly show: PrizeShow & { readonly skipFromMs: number };
  /** How its caller stages it (none: the padlock show at `heldSpot`). */
  readonly stage?: PrizeStage | undefined;
}

const DEPTH = 97;
const HANDS_BELOW_MUZZLE_PX = 70;
const LADDER = CARNIVAL_LADDER;
const FLY_ARC_PX = 90;
/** The launchers whose pictures are fetched ahead: the next one, and the one after. */
const FETCH_AHEAD = 2;
/** Each rarity rank holds the show this much longer (to `TIER_HOLD_MAX_MS` more), and lands bigger. */
const TIER_HOLD_MS = 90;
const TIER_HOLD_MAX_MS = 540;
const TIER_CONFETTI = 6;
const BIG_LANDING_FROM_TIER = 3;

export class LauncherPrize {
  /** The launchers shown in this world so far, in order (the debug read-out). */
  readonly won: string[] = [];
  private readonly _queue: Prize[] = [];
  private _now: Prize | null = null;
  private _t = 0;
  private _landed = false;
  private _flown = false;
  /** The launcher whose picture is still to be put in Granny's hands (its art was late). */
  private _wantRig: string | null = null;
  /** How long the next prize has waited for its picture, ms. */
  private _waitMs = 0;
  private readonly _pulse: PrizePulse;
  readonly _img: Phaser.GameObjects.Image; // with `_rays`, hidden by the unlock's present until REVEAL
  readonly _rays: Phaser.GameObjects.Image;
  private readonly _tick: (time: number, delta: number) => void;
  private readonly _press: () => void;
  /** Runs when a launcher reaches her hands (the shop lets the hits sound its weight). */
  onLanded: ((id: string) => void) | null = null;
  /** Runs as a show begins (its picture pops out), and as it starts its dive to her hands. */
  onBegin: ((id: string) => void) | null = null;
  onFly: ((id: string) => void) | null = null;

  constructor(private readonly _h: PrizeHost) {
    const scene = _h.scene;
    bakeFreedArt(scene);
    bakeLauncherRays(scene);
    this._rays = scene.add
      .image(0, 0, LAUNCHER_RAYS)
      .setDepth(DEPTH - 1)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false);
    this._img = scene.add.image(0, 0, '__DEFAULT').setDepth(DEPTH).setVisible(false);
    this._pulse = new PrizePulse(scene, _h.fx, DEPTH - 2);
    // The next launchers' pictures are fetched behind the play, the world's own first.
    scene.time.delayedCall(PRIZE_SHOW.prefetchMs, () => this.fetchAhead());
    this._tick = (_time, delta) => this._frame(delta);
    this._press = () => {
      if (this._now) this._skip();
    };
    scene.events.on(Phaser.Scenes.Events.UPDATE, this._tick);
    scene.input.on('pointerdown', this._press);
  }

  /** A launcher's show is running or waiting (the shop buys nothing more meanwhile). */
  get showing(): boolean {
    return this._now !== null || this._queue.length > 0;
  }

  /**
   * Shows launcher `id` (already bought and in the save) bursting out of `from`, in its rarity's
   * `colour`, `tier` its rarity's rank: the rarer, the longer it is held up and the bigger it lands.
   */
  present(id: string, from: Pt, colour: number, tier: number, stage?: PrizeStage): void {
    this.won.push(id);
    const hold = Math.min(TIER_HOLD_MAX_MS, Math.max(0, tier) * TIER_HOLD_MS);
    const show = stage
      ? stagedShow(stage)
      : { ...PADLOCK_SHOW, flyAtMs: PADLOCK_SHOW.flyAtMs + hold };
    this._queue.push({ id, from: { x: from.x, y: from.y }, colour, tier, show, stage });
    this.fetchAhead();
  }

  /** Fetches, off the game's thread, the pictures of the launchers the shop sells next. */
  fetchAhead(): void {
    const owned = saveManager.load().unlockedGuns;
    fetchPrizeArt(this._h.scene, [
      ...this._queue.map((q) => q.id),
      ...shopNextLaunchers(owned, LADDER, FETCH_AHEAD),
    ]);
  }

  private _frame(deltaMs: number): void {
    this._tryRig();
    this._pulse.update(deltaMs, this._hands());
    if (!this._now) {
      const next = this._queue[0];
      if (!next) return;
      // A picture still on its way is waited for a moment, so the launcher is seen, not just swapped in.
      const late = !this._h.scene.textures.exists(prizeWaitsFor(next.id));
      if (late && (this._waitMs += deltaMs) < PRIZE_ART_WAIT_MS) return;
      this._waitMs = 0;
      this._queue.shift();
      this._begin(next);
      return;
    }
    this._t += deltaMs;
    this._paint(this._now);
  }

  private _begin(prize: Prize): void {
    this._now = prize;
    this._t = 0;
    this._landed = false;
    this._flown = false;
    const picked = takePickLanding(prize.id); // flown in by the pick's card already: land it, as late art is
    const scene = this._h.scene;
    const key = showcaseKey(prize.id, (k) => scene.textures.exists(k));
    if (!picked) this.onBegin?.(prize.id); // a pick's card needs no present, no pour
    if (picked || !scene.textures.exists(key)) return this._land(prize, picked);
    const depth = prize.stage?.depth ?? DEPTH;
    this._img.setTexture(key).setVisible(true).setScale(0).setRotation(0).setDepth(depth);
    this._rays
      .setVisible(true)
      .setScale(0)
      .setTint(prize.colour)
      .setDepth(depth - (prize.stage?.raysBelow ?? 1));
    const s = this._h.pieces.state;
    s.slowMs = Math.max(s.slowMs, prize.stage?.slowMs ?? prize.show.flyAtMs);
    this._h.fx.ring(prize.from.x, prize.from.y, 2.2, prize.colour);
    this._h.fx.ring(prize.from.x, prize.from.y, 1.4, COLOUR.sunnyGold);
  }

  /** A press during the show sends the launcher on its way (never before it has been seen). */
  private _skip(): void {
    const now = this._now;
    if (!now) return;
    const t = skipTo(this._t, now.show);
    if (t === this._t) return;
    this._t = t;
    this._h.pieces.state.slowMs = 0;
  }

  private _paint(prize: Prize): void {
    const beat = prizeBeat(this._t, prize.show);
    if (beat.phase === 'wait') return;
    const img = this._img;
    const held = prize.stage?.held ?? heldSpot(false, prize.from, this._h.pieces.bounds(), view);
    const hands = this._hands();
    const card = isShowcaseArt(prize.id, img.texture.key);
    const heldScale = showcaseFit(held.w, img.width, img.height, card);
    const handsScale = showcaseFit(PRIZE_SHOW.handsPx, img.width, img.height, card);
    const bob = Math.sin((this._t / 1000) * PRIZE_SHOW.bobHz * Math.PI * 2) * PRIZE_SHOW.bobPx;
    if (beat.phase === 'pop') {
      // Out of the shop's picture: it grows as it travels to where it is held up.
      const k = beat.k * (2 - beat.k);
      img
        .setPosition(
          prize.from.x + (held.x - prize.from.x) * k,
          prize.from.y + (held.y - prize.from.y) * k,
        )
        .setScale(heldScale * popScale(beat.k));
    } else if (beat.phase === 'held') {
      img.setPosition(held.x, held.y + bob).setScale(heldScale);
    } else {
      const k = beat.k * beat.k * (3 - 2 * beat.k);
      img
        .setPosition(
          held.x + (hands.x - held.x) * k,
          held.y + (hands.y - held.y) * k - Math.sin(k * Math.PI) * FLY_ARC_PX,
        )
        .setScale(heldScale + (handsScale - heldScale) * k)
        .setRotation(beat.phase === 'fly' ? (1 - k) * -0.5 : 0);
    }
    const up = beat.phase === 'pop' || beat.phase === 'held';
    // The rays fly with it into her hands, shrinking: a streak of its colour from the shop to the launcher.
    const shrink = beat.phase === 'fly' ? 1 - beat.k * 0.6 : 1;
    const grow = (1 + 0.08 * prize.tier) * (prize.stage?.raysScale ?? 1);
    if (beat.phase === 'fly' && !this._flown) {
      this._flown = true;
      this.onFly?.(prize.id);
    }
    this._rays
      .setVisible(up || beat.phase === 'fly')
      .setPosition(img.x, img.y)
      .setScale((BAKED_SCALE * (held.w * 1.5) * shrink * grow) / 440)
      .setRotation((this._t / 1000) * PADLOCK_SHOW.raysSpin);
    if (beat.phase === 'landed' && !this._landed) this._land(prize, hands);
  }

  /** The launcher reaches her hands: the one she holds and fires is the new one from here on. */
  private _land(prize: Prize, at?: { x: number; y: number }): void {
    this._landed = true;
    this._now = null;
    this._img.setVisible(false);
    this._rays.setVisible(false);
    this._equip(prize.id);
    this.onLanded?.(prize.id);
    if (!at) return;
    const fx = this._h.fx;
    this._pulse.start(at.x, at.y);
    fx.ring(at.x, at.y, 1.6 + 0.15 * prize.tier, prize.colour);
    fx.splash(at.x, at.y, 12 + 2 * prize.tier, 1.3, this._h.fire.bombTint);
    fx.confetti(at.x, at.y - 40, 24 + TIER_CONFETTI * prize.tier);
    fx.kick(prize.tier >= BIG_LANDING_FROM_TIER);
    this._h.pieces.rig()?.kick();
  }

  /** Where the launcher in its show is now (null when no show is running or its picture is not up). */
  pose(): PrizePose | null {
    const now = this._now;
    if (!now || !this._img.visible) return null;
    const { phase } = prizeBeat(this._t, now.show);
    const img = this._img;
    return { id: now.id, x: img.x, y: img.y, w: img.displayWidth, h: img.displayHeight, phase };
  }

  /** Puts launcher `id` in Granny's hands: what it fires changes at once, its picture as soon as it is in. */
  equip(id: string): void {
    fetchPrizeArt(this._h.scene, [id]);
    this._equip(id);
  }

  private _equip(id: string): void {
    const gun = launcherDef(id);
    if (!gun) return;
    this._h.fire.useWater(this._h.fx.water, gun.particleColour, id);
    this._wantRig = id;
    this._tryRig();
  }

  private _tryRig(): void {
    const id = this._wantRig;
    if (id && swapRig(this._h.scene, this._h.pieces, id)) this._wantRig = null;
  }

  /** Where her hands are: a little under the launcher's muzzle. */
  private _hands(): { x: number; y: number } {
    const m = this._h.fire.host.muzzle();
    return { x: m.x, y: m.y + HANDS_BELOW_MUZZLE_PX };
  }

  destroy(): void {
    this._pulse.destroy();
    this._h.scene.events.off(Phaser.Scenes.Events.UPDATE, this._tick);
    this._h.scene.input.off('pointerdown', this._press);
    this._img.destroy();
    this._rays.destroy();
  }
}
