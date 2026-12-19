/**
 * The feel of one blast in the Concert (2026-12-19). Every hit on an instrument confirms at once:
 * its blades hold still for a beat, the picture squashes and rebounds, droplets and a ring fly in
 * the water's colour, sparks in the instrument's own, the camera leans in, a finger feels a buzz;
 * hits that chain climb a ladder of chimes in the band's key; a press on the beat is PERFECT, a hit
 * dead centre a BULLSEYE, a hit on a moving instrument a NICE SHOT. Holding the trigger builds
 * pressure (a fatter jet, a hiss that rises, a blaster that shakes) up to a MAX surge. Aim just
 * outside an instrument sparkles ("so close"), and the aim ticks as it locks on. Idle water is
 * never weaker than before and nothing here can cost a coin.
 */

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { waterSound } from '../../../audio/WaterSound';
import * as SFX from '../../../audio/SFX';
import { spawnSparks } from '../../../entities/waterParticle/splashVFX';
import type { Spinner } from '../../../entities/spinner/Spinner';
import { surgeStarted, verbMoment } from '../../../systems/funnel';
import { spawnFloatingText } from '../../../ui/FloatingText';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { clockBeatPhase } from '../../game/lightShowRules';
import { BLAST_POWER } from '../../game/TapBlast';
import { Pressure } from '../../show/pressure/Pressure';
import type { ConcertRun } from '../concertFrame';
import type { ConcertKit } from '../concertKit.types';
import {
  BEAT_WINDOW_MS,
  BULLSEYE_EXTRA,
  CHAIN_WORD_QUIET_MS,
  CONCERT_CHAIN_PAY_PER_MIN,
  FX_COOLDOWN_MS,
  GROOVE_CHAIN,
  GROOVE_GAP_MS,
  HAPTIC_GAP_MS,
  HAPTIC_MS,
  HIT_STOP_MS,
  MOVING_EXTRA,
  MOVING_WORD_GAP_MS,
  NEAR_MISS_GAP_MS,
  PERFECT_EXTRA,
  PRESSURE_SHAKE_PX,
  SHAKE_FROM,
  SHAKE_GAP_MS,
  FIRST_AIM_PULL,
} from './verb.data';
import { droplets, haptic, hitRing, lockRing, nudgeToward } from './verbFx';
import {
  chainTier,
  edgeGap,
  hexToInt,
  holdPresses,
  isBullseye,
  isMoving,
  isNearMiss,
  jetWidth,
  onBeat,
} from './verbRules';
import type { GunDef } from '../../../entities/gun/gun.types';
import { THUMB_HOLD_PRESS_MS } from '../touch/thumb.data';
import { oneThumb } from '../touch/thumbMode';

/** Floating words sit this far above an instrument's top. */
const WORD_RISE = 0.2;

export class ConcertVerb {
  private readonly _pressure: Pressure;
  private readonly _last = new Map<number, number>();
  private readonly _pos = new Map<number, { x: number; y: number; t: number }>();
  private readonly _moving = new Set<number>();
  private readonly _told = new Set<string>();
  private _heldMs = 0;
  private _paid = 0;
  private _buzzAt = 0;
  private _movingWordAt = -Infinity;
  private _chainWordAt = -Infinity;
  private _grooveAt = -Infinity;
  private _nearAt = -Infinity;
  private _locked = -1;
  private _shakeAt = 0;
  /** One thumb: pressure is the finger's contact time, not a count of presses. */
  private readonly _thumb = oneThumb();

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _run: ConcertRun,
    private readonly _gun: GunDef,
    firstEver: boolean,
  ) {
    this._pressure = new Pressure(() => this._surge());
    const juice = _kit.juice;
    juice.localStop = true;
    juice.payCapPerMinute = CONCERT_CHAIN_PAY_PER_MIN;
    juice.verbListener = (spinner, time, at) => this._hit(spinner, time, at);
    juice.chainListener = (count, word, time) => this._chain(count, word, time);
    juice.fullListener = (spinner) => this._full(spinner);
    if (firstEver) _kit.fire.assist *= FIRST_AIM_PULL;
    _kit.input.on('blast', () => !this._thumb && this._pressure.press());
  }

  /** Each frame: pressure from a held trigger, the jet and hiss that follow it, and the aim's lock and near misses. */
  update(delta: number, time: number): void {
    const kit = this._kit;
    const held = kit.input.isFireHeld();
    this._heldMs = held ? this._heldMs + delta : 0;
    if (!held) this._paid = 0;
    for (
      let i = holdPresses(this._heldMs, this._paid, this._thumb ? THUMB_HOLD_PRESS_MS : undefined);
      i > 0;
      i--
    ) {
      this._pressure.press();
      this._paid += 1;
    }
    this._pressure.update(delta, held);
    const width = jetWidth(this._pressure.level, this._pressure.surging);
    kit.cannon.setJetScale(width);
    kit.jet.setWidthScale(width);
    waterSound.setPressure(this._pressure.level);
    if (this._pressure.level > SHAKE_FROM && time - this._shakeAt > SHAKE_GAP_MS) {
      this._shakeAt = time;
      kit.gunSprite.kick(this._pressure.level * PRESSURE_SHAKE_PX);
    }
    this._watchMotion(time);
    this._watchAim(time);
  }

  private _hit(spinner: Spinner, time: number, at?: { x: number; y: number }): void {
    const kit = this._kit;
    const press = at === undefined;
    const hand = kit.fire.hand;
    const [px, py] = at ? [at.x, at.y] : [hand.x, hand.y];
    const r = spinner.def.r * spinner.scaleX;
    if (isBullseye(px - spinner.x, py - spinner.y, r)) this._bullseye(spinner, press);
    if (press && this._onBeat(time)) this._perfect(spinner);
    if (this._moving.has(spinner.id)) this._niceShot(spinner, time);
    if (time - (this._last.get(spinner.id) ?? -Infinity) < FX_COOLDOWN_MS) return;
    this._last.set(spinner.id, time);
    spinner.stopUntil = time + HIT_STOP_MS;
    droplets(kit.scene, px, py, this._gun.particleColour);
    hitRing(kit.scene, spinner.x, spinner.y, r, this._gun.particleColour);
    spawnSparks(kit.scene, spinner.x, spinner.y, hexToInt(spinner.def.colors[0] ?? '#ffffff'));
    nudgeToward(kit.scene, px - view.centreX, py - view.centreY);
    if (kit.input.isTouchAim() && time - this._buzzAt > HAPTIC_GAP_MS) {
      this._buzzAt = time;
      haptic(HAPTIC_MS);
    }
  }

  private _onBeat(time: number): boolean {
    const heard = audioOrchestra.beatPhase();
    const phase = heard > 0 ? heard : clockBeatPhase(time, this._run.bpm);
    return onBeat(phase, 60_000 / this._run.bpm, BEAT_WINDOW_MS);
  }

  private _bullseye(spinner: Spinner, press: boolean): void {
    const kit = this._kit;
    spinner.hit(BLAST_POWER * BULLSEYE_EXTRA);
    this._tell('bullseye', () => verbMoment('bullseye'));
    if (!press) return; // water hits already pop the star and pay (ShowJuice)
    spawnSparks(kit.scene, spinner.x, spinner.y, COLOUR.sunnyGold);
    this._word(spinner, 'BULLSEYE!', COLOUR_HEX.sunnyGold);
  }

  private _perfect(spinner: Spinner): void {
    spinner.hit(BLAST_POWER * PERFECT_EXTRA);
    hitRing(this._kit.scene, spinner.x, spinner.y, spinner.def.r * 1.4, COLOUR.sunnyGold);
    this._word(spinner, 'PERFECT!', COLOUR_HEX.mintGreen);
    this._tell('perfect', () => verbMoment('perfect'));
  }

  private _niceShot(spinner: Spinner, time: number): void {
    spinner.hit(BLAST_POWER * MOVING_EXTRA);
    // A chain word (NICE, WOW) is already on screen at the same spot: never stack a second word on it.
    if (time - this._movingWordAt < MOVING_WORD_GAP_MS) return;
    if (time - this._chainWordAt < CHAIN_WORD_QUIET_MS) return;
    this._movingWordAt = time;
    this._word(spinner, 'NICE SHOT!', COLOUR_HEX.sunnyGold);
  }

  private _chain(count: number, word: string | null, time: number): void {
    // Each link climbs the band's coin ladder; a word adds a chime that climbs with its tier.
    if (count >= 2) audioOrchestra.coinLanded(time);
    const tier = chainTier(count);
    if (word) {
      this._chainWordAt = time;
      audioOrchestra.accent('combo', tier);
      this._tell(`chain${count}`, () => verbMoment('chain', count));
    }
    if (count >= GROOVE_CHAIN && time - this._grooveAt > GROOVE_GAP_MS) {
      this._grooveAt = time;
      this._kit.pay.groove.jackpot();
    }
  }

  private _full(spinner: Spinner): void {
    const kit = this._kit;
    hitRing(
      kit.scene,
      spinner.x,
      spinner.y,
      spinner.def.r * 1.2,
      hexToInt(spinner.def.colors[0] ?? '#ffffff'),
    );
    droplets(kit.scene, spinner.x, spinner.y, COLOUR.sunnyGold);
    audioOrchestra.accent('full');
  }

  private _surge(): void {
    this._tell('surge', surgeStarted);
  }

  private _word(spinner: Spinner, text: string, colour: string): void {
    const r = spinner.def.r * spinner.scaleX;
    spawnFloatingText(this._kit.scene, spinner.x, spinner.y - r * (1 + WORD_RISE), text, colour);
  }

  /** Each funnel moment is reported once per Concert. */
  private _tell(key: string, send: () => void): void {
    if (this._told.has(key)) return;
    this._told.add(key);
    send();
  }

  private _watchMotion(time: number): void {
    for (const s of this._kit.wall.spinners) {
      const was = this._pos.get(s.id);
      if (was && time - was.t >= 100) {
        if (isMoving(s.x - was.x, s.y - was.y, time - was.t)) this._moving.add(s.id);
        else this._moving.delete(s.id);
      }
      if (!was || time - was.t >= 100) this._pos.set(s.id, { x: s.x, y: s.y, t: time });
    }
  }

  private _watchAim(time: number): void {
    const kit = this._kit;
    if (!kit.input.hasAimed()) return;
    const { x, y } = kit.fire.hand;
    let on = -1;
    let gapMin = Infinity;
    let near: Spinner | null = null;
    for (const s of kit.wall.spinners) {
      const r = s.def.r * s.scaleX;
      const gap = edgeGap(x, y, s.x, s.y, r);
      if (gap <= 0) on = s.id;
      else if (gap < gapMin) {
        gapMin = gap;
        near = s;
      }
    }
    if (on !== this._locked) {
      this._locked = on;
      const target = kit.wall.spinners.find((s) => s.id === on);
      if (target) {
        lockRing(kit.scene, target.x, target.y, target.def.r * target.scaleX, COLOUR.mintGreen);
        SFX.playTick(false);
      }
    }
    if (on < 0 && near && isNearMiss(gapMin) && time - this._nearAt > NEAR_MISS_GAP_MS) {
      this._nearAt = time;
      spawnSparks(kit.scene, x, y, COLOUR.sunnyGold);
    }
  }
}
