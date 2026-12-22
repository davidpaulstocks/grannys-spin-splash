/**
 * The launcher prize on screen (`?arm=prize:on`): when the cage bursts, the next launcher up the ladder
 * is the player's at once (owned and selected in the save, so the next world opens with it in Granny's
 * hands and its own way of firing); its picture pops out beside the freed singer under a NEW flag,
 * is held up, then flies down into her hands. The rules are in `prizeRules.ts`.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { GUN_DEFS } from '../../../entities/gun/gun.data';
import { fetchGunArt } from '../../../entities/gun/gunArtLoader';
import { saveManager } from '../../../systems/SaveManager';
import { COLOUR } from '../../../utils/colour';
import { queuePicture } from '../../../utils/onDemandArt';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { rigArtFor } from '../../show/rig/BarrelRig';
import { rigKindFor } from '../../show/rig/rigRules';
import type { CarnivalFire } from '../CarnivalFire';
import type { CarnivalFx } from '../CarnivalFx';
import { PRIZE_SHOW, nextLauncherId, popScale, prizeBeat, withPrize } from './prizeRules';

export interface PrizeHost {
  readonly scene: Phaser.Scene;
  readonly fx: CarnivalFx;
  readonly fire: CarnivalFire;
}

const DEPTH = 97;
const NEW_LIFT_PX = 96;
const HANDS_BELOW_MUZZLE_PX = 70;

export class LauncherPrize {
  /** The launcher this world's rescue gives, or null when every one is owned. */
  readonly nextId: string | null;
  private _img: Phaser.GameObjects.Image | null = null;
  private _flag: Phaser.GameObjects.Text | null = null;
  private _given = false;
  /** Ms into the show; it starts with the FREE! wrap-up, so the singer is thanked first and the prize follows. */
  private _t = -1;
  private _landed = false;
  private _wasFinished = false;
  private readonly _tick: (time: number, delta: number) => void;

  constructor(private readonly _h: PrizeHost) {
    const scene = _h.scene;
    this.nextId = nextLauncherId(
      saveManager.load().unlockedGuns,
      GUN_DEFS.map((g) => g.id),
    );
    const gun = GUN_DEFS.find((g) => g.id === this.nextId);
    if (gun) {
      // Its pictures are fetched behind the play: the side view for the reveal, the rear view for the next world.
      scene.time.delayedCall(PRIZE_SHOW.prefetchMs, () => {
        if (!scene.sys.isActive()) return;
        const rig = rigArtFor(gun.id, rigKindFor(gun.rarity));
        queuePicture(scene, rig.key, rig.path);
        fetchGunArt(scene, [gun.id]);
        if (scene.load.list.size > 0 && !scene.load.isLoading()) scene.load.start();
      });
    }
    this._tick = (_time, delta) => this._frame(delta);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this._tick);
  }

  /** Each play frame: the moment the cage's climax is over, the prize is given and its show begins. */
  update(finished: boolean): void {
    if (finished && !this._wasFinished) this._award();
    this._wasFinished = finished;
  }

  /** True once this world's prize has been written into the save. */
  get given(): boolean {
    return this._given;
  }

  private _award(): void {
    const id = this.nextId;
    if (!id || this._given) return;
    saveManager.save(withPrize(saveManager.load(), id));
    this._given = true;
    console.info(`[verb] prize ${id}`);
  }

  private _frame(deltaMs: number): void {
    if (!this._given || !this.nextId) return;
    if (this._t < 0) {
      if (!wrapUpShowing(this._h.scene)) return;
      this._t = 0;
    }
    this._t += deltaMs;
    const beat = prizeBeat(this._t);
    if (beat.phase === 'wait') return;
    const img = this._picture();
    if (!img) return;
    const cx = view.centreX;
    const cy = view.centreY;
    const s = PRIZE_SHOW;
    const upX = cx + s.side[view.portrait ? 'portrait' : 'landscape'];
    const upY = cy - s.lift + Math.sin((this._t / 1000) * s.bobHz * Math.PI * 2) * s.bobPx;
    const m = this._h.fire.host.muzzle();
    const handsY = m.y + HANDS_BELOW_MUZZLE_PX;
    const heldScale = s.heldPx / img.width;
    const handsScale = s.handsPx / img.width;
    if (beat.phase === 'pop' || beat.phase === 'held') {
      img.setPosition(upX, upY).setScale(heldScale * popScale(beat.k));
    } else {
      const k = beat.k * beat.k * (3 - 2 * beat.k);
      img
        .setPosition(upX + (m.x - upX) * k, upY + (handsY - upY) * k - Math.sin(k * Math.PI) * 90)
        .setScale(heldScale + (handsScale - heldScale) * k)
        .setRotation(beat.phase === 'fly' ? (1 - k) * -0.5 : 0);
    }
    this._flag?.setPosition(img.x, img.y - NEW_LIFT_PX).setVisible(beat.phase !== 'landed');
    if (beat.phase === 'landed' && !this._landed) {
      this._landed = true;
      const fx = this._h.fx;
      fx.ring(m.x, handsY, 1.6, COLOUR.sunnyGold);
      fx.splash(m.x, handsY, 12, 1.3, this._h.fire.bombTint);
      fx.confetti(m.x, handsY - 40, 24);
      fx.kick(false);
    }
  }

  /** The launcher's side-on picture, made the first time it is wanted and its texture is in (late art: no picture yet). */
  private _picture(): Phaser.GameObjects.Image | null {
    if (this._img || !this.nextId) return this._img;
    const scene = this._h.scene;
    const key = SPRITE_KEYS.gun(this.nextId);
    if (!scene.textures.exists(key)) {
      fetchGunArt(scene, [this.nextId]);
      return null;
    }
    this._img = scene.add.image(0, 0, key).setDepth(DEPTH).setScale(0);
    this._flag = scene.add
      .text(0, 0, 'NEW', textStyle('displayM', '#FFC93C', '#1F2138'))
      .setOrigin(0.5)
      .setDepth(DEPTH + 1);
    return this._img;
  }

  destroy(): void {
    this._h.scene.events.off(Phaser.Scenes.Events.UPDATE, this._tick);
    this._img?.destroy();
    this._flag?.destroy();
  }
}

/** True once the carnival scene has gone to its wrap-up (FREE!): the scene's shared state says so. */
function wrapUpShowing(scene: Phaser.Scene): boolean {
  return (scene as Phaser.Scene & { state?: { mode?: string } }).state?.mode === 'results';
}
