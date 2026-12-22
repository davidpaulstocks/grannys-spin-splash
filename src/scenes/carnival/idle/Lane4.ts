/**
 * Lane 4 in one piece: idle is the show, the tempo lock and the exit-intent beat. The scene builds one
 * (`create`), calls `update` each frame before the director, reads `pace`, and `destroy`s it with the
 * scene. Each part is behind its own `?arm=<idle|tempo|exit>:off` switch (`lane4Arms.ts`).
 */

import type Phaser from 'phaser';

import { pressEventFor } from '../controls/variant';
import type { CarnivalAudio } from '../CarnivalAudio';
import type { CarnivalFire } from '../CarnivalFire';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalHits } from '../CarnivalHits';
import type { Combo } from '../carnivalRules';
import type { CarnivalState } from '../carnivalState';
import type { TargetField } from '../TargetField';
import { ExitIntent } from '../exit/ExitIntent';
import { TempoModel, reactionScaleFor } from '../tempo/tempoRules';
import { setReactionScale } from '../tempo/tempoState';
import { IdleShow } from './IdleShow';
import { btOn } from '../../../systems/btFactors';
import { tempoAt30 } from '../../../systems/funnelBreakthrough';
import { EXIT_ARM, IDLE_ARM, laneOn } from './lane4Arms';

/** Live play, ms, at which the player's pace is reported once. */
const TEMPO_REPORT_MS = 30000;

export interface Lane4Host {
  readonly scene: Phaser.Scene;
  readonly state: CarnivalState;
  readonly fire: CarnivalFire;
  readonly hits: CarnivalHits;
  readonly combo: Combo;
  readonly audio: CarnivalAudio;
  field(): TargetField;
  fx(): CarnivalFx;
  /** A boss is out and can be hurt now. */
  bossWeak(): boolean;
}

export class Lane4 {
  readonly idle: IdleShow | null;
  readonly tempo: TempoModel | null;
  readonly exit: ExitIntent | null;
  private _liveMs = 0;
  private _tempoSent = false;
  private readonly _onPress = (): void => this.tempo?.press(this._h.scene.time.now);
  /** A pointer-down is a press unless the scheme in use fires on release (then the release is). */
  private readonly _onDown = (): void => {
    if (pressEventFor(this._h.fire.scheme.variant) === 'pointerdown') this._onPress();
  };

  constructor(private readonly _h: Lane4Host) {
    this.idle = laneOn(IDLE_ARM)
      ? new IdleShow({
          scene: _h.scene,
          fire: _h.fire,
          hits: _h.hits,
          combo: _h.combo,
          field: () => _h.field(),
          fx: () => _h.fx(),
          active: () => _h.state.mode === 'play',
          bossWeak: () => _h.bossWeak(),
          now: () => _h.scene.time.now,
        })
      : null;
    this.tempo = btOn('tempo') ? new TempoModel() : null;
    this.exit = laneOn(EXIT_ARM)
      ? new ExitIntent({
          scene: _h.scene,
          state: _h.state,
          fire: _h.fire,
          audio: _h.audio,
          field: () => _h.field(),
          fx: () => _h.fx(),
        })
      : null;
    if (this.tempo) {
      _h.scene.input.on('pointerdown', this._onDown);
      _h.scene.input.on('ctlrelease', this._onPress);
      _h.scene.input.keyboard?.on('keydown-SPACE', this._onPress);
    }
    setReactionScale(1);
  }

  /** The pace the director and the spawns follow (1 when the lock is off). */
  get pace(): number {
    return this.tempo?.pace ?? 1;
  }

  /** One frame of real time, ms. */
  update(dtMs: number): void {
    const now = this._h.scene.time.now;
    if (this.tempo) {
      this.tempo.update(dtMs, now);
      if (!this._tempoSent && this._h.state.mode === 'play' && !document.hidden) {
        this._liveMs += dtMs;
        if (this._liveMs >= TEMPO_REPORT_MS) {
          this._tempoSent = true;
          tempoAt30(this.tempo.pace);
        }
      }
      setReactionScale(reactionScaleFor(this.tempo.pace));
    }
    this.idle?.update(dtMs);
    this.exit?.update(now);
  }

  /** A new round begins: the stillness starts over. */
  reset(): void {
    this.idle?.reset();
  }

  destroy(): void {
    this.idle?.destroy();
    this.exit?.destroy();
    this._h.scene.input.off('pointerdown', this._onDown);
    this._h.scene.input.off('ctlrelease', this._onPress);
    this._h.scene.input.keyboard?.off('keydown-SPACE', this._onPress);
    setReactionScale(1);
  }
}
