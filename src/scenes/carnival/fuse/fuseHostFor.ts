/** Builds the fuse stage's view of the scene: pay, the HUD, and a singer to drop in. */

import type Phaser from 'phaser';

import type { CarnivalAudio } from '../CarnivalAudio';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalHits } from '../CarnivalHits';
import type { CarnivalHud } from '../CarnivalHud';
import type { CarnivalState } from '../carnivalState';
import type { TargetField } from '../TargetField';
import { SINGER_DEF_IDS } from '../targets.data';
import type { FuseHost } from './fuseHost.types';

export interface FuseHostParts {
  readonly scene: Phaser.Scene;
  readonly state: CarnivalState;
  readonly audio: CarnivalAudio;
  fx(): CarnivalFx;
  hud(): CarnivalHud;
  hits(): CarnivalHits;
  field(): TargetField;
  readonly placeId: string;
}

export function fuseHostFor(p: FuseHostParts): FuseHost {
  return {
    scene: p.scene,
    state: p.state,
    audio: p.audio,
    fx: p.fx,
    hud: p.hud,
    pay: (g, x, y) => p.hits().pay(g, x, y, true),
    spawnSinger: (x, y) => {
      const own = `singer_${p.placeId}`;
      const id = SINGER_DEF_IDS.includes(own) ? own : 'singer_garden';
      p.field().spawn(id, { speedScale: 1, hpScale: 1, at: { x, y } });
    },
  };
}
