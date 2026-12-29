/**
 * The treasure chest that replaced the wrapped-present icon (owner, 2026-12-29: "a code created gift kind of
 * icon... completely at odds with everything else... Should be a treasure chest").
 */

/** The kill switch: false and the chest is the code-drawn one only (no painted picture is fetched). `?chesticon=0` does the same in a test build. */
export const CHEST_ICON_ON = true;
export const CHEST_ICON_PARAM = 'chesticon';

/** The painted closed chest (the Show's and the map's; shared key, so it is fetched once for the whole game). */
export const CHEST_PAINTED = {
  key: 'map_object_chest_closed',
  path: 'sprites/ui/chest_closed.webp',
} as const;
