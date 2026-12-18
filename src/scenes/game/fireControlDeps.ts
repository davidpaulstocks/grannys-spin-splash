/** What the firing line (FireControl) reads from the rest of the scene. */

import type Phaser from 'phaser';

import type { Granny } from '../../entities/granny/Granny';
import type { Gun } from '../../entities/gun/Gun';
import type { GunDef } from '../../entities/gun/gun.types';
import type { Spinner } from '../../entities/spinner/Spinner';
import type { WaterCannon } from '../../entities/waterParticle/WaterCannon';
import type { WaterJet } from '../../entities/waterParticle/WaterJet';
import type { InputManager } from '../../systems/InputManager';
import type { PowerUpEffects } from './PowerUpEffects';

export interface FireControlDeps {
  readonly scene: Phaser.Scene;
  readonly input: InputManager;
  readonly granny: Granny;
  readonly gunSprite: Gun;
  readonly cannon: WaterCannon;
  readonly jet: WaterJet;
  readonly gun: GunDef;
  /** Power-up windows (the Soaker's wider fire). Absent where there are no pickups (the Show). */
  readonly powerups?: PowerUpEffects;
  /** The fixed grid plus a live Golden Spinner, if any — for aim/fire only. */
  readonly activeSpinners: () => readonly Spinner[];
  /**
   * The live Golden Spinner, if one is out. It takes the aim the way a visitor
   * does (before any instrument, with a gold ring), and shots locked onto it
   * are tested against it alone, so they fly over the instruments in the way.
   */
  readonly bonusSpinner?: () => Spinner | null;
  /**
   * Live power-up pickups, so aim can go to one the pointer is on instead of
   * the magnet pulling to the nearest spinner — power-ups and visitors alike
   * (a visitor brings its own `aimRadius`). Optional: without it pickups are
   * only collected by shots passing through them.
   */
  readonly pickupPoints?: () => readonly {
    readonly x: number;
    readonly y: number;
    readonly aimRadius?: number;
  }[];
  /**
   * Visitors the player can aim at (a blocker, a treat, balloons). Aim on one
   * locks the shots onto it: they fly over the instruments in the way.
   */
  readonly visitorPoints?: () => readonly {
    readonly x: number;
    readonly y: number;
    readonly aimRadius: number;
    readonly reach?: number;
  }[];
}
