/**
 * Sir Blowdry (lane 12): from the Workshop on he dozes on top of the cage from the first frame (dim,
 * tilted, breathing, taking no water). When the cage opens he wakes with a jolt and guards it: water
 * that lands on him or on the cage goes to him, so the bandleader cannot be coloured in until he is
 * soaked off. His health is seconds of water, rising a place (`bossSoakSeconds`).
 */

import type Phaser from 'phaser';

import { drylingPicture } from '../../../entities/dryling/dryling.data';
import { Dryling } from '../../show/Dryling';
import { widthAtHeight } from '../../../utils/onDemandArt';
import { RESTORE_DEPTH } from '../restore.data';
import type { Landing, RestoreContext } from '../restore.types';
import type { TwistHost } from './twistHost';
import { bossPerch, onBoss } from './twistPlan';
import { BOSS } from './twists.data';

export class BossGuard {
  private _dozing: Phaser.GameObjects.Image | null = null;
  private _awake: Dryling | null = null;

  constructor(
    private readonly _ctx: RestoreContext,
    private readonly _host: TwistHost,
    private readonly _soakSeconds: number,
  ) {}

  /** True while he is on stage, asleep or awake. */
  get live(): boolean {
    return this._dozing !== null || (this._awake !== null && !this._awake.gone);
  }

  /** True while he is awake and guarding. */
  get guarding(): boolean {
    return this._awake !== null && !this._awake.gone;
  }

  /** Puts him to sleep on the cage; false when his picture has not arrived. */
  doze(): boolean {
    const { scene, ports } = this._ctx;
    const picture = drylingPicture('boss');
    if (this._dozing || !scene.textures.exists(picture.key)) return false;
    const at = bossPerch(ports.leader.cageBox(), BOSS.heightPx);
    const width = widthAtHeight(scene, picture.key, BOSS.heightPx);
    const image = scene.add
      .image(at.x, at.y, picture.key)
      .setDisplaySize(width, BOSS.heightPx)
      .setTint(BOSS.dozeTint)
      .setAlpha(BOSS.dozeAlpha)
      .setAngle(BOSS.dozeTiltDeg)
      .setDepth(RESTORE_DEPTH.dryling);
    const base = image.scaleY;
    scene.tweens.add({
      targets: image,
      scaleY: base * (1 + BOSS.breatheShare),
      duration: BOSS.breatheMs / 2,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this._dozing = image;
    this._host.began('boss');
    return true;
  }

  /** The cage has opened: he wakes (a jolt) and guards it. */
  wake(): void {
    const { scene, ports } = this._ctx;
    const picture = drylingPicture('boss');
    if (this.guarding || !scene.textures.exists(picture.key)) return;
    const at = bossPerch(ports.leader.cageBox(), BOSS.heightPx);
    const wasDozing = this._dozing !== null;
    this._dropDozing();
    const spec = {
      pictureKey: picture.key,
      heightPx: BOSS.heightPx,
      health: this._soakSeconds,
      warm: true,
      spacing: BOSS.heightPx,
    };
    const d = new Dryling(scene, spec, at.x, at.y);
    d.container.setDepth(RESTORE_DEPTH.dryling);
    scene.tweens.add({
      targets: d.container,
      scale: BOSS.wakeScale,
      duration: BOSS.wakeMs / 2,
      yoyo: true,
    });
    this._awake = d;
    if (!wasDozing) this._host.began('boss');
  }

  /** Water on him or on the cage goes to him; true when taken. */
  takeWater(landing: Landing, soakSeconds: number): boolean {
    const d = this._awake;
    if (!d || d.gone) return false;
    const cage = this._ctx.ports.leader.cageBox();
    if (!onBoss(landing, d, d.hitRadius, cage, BOSS.reachPad)) return false;
    d.tap(soakSeconds);
    return true;
  }

  update(delta: number): void {
    const d = this._awake;
    if (!d || d.gone) return;
    if (d.update(delta)) d.soakedAway(() => this._host.ended('boss'));
  }

  destroy(): void {
    this._dropDozing();
    this._awake?.destroy();
    this._awake = null;
  }

  private _dropDozing(): void {
    if (!this._dozing) return;
    this._ctx.scene.tweens.killTweensOf(this._dozing);
    this._dozing.destroy();
    this._dozing = null;
  }
}
