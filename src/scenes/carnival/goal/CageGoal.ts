/**
 * The picture-only answer to "why am I fighting?" (the owner, 2026-12-23). The singer in the cage
 * calls for help as each wave begins and once the cage lands in its corner (the cage steps forward, the
 * singer trembles and tears fly); every creature splashed sends a spark to the cage; and the padlock
 * the sparks are for wears a ring of dots that light, one a spark; when the wave that earns it is
 * cleared the last dots fill and the padlock pops by itself (`CageController`). Rules in `goalRules.ts`, numbers in
 * `goal.data.ts`. No words.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { PADLOCK_HEIGHT_SHARE } from '../arc.data';
import { lockProgress } from '../arcRules';
import { ART } from '../carnivalArt';
import type { CarnivalTarget } from '../CarnivalTarget';
import type { ScenePieces } from '../sceneHosts';
import { paceFor } from '../waves/placePace';
import { gateLockProgress } from '../waves/waveRules';
import { CALL, DOTS, SPARKS } from './goal.data';
import { callDue, dotsLit, lockShare, sparkLock, sparkPoint } from './goalRules';

const DOT_KEY = 'goal-dot';
/** The cage's drawn height is its hit radius over this (`ArcStage.cageCentre`). */
const CAGE_R_SHARE = 0.55;

interface Spark {
  readonly img: Phaser.GameObjects.Image;
  from: { x: number; y: number };
  t: number;
  on: boolean;
}

export class CageGoal {
  private readonly _dots: Phaser.GameObjects.Image[] = [];
  private readonly _pops: number[] = [];
  private readonly _sparks: Spark[] = [];
  private readonly _seen = new WeakSet<CarnivalTarget>();
  private _shown = 0;
  private _behindMs = 0;
  private _wave = 0;
  private _caged = false;
  private _callMs = 0;
  private _sinceCall = Number.POSITIVE_INFINITY;
  private _tearMs = 0;

  constructor(private readonly _p: ScenePieces) {
    const scene = _p.scene;
    bakeGraphics(scene, DOT_KEY, DOTS.dotPx / 2 + 2, (g) => {
      g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, DOTS.dotPx / 2 + 1.5);
      g.fillStyle(0xffffff, 1).fillCircle(0, 0, DOTS.dotPx / 2 - 1);
    });
    for (let i = 0; i < DOTS.count; i++) {
      this._dots.push(scene.add.image(0, 0, DOT_KEY).setDepth(DOTS.depth).setVisible(false));
      this._pops.push(0);
    }
    for (let i = 0; i < SPARKS.cap; i++) {
      const img = scene.add
        .image(0, 0, ART.spark)
        .setDepth(SPARKS.depth)
        .setTint(COLOUR.cloud)
        .setVisible(false);
      this._sparks.push({ img, from: { x: 0, y: 0 }, t: 0, on: false });
    }
  }

  /** One frame (real ms). */
  update(dtMs: number, mode: 'play' | 'results'): void {
    const p = this._p;
    const arc = p.arc();
    const cage = p.cage();
    const s = p.state;
    if (!arc || !cage || mode !== 'play') return this._hideAll();
    const lit = cage.lit;
    const lock = arc.isCaged ? sparkLock(arc.broken, cage.active) : null;
    this._call(dtMs, lit >= 0 || cage.active || p.boss() !== null);
    this._spot(lock);
    if (lock === null) {
      this._hideDots();
      this._flights(dtMs, null);
      return;
    }
    const progress = gateLockProgress(
      lockProgress(s.kills, s.drenches, s.roundMs),
      s.round,
      s.wavesCleared,
      paceFor(arc.placeId).lockAfter,
    );
    const target = dotsLit(lockShare(lock, progress, s.round), DOTS.count);
    if (target < this._shown) this._shown = target;
    const at = arc.lockPoint(lock);
    const landed = this._flights(dtMs, at);
    for (let i = 0; i < landed && this._shown < target; i++) this._light();
    // Progress that came with no spark (a wave's clear, the mercy) is shown after a moment.
    this._behindMs =
      this._shown < target && !this._sparks.some((k) => k.on) ? this._behindMs + dtMs : 0;
    if (this._behindMs > 500) while (this._shown < target) this._light();
    this._paintDots(dtMs, at, (arc.cageCentre().r / CAGE_R_SHARE) * PADLOCK_HEIGHT_SHARE);
  }

  /** Every creature splashed this frame (it has just left the "live" state) sends a spark. */
  private _spot(lock: number | null): void {
    for (const t of this._p.field().list) {
      if (t.state === 'live' || this._seen.has(t)) continue;
      this._seen.add(t);
      if (lock === null || t.def.kind === 'singer') continue;
      const k = this._sparks.find((q) => !q.on);
      if (!k) continue;
      k.on = true;
      k.t = 0;
      k.from = { x: t.x, y: t.y };
      k.img.setVisible(true).setPosition(t.x, t.y).setAlpha(1);
    }
  }

  /** Moves the sparks toward `to` (none: they fade where they are); returns how many arrived. */
  private _flights(dtMs: number, to: { x: number; y: number } | null): number {
    let landed = 0;
    for (const k of this._sparks) {
      if (!k.on) continue;
      k.t += dtMs / SPARKS.flightMs;
      if (!to || k.t >= 1) {
        k.on = false;
        k.img.setVisible(false);
        if (to) landed++;
        continue;
      }
      const at = sparkPoint(k.from, to, k.t, SPARKS.arcPx);
      const size = (SPARKS.sizePx / 24) * (1 - (1 - SPARKS.endScale) * k.t);
      k.img
        .setPosition(at.x, at.y)
        .setScale(BAKED_SCALE * size)
        .setRotation(k.t * 6);
    }
    return landed;
  }

  private _light(): void {
    const i = Math.min(DOTS.count - 1, this._shown);
    this._pops[i] = 1;
    this._shown++;
  }

  private _paintDots(dtMs: number, at: { x: number; y: number }, lockH: number): void {
    const r = Math.max(DOTS.minRadiusPx, lockH * DOTS.radiusShare);
    for (let i = 0; i < DOTS.count; i++) {
      const pop = (this._pops[i] = Math.max(0, (this._pops[i] ?? 0) - dtMs / DOTS.popMs));
      const a = -Math.PI / 2 + (i / DOTS.count) * Math.PI * 2;
      const lit = i < this._shown;
      (this._dots[i] as Phaser.GameObjects.Image)
        .setVisible(true)
        .setPosition(at.x + Math.cos(a) * r, at.y + Math.sin(a) * r)
        .setScale(BAKED_SCALE * (1 + DOTS.pop * pop))
        .setTint(lit ? COLOUR.sunnyGold : COLOUR.cloud)
        .setAlpha(lit ? 1 : DOTS.unlitAlpha);
    }
  }

  /** The singer calls for help as a wave begins and once the cage has landed; `busy` while a padlock is popping, the climax is on or a villain is out. */
  private _call(dtMs: number, busy: boolean): void {
    const p = this._p;
    const arc = p.arc();
    const cage = p.cage();
    if (!arc || !cage) return;
    const wave = p.state.waveInRound;
    const landed = arc.isCaged && !this._caged;
    this._caged = arc.isCaged;
    const cue = landed || (wave > this._wave && arc.isCaged);
    this._wave = wave;
    this._sinceCall += dtMs;
    if (callDue({ cue, busy, sinceLastMs: this._sinceCall })) {
      this._sinceCall = 0;
      this._callMs = CALL.ms;
      this._tearMs = 0;
    }
    if (this._callMs <= 0) return;
    if (cage.active) {
      // The climax has the cage now (it makes the singer cower itself).
      this._callMs = 0;
      cage.pleading = false;
      return;
    }
    this._callMs -= dtMs;
    const on = this._callMs > 0;
    cage.pleading = on;
    arc.setCower(on ? CALL.cower : 0);
    if (!on) return;
    this._tearMs -= dtMs;
    if (this._tearMs > 0) return;
    this._tearMs = CALL.tearEveryMs;
    const c = arc.cageCentre();
    const head = { x: c.x, y: c.y - c.r * 0.25 };
    const fx = p.fx();
    fx.splash(head.x - c.r * 0.18, head.y, CALL.tears, CALL.tearPower, COLOUR.waterBlue);
    fx.splash(head.x + c.r * 0.18, head.y, CALL.tears, CALL.tearPower, COLOUR.waterBlue);
  }

  private _hideDots(): void {
    for (const d of this._dots) d.setVisible(false);
  }

  private _hideAll(): void {
    this._hideDots();
    for (const k of this._sparks) {
      k.on = false;
      k.img.setVisible(false);
    }
  }

  destroy(): void {
    const cage = this._p.cage();
    if (cage) cage.pleading = false;
    for (const d of this._dots) d.destroy();
    for (const k of this._sparks) k.img.destroy();
  }
}
