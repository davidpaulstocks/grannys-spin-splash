/**
 * The charge lesson's demo: a LARGE painted hand loops the gesture on the sling, wordlessly. It reaches
 * the pouch, drags it back (a ghost band and a ghost water bomb follow), holds while the pressure ring
 * fills white to gold to orange with the charge's rising whine, then lets go: a translucent geyser shoots
 * up through the pack and the creatures in it wobble (it pops nothing: only the player's hold does). Then
 * a rest, and again, every 4 s, until the player starts a hold. Pooled pictures, made once.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { lightFx } from '../../../systems/lightFx';
import { HAND_DISPLAY_HEIGHT } from '../../../ui/hand.data';
import { safeFoot, view } from '../bottomsafe/bottomSafe';
import type { CarnivalTarget } from '../CarnivalTarget';
import { BOMB_R, WATER_ART, bakeWaterArt } from '../water/waterTextures';
import { ChargeAudio } from './chargeAudio';
import { RING } from './charge.data';
import { DEMO } from './chargeLesson.data';
import { heatTint } from './ChargeFx';
import { LESSON_ART, warmLessonArt } from './lessonArt';
import { demoFrame } from './lessonRules';

const HAND_DEPTH = 86;
const RING_DEPTH = 71.5;
const BAND_DEPTH = 72;
const SLATE = 0x6b6f8c;
const INK = 0x1f2138;
/** The pouch hangs this far under the forks at rest (the sling's own `pouchRestPx`). */
const REST_PX = 26;
/** Faint copies of the hand trail behind it while it pulls (an onion skin of the motion). */
const TRAILS = 2;
const TRAIL_LAG = 0.28;

interface Pt {
  x: number;
  y: number;
}

/** What the demo reads of the scene. */
export interface DemoHost {
  muzzle(): Pt;
  /** The launcher's fork tips, where the band is tied (null: none drawn). */
  forks(): { l: Pt; r: Pt } | null;
  /** The water's colour (the ghost bomb's tint). */
  tint(): number;
  /** The pack members still live (the ghost geyser wobbles a few). */
  pack(): readonly CarnivalTarget[];
  splash(x: number, y: number): void;
}

export class ChargeDemo {
  private readonly _hand: Phaser.GameObjects.Image | null;
  private readonly _trail: Phaser.GameObjects.Image[] = [];
  private readonly _ticks: Phaser.GameObjects.Image[] = [];
  private readonly _bomb: Phaser.GameObjects.Image;
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _column: Phaser.GameObjects.Image;
  private readonly _band: Phaser.GameObjects.Graphics;
  private readonly _audio = new ChargeAudio();
  private _t = -1;
  private _loop = -1;
  private _fired = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _host: DemoHost,
  ) {
    warmLessonArt(_scene);
    bakeWaterArt(_scene);
    const hk = SPRITE_KEYS.hintHand;
    const have = _scene.textures.exists(hk);
    const hand = (d: number) => _scene.add.image(0, 0, hk).setOrigin(0.3, 0.1).setDepth(d);
    this._hand = have ? hand(HAND_DEPTH).setVisible(false) : null;
    for (let i = 0; have && i < TRAILS; i++)
      this._trail.push(hand(HAND_DEPTH - 1 - i).setVisible(false));
    for (let i = 0; i < RING.ticks; i++)
      this._ticks.push(
        _scene.add.image(0, 0, LESSON_ART.tick).setDepth(RING_DEPTH).setVisible(false),
      );
    const add = Phaser.BlendModes.ADD;
    this._glow = _scene.add.image(0, 0, LESSON_ART.dot).setDepth(BAND_DEPTH + 0.2);
    this._glow.setBlendMode(add).setVisible(false);
    this._bomb = _scene.add.image(0, 0, WATER_ART.bomb).setDepth(BAND_DEPTH + 0.1);
    this._bomb.setVisible(false);
    this._column = _scene.add.image(0, 0, LESSON_ART.column).setOrigin(0.5, 1).setVisible(false);
    this._column.setDepth(BAND_DEPTH - 0.5).setTint(0xbfe8ff);
    this._band = _scene.add.graphics().setDepth(BAND_DEPTH);
  }

  /** True while the demo is on screen. */
  get playing(): boolean {
    return this._t >= 0;
  }

  /** Loops played so far (the dev checks read it). */
  get loops(): number {
    return Math.max(0, this._loop);
  }

  /** Starts the loop (no-op when already playing). */
  start(): void {
    if (this._t >= 0) return;
    this._t = 0;
    this._loop = -1;
  }

  /** Stops at once (a hold began, or the lesson is over). */
  stop(): void {
    if (this._t < 0) return;
    this._t = -1;
    this._audio.stop();
    this._hide();
  }

  /** One frame, `dtMs` real ms. */
  update(dtMs: number): void {
    if (this._t < 0) return;
    this._t += dtMs;
    const f = demoFrame(this._t);
    if (f.loop !== this._loop) {
      this._loop = f.loop;
      this._fired = false;
    }
    const m = this._host.muzzle();
    const want = view.portrait ? DEMO.pullPxPortrait : DEMO.pullPx;
    const forks = this._host.forks();
    const rest = forks
      ? { x: (forks.l.x + forks.r.x) / 2, y: Math.max(forks.l.y, forks.r.y) + REST_PX }
      : { x: m.x, y: m.y + REST_PX };
    let pull = 0;
    let handA = 1;
    let press = 0;
    if (f.beat === 'reach') {
      handA = f.p;
      press = 1 - f.p;
    } else if (f.beat === 'pull') pull = 1 - Math.pow(1 - f.p, 2);
    else if (f.beat === 'hold') pull = 1;
    else if (f.beat === 'release') {
      pull = Math.max(0, 1 - f.p * 4);
      handA = 1 - f.p;
    } else handA = 0;
    // Never past the screen's foot (a short sideways view has little room under the launcher).
    const pullPx = Math.max(DEMO.minPullPx, Math.min(want, safeFoot() - rest.y - DEMO.footPx));
    const pouch = { x: rest.x, y: rest.y + pull * pullPx };
    this._drawHand(pouch, handA, press, f.beat === 'hold' ? f.p : 0);
    this._drawTrail(rest, pullPx, f.beat === 'pull' ? f.p : -1);
    this._drawBand(m, forks, pouch, f.beat === 'pull' || f.beat === 'hold', f.fill);
    this._drawRing(m, pouch, f.fill, f.beat !== 'rest' && f.beat !== 'reach');
    if (f.beat === 'hold') this._audio.set(f.p * 0.85, false);
    else this._audio.stop();
    if (f.beat === 'release' && !this._fired) {
      this._fired = true;
      if (this._host.pack().length > 0) this._geyser(m);
    }
  }

  private _drawHand(at: Pt, alpha: number, reach: number, hold: number): void {
    const h = this._hand;
    if (!h) return;
    if (alpha <= 0.01) return void h.setVisible(false);
    const s = (HAND_DISPLAY_HEIGHT * DEMO.handScale) / h.height;
    // Pressed down on the pouch, pulsing deeper as the pressure rises; coming in from the lower right.
    const pulse = hold > 0 ? 1 + 0.05 * Math.sin(this._t / 120) * (0.4 + 0.6 * hold) : 1;
    h.setVisible(true)
      .setAlpha(Math.min(1, alpha) * 0.97)
      .setScale(s * pulse)
      .setRotation(this._tilt())
      .setPosition(at.x - 4 + reach * 70, at.y - 10 + reach * (view.portrait ? 60 : -60));
  }

  /** Sideways the hand comes down from above right (its wrist would hang off a short screen's foot). */
  private _tilt(): number {
    return view.portrait ? 0 : DEMO.tiltSideways;
  }

  /** Faint copies lagging behind the hand while it pulls back (`p` the pull's progress, -1: none). */
  private _drawTrail(rest: Pt, pullPx: number, p: number): void {
    const h = this._hand;
    this._trail.forEach((t, i) => {
      if (!h || p < 0) return void t.setVisible(false);
      const lag = Math.max(0, p - TRAIL_LAG * (i + 1));
      const k = 1 - Math.pow(1 - lag, 2);
      t.setVisible(p > TRAIL_LAG * (i + 1) * 0.5)
        .setScale(h.scaleX)
        .setRotation(this._tilt())
        .setPosition(rest.x - 4, rest.y - 10 + k * pullPx)
        .setAlpha(0.32 - 0.12 * i);
    });
  }

  private _drawBand(
    m: Pt,
    forks: { l: Pt; r: Pt } | null,
    pouch: Pt,
    on: boolean,
    fill: number,
  ): void {
    const g = this._band;
    g.clear();
    if (!on) {
      this._bomb.setVisible(false);
      return;
    }
    const l = forks?.l ?? { x: m.x - 44, y: m.y };
    const r = forks?.r ?? { x: m.x + 44, y: m.y };
    // The stretched band, as the sling draws it: dark and taut, the pouch at the fingertip.
    g.lineStyle(9, INK, 0.85);
    g.lineBetween(l.x, l.y, pouch.x, pouch.y);
    g.lineBetween(r.x, r.y, pouch.x, pouch.y);
    g.lineStyle(4, 0x8a5a3c, 0.9);
    g.lineBetween(l.x, l.y, pouch.x, pouch.y);
    g.lineBetween(r.x, r.y, pouch.x, pouch.y);
    const size = BOMB_R * 2 * (1.15 + 0.25 * fill);
    this._bomb
      .setVisible(true)
      .setPosition(pouch.x, pouch.y)
      .setDisplaySize(size, size)
      .setTint(this._host.tint())
      .setAlpha(0.95);
  }

  private _drawRing(m: Pt, pouch: Pt, fill: number, on: boolean): void {
    const n = this._ticks.length;
    const lit = fill * n;
    const tint = fill >= 0.999 ? 0xff8a3d : heatTint(fill);
    this._ticks.forEach((t, i) => {
      if (!on) return void t.setVisible(false);
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
      const part = Math.max(0, Math.min(1, lit - i));
      const r = RING.radiusPx;
      t.setVisible(true)
        .setPosition(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r)
        .setRotation(a + Math.PI / 2)
        .setScale(i < lit ? 1 + 0.35 * part : 0.75)
        .setTint(i < lit ? tint : SLATE)
        .setAlpha(i < lit ? 0.95 : 0.4);
    });
    if (on && fill > 0) {
      this._glow
        .setVisible(true)
        .setPosition(pouch.x, pouch.y)
        .setTint(tint)
        .setScale(0.6 + 1.6 * fill)
        .setAlpha(0.25 + 0.5 * fill);
    } else this._glow.setVisible(false);
  }

  /** The ghost geyser: up through the pack, wobbling a few of them, popping none. */
  private _geyser(m: Pt): void {
    const c = this._column;
    const len = Math.max(200, (m.y - view.top) * DEMO.blastReach);
    const w = Math.min(view.width * 0.6, 520);
    c.setVisible(true).setPosition(m.x, m.y).setAlpha(0.95);
    c.setDisplaySize(w, len * 0.2);
    this._scene.tweens.add({
      targets: c,
      displayHeight: len,
      duration: 170,
      ease: 'Quad.Out',
      onComplete: () =>
        this._scene.tweens.add({
          targets: c,
          alpha: 0,
          duration: 320,
          onComplete: () => c.setVisible(false),
        }),
    });
    const near = [...this._host.pack()]
      .sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))
      .slice(0, lightFx() ? 3 : DEMO.wobbles);
    near.forEach((t, i) =>
      this._scene.time.delayedCall(40 + i * 25, () => {
        if (!t.alive || t.state !== 'live') return;
        t.hitReact(0, -1, true, 0.8);
        this._host.splash(t.x, t.y);
      }),
    );
  }

  private _hide(): void {
    this._hand?.setVisible(false);
    this._trail.forEach((t) => t.setVisible(false));
    this._ticks.forEach((t) => t.setVisible(false));
    this._band.clear();
    this._bomb.setVisible(false);
    this._glow.setVisible(false);
  }

  destroy(): void {
    this._audio.stop();
    this._hand?.destroy();
    this._trail.forEach((t) => t.destroy());
    this._ticks.forEach((t) => t.destroy());
    this._bomb.destroy();
    this._glow.destroy();
    this._column.destroy();
    this._band.destroy();
  }
}
