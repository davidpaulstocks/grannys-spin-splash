/**
 * Plays a world's Carnival programme (`carnivalProgramme.ts`) through the game's own Carnival sound
 * (`CarnivalAudio`): the same band, splat voices, boss drums, cage, burst, roll-call and seam a player
 * hears, driven by a script instead of a game. For the listening page (`?listen`, test links only).
 */

import { metreOf } from '../../audio/orchestra/metre';
import { resolveScore } from '../../audio/scores';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { CarnivalAudio } from '../carnival/CarnivalAudio';
import { activeMusic } from '../carnival/music/active';
import { endSeam } from '../carnival/music/seam';
import type { MusicWatch } from '../carnival/music/musicWatch';
import {
  CARNIVAL_STAGE_LABEL,
  cageUrgency,
  carnivalProgramme,
  carnivalStageAt,
  type CarnivalCue,
} from './carnivalProgramme';

const MS_PER_SECOND = 1000;
/** The fake boss's health is counted out of this. */
const BOSS_HP = 100;
const SCREEN_WIDTH = 1280;

export class CarnivalListen {
  private _audio: CarnivalAudio | null = null;
  private _cues: CarnivalCue[] = [];
  private _next = 0;
  private _startMs = 0;
  private _bar = 2.5;
  private _places: string[] = [];
  private _watch: MusicWatch = idleWatch();
  private _boss = { hp: BOSS_HP, maxHp: BOSS_HP };

  /** `show` puts a line on the page's card. */
  constructor(private readonly _show: (line: string) => void) {}

  /** Whether a programme is playing. */
  get running(): boolean {
    return this._audio !== null;
  }

  /** Starts `worldId`'s programme from the top (every world before it counts as freed for the roll-call). */
  play(worldId: string, nowMs: number): void {
    this.stop();
    const score = resolveScore(worldId);
    const metre = metreOf(score, score.bpm);
    this._bar = metre.stepsPerBar * metre.stepSeconds;
    this._cues = carnivalProgramme(this._bar, metre.beatSeconds);
    this._next = 0;
    this._startMs = nowMs;
    const index = MAP_PLACES.findIndex((p) => p.id === worldId);
    this._places = MAP_PLACES.slice(0, Math.max(0, index) + 1).map((p) => p.id);
    this._watch = idleWatch();
    this._boss = { hp: BOSS_HP, maxHp: BOSS_HP };
    this._audio = new CarnivalAudio();
    this._audio.start(worldId);
  }

  /** One frame: fires the cues that are due and tells the music what the "game" is doing. */
  update(nowMs: number): void {
    const audio = this._audio;
    if (!audio) return;
    const seconds = (nowMs - this._startMs) / MS_PER_SECOND;
    for (let cue = this._cues[this._next]; cue && cue.at <= seconds; cue = this._cues[this._next]) {
      this._next++;
      this._fire(audio, cue, nowMs);
      if (!this._audio) return;
    }
    const stage = carnivalStageAt(seconds, this._bar);
    if (stage === 'cage') audio.cage(cageUrgency(seconds, this._bar));
    audio.update([], 0, this._watch);
    const music = activeMusic()?.debug();
    const playing = music
      ? `  ·  ${music.playing.replace(/0/g, '').length} of ${music.total} playing`
      : '';
    this._show(`${CARNIVAL_STAGE_LABEL[stage]}${playing}`);
  }

  /** Stops the programme (and lets Granny's theme go). */
  stop(): void {
    this._audio?.stop();
    this._audio = null;
    endSeam();
  }

  private _fire(audio: CarnivalAudio, cue: CarnivalCue, nowMs: number): void {
    const w = this._watch;
    switch (cue.kind) {
      case 'splat':
        if (cue.source)
          audio.hitTarget(nowMs, cue.source, this._next, SCREEN_WIDTH / 2, SCREEN_WIDTH);
        break;
      case 'clear':
        this._watch = { ...w, inRound: cue.wave ?? 1, wave: cue.wave ?? 1, beat: 'clear' };
        break;
      case 'hurt':
        this._watch = { ...w, beat: 'run', hearts: (w.hearts ?? 3) - 1 };
        break;
      case 'calm':
        this._watch = { ...w, beat: 'breather', phase: 'calm' };
        break;
      case 'boss':
        this._watch = { ...w, phase: 'boss', bossShare: 1, bossVulnerable: true };
        break;
      case 'bossHit':
        this._boss = { hp: (cue.share ?? 0) * BOSS_HP, maxHp: BOSS_HP };
        this._watch = { ...w, bossShare: cue.share ?? 0 };
        audio.bossHit(cue.hit ?? 'body', this._boss, SCREEN_WIDTH / 2, SCREEN_WIDTH);
        break;
      case 'final':
        this._watch = { ...w, bossShare: 0 };
        audio.bossFinal();
        break;
      case 'cage':
        audio.hush = true;
        break;
      case 'crack':
        audio.crack(3);
        break;
      case 'burst':
        audio.hush = false;
        audio.burst();
        break;
      case 'rollCall':
        audio.rollCall(this._places);
        break;
      case 'end':
        // The world is left as a won world is: the theme carries on, as it would into the next one.
        audio.stop();
        break;
      case 'done':
        this.stop();
        this._show('');
        break;
    }
  }
}

/** What the music reads before anything has happened. */
function idleWatch(): MusicWatch {
  return {
    inRound: 1,
    wave: 1,
    beat: 'run',
    phase: 'waves',
    bossShare: null,
    bossVulnerable: false,
    hearts: 3,
    ko: false,
  };
}
