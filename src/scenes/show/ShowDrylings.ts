/**
 * The Dry-lings of a show (docs/DRY_SPELL_PLAN.md): a small one in act two that sits beside an
 * instrument and dries it, and Sir Blowdry in act three, who floats over the wall, follows the
 * fastest instrument and blows warm air on its neighbours while holding the act's star back. Both
 * are soaked away with water (a stream aimed at them is not swallowed by the instrument under
 * them) or with taps. This is the manager: it decides who comes and when, applies what they do to
 * the band each frame, takes the water, and pays when one is soaked. The rules are in
 * `entities/dryling/drylingRules.ts` and every number in `dryling.data.ts`.
 */

import { audioOrchestra } from '../../audio/AudioOrchestra';
import { waterSound } from '../../audio/WaterSound';
import {
  DRYLING_MATERIAL,
  SIR_BLOWDRY,
  SMALL_DRYLING,
  TAP_WATER_SECONDS,
  drylingPicture,
  type SmallDrylingKind,
} from '../../entities/dryling/dryling.data';
import {
  blowdryHealthSeconds,
  bossComesTo,
  bossDue,
  capProgress,
  drylingPay,
  fastestIndex,
  smallDue,
  smallDrylingFor,
  spinnerSpacing,
} from '../../entities/dryling/drylingRules';
import type { Spinner } from '../../entities/spinner/Spinner';
import type { VisitorAimPoint } from '../../entities/visitor/Visitor';
import type { WaterParticle } from '../../entities/waterParticle/WaterParticle';
import { spawnImpact } from '../../entities/waterParticle/projectiles/impacts';
import { view } from '../../utils/view';
import { Dryling } from './Dryling';
import type {
  DrylingFrame,
  DrylingHintTarget,
  ShowDrylingsDeps,
  ShowDryling,
} from './drylingTypes';
import { bossSpot, dryTheBand, resetBand, smallSpot } from './drylingPlacement';
import { bakeDrylingArt, removeDrylingArt } from './drylingArt';
import { fullBand, visitorScale } from './showRules';
import { drylingArrived, drylingSoaked } from '../../systems/funnel';

/** A press this far outside a Dry-ling's body still counts as on it, px (a finger is not exact). */
const TAP_REACH_PX = 34;
/** A hit's sound is made at most this often, ms. */
const SOUND_GAP_MS = 120;
/** The aim takes a Dry-ling out to this many times its body's radius where no instrument is under the pointer. */
const AIM_REACH_SCALE = 1.7;
const BASE_STRENGTH = 0.6;

export class ShowDrylings {
  private _small: Dryling | null = null;
  private _boss: Dryling | null = null;
  private _smallCame = false;
  private _bossCame = false;
  private _bossDone = false;
  private _target: Spinner | null = null;
  private _movedAt = 0;
  private _soundAt = -Infinity;
  private readonly _kind: SmallDrylingKind;

  constructor(private readonly _d: ShowDrylingsDeps) {
    this._kind = smallDrylingFor(_d.world.id);
    bakeDrylingArt(_d.scene);
  }

  /** True while any Dry-ling is on stage: no visitor starts then. */
  get out(): boolean {
    return this._small !== null || this._boss !== null;
  }

  /** True while Sir Blowdry is on stage (or about to land): the act's star is held at 90%. */
  get bossOut(): boolean {
    return this._boss !== null;
  }

  /**
   * The act's star fill with Sir Blowdry in the way: held at 90% while he is out, and in act three
   * until he has come (he comes at 90% at the latest, so the star never waits for ever).
   */
  capProgress(progress: number, act: number): number {
    const pending =
      act === 2 && !this._bossCame && bossComesTo(this._d.world.id) && this._bossPictureReady();
    return capProgress(progress, this.bossOut || pending);
  }

  private _bossPictureReady(): boolean {
    return this._d.scene.textures.exists(drylingPicture('boss').key);
  }

  /** The Dry-lings on stage, for the console. */
  get live(): readonly ShowDryling[] {
    const out: ShowDryling[] = [];
    if (this._small) {
      out.push({
        kind: this._kind,
        x: this._small.x,
        y: this._small.y,
        health: this._small.health,
      });
    }
    if (this._boss) {
      out.push({ kind: 'boss', x: this._boss.x, y: this._boss.y, health: this._boss.health });
    }
    return out;
  }

  /** The Dry-lings on stage that a hint hand may come to: where each is, how long out, whether it has had water. */
  get hintTargets(): readonly DrylingHintTarget[] {
    const out: DrylingHintTarget[] = [];
    for (const [key, d] of [
      ['small', this._small],
      ['boss', this._boss],
    ] as const) {
      if (d && !d.gone) {
        out.push({ key, x: d.x, y: d.y, radius: d.hitRadius, ageMs: d.ageMs, touched: d.touched });
      }
    }
    return out;
  }

  /** Where the aim may lock onto a Dry-ling (a shot flies over the instruments to it). */
  get aimPoints(): readonly VisitorAimPoint[] {
    return [this._small, this._boss]
      .filter((x): x is Dryling => x !== null && !x.gone)
      .map((x) => ({
        x: x.x,
        y: x.y,
        aimRadius: x.hitRadius,
        reach: x.hitRadius * AIM_REACH_SCALE,
      }));
  }

  /** Water against the Dry-lings; true when one took the drop. */
  tryBlock(particle: WaterParticle): boolean {
    for (const dryling of [this._boss, this._small]) {
      if (!dryling || !dryling.hits(particle.x, particle.y)) continue;
      particle.blockAndRecycle();
      dryling.wet();
      this._hitEffects(dryling, particle.x, particle.y);
      return true;
    }
    return false;
  }

  /** A press at `at`: true when it landed on a Dry-ling (it counts for part of a second of water). */
  tapAt(at: { readonly x: number; readonly y: number }): boolean {
    for (const dryling of [this._boss, this._small]) {
      if (!dryling || dryling.gone) continue;
      if (Math.hypot(at.x - dryling.x, at.y - dryling.y) >= dryling.hitRadius + TAP_REACH_PX) {
        continue;
      }
      dryling.tap(TAP_WATER_SECONDS);
      this._hitEffects(dryling, at.x, at.y);
      return true;
    }
    return false;
  }

  /** One frame: who arrives, what they do to the band, and who has been soaked away. */
  update(f: DrylingFrame): void {
    const band = this._d.spinners();
    if (f.acting) this._arrivals(f, band);
    this._moveBoss(f.time, band);
    this._applyToBand(band);
    for (const dryling of [this._small, this._boss]) {
      if (dryling?.update(f.delta)) this._soaked(dryling);
    }
  }

  /** Sends everyone away (an act is won, the show has ended) and lets the band wind down as usual again. */
  dismissAll(): void {
    this._small?.destroy();
    this._boss?.destroy();
    this._small = null;
    this._boss = null;
    this._target = null;
    resetBand(this._d.spinners());
  }

  /** Dev tools: a Dry-ling arrives at once (`which` small or boss). */
  summon(which: 'small' | 'boss'): void {
    const band = this._d.spinners();
    if (which === 'small') this._sendSmall(band);
    else this._sendBoss(band);
  }

  /** Dev tools: soaks the Dry-lings on stage away at once. */
  soak(): void {
    for (const dryling of [this._small, this._boss]) {
      if (dryling) {
        dryling.health = 0;
        this._soaked(dryling);
      }
    }
  }

  destroy(): void {
    this.dismissAll();
    removeDrylingArt(this._d.scene);
  }

  private _arrivals(f: DrylingFrame, band: readonly Spinner[]): void {
    const here = this._d.world.id;
    if (this._small === null && smallDue(here, f.act, f.actMs, this._smallCame)) {
      this._sendSmall(band);
    }
    if (this._boss === null && bossDue(here, f.act, f.actMs, f.progress, this._bossCame)) {
      this._sendBoss(band);
    }
  }

  private _sendSmall(band: readonly Spinner[]): void {
    const index = fastestIndex(band.map((s) => s.playingSpeed));
    const target = band[index];
    const picture = drylingPicture(this._kind);
    if (!target || !this._d.scene.textures.exists(picture.key)) return;
    this._smallCame = true;
    drylingArrived('small');
    this._target = target;
    const spec = {
      pictureKey: picture.key,
      heightPx: SMALL_DRYLING.heightPx,
      health: SMALL_DRYLING.soakSeconds,
      warm: false,
      spacing: 0,
    };
    const spot = smallSpot(target, view.centreX);
    this._small = new Dryling(this._d.scene, spec, spot.x, spot.y);
    this._small.arrive(spot.y - SMALL_DRYLING.heightPx * 1.5);
    audioOrchestra.accent('goldenMissed');
  }

  private _sendBoss(band: readonly Spinner[]): void {
    const picture = drylingPicture('boss');
    const first = band[fastestIndex(band.map((s) => s.playingSpeed))] ?? band[0];
    if (!first || !this._d.scene.textures.exists(picture.key)) return;
    this._bossCame = true;
    drylingArrived('boss');
    const spacing = spinnerSpacing(band);
    const spec = {
      pictureKey: picture.key,
      heightPx: SIR_BLOWDRY.heightPx,
      health: blowdryHealthSeconds(this._d.world.id, this._d.firstShow),
      warm: true,
      spacing,
    };
    const spot = bossSpot(first);
    this._boss = new Dryling(this._d.scene, spec, spot.x, spot.y);
    this._boss.arrive(view.top - SIR_BLOWDRY.heightPx);
    this._movedAt = this._d.scene.time.now;
    audioOrchestra.accent('goldenMissed');
  }

  private _moveBoss(time: number, band: readonly Spinner[]): void {
    const boss = this._boss;
    if (!boss || boss.gone || time - this._movedAt < SIR_BLOWDRY.moveEveryMs) return;
    const target = band[fastestIndex(band.map((s) => s.playingSpeed))];
    if (!target) return;
    this._movedAt = time;
    const spot = bossSpot(target);
    boss.glideTo(spot.x, spot.y, SIR_BLOWDRY.moveMs);
  }

  /** What the live Dry-lings do to the band's winding down, set afresh each frame. */
  private _applyToBand(band: readonly Spinner[]): void {
    const small = this._small && !this._small.gone ? this._target : null;
    const boss = this._boss && !this._boss.gone ? this._boss : null;
    dryTheBand(
      band,
      { target: small },
      boss ? { at: { x: boss.x, y: boss.y }, spacing: boss.spec.spacing } : null,
    );
  }

  private _soaked(dryling: Dryling): void {
    const boss = dryling === this._boss;
    drylingSoaked(boss ? 'boss' : 'small');
    const at = { x: dryling.x, y: dryling.y };
    if (boss) {
      this._boss = null;
      this._bossDone = true;
    } else {
      this._small = null;
      this._target = null;
    }
    const d = this._d;
    const yardstick = visitorScale(fullBand(d.world), d.gun.coinBoost);
    const fraction = boss ? SIR_BLOWDRY.payFraction : SMALL_DRYLING.payFraction;
    d.pay.payBurst([at], drylingPay(yardstick, fraction));
    d.fx.burstAt(at.x, at.y, dryling.hitRadius);
    audioOrchestra.accent(boss ? 'golden' : 'cheer');
    dryling.soakedAway(() => undefined);
  }

  private _hitEffects(dryling: Dryling, x: number, y: number): void {
    const d = this._d;
    spawnImpact(d.scene, x, y, d.gun);
    const now = d.scene.time.now;
    if (now - this._soundAt < SOUND_GAP_MS) return;
    this._soundAt = now;
    const pan = ((x - view.left) / (view.right - view.left)) * 2 - 1;
    const kind = dryling === this._boss ? 'boss' : this._kind;
    waterSound.impact(DRYLING_MATERIAL[kind], pan, BASE_STRENGTH);
  }

  /** Dev tools: whether Sir Blowdry has come and been soaked. */
  get bossDefeated(): boolean {
    return this._bossDone;
  }
}
