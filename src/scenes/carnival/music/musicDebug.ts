/**
 * `window.__carnivalMusicDebug`: development and test-link builds only. Reads the band's state (which musicians
 * have joined, how each plays, what the last notes were) and lets a tester splash, clear waves, hit the boss,
 * lose a heart, run the cage and its burst and the roll-call without playing, or force what the music reads
 * of the game (`force`).
 */

import { activeMusic, setForcedWatch } from './active';
import { cadenceAfterBurstMs } from './climaxTiming';
import type { CarnivalMusic } from './CarnivalMusic';
import type { MusicDebug } from './musicDebug.types';
import type { MusicWatch } from './musicWatch';
import type { SplatSource } from './voiceFor';
import { setDebugHook } from '../../../utils/debugHook';

export interface CarnivalMusicDebug {
  state(): MusicDebug | null;
  /** Splashes a thing of this kind ('plain', 'treat', 'thief', 'blocker', 'giant'); returns nothing, read `state()` after. */
  splat(kind?: SplatSource['kind'], behaviour?: SplatSource['behaviour']): void;
  /** Hits the boss: 'body', 'weak' or 'muted', at this health share. */
  boss(kind: 'body' | 'weak' | 'muted', share: number): void;
  /** The last blow. */
  final(): void;
  /** A heart lost: under water, the newest musician away for two bars, the "ouch". */
  hurt(): void;
  /** The cage's urgency (0 to 1) while the hush is on (`__carnivalScene._audio.hush = true`); returns whether the band plays the heartbeat. */
  cage(urgency: number): boolean;
  /** A crack of the bars: the next note of the tune on the caged singer. */
  crack(): boolean;
  /** The cage bursts (the tutti, the singer's homecoming, the closing chord). */
  burst(): boolean;
  /** The roll-call for these places (journey order, the new one last). */
  rollCall(places: readonly string[]): boolean;
  /** Forces what the music reads of the game (a wave clear, the calm, a boss at 0.5 health); null lets the game decide again. */
  force(watch: Partial<MusicWatch> | null): void;
}

declare global {
  interface Window {
    __carnivalMusicDebug?: CarnivalMusicDebug;
  }
}

let installed = false;

/** Installs the read-out once; it always talks to the world that is playing now. */
export function installMusicDebug(_first: CarnivalMusic): void {
  if (installed) return;
  installed = true;
  const api: CarnivalMusicDebug = {
    state: () => activeMusic()?.debug() ?? null,
    splat: (kind = 'plain', behaviour = 'bounce') =>
      activeMusic()?.splat(performance.now(), { id: `debug_${kind}`, kind, behaviour, size: 130 }),
    boss: (kind, share) => activeMusic()?.bossHit(kind, share),
    final: () => activeMusic()?.bossFinal(),
    hurt: () => activeMusic()?.hurt(),
    cage: (urgency) => activeMusic()?.climax.cage(urgency) ?? false,
    crack: () => activeMusic()?.climax.crack() ?? false,
    burst: () => activeMusic()?.burst(cadenceAfterBurstMs()) ?? false,
    rollCall: (places) => activeMusic()?.climax.rollCall(places) ?? false,
    force: (watch) => setForcedWatch(watch),
  };
  setDebugHook('__carnivalMusicDebug', api);
}
