/** What the jeopardy pieces need from the carnival scene, read once from its protected parts. */

import type Phaser from 'phaser';

import type { BarrelRig } from '../../show/rig/BarrelRig';
import type { Bounds } from '../behaviours';
import type { CarnivalAudio } from '../CarnivalAudio';
import type { CarnivalBoss } from '../CarnivalBoss';
import type { CarnivalFire } from '../CarnivalFire';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalHits } from '../CarnivalHits';
import type { CarnivalHud } from '../CarnivalHud';
import type { CarnivalState } from '../carnivalState';

export interface JeopardyHost {
  readonly scene: Phaser.Scene;
  readonly state: CarnivalState;
  readonly placeId: string;
  readonly fx: CarnivalFx;
  readonly hud: CarnivalHud;
  readonly hits: CarnivalHits;
  readonly audio: CarnivalAudio;
  readonly fire: CarnivalFire;
  bounds(): Bounds;
  boss(): CarnivalBoss | null;
  rig(): BarrelRig | null;
  /** The cage's climax or the cold open holds the stage: nothing new is thrown at the player. */
  stageHeld(): boolean;
}

/** The scene's protected parts, as the jeopardy sees them (the scene file is at its size limit, so it is read here). */
interface SceneParts {
  state: CarnivalState;
  _placeId: string;
  _fx: CarnivalFx;
  _hud: CarnivalHud;
  _hits: CarnivalHits;
  _audio: CarnivalAudio;
  _fire: CarnivalFire;
  _bounds: Bounds;
  _boss: CarnivalBoss | null;
  _rig: BarrelRig | null;
  _cage: { active: boolean } | null;
  _coldOpen: { holdsWaves: boolean } | null;
}

export function hostOf(scene: Phaser.Scene): JeopardyHost {
  const s = scene as unknown as SceneParts;
  return {
    scene,
    state: s.state,
    placeId: s._placeId,
    fx: s._fx,
    hud: s._hud,
    hits: s._hits,
    audio: s._audio,
    fire: s._fire,
    bounds: () => s._bounds,
    boss: () => s._boss,
    rig: () => s._rig,
    stageHeld: () => (s._cage?.active ?? false) || (s._coldOpen?.holdsWaves ?? false),
  };
}
