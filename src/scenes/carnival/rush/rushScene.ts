/** What RUSH needs from the carnival scene, read once from its protected parts (the scene file is at its size limit). */

import type Phaser from 'phaser';

import type { Bounds } from '../behaviours';
import type { CarnivalAudio } from '../CarnivalAudio';
import type { CarnivalBoss } from '../CarnivalBoss';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalHits } from '../CarnivalHits';
import type { Combo } from '../carnivalRules';
import type { CarnivalState } from '../carnivalState';
import type { WaveDirector } from '../waveDirector';
import { first10Quiet } from '../first10/first10State';

export interface RushScene {
  readonly placeId: string;
  readonly state: CarnivalState;
  readonly fx: CarnivalFx;
  readonly hits: CarnivalHits;
  readonly audio: CarnivalAudio;
  readonly combo: Combo;
  director(): WaveDirector;
  boss(): CarnivalBoss | null;
  bounds(): Bounds;
  /** The cage's climax, the finale, the cold open or a launcher hand-over holds the stage. */
  stageHeld(): boolean;
  /** The wave under way starts again (after a knock-out's retry). */
  restartWave(): void;
}

interface Parts {
  state: CarnivalState;
  _placeId: string;
  _fx: CarnivalFx;
  _hits: CarnivalHits;
  _audio: CarnivalAudio;
  _combo: Combo;
  _director: WaveDirector;
  _boss: CarnivalBoss | null;
  _bounds: Bounds;
  _cage: { active: boolean } | null;
  _coldOpen: { holdsWaves: boolean } | null;
  _extras: { prize: { showing: boolean } | null } | null;
}

/** The director's wave clock, reached the same way (its own restart is private). */
interface FlowParts {
  phase: string;
  _flow: unknown;
  _newFlow(): unknown;
}

export function readRushScene(scene: Phaser.Scene): RushScene {
  const s = scene as unknown as Parts;
  return {
    placeId: s._placeId,
    state: s.state,
    fx: s._fx,
    hits: s._hits,
    audio: s._audio,
    // Read live: a new world's restart builds a fresh combo on the same scene.
    get combo() {
      return s._combo;
    },
    director: () => s._director,
    boss: () => s._boss,
    bounds: () => s._bounds,
    stageHeld: () =>
      (s._cage?.active ?? false) ||
      (s._coldOpen?.holdsWaves ?? false) ||
      s.state.coldOpenHolds ||
      first10Quiet() ||
      (s._extras?.prize?.showing ?? false),
    restartWave: () => {
      const d = s._director as unknown as FlowParts;
      if (d.phase === 'waves') d._flow = d._newFlow();
    },
  };
}
