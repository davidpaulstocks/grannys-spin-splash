/**
 * `window.__carnivalMusicDebug`: development and test-link builds only. Reads the band's state (which musicians
 * have joined, what the last notes were) and lets a tester splash, clear waves and hit the boss without
 * playing, or force what the music reads of the game (`force`).
 */

import { activeMusic, setForcedWatch } from './active';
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
    force: (watch) => setForcedWatch(watch),
  };
  setDebugHook('__carnivalMusicDebug', api);
}
