/**
 * The picture-only answer to "why am I fighting?" (the owner, 2026-12-23). The singer in the cage
 * calls for help as each wave begins and once the cage lands in its corner (the cage steps forward, the
 * singer trembles and tears fly); every creature splashed sends a spark to the cage; and the one
 * big padlock fills with gold from the bottom as the fight goes (`LockFill`: the painted Gold over the
 * painted Dull, in three steps with a gem set at each milestone), stands open and bursts at the climax
 * (`CageController.padlockBeat`). Rules in `goalRules.ts` and `padlockRules.ts`, numbers in `goal.data.ts`.
 * No words.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { lockProgress } from '../arcRules';
import { ART } from '../carnivalArt';
import type { CarnivalTarget } from '../CarnivalTarget';
import type { ScenePieces } from '../sceneHosts';
import { paceFor } from '../waves/placePace';
import { gateLockProgress } from '../waves/waveRules';
import { CALL, SPARKS } from './goal.data';
import { callDue, fillOverall, lockShare, sparkLock, sparkPoint } from './goalRules';
import { LockFill, asImage } from './LockFill';

/** The padlock the sparks fly to: the one drawn, the cage's last. */
const BIG_LOCK = 2;

interface Spark {
  readonly img: Phaser.GameObjects.Image;
  from: { x: number; y: number };
  t: number;
  on: boolean;
}

export class CageGoal {
  private readonly _fill: LockFill;
  private readonly _sparks: Spark[] = [];
  private readonly _seen = new WeakSet<CarnivalTarget>();
  private _done = 0;
  private _wave = 0;
  private _caged = false;
  private _callMs = 0;
  private _sinceCall = Number.POSITIVE_INFINITY;
  private _tearMs = 0;

  constructor(private readonly _p: ScenePieces) {
    const scene = _p.scene;
    this._fill = new LockFill(scene);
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
    const at = arc.lockPoint(BIG_LOCK);
    const img = asImage(at);
    if (lock === null) {
      this._fill.update(dtMs, arc.isCaged ? img : null, 1, 3, cage.padlockBeat);
      this._flights(dtMs, null);
      return;
    }
    const progress = gateLockProgress(
      lockProgress(s.kills, s.drenches, s.roundMs),
      s.round,
      s.wavesCleared,
      paceFor(arc.placeId).lockAfter,
    );
    if (arc.broken > this._done) this._fill.bump(1.6);
    this._done = arc.broken;
    this._fill.update(
      dtMs,
      img,
      fillOverall(arc.broken, lockShare(lock, progress, s.round)),
      arc.broken,
    );
    if (this._flights(dtMs, at) > 0) this._fill.bump();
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

  private _hideAll(): void {
    this._fill.hide();
    for (const k of this._sparks) {
      k.on = false;
      k.img.setVisible(false);
    }
  }

  destroy(): void {
    const cage = this._p.cage();
    if (cage) cage.pleading = false;
    this._fill.destroy();
    for (const k of this._sparks) k.img.destroy();
  }
}
