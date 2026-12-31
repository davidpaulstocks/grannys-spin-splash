/** Every number of the Garden's modelled creatures (docs/CREATURES3D_2026-12-29.md) but who they are (`cast.data.ts`): how the bodies turn, crowd and stand in depth. */

/** The kill switch. With it on, the creatures are 3D where the diorama plays and the link says `creatures3d=1`. */
export const CREATURES3D_ON = true;

/** The most of one kind drawn at once: past it the rest stay stickers. */
export const MAX_OF_A_KIND = 26;

/** How long a picture whose model has not arrived is held back, ms, before the sticker is let show (a stalled download). */
export const PENDING_GIVE_UP_MS = 5000;

/** The kill switch (and `?villainhold=0` in a test link) of the villain's longer hold. */
export const VILLAIN_HOLD_ON = true;

/** How long a villain's picture is held for his model, ms, on any device: the 3D stage releases the hold itself when it stands or gives up, so this is only the safety (a phone's short wait is for the small creatures). */
export const VILLAIN_HOLD_MS = 20000;

/** Frames between two models stood up on a stage that already plays. */
export const BODY_EVERY = 4;

export const POSE = {
  /** Speed at which a body is turned all the way to its travel, px/s, and how slowly it comes round. */
  turnAt: 130,
  easeMs: 140,
  /** It looks toward the aim: this far round for an aim this far off, radians and px. */
  aimYaw: 0.34,
  aimPitch: 0.2,
  aimAt: 420,
  /** Under this speed it takes its rest turn, px/s. */
  still: 14,
  /** A hit rocks it back (radians at a full squash) and swells it toward the eye. */
  hitPitch: 0.55,
  hitDeep: 0.5,
  /** Behind the bush or the tree it is this much smaller, so its feet never show under the leaves. */
  behind: 0.85,
  /** The bob: a nod and a sway, radians, and a rise as a share of its size. */
  nod: 0.07,
  sway: 0.05,
  rise: 0.022,
  /** Flung: head over heels this fast, radians a second, limbs this much wilder and quicker. */
  tumble: 7.5,
  flail: 2.4,
  flailHz: 5,
  /** Hurrying swings the limbs this much quicker at full speed. */
  hurry: 0.8,
} as const;

/** The Ink line, logical px. */
export const CREATURE_INK_PX = { near: 3.2, low: 2.6, crowd: 2.3 } as const;

/** A crowd: closer than this share of its size to one in front, a body is drawn a little smaller, cooler and aside, so a bunch reads as many and not as one lump. The hits know nothing of it. */
export const CROWD = {
  near: 0.85,
  smaller: 0.14,
  aside: 0.09,
  shade: [0.8, 0.84, 0.94],
  /** The Ink thins from this many bodies to this many. */
  thinFrom: 7,
  thinTo: 18,
} as const;

/** How deep a creature's own slot is, as a share of its size: nothing in one slot can cut into another. */
export const SLOT = 1.15;
/** The furthest a slot may stand, in distances from the eye to the play plane. */
export const SLOT_FAR = 1.5;

/** Drawn between the shadows and nothing: bodies, their Ink, then the bush and the tree over what is behind them. */
export const ORDER = { body: 3, ink: 4, cover: 5 } as const;

/** A picture turned into a model above the field (the cage, the band's shelf, a golden creature): how many ways it is baked, how large, and how wide the turn. */
export const PORTRAIT = {
  frames: 8,
  columns: 4,
  cellPx: 208,
  /** The model's own box with room for its turn. */
  room: 1.14,
  yaw: 0.5,
  /** Turns there and back a second. */
  hz: 0.34,
  /** The Ink is drawn as if it stood this large, logical px. */
  inkAt: 150,
  /** The most kept at once, and frames between two bakes. */
  most: 16,
  /** Rows of a baked sheet turned into a picture in one frame. */
  rowsAFrame: 40,
  every: 12,
} as const;

/** Pictures lifted above this in the scene (held over a card or a dark screen) are drawn by the game itself. */
export const LIFTED_DEPTH = 12;
/** The villain's own crows fly at this depth in the scene, and round him on the stage. */
export const FLOCK_DEPTH = 14;

/** The scene's depth for the field's creatures: a glow drawn under it belongs behind them. */
export const FIELD_DEPTH = 10;
