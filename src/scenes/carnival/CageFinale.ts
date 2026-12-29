/**
 * The last padlock: the cage's climax. The boss's defeat damages the cage (the other locks burst off), the
 * camera pushes in, the world goes dark and the music drops to a heartbeat; the creature pleads; the player
 * sprays the cage while a ring fills, the bars crack by stages, and at full the padlock springs open with a
 * clang, stands open for a beat (`PADLOCK.openMs`), then bursts into its pieces as a slow-motion burst frees
 * the creature (the padlock's pictures are drawn by `goal/LockFill`, which reads `beat`).
 */

import { lifeFreed } from '../../r3d/look/life/lifeBus';
import { audioOrchestra } from '../../audio/AudioOrchestra';
import { waterSound } from '../../audio/WaterSound';
import { COLOUR } from '../../utils/colour';
import type { ArcStage } from './ArcStage';
import type { CageFx } from './CageFx';
import type { CageHost } from './CageController';
import { CAGE } from './carnival.data';
import { climaxShake, crackStage, decayFill, heartbeatGap } from './cageRules';
import { PADLOCK } from './goal/goal.data';
import type { PadlockBeat } from './goal/padlockRules';
import { FinaleAssist } from './finale/FinaleAssist';
import { FINALE_CLEAR } from './finale/finale.data';
import { CAGE_BURST, CAGE_PUSH } from './rig/drama.data';
import { burstHoldMs } from './win/winHold';

type Phase = 'off' | 'damage' | 'fill' | 'open' | 'burst' | 'done';

/** What the finale reads and writes of the controller's fill. */
export interface FinaleLink {
  fill(): number;
  setFill(v: number): void;
  idle(): number;
  showHand(x: number, y: number): void;
}

const RAISE_DEPTH = 40;
const DAMAGE_BREAK_GAP_MS = 380;
const SHAKE_MAX_PX = 11;
const DIM_FADE_MS = 700;
/** The clear finale (`FINALE_CLEAR`): a bright world, a short damage beat, a cue and a throw that comes by itself. */
const CLEAR = FINALE_CLEAR.on;
const DAMAGE_MS = CLEAR ? FINALE_CLEAR.damageMs : CAGE.damageMs;
const BREAK_GAP_MS = CLEAR ? FINALE_CLEAR.breakGapMs : DAMAGE_BREAK_GAP_MS;
const UNDIM_MS = 500;

export class CageFinale {
  private _phase: Phase = 'off';
  private _t = 0;
  private _stage = 0;
  private _beat = 0;
  private _broke = 0;
  shakePx = 0;
  private readonly _assist: FinaleAssist;

  constructor(
    private readonly _h: CageHost,
    private readonly _vis: CageFx,
    private readonly _link: FinaleLink,
  ) {
    this._assist = new FinaleAssist(_h.scene);
  }

  get active(): boolean {
    return this._phase !== 'off';
  }

  get done(): boolean {
    return this._phase === 'done';
  }

  /** True from the moment the last lock springs open (it bursts a beat later). */
  get bursting(): boolean {
    return this._phase === 'open' || this._phase === 'burst';
  }

  /** Where the last padlock stands: shut, open for its beat, or burst (from the burst on). */
  get beat(): PadlockBeat {
    if (this._phase === 'open') return 'open';
    return this._phase === 'burst' || this._phase === 'done' ? 'burst' : 'shut';
  }

  /** True while the player's water counts on the cage. */
  get sprayable(): boolean {
    return this._phase === 'fill';
  }

  begin(): void {
    const arc = this._h.arc();
    if (!arc || this._phase !== 'off') return;
    this._phase = 'damage';
    this._t = 0;
    this._broke = arc.broken;
    arc.raise(RAISE_DEPTH);
    arc.setFocus(true);
    this._vis.raise();
    this._h.audio.hush = true;
    audioOrchestra.setFullness(0);
    // The clear finale keeps the whole stage in view (no push onto the cage).
    if (!CLEAR) this._h.drama()?.play(CAGE_PUSH);
    this._h.fx.kick(true);
    // The cage lands with a clang.
    waterSound.impact('metal', 0, 1);
    this._h.audio.accent('combo', 3);
    this._h.state.freezeMs = Math.max(this._h.state.freezeMs, CAGE.crackStopMs);
  }

  /** Returns true while the finale owns the cage this frame. */
  update(dtS: number, arc: ArcStage): boolean {
    if (this._phase === 'off') return false;
    this._t += dtS * 1000;
    const c = arc.cageCentre();
    if (this._phase === 'damage') this._damage(arc);
    else if (this._phase === 'fill') this._fillStep(dtS, arc, c);
    else if (this._phase === 'open' && this._t >= PADLOCK.openMs) this._burst(arc, c);
    else if (this._phase === 'burst' && this._t >= burstHoldMs()) this._finish();
    return true;
  }

  private _damage(arc: ArcStage): void {
    // A dimmed world read as "the game is over" (playtest 25d): the clear finale keeps its light.
    if (!CLEAR) this._vis.setDim(this._t / DIM_FADE_MS);
    arc.setCower(Math.min(1, this._t / 600));
    if (this._broke < 2 && this._t >= (this._broke + 1) * BREAK_GAP_MS) {
      const idx = this._broke;
      arc.setBroken(idx + 1, (x, y) => {
        this._h.fx.confetti(x, y, 22);
        this._h.fx.ring(x, y, 2, COLOUR.sunnyGold);
        this._h.fx.splash(x, y, 10, 1.2);
      });
      this._broke = idx + 1;
      this._h.fx.kick(true);
      waterSound.impact('metal', 0, 1);
      this._h.audio.crack(2 + idx);
      this._h.state.freezeMs = Math.max(this._h.state.freezeMs, CAGE.crackStopMs);
    }
    this.shakePx = 6;
    if (this._t >= DAMAGE_MS) {
      this._phase = 'fill';
      this._t = 0;
      this._link.setFill(0);
      arc.setLit(2);
      const lock = arc.lockPoint(2);
      this._vis.show(lock.x, lock.y, CAGE.lockHitRadius, 1, 0);
      this._beat = 0;
      if (CLEAR) this._assist.start();
      else if (!this._h.state.cageTaught) this._link.showHand(lock.x, lock.y);
    }
  }

  private _fillStep(dtS: number, arc: ArcStage, c: { x: number; y: number; r: number }): void {
    // A hit fills it at once; nobody gets stuck: it frees itself if never hit (clear: the launcher throws first).
    const auto = CLEAR
      ? this._assist.update(dtS * 1000, c) === 'free'
      : this._t >= CAGE.finalAutoMs;
    const fill = auto ? 1 : decayFill(this._link.fill(), this._link.idle(), dtS);
    this._link.setFill(fill);
    const lock = arc.lockPoint(2);
    const ringAt = CLEAR ? c : { ...lock, r: CAGE.lockHitRadius * 1.1 };
    const ringR = CLEAR ? c.r * 1.25 : ringAt.r;
    const autoMs = CLEAR ? FINALE_CLEAR.autoThrowMs : CAGE.finalAutoMs;
    this._vis.show(ringAt.x, ringAt.y, ringR, Math.max(0, 1 - this._t / autoMs), this._t / 1000);
    const stage = crackStage(fill);
    if (stage > this._stage) this._stageUp(stage);
    this._stage = Math.min(this._stage, stage);
    this._vis.setCracks(c.x, c.y, c.r * 1.6, c.r * 2, stage);
    const k = climaxShake(fill);
    const rattle = CLEAR && this._t % FINALE_CLEAR.rattleEveryMs < 140 ? FINALE_CLEAR.rattlePx : 0;
    this.shakePx = Math.max(SHAKE_MAX_PX * k, rattle);
    arc.setCower(1);
    const band = this._h.audio.cage(Math.max(fill, this._t / CAGE.finalAutoMs));
    this._beat -= dtS * 1000;
    if (this._beat <= 0) {
      this._beat = heartbeatGap(fill);
      // The band plays the heartbeat on its own beat; with no band the cage keeps its own.
      if (!band) waterSound.impact('skin', 0, 0.7 + 0.3 * fill);
    }
    if (fill >= 1) this._open();
  }

  /** The last padlock springs open with a clang and a hit-stop; the cage holds still for the beat before the burst. */
  private _open(): void {
    this._phase = 'open';
    this._t = 0;
    this._assist.stop();
    this._vis.hide();
    this.shakePx = 0;
    waterSound.impact('metal', 0, 1);
    this._h.state.freezeMs = Math.max(this._h.state.freezeMs, CAGE.crackStopMs);
  }

  private _stageUp(stage: number): void {
    this._stage = stage;
    waterSound.impact('metal', 0, 0.5 + 0.08 * stage);
    // The last stage is the burst, which has its own music.
    if (stage < CAGE.crackStages) this._h.audio.crack(Math.min(5, stage));
    this._h.fx.kick(stage >= 4);
    this._h.state.freezeMs = Math.max(this._h.state.freezeMs, 40);
  }

  private _burst(arc: ArcStage, c: { x: number; y: number; r: number }): void {
    this._phase = 'burst';
    this._t = 0;
    this._h.audio.hush = false;
    audioOrchestra.setFullness(1);
    this._h.state.freezeMs = CAGE.burstStopMs;
    arc.setLit(-1);
    arc.setCower(0);
    this._vis.hide();
    this._vis.setCracks(c.x, c.y, c.r * 1.6, c.r * 2, 0);
    this.shakePx = 0;
    this._h.audio.burst();
    lifeFreed(c.x, c.y);
    this._h.drama()?.play(CAGE_BURST);
    this._h.scene.tweens.addCounter({
      from: 1,
      to: 0,
      duration: UNDIM_MS,
      delay: 120,
      onUpdate: (tw) => this._vis.setDim(tw.getValue() ?? 0),
    });
  }

  private _finish(): void {
    this._phase = 'done';
  }

  reset(): void {
    this._phase = 'off';
    this._t = 0;
    this._stage = 0;
    this._broke = 0;
    this.shakePx = 0;
    this._h.audio.hush = false;
    this._assist.reset();
    this._vis.reset();
  }
}
