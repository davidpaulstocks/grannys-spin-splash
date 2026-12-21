/**
 * The band that grows with the colour (lane 7): each seat's soak is its fader, the room opens with the share
 * back, water on a musician is answered by its instrument, a first soak plays a soft backdrop tone, a padlock
 * an accent, the chorus the Frenzy arrangement and the bus leaving the closing chord. All of it from bus events
 * and frames: no clock of its own (the chorus's length is counted from frame time).
 */

import { audioBus } from '../../../audio/AudioBus';
import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { GAME_WIDTH } from '../../../config';
import { measure } from '../../../poki';
import { ACCENT_MIN_GAP_MS } from '../restore.data';
import type { CastMember, RestoreContext, SoundPort } from '../restore.types';
import { closeShowMusic, openShowMusic } from '../../show/showMusic';
import { seatPans } from '../../show/ShowWall';
import { accentAllowed, chargesBySeat, chorusSounding, roomArc, shareBack } from './mixRules';
import { BACKDROP_TONE_SOAK_BELOW, SOUND_MEASURE, SQUIRT_MIN_GAP_MS } from './sound.data';

export class RestoreMix implements SoundPort {
  private _open = false;
  private _lastAccent: number | null = null;
  private _chorusAt: number | null = null;
  private _chorusPending = false;
  private _chorusLive = false;
  private _finished = false;
  private _paused = false;
  private _reported = false;
  private _gestured = false;
  private _now = 0;
  private readonly _lastSquirt = new Map<number, number>();
  private readonly _off: (() => void)[] = [];

  constructor(private readonly _ctx: RestoreContext) {
    // Nothing is read from other ports here.
  }

  get open(): boolean {
    return this._open;
  }

  start(): void {
    const { world, run, bus } = this._ctx;
    openShowMusic(run.placeId, seatPans(world, run.musicians, GAME_WIDTH));
    audioOrchestra.setResolved(false);
    this._open = true;
    const on = <K extends Parameters<typeof bus.on>[0]>(
      k: K,
      f: Parameters<typeof bus.on<K>>[1],
    ) => {
      bus.on(k, f);
      this._off.push(() => bus.off(k, f));
    };
    on('firstInput', () => {
      this._gestured = true;
    });
    on('land', (l) => this._onLand(l.x, l.y));
    on('soak', ({ member, gained }) => this._onSoak(member, gained));
    on('padlock', () => this._accent('full'));
    on('chorus', () => {
      this._chorusPending = true;
    });
    on('busLeaving', () => this._finish());
    on('pause', () => {
      if (this._finished || this._paused) return;
      this._paused = true;
      audioOrchestra.stop();
    });
    on('resume', () => {
      if (!this._paused) return;
      this._paused = false;
      audioOrchestra.start();
    });
  }

  update(time: number): void {
    this._now = time;
    if (!this._open || this._finished || this._paused) return;
    this._reportSound();
    const members = this._ctx.ports.cast.members;
    if (this._chorusPending) {
      this._chorusPending = false;
      this._chorusAt = time;
      this._chorusLive = true;
      audioOrchestra.setResolved(true);
      audioOrchestra.onFrenzyStart();
    }
    const chorus = chorusSounding(time, this._chorusAt);
    if (this._chorusLive && !chorus) {
      this._chorusLive = false;
      audioOrchestra.onFrenzyEnd();
    }
    const share = shareBack(members);
    if (share >= 1) audioOrchestra.setResolved(true);
    audioOrchestra.updateMix(chargesBySeat(members, chorus).map((charge) => ({ charge })));
    audioOrchestra.setRoundProgress(roomArc(share, chorus));
    audioOrchestra.setFullness(chorus ? 1 : share);
  }

  destroy(): void {
    for (const off of this._off) off();
    this._off.length = 0;
    if (!this._open) return;
    this._open = false;
    audioOrchestra.stop();
    closeShowMusic();
  }

  private _onLand(x: number, y: number): void {
    if (this._finished || this._paused) return;
    const member = this._ctx.ports.cast.memberAt(x, y);
    if (!member || member.state === 'hidden') return;
    if (!accentAllowed(this._now, this._lastSquirt.get(member.seat) ?? null, SQUIRT_MIN_GAP_MS))
      return;
    this._lastSquirt.set(member.seat, this._now);
    audioOrchestra.onSpinnerHit(member.seat);
  }

  private _onSoak(member: CastMember, gained: number): void {
    if (gained > 0 && member.soak - gained < BACKDROP_TONE_SOAK_BELOW && member.state !== 'back') {
      this._accent('spin');
    }
  }

  private _accent(kind: 'spin' | 'full'): void {
    if (this._finished || this._paused) return;
    if (!accentAllowed(this._now, this._lastAccent, ACCENT_MIN_GAP_MS)) return;
    this._lastAccent = this._now;
    audioOrchestra.accent(kind);
  }

  private _finish(): void {
    if (this._finished) return;
    this._finished = true;
    audioOrchestra.finish();
  }

  /** Once a session, at the first input: whether sound is on (the context running and not muted). */
  private _reportSound(): void {
    if (this._reported || !this._gestured) return;
    this._reported = true;
    const running = audioBus.ready && audioBus.context?.state === 'running';
    measure(SOUND_MEASURE, running ? 'on' : 'off', 'start');
  }
}
