/**
 * A boss arriving, and every attack it winds up, feels like the stage heating up: a warm orange
 * glow pulses at the screen's edges, faster as it builds (never past three swells a second), with
 * a low rumble. It is orange, never red: a red edge means a heart was lost. The stage is never
 * dimmed (owner, 2026-12-22: the dark "feels like the end of a chapter"). One glow per scene,
 * driving and cleaning up itself.
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { view } from '../../../utils/view';
import { AMMO_ART, bakeAmmoArt } from '../ammo/ammoArt';
import { playRecipe } from '../ammo/ammoSound';
import { HEAT_SOUND } from '../ammo/ammoSounds.data';
import { HEAT_PULSE_HZ, heatLevel, heatStartMs, type HeatSwell } from './heatRules';

export interface HeatAsk {
  /** How strong the glow gets, 0 to 1. */
  readonly peak: number;
  /** Ms to build, to hold and to fall away. */
  readonly riseMs: number;
  readonly holdMs?: number;
  readonly fallMs?: number;
  /** A rumble with it: a low synthesised roll and a small shake of the camera. */
  readonly rumble?: boolean;
  /** Gold, not orange: a celebration (the live boss entrance), never a warning. */
  readonly gold?: boolean;
}

const DEPTH = 58;
const PULSE_DEPTH = 0.3;
const SHAKE = 0.0022;

class BossHeat {
  private readonly _img: Phaser.GameObjects.Image;
  private _ask: HeatSwell = { peak: 0, riseMs: 1, holdMs: 0, fallMs: 1 };
  private _ms = Infinity;
  private _phase = 0;

  constructor(private readonly _scene: Phaser.Scene) {
    bakeAmmoArt(_scene);
    this._img = _scene.add
      .image(view.centreX, view.centreY, AMMO_ART.heat)
      .setDepth(DEPTH)
      .setDisplaySize(view.width + 8, view.height + 8)
      .setVisible(false);
    _scene.events.on(Phaser.Scenes.Events.UPDATE, this._update, this);
    _scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this._destroy, this);
  }

  /** Starts a swell, unless a stronger one is already building or holding. */
  swell(a: HeatAsk): void {
    const now = heatLevel(this._ask, this._ms);
    const rising = this._ms < this._ask.riseMs + this._ask.holdMs;
    if (rising && this._ask.peak >= a.peak) return;
    const ask = { peak: a.peak, riseMs: a.riseMs, holdMs: a.holdMs ?? 0, fallMs: a.fallMs ?? 400 };
    // A swell that takes over from a glow already showing carries on from that level.
    this._ms = heatStartMs(ask, now);
    this._ask = ask;
    this._img.setTexture(a.gold ? AMMO_ART.heatGold : AMMO_ART.heat);
    if (!a.rumble) return;
    playRecipe(HEAT_SOUND.rumble, Math.min(1, a.peak * 1.4));
    if (!LOW_POWER) this._scene.cameras.main.shake(a.riseMs, SHAKE * a.peak);
  }

  private _update(_time: number, delta: number): void {
    if (!Number.isFinite(this._ms)) return;
    this._ms += delta;
    const level = heatLevel(this._ask, this._ms);
    if (level <= 0 && this._ms > this._ask.riseMs) {
      this._ms = Infinity;
      this._img.setVisible(false);
      return;
    }
    const build = Math.min(1, this._ms / Math.max(1, this._ask.riseMs));
    const hz = HEAT_PULSE_HZ.from + (HEAT_PULSE_HZ.to - HEAT_PULSE_HZ.from) * build;
    this._phase += (delta / 1000) * hz * Math.PI * 2;
    const pulse = 1 - PULSE_DEPTH * (0.5 + 0.5 * Math.sin(this._phase));
    this._img.setVisible(true).setAlpha(Math.min(1, level * pulse));
  }

  private _destroy(): void {
    this._scene.events.off(Phaser.Scenes.Events.UPDATE, this._update, this);
    this._img.destroy();
    heats.delete(this._scene);
  }
}

const heats = new WeakMap<Phaser.Scene, BossHeat>();

/** The stage heats up: a warm pulse at the edges that builds, holds and falls away. */
export function heatUp(scene: Phaser.Scene, ask: HeatAsk): void {
  let h = heats.get(scene);
  if (!h) {
    h = new BossHeat(scene);
    heats.set(scene, h);
  }
  h.swell(ask);
}
