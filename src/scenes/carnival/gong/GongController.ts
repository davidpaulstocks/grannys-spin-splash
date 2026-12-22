/**
 * The Gong's brain, one object the scene creates when the `gong` arm is on: it owns the Gong, the
 * cooldown, the families seen, the first-use introduction, the weather flip and the telemetry, and
 * turns a strike into "something else, now". The scene calls `update` per frame and adds `hittable`
 * to what bolts may hit.
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import type { CarnivalAudio } from '../CarnivalAudio';
import type { Hittable } from '../CarnivalFire';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalState } from '../carnivalState';
import type { TargetField } from '../TargetField';
import type { WaveDirector } from '../waveDirector';
import { Gong } from './Gong';
import { setGongAssist } from './gongAssist';
import { GONG, GONG_FAMILIES, RARE_CREATURE_ID } from './gong.data';
import {
  cooldownLeft,
  dominantFamily,
  gongEffect,
  pickFamily,
  rareComes,
  weatherIndex,
  type FamilyMark,
} from './gongRules';
import { logStrike } from './gongTelemetry';

export interface GongHost {
  readonly scene: Phaser.Scene;
  readonly state: CarnivalState;
  readonly director: WaveDirector;
  readonly field: TargetField;
  readonly fx: CarnivalFx;
  readonly audio: CarnivalAudio;
}

const WEATHER_DEPTH = 1;

export class GongController {
  private readonly _gong: Gong;
  private readonly _weather: Phaser.GameObjects.Image;
  private readonly _seen: FamilyMark[] = [];
  private _uses = 0;
  private _lastAt: number | null = null;
  private _introduced = false;
  private _bumpLeft = -1;
  private _away = false;

  constructor(private readonly _host: GongHost) {
    this._gong = new Gong(_host.scene, this);
    this._weather = _host.scene.add
      .image(view.centreX, view.centreY, ART.dim)
      .setDepth(WEATHER_DEPTH)
      .setDisplaySize(view.right - view.left, view.bottom - view.top)
      .setAlpha(0);
    setGongAssist({ x: this._gong.x, y: this._gong.y, r: GONG.radius });
    (window as unknown as { __gongDebug?: unknown }).__gongDebug = {
      uses: () => this._uses,
      cooldown: () => cooldownLeft(this._lastAt, this._host.state.runMs),
      ring: () => this.strike(),
      introduce: () => this._introduce(),
    };
  }

  /** The record bolts test against (add it to the frame's hittables). */
  get hittable(): Hittable {
    return this._gong.hittable;
  }

  /** Steps the Gong aside (hidden, not hittable, no assist) while a boss has the stage. */
  setBossUp(on: boolean): void {
    if (on === this._away) return;
    this._away = on;
    this._gong.setShown(!on);
    setGongAssist(on ? null : { x: this._gong.x, y: this._gong.y, r: GONG.radius });
  }

  /** True while the Gong has stepped aside. */
  get away(): boolean {
    return this._away;
  }

  /** True while the aim is on the Gong (within `aimGrow` of its radius): bolts then fly over everything else. */
  aimedAt(x: number, y: number): boolean {
    if (this._away) return false;
    return Math.hypot(x - this._gong.x, y - this._gong.y) <= GONG.radius * GONG.aimGrow;
  }

  /** Per frame. */
  update(dtMs: number, bossUp = false): void {
    this.setBossUp(bossUp);
    const s = this._host.state;
    if (s.mode !== 'play') return;
    const left = cooldownLeft(this._lastAt, s.runMs);
    this._gong.update(dtMs, left / GONG.cooldownMs);
    if (!this._introduced && this._uses === 0 && s.runMs >= GONG.introAtMs) this._introduce();
    if (this._bumpLeft >= 0) {
      this._bumpLeft -= dtMs;
      if (this._bumpLeft < 0) this._ring(true);
    }
  }

  /** A bolt reached the Gong. */
  strike(): void {
    this._introduced = true;
    this._bumpLeft = -1;
    this._ring(false);
  }

  destroy(): void {
    this._gong.destroy();
    this._weather.destroy();
    setGongAssist(null);
    (window as unknown as { __gongDebug?: unknown }).__gongDebug = undefined;
  }

  /** At 30 s a creature blunders into it: the wave changes, and the player sees the Gong is a thing. */
  private _introduce(): void {
    if (this._introduced) return;
    this._introduced = true;
    this._host.field.spawn('pigeon', {
      speedScale: 0.4,
      hpScale: 1,
      at: { x: this._gong.x - 140, y: this._gong.y },
    });
    this._bumpLeft = GONG.introBumpMs;
  }

  private _ring(accident: boolean): void {
    const h = this._host;
    const s = h.state;
    const now = s.runMs;
    this._gong.strike();
    h.fx.ring(this._gong.x, this._gong.y, 1.8, COLOUR.sunnyGold);
    if (cooldownLeft(this._lastAt, now) > 0) {
      h.audio.accent('combo', 1);
      return;
    }
    this._lastAt = now;
    const effect = gongEffect(h.director.phase);
    if (effect === 'none') return;
    if (!accident) this._uses++;
    const use = accident ? 0 : this._uses;
    const onScreen = dominantFamily(h.field.list.map((t) => t.def.id));
    if (onScreen) this._seen.push({ family: onScreen, atMs: now });
    logStrike({
      use,
      runMs: now,
      wave: h.director.wave,
      family: onScreen,
      effect: accident ? 'intro' : effect,
      accidental: accident,
    });
    this._flipWeather(this._uses + (accident ? 1 : 0));
    h.fx.confetti(this._gong.x, this._gong.y, 22);
    h.fx.kick();
    h.audio.accent('full', 4);
    if (effect === 'switch') this._switchWave(onScreen, use);
  }

  private _switchWave(current: string | null, use: number): void {
    const h = this._host;
    const family = pickFamily(current, this._seen, h.state.runMs, Math.random);
    this._seen.push({ family, atMs: h.state.runMs });
    for (const t of h.field.list) {
      if (t.def.kind === 'singer' || t.isBoss) continue;
      t.m.leaving = true;
      t.m.vx = (t.x > view.centreX ? 1 : -1) * GONG.whiskSpeed;
      t.m.vy = 0;
    }
    h.director.jumpTo(GONG_FAMILIES[family] ?? [], GONG.jumpBurst);
    if (rareComes(use, Math.random)) {
      h.field.spawn(RARE_CREATURE_ID, {
        speedScale: 1,
        hpScale: 1,
        at: { x: view.left + 60, y: view.centreY - 80 },
      });
      h.fx.ring(view.left + 60, view.centreY - 80, 2.2, COLOUR.sunnyGold);
      h.audio.accent('cheer');
    }
  }

  private _flipWeather(n: number): void {
    const tint = GONG.weatherTints[weatherIndex(n, GONG.weatherTints.length)] ?? COLOUR.waterBlue;
    this._weather.setTint(tint);
    this._host.scene.tweens.add({
      targets: this._weather,
      alpha: { from: GONG.weatherAlpha, to: GONG.weatherAlpha * 0.5 },
      duration: GONG.weatherFadeMs,
    });
  }
}
