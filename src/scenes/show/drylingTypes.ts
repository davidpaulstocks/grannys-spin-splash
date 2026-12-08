/** The shapes the Dry-lings' manager shares with the show (`ShowDrylings`). */

import type { SmallDrylingKind } from '../../entities/dryling/dryling.data';
import type { GunDef } from '../../entities/gun/gun.types';
import type { Spinner } from '../../entities/spinner/Spinner';
import type { WorldDef } from '../../entities/world/world.types';
import type { ShowFx } from './ShowFx';
import type { ShowMenace } from './menace/ShowMenace';
import type { ShowPay } from './ShowPay';

export interface ShowDryling {
  readonly kind: SmallDrylingKind | 'boss';
  readonly x: number;
  readonly y: number;
  readonly health: number;
}

/** A Dry-ling a hint hand may come to. */
export interface DrylingHintTarget {
  readonly key: 'small' | 'boss';
  readonly x: number;
  readonly y: number;
  /** Its body's radius, px. */
  readonly radius: number;
  /** How long it has been on stage, ms. */
  readonly ageMs: number;
  /** True once any water has landed on it. */
  readonly touched: boolean;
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
  /** Told when one is soaked away, so what it took comes back and the band springs back. */
  readonly menace: ShowMenace;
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
