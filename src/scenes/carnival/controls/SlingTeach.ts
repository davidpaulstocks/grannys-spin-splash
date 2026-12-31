/**
 * The sling lesson, wordless: a painted hand comes down, pulls back against a glowing stretched band, a dotted
 * arc shows where the water will go, the target glows, the hand lets go and a drop flies. It repeats until the
 * first real shot and returns after a few seconds without a press (sooner while a padlock waits).
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { HAND_DISPLAY_HEIGHT, HAND_TIP } from '../../../ui/hand.data';
import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { bottomSafeBand } from '../bottomsafe/bottomSafe';
import { view } from '../../../utils/view';
import type { CarnivalFire } from '../CarnivalFire';
import type { CarnivalState } from '../carnivalState';
import { goldThing } from '../duel/goldLive';
import { lessonHand, lessonHurry, lessonPull } from '../first30/first30State';
import { winHeld } from '../reward/winPlay';
import { otherHandUp } from '../soloHand';
import { TAP_TEACH } from '../tapfirst/tapfirst.data';
import { tapFrame } from '../tapfirst/tapfirstRules';
import { TapfirstLesson } from '../tapfirst/TapfirstLesson';
import { CTL } from './controls.data';
import { PreviewLine } from './PreviewLine';
import { SlingBand } from './SlingBand';
import {
  fingerAt,
  TEACH,
  shouldTeach,
  teachFrame,
  teachGeometry,
  type TeachGeometry,
} from './slingTeachRules';

const GLOW = 'teach-glow';
const RING = 'teach-ring';
const DROP = 'teach-drop';
const HAND_DEPTH = 80;
const GLOW_DEPTH = 69;

export class SlingTeach {
  private readonly _hand: Phaser.GameObjects.Image | null;
  private readonly _line: PreviewLine;
  private readonly _band: SlingBand;
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _drop: Phaser.GameObjects.Image;
  private _geo: TeachGeometry | null = null;
  private _t = 0;
  private _idle = 0;
  private _pressing = false;
  private _showing = false;
  private _reminders = 0;
  private _off: (() => void)[] = [];
  private _clock = 0;
  private readonly _tf: TapfirstLesson;
  private _kind: 'tap' | 'pull' = 'pull';

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fire: CarnivalFire,
    private readonly _state: CarnivalState,
  ) {
    // The lesson also teaches the padlock, so the old pointing hand stays away.
    _state.cageTaught = true;
    bakeGraphics(_scene, GLOW, 60, (g) => {
      for (let i = 5; i >= 1; i--) g.fillStyle(0xfff0a0, 0.13).fillCircle(0, 0, i * 11);
    });
    bakeGraphics(_scene, RING, 64, (g) => {
      g.lineStyle(10, COLOUR.ink, 0.9).strokeCircle(0, 0, 54);
      g.lineStyle(6, COLOUR.sunnyGold, 1).strokeCircle(0, 0, 54);
    });
    bakeGraphics(_scene, DROP, 14, (g) => {
      g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, 11);
      g.fillStyle(COLOUR.waterBlue, 1).fillCircle(0, 0, 8);
      g.fillStyle(0xffffff, 0.8).fillCircle(-3, -3, 3);
    });
    this._tf = new TapfirstLesson(_scene, _fire);
    this._line = new PreviewLine(_scene);
    this._band = new SlingBand(_scene);
    const mk = (key: string, depth: number): Phaser.GameObjects.Image =>
      _scene.add.image(0, 0, key).setScale(BAKED_SCALE).setDepth(depth).setVisible(false);
    this._glow = mk(GLOW, GLOW_DEPTH).setBlendMode(Phaser.BlendModes.ADD);
    this._ring = mk(RING, GLOW_DEPTH);
    this._drop = mk(DROP, HAND_DEPTH - 1);
    this._hand = _scene.textures.exists(SPRITE_KEYS.hintHand)
      ? _scene.add
          .image(0, 0, SPRITE_KEYS.hintHand)
          .setDepth(HAND_DEPTH)
          .setOrigin(HAND_TIP.x, HAND_TIP.y)
          .setVisible(false)
      : null;
    this._hand?.setScale(HAND_DISPLAY_HEIGHT / this._hand.height);
    const down = (): void => {
      this._pressing = true;
      this._idle = 0;
      this._stop();
    };
    const up = (): void => {
      this._pressing = false;
      this._idle = 0;
    };
    const input = _scene.input;
    input.on('pointerdown', down);
    input.on('pointerup', up);
    input.on('pointerupoutside', up);
    input.on('ctlrelease', up);
    const tick = (_t: number, dt: number): void => this._update(dt);
    _scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
    // The scene's emitter outlives a world: left on, this tick ran on in the next world with its
    // pictures gone and threw every frame of each lesson, so those frames were never drawn.
    _scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
    this._off = [
      () => input.off('pointerdown', down),
      () => input.off('pointerup', up),
      () => input.off('pointerupoutside', up),
      () => input.off('ctlrelease', up),
      () => _scene.events.off(Phaser.Scenes.Events.UPDATE, tick),
    ];
  }

  /** The first shot has gone: the lesson steps back (it returns if the player goes quiet). */
  dismiss(): void {
    this._stop();
    this._idle = 0;
  }

  private _stop(): void {
    if (this._showing && this._fire.shots > 0) this._reminders++;
    // The pull's one showing is spent however it ended (a press, the cycle's end).
    if (this._showing && this._kind === 'pull' && this._tf.active) this._tf.pullDone();
    this._showing = false;
    this._hand?.setVisible(false);
    this._line.hide();
    this._band.hide();
    for (const o of [this._glow, this._ring, this._drop]) o.setVisible(false);
  }

  private _target(): { x: number; y: number } | null {
    const lit = this._fire.host.cageTarget?.();
    if (lit) return { x: lit.x, y: lit.y };
    const lesson = lessonHand();
    if (lesson) return lesson;
    const m = this._fire.host.muzzle();
    const still = this._kind === 'pull' && this._tf.pullDue() ? this._tf.stillTarget(m) : null;
    if (still) return still;
    let best: { x: number; y: number } | null = null;
    let bestScore = Infinity;
    for (const { t } of this._fire.host.assistTargets()) {
      if (t.fixed || t.y > m.y - 120) continue;
      const score = Math.abs(t.x - m.x) * 1.5 + Math.abs(t.y - (m.y - 360));
      if (score < bestScore) {
        bestScore = score;
        best = { x: t.x, y: t.y };
      }
    }
    return best;
  }

  private _update(dtMs: number): void {
    this._clock += dtMs;
    if (this._state.mode === 'play') this._tf.frame(dtMs);
    if (!this._pressing) this._idle += dtMs;
    // The villain's warning has the stage to itself: the lesson waits for the first creatures.
    // `tapfirst`: the pull's one showing, 20 s in, on a creature that stands still.
    const pullNow = this._tf.pullDue() && !this._pressing && this._tf.pullReady(this._tf.playMs);
    const want =
      this._state.mode === 'play' &&
      !winHeld() &&
      !this._state.coldOpenHolds &&
      // A duel's gold throw is the one thing to do while it is in the air.
      !goldThing() &&
      (pullNow ||
        shouldTeach({
          shots: this._fire.shots,
          idleMs: this._idle * lessonHurry(),
          pressing: this._pressing,
          cageWaiting: !!this._fire.host.cageTarget?.(),
          reminders: this._reminders,
        })) &&
      // One lesson at a time (the first throw's hand, the boss's pull).
      !otherHandUp(this._scene, this._hand);
    if (!want) {
      if (this._showing) this._stop();
      return;
    }
    // A tap lesson already out gives way to the pull's one showing.
    if (this._showing && this._kind === 'tap' && pullNow) this._showing = false;
    if (!this._showing) {
      this._showing = true;
      this._t = 0;
      this._geo = null;
      this._kind = this._tf.kind();
    }
    this._t += dtMs;
    if (this._kind === 'pull' && this._tf.active && this._t >= TEACH.cycleMs) {
      this._tf.pullDone();
      this._stop();
      return;
    }
    if (this._kind === 'tap') return this._drawTap(tapFrame(this._t));
    const f = teachFrame(this._t);
    this._geo = teachGeometry(
      this._fire.host.muzzle(),
      this._target(),
      view.bottom - bottomSafeBand(),
      lessonPull(TEACH.pullPx),
    );
    this._draw(f);
  }

  /** The tap lesson: the hand rises under the creature, presses it, a drop flies, the creature flashes. */
  private _drawTap(f: ReturnType<typeof tapFrame>): void {
    const tip = this._target();
    if (!tip || !this._hand) return;
    const m = this._fire.host.muzzle();
    const at = { x: tip.x, y: tip.y + TAP_TEACH.startBelowPx * (1 - f.rise) };
    this._ring
      .setVisible(f.hand > 0 || f.flash > 0)
      .setPosition(tip.x, tip.y)
      .setScale(BAKED_SCALE * (1 + 0.1 * Math.sin(this._clock / 160) + 0.5 * f.flash))
      .setAlpha(Math.max(f.hand, f.flash));
    this._drop
      .setVisible(f.bolt >= 0)
      .setPosition(m.x + (tip.x - m.x) * f.bolt, m.y + (tip.y - m.y) * f.bolt);
    this._hand
      .setVisible(f.hand > 0)
      .setAlpha(f.hand)
      .setPosition(at.x, at.y)
      .setScale((HAND_DISPLAY_HEIGHT / this._hand.height) * (f.down ? 0.88 : 1));
  }

  private _draw(f: ReturnType<typeof teachFrame>): void {
    const g = this._geo;
    if (!g) return;
    const m = this._fire.host.muzzle();
    const finger = fingerAt(g, f.pull);
    const hot = this._target() !== null;
    if (f.band && (f.pull > 0.02 || f.bolt >= 0)) {
      const hang = this._band.show({
        muzzle: m,
        anchor: g.anchor,
        finger,
        forks: this._fire.host.forks?.() ?? null,
        angle: g.angle,
        power: Math.min(1, f.pull),
        fraction: Math.min(1, f.pull),
        full: CTL.maxPullPx,
        tint: this._fire.bombTint,
        ms: this._clock,
      });
      this._line.show([m, g.tip], g.tip, hot, this._clock, 0.4 + 0.6 * f.pull);
      this._glow
        .setVisible(true)
        .setPosition(hang.x, hang.y)
        .setAlpha((0.4 + 0.6 * f.pull) * (0.8 + 0.2 * Math.sin(this._clock / 90)))
        .setScale(BAKED_SCALE * (0.8 + 0.8 * f.pull));
    } else {
      this._band.hide();
      this._line.hide();
      this._glow.setVisible(false);
    }
    // The target pulses the whole time the hand is out, and flashes when the drop lands.
    this._ring
      .setVisible(hot && (f.hand > 0 || f.flash > 0))
      .setPosition(g.tip.x, g.tip.y)
      .setScale(BAKED_SCALE * (1 + 0.1 * Math.sin(this._clock / 160) + 0.5 * f.flash))
      .setAlpha(Math.max(f.hand, f.flash));
    this._drop
      .setVisible(f.bolt >= 0)
      .setPosition(m.x + (g.tip.x - m.x) * f.bolt, m.y + (g.tip.y - m.y) * f.bolt);
    this._hand
      ?.setVisible(f.hand > 0)
      .setAlpha(f.hand)
      .setPosition(finger.x, finger.y)
      .setScale((HAND_DISPLAY_HEIGHT / this._hand.height) * (f.down ? 0.92 : 1));
  }

  destroy(): void {
    this._off.forEach((o) => o());
    this._off = [];
    for (const o of [this._hand, this._glow, this._ring, this._drop]) o?.destroy();
    this._line.destroy();
    this._band.destroy();
    this._tf.destroy();
  }
}
