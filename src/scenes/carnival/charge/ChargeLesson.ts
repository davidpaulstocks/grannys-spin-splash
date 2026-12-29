/**
 * The charge lesson on a scene (`chargeLesson.data.ts`): at the right wave (a first-ever player's
 * Garden wave 2, after the first ten seconds; the Kitchen's first wave for a player who has never fired
 * a full blast; a re-teach after 40 s in the Kitchen with none) the wave's own throws are swapped for a
 * PACK (`LessonPack`). If the pack still stands 2.5 s on and no hold has begun, the demo hand loops the
 * gesture (`ChargeDemo`) until the player holds. The first full blast ever is a set piece
 * (`FirstBlast`). Popping the pack with plain throws is fine: the lesson simply passes that player by.
 */

import { lessonDef } from '../gang/gangRules';
import { calmNow } from '../calm/calmRules';
import type Phaser from 'phaser';

import { first10Live } from '../first10/first10State';
import type { ScenePieces } from '../sceneHosts';
import { keepRoom } from '../waves/crowdRules';
import { LessonPack } from '../waves/lessonPack';
import { ChargeDemo } from './ChargeDemo';
import { CHARGE_SCHEMES, PACK } from './chargeLesson.data';
import { FirstBlast } from './FirstBlast';
import { demoWanted, lessonLearned, packDue, packHasRoom, type PackReason } from './lessonRules';
import { fullBlastsEver, holdingPull, setLessonListener } from './lessonState';

/** The wave director as the lesson reads it (a cast: its flow is private). */
export interface LessonDirector {
  readonly approaching: boolean;
  readonly stage: { wave: number; round: number; inRound: number; phase: string };
  _flow: {
    runMs: number;
    noteExtra(holdMs?: number): void;
    _idx: number;
    _pending: number;
    _times: readonly number[];
    setup: { timeoutMs?: number };
  };
}

export class ChargeLesson {
  private readonly _demo: ChargeDemo;
  private readonly _first: FirstBlast;
  private readonly _seen = new Set<number>();
  private _pack: LessonPack | null = null;
  private _packs = 0;
  private _placeMs = 0;
  private _blastHere = false;
  private _blastSincePack = false;
  private _triedHere = false;
  /** Why the last pack came (the dev checks read it). */
  reason: PackReason = null;
  /** What the trigger last read (the dev checks). */
  lastCtx: unknown = null;

  constructor(
    scene: Phaser.Scene,
    private readonly _p: ScenePieces,
    private readonly _director: () => LessonDirector,
    private readonly _firstEver: boolean,
  ) {
    this._demo = new ChargeDemo(scene, {
      muzzle: () => _p.fire().host.muzzle(),
      forks: () => _p.fire().host.forks?.() ?? null,
      tint: () => _p.fire().bombTint,
      pack: () => this._pack?.live ?? [],
      splash: (x, y) => _p.fx().splash(x, y, 4, 0.6, _p.fire().bombTint),
    });
    this._first = new FirstBlast(scene, _p);
    setLessonListener({
      holdStarted: () => {
        this._triedHere = true;
        this._demo.stop();
      },
      fullBlast: (first) => {
        this._blastHere = true;
        this._blastSincePack = true;
        this._demo.stop();
        if (first) this._first.play();
      },
    });
  }

  /** The pack now, and the demo (the dev checks read them). */
  get pack(): LessonPack | null {
    return this._pack;
  }

  get demo(): ChargeDemo {
    return this._demo;
  }

  /** One frame (before the field steps), `dtMs` ms. */
  update(dtMs: number): void {
    this._placeMs += dtMs;
    const blasts = fullBlastsEver();
    // Only where the gesture exists: the finger's sling, or the mouse's drag-back beside the launcher.
    const v = this._p.fire().scheme.variant;
    const playing = this._p.state.mode === 'play' && !this._p.boss() && CHARGE_SCHEMES.includes(v);
    if (playing) this._maybePack(blasts);
    const pack = this._pack;
    if (pack) {
      pack.update(dtMs);
      if (pack.live.length === 0 && pack.age > PACK.arriveMs) {
        pack.destroy();
        this._pack = null;
      }
    }
    const want =
      playing &&
      this._pack !== null &&
      !this._first.busy &&
      demoWanted({
        alive: this._pack.live.length,
        sincePackMs: this._pack.age - PACK.arriveMs,
        holding: holdingPull(),
        triedHere: this._triedHere,
        blasts,
        blastSincePack: this._blastSincePack,
      });
    if (want) this._demo.start();
    else this._demo.stop();
    this._demo.update(dtMs);
  }

  /** Throws a pack now, whatever the wave (the dev checks); false outside a wave's run. */
  forcePack(): boolean {
    const d = this._director();
    if (d.stage.phase !== 'run' || this._pack) return false;
    this._throwPack(d, 'reteach');
    return true;
  }

  private _maybePack(blasts: number): void {
    if (this._pack || lessonLearned(blasts)) return;
    const d = this._director();
    const st = d.stage;
    const ctx = {
      placeId: this._p.placeId,
      round: st.round,
      inRound: st.inRound,
      phase: st.phase,
      runMs: d._flow.runMs,
      seen: this._seen.has(st.wave),
      firstEver: this._firstEver,
      blasts,
      blastHere: this._blastHere,
      placeMs: this._placeMs,
      packsHere: this._packs,
      first10: first10Live(),
      coldOpen: this._p.state.coldOpenHolds,
      bossNear: d.approaching,
    };
    this.lastCtx = ctx;
    const reason = packDue(ctx);
    if (!reason) return;
    if (packHasRoom(this._p.field().list, d._flow.runMs)) this._throwPack(d, reason);
    else keepRoom();
  }

  /** The wave's planned throws are dropped and the pack is the wave: it stays open until they are gone. */
  private _throwPack(d: LessonDirector, reason: PackReason): void {
    this._seen.add(d.stage.wave);
    const flow = d._flow;
    // The calm Garden's few come on after it: its pack is a small one.
    if (!calmNow()) {
      flow._idx = flow._times.length;
      flow._pending = 0;
    }
    flow.setup = {
      ...flow.setup,
      timeoutMs: flow.runMs + PACK.waveMs + (calmNow() ? (flow.setup.timeoutMs ?? 0) : 0),
    };
    const pack = new LessonPack(
      this._p.field(),
      this._p.fire().host.muzzle().x,
      lessonDef(PACK.defId, this._p.placeId),
    );
    for (let i = 0; i < pack.count; i++) flow.noteExtra(PACK.arriveMs + 2000);
    this._pack = pack;
    this._packs++;
    this._blastSincePack = false;
    this._triedHere = false;
    this.reason = reason;
  }

  destroy(): void {
    setLessonListener(null);
    this._pack?.destroy();
    this._demo.destroy();
    this._first.destroy();
  }
}
