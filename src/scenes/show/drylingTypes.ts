/** The shapes the Dry-lings' manager shares with the show (`ShowDrylings`). */

import type { SmallDrylingKind } from '../../entities/dryling/dryling.data';
import type { GunDef } from '../../entities/gun/gun.types';
import type { Spinner } from '../../entities/spinner/Spinner';
import type { WorldDef } from '../../entities/world/world.types';
import type { ShowFx } from './ShowFx';
import type { ShowPay } from './ShowPay';

export interface ShowDryling {
  readonly kind: SmallDrylingKind | 'boss';
  readonly x: number;
  readonly y: number;
  readonly health: number;
}

export interface ShowDrylingsDeps {
  readonly scene: Phaser.Scene;
  readonly world: WorldDef;
  readonly gun: GunDef;
  readonly pay: ShowPay;
  readonly fx: ShowFx;
  readonly spinners: () => readonly Spinner[];
  /** A player's first-ever show: Sir Blowdry has half the health. */
  readonly firstShow: boolean;
}

/** What each frame tells the manager about the show. */
export interface DrylingFrame {
  readonly time: number;
  readonly delta: number;
  readonly act: number;
  readonly actMs: number;
  /** The act's star fill, 0 to 1. */
  readonly progress: number;
  /** True while an act is in play (not a wave, not the end). */
  readonly acting: boolean;
}
