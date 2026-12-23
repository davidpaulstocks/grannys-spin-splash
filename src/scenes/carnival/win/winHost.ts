/** What the end-of-place parts need from the carnival scene, read once from its protected parts (the scene's files are at their size limit, so they are read here, as the jeopardy does). */

import type Phaser from 'phaser';

import type { BarrelRig } from '../../show/rig/BarrelRig';
import type { ArcStage } from '../ArcStage';
import type { CarnivalAudio } from '../CarnivalAudio';
import type { CarnivalBoss } from '../CarnivalBoss';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalHud } from '../CarnivalHud';
import type { CarnivalState } from '../carnivalState';

interface SceneParts {
  state: CarnivalState;
  _placeId: string;
  _fx: CarnivalFx;
  _hud: CarnivalHud;
  _audio: CarnivalAudio;
  _arc: ArcStage | null;
  _boss: CarnivalBoss | null;
  _rig: BarrelRig | null;
  _lane4: { reset(): void } | null;
  _cage: { _hand?: { hide(): void } } | null;
}

export interface WinHost {
  readonly scene: Phaser.Scene;
  readonly state: CarnivalState;
  readonly placeId: string;
  readonly audio: CarnivalAudio;
  fx(): CarnivalFx;
  hud(): CarnivalHud;
  arc(): ArcStage | null;
  boss(): CarnivalBoss | null;
  /** The top of Granny's launcher on screen, or null with no launcher. */
  rigTop(): number | null;
  /** Holds the idle lure back (the game's own demonstration shot has no place in a cut-scene). */
  quietLure(): void;
  /** Takes the cage lesson's painted hand away (it pressed on over the map card when the cage freed itself). */
  quietHand(): void;
  /** The freed singer's own picture on the stage (so the moment can take over from it), or null. */
  stageSinger(): Phaser.GameObjects.Image | null;
}

export function winHost(scene: Phaser.Scene): WinHost {
  const s = scene as unknown as SceneParts;
  return {
    scene,
    state: s.state,
    placeId: s._placeId,
    audio: s._audio,
    fx: () => s._fx,
    hud: () => s._hud,
    arc: () => s._arc,
    boss: () => s._boss,
    rigTop: () => {
      const rig = s._rig;
      if (!rig) return null;
      const f = rig.forks();
      const m = rig.muzzle();
      return Math.min(m.y, f?.l.y ?? m.y, f?.r.y ?? m.y) - 8;
    },
    quietLure: () => s._lane4?.reset(),
    quietHand: () => s._cage?._hand?.hide(),
    stageSinger: () =>
      (s._arc as unknown as { _creature?: { image: Phaser.GameObjects.Image | null } } | null)
        ?._creature?.image ?? null,
  };
}
