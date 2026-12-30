/**
 * The Carnival, the game every build plays (docs/PLAIN_BUILD_CARNIVAL.md): a shooting gallery on a
 * place's backdrop with creatures, a boss and a cage. The pieces are in `carnival/`; this wires them.
 */

import { waterSound } from '../audio/WaterSound';
import { carnivalBoss, carnivalEnded } from '../systems/funnelCarnival';
import { BAKED_SCALE } from '../utils/bake';
import { CarnivalBoss } from './carnival/CarnivalBoss';
import { bossDefIdFor } from './carnival/bosses/placeBossRules';
import type { ExtrasView } from './carnival/CarnivalExtras';
import { DRAMA_CAST } from './carnival/rig/drama.data';
import { bossHost } from './carnival/sceneHosts';
import { ArcStage } from './carnival/ArcStage';
import { musicWatch } from './carnival/music/musicWatch';
import { assistStrength } from './carnival/powerRules';
import { debugApi } from './carnival/carnivalDebugApi';
import { CarnivalBase } from './carnival/CarnivalBase';
import { startNextRound } from './carnival/carnivalState';
import { stopPlay } from './show/showState';
import type { DirectorOut } from './carnival/waveDirector';
import { GongController } from './carnival/gong/GongController';
import { gongOn } from '../systems/btFactors';
import type { RailSet } from './carnival/rails/RailSet';
import { railsOn } from './carnival/rails/railsArm';
import { railsRetreat } from './carnival/waves/waveBetween';
import { arcFrame } from './carnival/arcFrame';
import { makeRails, spawnsHeld, standRig } from './carnival/sceneParts';
import { formed } from './carnival/waves/formations';
import { waveShowFor } from './carnival/waves/waveShowFor';
import { wrapUpFor, type WrapUp } from './carnival/win/wrapUp';
import { betweenWorlds, keepFreed } from './carnival/resume';
import { nextPlaceId } from './carnival/freed/freedRules';
import { dropStage, stageOf } from './carnival/setpiece/stageOf';
import { lagMaxMs } from '../systems/lagClamp';

const SPEED_UP_FIRST_S = 0.5;
const SINGER_SEATS_QUIET = [1, 3, 5];
const IDLE_OUT: DirectorOut = { spawns: [], newWave: null, startBoss: false };

export class CarnivalScene extends CarnivalBase {
  /** The Gong (`?arm=gong:on`, test builds only); null when the arm is off. */
  private _gong: GongController | null = null;
  /** The rail spinners (`?arm=rails:off` switches them off); null until first needed. */
  private _rails: RailSet | null = null;
  /** The wrap-up of a won world: FREE!, the tally, the next world's picture. */
  private _freed: WrapUp | null = null;

  override update(time: number, delta: number): void {
    if (!this._built) return;
    const s = this.state;
    this._bt?.frame(delta, !document.hidden);
    const dtReal = Math.min(delta, lagMaxMs()) / 1000;
    let dtW = dtReal;
    if (s.freezeMs > 0) {
      s.freezeMs -= delta;
      dtW = 0;
    } else if (s.slowMs > 0) {
      s.slowMs -= delta;
      dtW *= s.slowScale || SPEED_UP_FIRST_S * 0.6;
    }
    if (s.mode === 'results') this._drama?.update(delta);
    if (this._loop && this._arc && this._drama) {
      this._loop.update(delta);
      this._fx.update(dtReal);
      this._arc.update(dtReal, this._loop.cageMs, this._arc.broken);
      return;
    }
    if (s.mode === 'results') {
      this._fx.update(dtReal);
      this._hud.update(delta, s.gold, 0, 0, this._director.wave);
      if (this._freed?.active) {
        if (this._freed.update(delta)) this._advance();
      } else if (this._results.update(delta)) this._nextRound();
      return;
    }
    if (s.live) s.runMs += delta;
    s.roundMs += delta;
    this._frame(dtW, dtReal, delta, time);
  }

  protected _frame(dtW: number, dtReal: number, delta: number, time: number): void {
    const s = this.state;
    const field = this._field;
    this._lane4?.update(delta);
    const pace = this._lane4?.pace ?? 1;
    this._director.setPace(pace);
    // Action from the first second: the director runs from frame 0, press or no press.
    this._coldOpen?.update(delta);
    const out = this._coldOpen?.holdsWaves
      ? IDLE_OUT
      : this._director.update(dtW * 1000, {
          alive: field.count((t) => !t.isBoss && t.def.kind !== 'singer' && t.state === 'live'),
          instrumentsAlive: field.count((t) => t.def.kind === 'singer' && t.state === 'live'),
          instrumentsFree: field.freeInstruments().length,
          bossAlive: this._boss !== null,
          gold: s.gold,
        });
    const spec = this._director.spec;
    const sp = stageOf(this, () => this._pieces(), this._director);
    for (const id of spawnsHeld(this._boss, this._cage) ? [] : out.spawns) {
      const t = formed(field, id, {
        speedScale: spec.speedScale * pace,
        hpScale: spec.hpScale,
        inside: s.runMs < 700 && !s.live,
      });
      if (t?.def.kind === 'thief') this._hits.steal(t);
    }
    waveShowFor(this, this._director, () => this._pieces()).frame(out, dtW * 1000);
    if (out.startBoss) this._startBoss();
    const ev = field.update(dtW);
    sp.update(dtW);
    for (const t of ev.escaped) this._hits.escaped(t);
    for (const k of ev.knocks) this._hits.knock(k.by, k.victim);
    this._arcFrame(dtReal);
    this._extras?.update(dtW, s.runMs, this._extrasView());
    this._gongFrame(delta);
    this._railsFrame(dtW);
    this._buildHittables();
    this._fuse?.update(delta);
    this._fire.update(dtW, time);
    this._boss?.update(dtW);
    this._fx.update(dtReal);
    if (this._combo.tick(time)) this._hud.shout('', '#fff', 1);
    if (s.silenceLeftMs > 0) s.silenceLeftMs -= delta;
    const singing = field.count((t) => t.def.kind === 'singer' && t.drenched);
    this._audio.update(
      s.silenceLeftMs > 0 ? SINGER_SEATS_QUIET.map(() => true) : [],
      singing,
      musicWatch(this._director, this._boss),
    );
    this._hud.update(delta, s.gold, this._combo.chain, this._combo.fill(time), this._director.wave);
    this._aimVisuals();
  }

  /** What the extras watch: the round, the cage's burst and climax. */
  protected _extrasView(): ExtrasView {
    return {
      round: this.state.round,
      mode: this.state.mode,
      bursting: this._cage?.bursting ?? false,
      finished: this._cage?.finished ?? false,
      bossUp: this._director.approaching,
    };
  }

  protected _bossDef(): string {
    return DRAMA_CAST.find((c) => c.id === this._rigId)?.bossDef ?? bossDefIdFor(this._placeId);
  }

  protected _remakeArc(): ArcStage {
    this._arc?.destroy();
    return new ArcStage(this, this._placeId, this._bounds, this._bossDef());
  }

  protected _arcFrame(dt: number): void {
    arcFrame(
      { state: this.state, arc: this._arc, cage: this._cage, drama: this._drama },
      this._coldOpen?.arcClockMs(),
      dt,
      this._director.phase === 'calm' || this._boss?.state === 'intro',
    );
  }

  protected _aimVisuals(): void {
    const f = this._fire;
    standRig(this._rig, f, this.time.now);
    const show = f.scheme.showCross(f.moved, f.touch);
    this._cross.setVisible(show).setPosition(f.aimX, f.aimY);
    this._cross.setScale(BAKED_SCALE * (1 + 0.08 * assistStrength(this.state.runMs)));
    this._hand?.update?.(this.state.runMs);
  }

  protected _buildHittables(): void {
    const t = this._cage?.target();
    const cage = t ? { ...t, only: this._cage?.final ?? false } : null;
    this._hittables = this._pool.build(this._field.list, this._boss, cage);
    // Pointing at the Gong, bolts fly over everything else: the boredom button must always work.
    if (this._gong?.aimedAt(this._fire.aimX, this._fire.aimY))
      this._hittables = [this._gong.hittable];
    else if (this._gong && !this._gong.away) this._hittables.push(this._gong.hittable);
    if (this._fuse) this._hittables.push(...this._fuse.hittables());
    if (this._rails && !this._gong?.aimedAt(this._fire.aimX, this._fire.aimY))
      this._hittables.push(...this._rails.hittables());
  }

  /** Makes the rail spinners on the first frame when they are on, then runs them (they retreat for the boss and the cage's final). */
  protected _railsFrame(dtW: number): void {
    if (!this._rails && railsOn()) {
      this._rails = makeRails(
        this._pieces(),
        () => this._lane4?.pace ?? 1,
        () => this._arc,
      );
    }
    this._rails?.update(dtW, railsRetreat(this._director, this._cage?.active ?? false));
  }

  /** Makes the Gong on the first frame when the arm is on, then runs it. */
  protected _gongFrame(delta: number): void {
    if (!this._gong && gongOn()) {
      this._gong = new GongController({
        scene: this,
        state: this.state,
        director: this._director,
        field: this._field,
        fx: this._fx,
        audio: this._audio,
      });
    }
    this._gong?.update(delta, this._director.approaching);
  }

  protected _startBoss(): void {
    if (this._boss) return; // one boss at a time (a debug call, then the director's own arrival)
    carnivalBoss(this.state.round + 1);
    this._sweepField();
    this._arc?.dismissWarden();
    const s = this.state;
    this._boss = new CarnivalBoss(bossHost(this._pieces()), s.round, this._placeId, s.bossTries);
  }

  protected override _endRound(won: boolean): void {
    const s = this.state;
    this._director.bossDone();
    s.best = Math.max(s.best, s.roundGold);
    s.mode = 'results';
    stopPlay(s);
    this._fire.down = false;
    this._fire.clear();
    this._rails?.reset();
    waterSound.setFiring(false);
    carnivalEnded(this._placeId, won);
    s.bossTries = won ? 0 : s.bossTries + 1;
    if (won) {
      keepFreed(this._placeId);
      this._freed ??= wrapUpFor(this, this._placeId, () => this._fx);
      this._freed.show(s.roundGold, nextPlaceId(this._placeId));
    } else this._results.show(this._arc?.broken ?? 0, s.round);
  }

  /** The wrap-up is over: on to the next world (a new caged creature waits there); at the last, a harder round here. */
  protected _advance(): void {
    const next = nextPlaceId(this._placeId);
    this._freed?.hide();
    if (!next) return this._nextRound();
    betweenWorlds(() => this.scene.restart({ placeId: next, gold: this.state.gold }), next);
  }

  protected _nextRound(): void {
    const s = this.state;
    this._results.hide();
    this._boss?.destroy();
    this._boss = null;
    this._field.clear();
    if (s.bossTries > 0) this._director.retryRound();
    else this._director.nextRound();
    this._lane4?.reset();
    startNextRound(s, s.bossTries > 0);
    this._coldOpen?.destroy();
    this._coldOpen = null;
    // A villain who got away is met again with the cage as it stands: a padlock once broken stays broken.
    if (s.bossTries === 0) this._freshCage();
    s.mode = 'play';
    this._combo.chain = 0;
    this._fire.down = this.input.activePointer.isDown;
    s.live = true; // play is live again; Poki is told at the first shot (carnivalPlay.ts)
  }

  /** Dev tools: state, spawn, start the boss, hurt it. */
  debug(): ReturnType<typeof debugApi> {
    return debugApi({
      state: this.state,
      director: () => this._director,
      combo: this._combo,
      field: () => this._field,
      boss: () => this._boss,
      fire: () => this._fire,
      arc: () => this._arc,
      startBoss: () => this._startBoss(),
    });
  }
  protected _shutdown(): void {
    this._freed?.destroy();
    this._freed = null;
    this._coldOpen?.destroy();
    stopPlay(this.state);
    this._fuse?.destroy();
    this._lane4?.destroy();
    this._audio.stop();
    this.input.setDefaultCursor('default');
    this._field?.clear();
    this._cage?.destroy();
    this._extras?.destroy();
    this._gong?.destroy();
    this._rails?.destroy();
    this._gong = this._rails = null;
    dropStage(this);
  }
}
