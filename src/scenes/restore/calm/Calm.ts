/** calm/: the budget and the feel (lane 13). Holds the attention slots and the caps, and makes water read as paint. */

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { resolveScore } from '../../../audio/scores';
import { addBaked } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { clockBeatPhase } from '../../game/lightShowRules';
import { RESTORE_DEPTH, SPLASH_SCALE } from '../restore.data';
import type { AttentionKind, CalmPort, Landing, RestoreContext } from '../restore.types';
import { landingRadius } from '../restoreFrame';
import { BackPop } from './BackPop';
import { bakeCalmArt } from './calmArt';
import { CalmBudget, capFlash, capHitStop, capShake, onBeatScale } from './calmBudget';
import { CALM_KEYS, FLASH_MS, SHAKE_MS } from './calm.data';
import { ChorusLights } from './ChorusLights';
import { WetShine } from './WetShine';

const MS_PER_MINUTE = 60000;

export class Calm implements CalmPort {
  private readonly _budget = new CalmBudget();
  private _frozenUntil = 0;
  private _shine: WetShine | null = null;
  private _pop: BackPop | null = null;
  private _chorus: ChorusLights | null = null;
  private _flash: Phaser.GameObjects.Image | null = null;
  private readonly _bpm: number;
  /** The last flash asked for after capping (debug). */
  lastFlash = 0;

  constructor(private readonly _ctx: RestoreContext) {
    this._bpm = resolveScore(_ctx.world.id).bpm;
  }

  get attention(): number {
    return this._budget.count;
  }

  /** Bakes the pictures, wires the bus. */
  start(): void {
    const { scene, bus } = this._ctx;
    bakeCalmArt(scene);
    this._shine = new WetShine(scene);
    this._pop = new BackPop(scene, this);
    bus.on('land', (landing) => this._landed(landing));
    bus.on('back', ({ member }) => this._pop?.back(member));
    bus.once('chorus', () => {
      this._chorus = new ChorusLights(
        scene,
        this._ctx.world.id,
        () => this._ctx.ports.cast.members,
      );
    });
  }

  update(time: number): void {
    this._chorus?.update(time);
  }

  destroy(): void {
    this._chorus?.destroy();
    this._shine?.destroy();
    this._pop?.destroy();
    this._flash?.destroy();
    this._flash = null;
    this._budget.clear();
  }

  request(kind: AttentionKind): boolean {
    return this._budget.request(kind);
  }

  release(kind: AttentionKind): void {
    this._budget.release(kind);
  }

  shake(px: number): void {
    const cam = this._ctx.scene.cameras.main;
    const capped = capShake(px);
    if (capped > 0) cam.shake(SHAKE_MS, capped / Math.max(1, cam.width));
  }

  flash(alpha: number): void {
    this.lastFlash = capFlash(alpha);
    if (this.lastFlash <= 0) return;
    const { scene } = this._ctx;
    if (!this._flash) {
      this._flash = addBaked(scene, CALM_KEYS.flash)
        .setDepth(RESTORE_DEPTH.cover - 5)
        .setTint(0xffffff);
      this._flash.setPosition(view.centreX, view.top + view.height / 2);
      this._flash.setDisplaySize(view.width, view.height);
    }
    const flash = this._flash;
    scene.tweens.killTweensOf(flash);
    flash.setAlpha(this.lastFlash).setVisible(true);
    scene.tweens.add({
      targets: flash,
      alpha: 0,
      duration: FLASH_MS,
      onComplete: () => flash.setVisible(false),
    });
  }

  hitStop(ms: number): void {
    this._frozenUntil = this._ctx.scene.time.now + capHitStop(ms);
  }

  frozen(time: number): boolean {
    return time < this._frozenUntil;
  }

  /** Sparkles shown so far (debug). */
  get sparkles(): number {
    return this._shine?.sparkleCount ?? 0;
  }

  private _landed(landing: Landing): void {
    const { scene, ports } = this._ctx;
    const now = scene.time.now;
    const brush = ports.gifts.brushRadius();
    this._shine?.landed(landing.x, landing.y, landingRadius(brush, landing.splash), now);
    if (landing.splash) this._widenOnBeat(landing, brush, now);
  }

  /** A splash close to a beat leaves a blot `ON_BEAT_SCALE` times as wide (the colour only; the soak is unchanged). */
  private _widenOnBeat(landing: Landing, brush: number, now: number): void {
    const heard = audioOrchestra.beatPhase();
    const phase = heard > 0 ? heard : clockBeatPhase(now, this._bpm);
    const scale = onBeatScale(phase, MS_PER_MINUTE / this._bpm);
    if (scale > 1) this._ctx.ports.wash.stamp(landing.x, landing.y, brush * SPLASH_SCALE * scale);
  }
}
