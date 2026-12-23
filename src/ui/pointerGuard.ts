/**
 * A button's pointer guard (`ButtonConfig.pointerGuard`): the press claims its pointer so the game
 * behind never reads it as a throw, and the claim is let go on the release, when the pointer slides
 * off, and when the button is destroyed with the finger still on it. That last case was missing: a
 * retry that presses itself (the villain's gloat), or a card that clears itself, under a child's
 * finger left the pointer claimed, and every later tap on a phone was ignored (2026-12-23).
 */

import type Phaser from 'phaser';

export interface PointerGuard {
  claimPointer(id: number): void;
  releasePointer(id: number): void;
}

/** Wires `guard` onto a button's press `zone`. */
export function guardPointers(zone: Phaser.GameObjects.Zone, guard: PointerGuard): void {
  const held = new Set<number>();
  const release = (p: Phaser.Input.Pointer): void => {
    held.delete(p.id);
    guard.releasePointer(p.id);
  };
  zone.on('pointerdown', (p: Phaser.Input.Pointer) => {
    held.add(p.id);
    guard.claimPointer(p.id);
  });
  zone.on('pointerup', release);
  zone.on('pointerout', release);
  zone.once('destroy', () => {
    held.forEach((id) => guard.releasePointer(id));
    held.clear();
  });
}
