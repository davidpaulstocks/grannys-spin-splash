/** Every number of the pull feel (docs/GARDEN_PULLFEEL_2026-12-29.md): how a pull on a finger maps to how deep the bomb lands, and the line that shows it. */

/** The kill switch: false and every pull, curve and cue is as before. `?pullfeel=0` does the same in a test build. */
export const PULLFEEL_ON = true;
export const PULLFEEL_PARAM = 'pullfeel';

export const PULLFEEL = {
  /** The pull that does nothing and the full pull, as shares of the view's shorter side (were 0.05 and 0.43). */
  deadFrac: 0.03,
  fullFrac: 0.36,
  /** Depth from the pull: `u = power ^ curve` (was 0.8, which squeezed the near rows into the first few px of travel; above 1 spreads them). */
  curve: 1.3,
  /** The lightest pull lands this far above the play line (was 48), so near creatures are in front of it, not past it. */
  nearAbovePx: 14,
  /** The first shots' floor on power (was 0.55, which made every light pull the same mid-depth throw). */
  forgivingFloor: 0.12,
  /** A forgiving pull reaches full at this share of the full pull (was CTL's 0.55, which made a flick of the first three shots full; 1 = no early full). */
  forgivingFullAt: 1,
  /** A creature in the near band (this far above the play line) is snapped to from this much further (px past its body). */
  nearBandPx: 260,
  nearSnapExtraPx: 12,
  /** A flight follows its creature by at most this many radians a second (was 0.9, which bent the path sideways): it reads as a loop straight along the aim line. */
  turnPerS: 0.2,
} as const;

/** The depth line: a soft bar across the garden at the depth the bomb will land, brighter and thicker as the pull deepens. */
export const DEPTH_LINE = {
  key: 'pf_depth_line',
  halfWidth: 160,
  halfHeight: 16,
  coreHalf: 4,
  alphaNear: 0.6,
  alphaFar: 1,
  thickNear: 1.1,
  thickFar: 1.7,
  /** Above the painting, under the ring (6) and every creature. */
  depth: 5,
} as const;

/** The blue depth bar is not drawn (owner: confusing and distracting); the ring on the lawn is the one cue. */
export const DEPTH_LINE_SHOWN = false;

/**
 * A finger (or a phone-sized upright view) needs this many times the pull travel for full power: the owner found a small flick
 * charged it fully, and asked for about half the sensitivity. Applied inside the pull feel, so `?pullfeel=0` takes it away.
 */
export const TOUCH_TRAVEL_SCALE = 1.9;
/** An upright view this narrow (logical px) or less is a phone (a tablet's is wider). */
export const PHONE_MAX_WIDTH = 760;

/**
 * A finger pressed low on a wide sideways screen (the child's thumb sits on the launcher) has only a little glass below it, and the
 * old edge rule made that little the whole pull (a 96 px flick was full power). Now the full pull is at least this share of the view's
 * shorter side (but never more than `maxRoomMul` times the room a press has, so a press on the launcher still reaches about 60% power), so a press that low tops out below full unless it starts higher, and a pull that is short of its full length is
 * eased: power = share ^ `curve` (1 = linear).
 */
export const TOUCH_ROOM = { on: true, minFullFrac: 0.18, curve: 1.3, maxRoomMul: 1.6 } as const;
