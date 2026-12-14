/**
 * The map's walking stick (owner, 2026-12-14: "use the joystick to move the gun, and then, between
 * worlds, you move the joystick to move the Granny"): the same floating stick as the show's aim.
 * Wherever a thumb lands in the lower left it plants the ring; pushing walks Granny that way.
 */

import { FloatingStick, type StickHost } from '../../ui/FloatingStick';
import { usesTouchControls } from '../../ui/touchControls';

const DEAD_ZONE = 0.12;
/** The map's plate and cards stand in the bottom of the screen; the stick keeps above them. */
const MAP_CARDS_CLEAR = 270;

/** Puts the floating stick on the map; `onDir` gets a unit direction while it is pushed, null when let go. */
export function addMapStick(
  scene: Phaser.Scene,
  host: StickHost,
  onDir: (dir: { dirX: number; dirY: number } | null) => void,
): FloatingStick {
  return new FloatingStick({
    scene,
    input: host,
    key: 'map-stick',
    clear: MAP_CARDS_CLEAR,
    rest: false,
    onPush: (push) => {
      const m = push ? Math.hypot(push.x, push.y) : 0;
      onDir(push && m > DEAD_ZONE ? { dirX: push.x / m, dirY: push.y / m } : null);
    },
    wanted: () => usesTouchControls(scene.sys.game, scene.input.activePointer.wasTouch),
  });
}
