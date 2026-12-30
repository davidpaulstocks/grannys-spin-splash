/** Runs the three lessons on a first-ever player's Garden: puts each creature where it teaches, answers its splash, and lets everything go when it is done or interrupted. */

import { HITFEEL } from '../hitfeel/hitfeel.data';
import { hitfeelOn } from '../hitfeel/hitState';
import { lessonDef } from '../gang/gangRules';
import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { rustleBeforePeek } from '../../../audio/garden/rustleSound';
import { BEHIND_DEPTH } from '../../../r3d/diorama/occluder.data';
import { coverSpot } from '../../../r3d/diorama/coverSpots';
import { COLOUR } from '../../../utils/colour';
import { holdForLesson } from '../charge/packGuard';
import type { CarnivalTarget } from '../CarnivalTarget';
import { depthFire } from '../depthfire/DepthFire';
import type { ScenePieces } from '../sceneHosts';
import { FIRST30, LESSONS } from './first30.data';
import {
  holdsWave,
  leadWay,
  peeksFromBush,
  lessonSpot,
  lessonsOver,
  newClock,
  stepLesson,
  type Ground,
} from './first30Rules';
import { setLesson } from './first30State';
import { enlarge } from '../firstmin/friendly';
import { FIRSTMIN } from '../firstmin/firstmin.data';
import { firstminOn } from '../firstmin/firstminRules';
import { firstHitRecent } from '../firstmin/firstminState';

export interface First30Scene {
  readonly pieces: ScenePieces;
  /** Holds the wave back, or lets it come. */
  holdWave(on: boolean): void;
  /** The wave must see one more creature cleared. */
  noteExtra(): void;
  /** Something else has the stage. */
  held(): boolean;
}

/** Old enough that nothing takes it for a newcomer to be hidden (`peek/`), young enough never to time out. */
const AGE_S = 1;

export class First30 {
  private readonly _clock = newClock();
  private _t: CarnivalTarget | null = null;
  private _depth = 0;
  private _at = { x: 0, y: 0 };
  private _bush: Ground['bush'] = null;
  private _sinceStart = 0;
  private _shots = 0;
  private _quietMs = 0;
  private _ringMs = 0;
  private _holding = false;

  constructor(private readonly _s: First30Scene) {}

  get over(): boolean {
    return lessonsOver(this._clock);
  }

  state(): unknown {
    const { step, out, ms, tries } = this._clock;
    return { step, out, ms, tries, holding: this._holding, at: this._at };
  }

  update(dtMs: number): void {
    if (this.over) return;
    this._sinceStart += dtMs;
    const t = this._t;
    const live = !!t && t.alive && t.state === 'live';
    const hit = !!t && t.state !== 'live';
    const step = this._clock.step;
    const ev = stepLesson(this._clock, dtMs, {
      held: this._s.held(),
      hit,
      gone: !!t && !live && !hit,
    });
    if (ev === 'taught') this._cheer(step);
    if (ev === 'come') this._come();
    else if (!this._clock.out) this._letGo();
    this._hold(holdsWave(this._clock, this._sinceStart));
    if (this._t) this._pose(dtMs);
    if (this.over) this.destroy();
  }

  private _hold(on: boolean): void {
    if (on === this._holding) return;
    this._holding = on;
    this._s.holdWave(on);
  }

  private _ground(): Ground {
    const p = this._s.pieces;
    const b = p.field().lanes;
    return {
      left: b.left,
      right: b.right,
      top: b.top,
      bottom: b.bottom,
      muzzle: p.fire().host.muzzle(),
      backY: depthFire.live?.place.span.backY ?? b.top + (b.bottom - b.top) * 0.2,
      bush: this._bush,
    };
  }

  private _come(): void {
    const l = LESSONS[this._clock.step];
    if (!l) return;
    const bush = l.id === 'peek' ? coverSpot('bush') : null;
    const lanes = this._s.pieces.field().lanes;
    this._bush = bush && peeksFromBush(bush.x, lanes.left, lanes.right) ? bush : null;
    const at = lessonSpot(l, 0, 100, this._ground());
    const t = this._s.pieces
      .field()
      .spawn(lessonDef(l.def, this._s.pieces.placeId), { speedScale: 1, hpScale: 0, hp: 1, at });
    if (!t) {
      this._clock.out = false; // the wall is full: it comes in a moment
      return;
    }
    if (firstminOn()) enlarge(t, FIRSTMIN.lesson.sizeMul);
    this._s.noteExtra();
    this._t = t;
    holdForLesson(t, true); // no chain or wash takes the lesson away: only a throw does
    this._depth = t.image.depth;
    this._shots = this._s.pieces.state.ownShots;
    this._quietMs = this._ringMs = 0;
    if (this._bush) {
      t.image.setDepth(BEHIND_DEPTH);
      rustleBeforePeek('bush');
    }
  }

  /** Its own path is stilled and its place written: what the aim reads as its motion is what the eye sees. */
  private _pose(dtMs: number): void {
    const t = this._t;
    const l = LESSONS[this._clock.step];
    if (!t || !l) return;
    const g = this._ground();
    const at = lessonSpot(l, this._clock.ms, t.size, g);
    const m = t.m;
    m.x = m.cx = at.x;
    m.y = m.cy = at.y;
    m.vy = m.amp = 0;
    m.vx = l.id === 'lead' ? leadWay(this._clock.ms, g) * FIRST30.leadSpeed : 0;
    m.age = Math.min(m.age, AGE_S * 3) || AGE_S;
    if (m.age < AGE_S) m.age = AGE_S;
    m.life = Infinity;
    m.leaving = false; // told to run off (its time, a press nearby): it stays for its lesson
    this._at = at;
    const met = this._s.pieces
      .fire()
      .host.assistTargets()
      .find((e) => e.id === t.id);
    const aim = l.id === 'lead' && met ? { x: met.t.x, y: met.t.y } : at;
    setLesson({ lesson: l, id: t.id, x: aim.x, y: aim.y });
    this._call(at, t.size, dtMs);
  }

  /** Nobody has thrown for a while: a ring opens round it. */
  private _call(at: { x: number; y: number }, size: number, dtMs: number): void {
    const shots = this._s.pieces.state.ownShots;
    this._quietMs = shots === this._shots ? this._quietMs + dtMs : 0;
    this._shots = shots;
    this._ringMs -= dtMs;
    if (this._quietMs < FIRST30.ringAfterMs || this._ringMs > 0) return;
    this._ringMs = FIRST30.ringEveryMs;
    this._s.pieces.fx().ring(at.x, at.y, size / 130, COLOUR.sunnyGold);
  }

  private _cheer(step: number): void {
    // The session's first splash has just had its own pop: not doubled.
    if (firstHitRecent(400)) return;
    const p = this._s.pieces;
    const { x, y } = this._at;
    const pay = (): void => {
      p.fx().ring(x, y, 1.4, COLOUR.sunnyGold);
      p.fx().coins(x, y, FIRST30.coins[step] ?? 3, FIRST30.gold[step] ?? 0);
    };
    // The blow first: its body holds itself, the world runs on, and the coins come after it (`hitfeel/`).
    if (hitfeelOn()) p.fx().after(HITFEEL.rewardMs, pay);
    else {
      pay();
      p.state.freezeMs = Math.max(p.state.freezeMs, FIRST30.freezeMs);
    }
    audioOrchestra.accent('combo', step + 2);
  }

  private _letGo(): void {
    const t = this._t;
    if (!t) return;
    this._t = null;
    holdForLesson(t, false);
    setLesson(null);
    if (t.alive) t.image.setDepth(this._depth);
    // Not splashed: it wanders off like any other.
    if (t.alive && t.state === 'live') {
      t.m.vx = (t.m.x < (this._ground().left + this._ground().right) / 2 ? 1 : -1) * 90;
      t.m.amp = 20;
      t.m.life = t.m.age + 6;
    }
  }

  destroy(): void {
    this._hold(false);
    this._letGo();
    setLesson(null);
  }
}
