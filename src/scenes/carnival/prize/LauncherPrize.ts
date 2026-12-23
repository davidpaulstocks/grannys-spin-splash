/**
 * The launcher prize on screen (`prize`, on for the Carnival): every padlock that breaks hands over the
 * next launcher up the ladder, at once and for keeps (owned and selected in the save). In the middle of
 * play it bursts out of the padlock over turning rays under a NEW flag, hangs for a moment while the
 * world runs slow, and flies into Granny's hands, where her launcher changes there and then and fires
 * its own way from the next shot; a press sends it on its way sooner. The last padlock's is shown beside
 * the freed singer in the FREE! wrap-up; with the end-of-place moment (`win`) it pays at once like the
 * others, as the cage bursts. The rules are in `prizeRules.ts`.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { GUN_DEFS } from '../../../entities/gun/gun.data';
import { winOn } from '../../../systems/btFactors';
import { prizeWon } from '../../../systems/funnelVerb';
import { saveManager } from '../../../systems/SaveManager';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import type { CarnivalFire } from '../CarnivalFire';
import type { CarnivalFx } from '../CarnivalFx';
import { FREED_RAYS, bakeFreedArt } from '../freed/freedArt';
import type { ScenePieces } from '../sceneHosts';
import { fetchPrizeArt, swapRig } from './prizeArt';
import { PrizePulse } from './PrizePulse';
import { heldSpot } from './prizeSpot';
import {
  NO_PRIZES,
  PADLOCK_SHOW,
  PRIZE_ART_WAIT_MS,
  PRIZES_PER_WORLD,
  PRIZE_SHOW,
  nextLauncherId,
  nextLaunchers,
  popScale,
  prizeBeat,
  prizesOwed,
  skipTo,
  withPrize,
  type PrizeCount,
} from './prizeRules';

export interface PrizeHost {
  readonly scene: Phaser.Scene;
  readonly fx: CarnivalFx;
  readonly fire: CarnivalFire;
  /** Live views of the scene: the cage, the rig in Granny's hands, the round. */
  readonly pieces: ScenePieces;
}

/** A prize waiting for, or in, its show. */
interface Prize {
  readonly id: string;
  /** Won with the boss beaten: shown in the FREE! wrap-up, beside the singer. */
  readonly rescue: boolean;
  /** Where it bursts out (the padlock that broke). */
  readonly from: { x: number; y: number };
}

const DEPTH = 97;
const NEW_LIFT = 0.42;
const HANDS_BELOW_MUZZLE_PX = 70;
const LADDER = GUN_DEFS.map((g) => g.id);
const FLY_ARC_PX = 90;

export class LauncherPrize {
  /** The launchers won in this world so far, in order (the debug read-out). */
  readonly won: string[] = [];
  private _count: PrizeCount = NO_PRIZES;
  private readonly _queue: Prize[] = [];
  private _now: Prize | null = null;
  private _t = 0;
  private _landed = false;
  /** The launcher whose picture is still to be put in Granny's hands (its art was late). */
  private _wantRig: string | null = null;
  /** How long the next prize has waited for its picture, ms. */
  private _waitMs = 0;
  private readonly _pulse: PrizePulse;
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _rays: Phaser.GameObjects.Image;
  private readonly _flag: Phaser.GameObjects.Text;
  private readonly _tick: (time: number, delta: number) => void;
  private readonly _press: () => void;

  constructor(private readonly _h: PrizeHost) {
    const scene = _h.scene;
    bakeFreedArt(scene);
    this._rays = scene.add
      .image(0, 0, FREED_RAYS)
      .setDepth(DEPTH - 1)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false);
    this._img = scene.add.image(0, 0, '__DEFAULT').setDepth(DEPTH).setVisible(false);
    this._flag = scene.add
      .text(0, 0, 'NEW', textStyle('displayM', '#FFC93C', '#1F2138'))
      .setOrigin(0.5)
      .setDepth(DEPTH + 1)
      .setVisible(false);
    this._pulse = new PrizePulse(scene, _h.fx, DEPTH - 2);
    // The next launchers' pictures are fetched behind the play, the world's own first.
    scene.time.delayedCall(PRIZE_SHOW.prefetchMs, () => this._fetchAhead());
    this._tick = (_time, delta) => this._frame(delta);
    this._press = () => {
      if (this._now && !this._now.rescue) this._skip();
    };
    scene.events.on(Phaser.Scenes.Events.UPDATE, this._tick);
    scene.input.on('pointerdown', this._press);
  }

  /** The launcher the next padlock gives, or null when every one is owned. */
  get nextId(): string | null {
    return nextLauncherId(saveManager.load().unlockedGuns, LADDER);
  }

  /** A prize is being shown now (the debug read-out). */
  get showing(): boolean {
    return this._now !== null;
  }

  /** Each play frame: every padlock that has broken since the last frame pays its launcher. */
  update(): void {
    const p = this._h.pieces;
    const arc = p.arc();
    if (!arc) return;
    const was = this._count.round === p.state.round ? this._count.paid : 0;
    const { owed, count } = prizesOwed(this._count, p.state.round, arc.broken);
    this._count = count;
    // The end-of-place moment keeps to one idea a beat: its launcher is not held up beside the singer.
    const rescue = !winOn() && (p.cage()?.active ?? false);
    for (let i = 0; i < owed; i++) this._award(arc.lockPoint(was + i), rescue);
  }

  /** The next launcher is the player's at once: owned and in hand in the save, then shown. */
  private _award(from: { x: number; y: number }, rescue: boolean): void {
    const id = this.nextId;
    if (!id) return;
    saveManager.save(withPrize(saveManager.load(), id));
    this.won.push(id);
    prizeWon();
    console.info(`[verb] prize ${id}`);
    this._queue.push({ id, rescue, from: { x: from.x, y: from.y } });
    this._fetchAhead();
  }

  /** Fetches, off the game's thread, the pictures of the launchers the next padlocks give. */
  private _fetchAhead(): void {
    const owned = saveManager.load().unlockedGuns;
    fetchPrizeArt(this._h.scene, [
      ...this._queue.map((q) => q.id),
      ...nextLaunchers(owned, LADDER, PRIZES_PER_WORLD),
    ]);
  }

  private _frame(deltaMs: number): void {
    this._tryRig();
    this._pulse.update(deltaMs, this._hands());
    if (!this._now) {
      const next = this._queue[0];
      // A rescue's prize waits for the FREE! wrap-up: the singer is thanked first.
      if (!next || (next.rescue && !wrapUpShowing(this._h.scene))) return;
      // A picture still on its way is waited for a moment, so the prize is seen, not just swapped in.
      const late = !this._h.scene.textures.exists(SPRITE_KEYS.gun(next.id));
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
    const scene = this._h.scene;
    const key = SPRITE_KEYS.gun(prize.id);
    // Late art: nothing to show, so the launcher is simply in her hands.
    if (!scene.textures.exists(key)) return this._land(prize);
    this._img.setTexture(key).setVisible(true).setScale(0).setRotation(0);
    this._rays.setVisible(true).setScale(0);
    if (!prize.rescue) {
      const s = this._h.pieces.state;
      s.slowMs = Math.max(s.slowMs, PADLOCK_SHOW.flyAtMs);
      this._h.fx.ring(prize.from.x, prize.from.y, 2.2, COLOUR.sunnyGold);
    }
  }

  /** A press during a padlock's show sends the prize on its way (never before it has been seen). */
  private _skip(): void {
    const t = skipTo(this._t, PADLOCK_SHOW);
    if (t === this._t) return;
    this._t = t;
    this._h.pieces.state.slowMs = 0;
  }

  /** Where the prize is held up, and how wide: beside the singer in the wrap-up, between its padlock and the middle of the sky in play. */
  private _held(prize: Prize): { x: number; y: number; w: number } {
    return heldSpot(prize.rescue, prize.from, this._h.pieces.bounds(), view);
  }

  private _paint(prize: Prize): void {
    const show = prize.rescue && this._queue.length === 0 ? PRIZE_SHOW : PADLOCK_SHOW;
    const beat = prizeBeat(this._t, show);
    if (beat.phase === 'wait') return;
    const img = this._img;
    const held = this._held(prize);
    const hands = this._hands();
    const heldScale = held.w / img.width;
    const handsScale = PRIZE_SHOW.handsPx / img.width;
    const bob = Math.sin((this._t / 1000) * PRIZE_SHOW.bobHz * Math.PI * 2) * PRIZE_SHOW.bobPx;
    if (beat.phase === 'pop') {
      // Out of the padlock: it grows as it travels to where it is held up.
      const k = prize.rescue ? 1 : beat.k * (2 - beat.k);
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
    this._flag.setPosition(img.x, img.y - img.displayHeight * NEW_LIFT - 34).setVisible(up);
    // The rays fly with it into her hands, shrinking: a gold streak from the padlock to the launcher.
    const shrink = beat.phase === 'fly' ? 1 - beat.k * 0.6 : 1;
    this._rays
      .setVisible(up || beat.phase === 'fly')
      .setPosition(img.x, img.y)
      .setScale((BAKED_SCALE * (held.w * 1.5) * shrink) / 440)
      .setRotation((this._t / 1000) * PADLOCK_SHOW.raysSpin);
    if (beat.phase === 'landed' && !this._landed) this._land(prize, hands);
  }

  /** The prize reaches her hands: the launcher she holds and fires is the new one from here on. */
  private _land(prize: Prize, at?: { x: number; y: number }): void {
    this._landed = true;
    this._now = null;
    this._img.setVisible(false);
    this._rays.setVisible(false);
    this._flag.setVisible(false);
    this._equip(prize.id);
    if (!at) return;
    const fx = this._h.fx;
    this._pulse.start(at.x, at.y);
    fx.ring(at.x, at.y, 1.6, COLOUR.sunnyGold);
    fx.splash(at.x, at.y, 12, 1.3, this._h.fire.bombTint);
    fx.confetti(at.x, at.y - 40, 24);
    fx.kick(false);
    this._h.pieces.rig()?.kick();
  }

  /** Puts launcher `id` in Granny's hands: what it fires changes at once, its picture as soon as it is in. */
  private _equip(id: string): void {
    const gun = GUN_DEFS.find((g) => g.id === id);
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
    this._flag.destroy();
  }
}

/** True once the carnival scene has gone to its wrap-up (FREE!): the scene's shared state says so. */
function wrapUpShowing(scene: Phaser.Scene): boolean {
  return (scene as Phaser.Scene & { state?: { mode?: string } }).state?.mode === 'results';
}
