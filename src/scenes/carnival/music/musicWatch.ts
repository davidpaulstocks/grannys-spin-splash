/** What the music reads of the game each frame: where the waves stand and how the boss is (one small object, built where the scene's pieces are). */

import type { CarnivalBoss } from '../CarnivalBoss';
import { WAVES_PER_ROUND } from '../carnival.data';
import type { WaveDirector } from '../waveDirector';

export interface MusicWatch {
  /** The wave's number in its round (1 to 5); a world's last wave reads as 5, so its clear brings the whole band in a shorter round too (`placePace`). */
  readonly inRound: number;
  /** The global wave number (it grows across rounds). */
  readonly wave: number;
  /** The wave's beat: 'intro', 'run', 'clear', 'breather' or 'tease'. */
  readonly beat: string;
  /** The director's phase: waves, calm, boss or results. */
  readonly phase: 'waves' | 'calm' | 'boss' | 'results';
  /** The boss's health, 0 to 1, while he is on the wall; null when there is no boss. */
  readonly bossShare: number | null;
  /** Whether he can be hurt now. */
  readonly bossVulnerable: boolean;
}

/** Reads the director and the boss. */
export function musicWatch(director: WaveDirector, boss: CarnivalBoss | null): MusicWatch {
  const stage = director.stage;
  return {
    inRound: stage.next === null ? WAVES_PER_ROUND : stage.inRound,
    wave: stage.wave,
    beat: stage.phase,
    phase: director.phase,
    bossShare: boss ? boss.hp / Math.max(1, boss.maxHp) : null,
    bossVulnerable: boss?.vulnerable ?? false,
  };
}
