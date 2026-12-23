/** The fuses' manager: stands them on the stage, takes the shots that reach them, runs their payoffs and offers a debug hook. */

import { LOW_POWER } from '../../../config';
import { loopEvent } from '../../../systems/funnelBreakthrough';
import { view } from '../../../utils/view';
import type { Hittable } from '../CarnivalFire';
import { Egg } from './Egg';
import { Fuse } from './Fuse';
import { Sheet } from './Sheet';
import type { StageProp } from './StageProp';
import { bakePropArt } from './propArt';
import { PROP_PORTRAIT_INSET_PX, PROP_PORTRAIT_RISE_PX, PROP_SLOT_PX } from './sheet.data';
import { bakeFuseArt } from './fuseArt';
import { hitFuse, isReady, type FuseOutcome } from './fuseRules';
import { FUSE_BOTTOM_PX, FUSE_HIT_RADIUS, FUSE_MARGIN_PX, FUSES, type FuseRow } from './fuses.data';
import type { FuseHost, Payoff } from './fuseHost.types';
import { Flood } from './payoffs/Flood';
import { Unveil } from './payoffs/Unveil';
import { setDebugHook } from '../../../utils/debugHook';

const TINK_RING_SCALE = 0.5;
const CRACK_CONFETTI = 14;

export interface FuseDebug {
  /** Set the fuses' clock (seconds of live play). */
  skip(seconds: number): void;
  now(): number;
  state(): Record<string, unknown>;
}

export class FuseStage {
  private readonly _live: Fuse[] = [];
  private readonly _seed = 1 + Math.floor(Math.random() * 0x7ffffff);
  private _next = 0;
  private _offsetMs = 0;
  private _payoff: Payoff | null = null;
  private _payoffFuse: Fuse | null = null;
  private _hits: Hittable[] = [];
  private readonly _opened = new Set<Fuse>();
  private _lastOutcome = 'none';
  private readonly _props: StageProp[] = [];

  constructor(private readonly _host: FuseHost) {
    bakeFuseArt(_host.scene);
    bakePropArt(_host.scene);
    this._standProps();
    while (this._next < FUSES.length) this._standNext();
    setDebugHook('__carnivalDebug', {
      fuse: this._debug(),
    });
  }

  /** Live-play ms by the fuses' own clock. */
  now(): number {
    return this._host.state.runMs + this._offsetMs;
  }

  private _standProps(): void {
    // Upright, the props stand in a row above the fuses (the blaster fills the middle of the bottom).
    const portrait = view.portrait;
    const y = view.bottom - FUSE_BOTTOM_PX + 5 - (portrait ? PROP_PORTRAIT_RISE_PX : 0);
    const sheetX = view.right - (portrait ? PROP_PORTRAIT_INSET_PX : PROP_SLOT_PX.sheetFromRight);
    const eggX = view.left + (portrait ? PROP_PORTRAIT_INSET_PX : PROP_SLOT_PX.eggFromLeft);
    this._props.push(
      new Sheet(this._host.scene, sheetX, y, (x, sy) => this._unveil(x, sy)),
      new Egg(this._host.scene, eggX, y),
    );
  }

  private _unveil(x: number, y: number): void {
    const fx = this._host.fx();
    fx.confetti(x, y - 40, 24);
    fx.ring(x, y, 2);
    this._host.audio.accent('cheer');
    this._host.spawnSinger(x, y - 60);
  }

  private _standNext(): void {
    const row: FuseRow | undefined = FUSES[this._next];
    if (!row) return;
    const right = this._next % 2 === 1;
    const x = right ? view.right - FUSE_MARGIN_PX : view.left + FUSE_MARGIN_PX;
    const y = view.bottom - FUSE_BOTTOM_PX + 5;
    const fuse = new Fuse(this._host.scene, row, this._seed + this._next, x, y);
    fuse.onHit = (f, hx, hy) => this.hit(f, hx, hy);
    this._live.push(fuse);
    this._next++;
  }

  /** The things a bolt may hit: each fuse, the sheet (until it is off) and the egg. */
  hittables(): Hittable[] {
    const things: { x: number; y: number; r: number; ref: unknown }[] = [];
    for (const f of this._live)
      if (!f.state.done) things.push({ x: f.x, y: f.y, r: FUSE_HIT_RADIUS, ref: f });
    for (const p of this._props)
      if (!(p instanceof Sheet && p.unveiled)) things.push({ x: p.x, y: p.y, r: p.radius, ref: p });
    while (this._hits.length < things.length)
      this._hits.push({
        x: 0,
        y: 0,
        r: FUSE_HIT_RADIUS,
        id: -100 - this._hits.length,
        kind: 'prop',
        ref: null,
      });
    things.forEach((t, i) =>
      Object.assign(this._hits[i] ?? {}, { x: t.x, y: t.y, r: t.r, ref: t.ref }),
    );
    return this._hits.slice(0, things.length);
  }

  /** A bolt reached a fuse. */
  hit(f: Fuse, x: number, y: number): void {
    if (!this._opened.has(f)) {
      this._opened.add(f);
      loopEvent('fuse', 'start');
    }
    const now = this.now();
    const res = hitFuse(f.state, now);
    f.state = res.state;
    f.react(res.outcome);
    this._lastOutcome = res.outcome;
    this._respond(f, res.outcome, res.tinkIndex, x, y);
  }

  private _respond(f: Fuse, o: FuseOutcome, tink: number, x: number, y: number): void {
    const fx = this._host.fx();
    if (o === 'tink') {
      fx.ring(x, y, TINK_RING_SCALE);
      this._host.audio.accent('combo', 1 + Math.min(4, tink));
    } else if (o === 'crack') {
      fx.confetti(f.x, f.y - 30, CRACK_CONFETTI);
      fx.ring(f.x, f.y, 1.4);
      fx.kick();
      this._host.audio.accent('full');
    } else if (o === 'burst') {
      this._payoffFuse = f;
      this._payoff =
        f.state.row.payoff === 'flood' ? new Flood(this._host) : new Unveil(this._host);
      this._payoff.start();
    }
  }

  /** Per frame. */
  update(dtMs: number): void {
    const now = this.now();
    for (const f of this._live) f.update(dtMs, now);
    for (const p of this._props) p.update(dtMs, now);
    if (this._payoff?.update(dtMs)) {
      this._payoff.destroy();
      this._payoff = null;
      const done = this._payoffFuse;
      this._payoffFuse = null;
      if (done) {
        loopEvent('fuse', 'complete');
        done.destroy();
        this._live.splice(this._live.indexOf(done), 1);
      }
    }
  }

  /** Whether any fuse is ready right now (for the scene's hum). */
  anyReady(): boolean {
    const now = this.now();
    return this._live.some((f) => isReady(f.state, now));
  }

  private _debug(): FuseDebug {
    return {
      skip: (seconds) => {
        this._offsetMs = seconds * 1000 - this._host.state.runMs;
      },
      now: () => this.now(),
      state: () => ({
        lowPower: LOW_POWER,
        payoff: this._payoff ? 'on' : 'off',
        last: this._lastOutcome,
        fuses: this._live.map((f) => ({
          id: f.state.row.id,
          cracks: f.state.cracks,
          readyAtMs: Math.round(f.state.readyAtMs),
          ready: isReady(f.state, this.now()),
          done: f.state.done,
        })),
      }),
    };
  }

  destroy(): void {
    this._payoff?.destroy();
    for (const f of this._live) f.destroy();
    for (const p of this._props) p.destroy();
    this._props.length = 0;
    this._live.length = 0;
  }
}
