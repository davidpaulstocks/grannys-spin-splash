/** What the road needs from the carnival scene, read from its protected parts (the scene's own files are at their size limit, so they are read here, as the win moment does). */

import type Phaser from 'phaser';

import type { CarnivalState } from '../carnivalState';
import type { WaveDirector } from '../waveDirector';

interface SceneParts {
  state: CarnivalState;
  _placeId: string;
  _director?: WaveDirector;
  _boss: unknown;
  _lane4: { reset(): void } | null;
}

export interface ProgressHost {
  readonly scene: Phaser.Scene;
  readonly state: CarnivalState;
  readonly placeId: string;
  /** The villain is on his way (the calm) or here. */
  bossOut(): boolean;
  /** Holds the idle lure back (its demonstration shot has no place under a card). */
  quietLure(): void;
}

export function progressHost(scene: Phaser.Scene): ProgressHost {
  const s = scene as unknown as SceneParts;
  return {
    scene,
    state: s.state,
    placeId: s._placeId,
    bossOut: () => {
      const phase = s._director?.phase;
      return phase === 'calm' || phase === 'boss' || (s._boss !== null && s._boss !== undefined);
    },
    quietLure: () => s._lane4?.reset(),
  };
}
