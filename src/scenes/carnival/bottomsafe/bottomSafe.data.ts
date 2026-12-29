/**
 * The bottom gesture-safe band (owner, iPhone, 2026-12-26): players pulling the sling back pressed at
 * the very bottom of the screen, where iOS's Reachability (a downward swipe on the home indicator)
 * slid the whole browser window down; Android's gesture bar and Chrome's bottom toolbar sit there too.
 * On a touch device nothing the player must do needs a finger in this band.
 */

/** Kill switch: false puts the launcher, the pull and the lessons back exactly as they were. */
export const BOTTOM_SAFE_ON = true;

export const BOTTOM_SAFE = {
  /** The band's height upright on a touch device, logical px (a 720-wide view: about 36 CSS px on a 400 px phone). */
  uprightPx: 64,
  /** Sideways on a touch device there is no band unless the browser reports a bottom inset; then the inset plus this. */
  insetPadPx: 16,
  /** A press closer than this to the band's top (or inside it) is read as if made this far above it. */
  minRoomPx: 64,
  /** The dead drag never exceeds this share of a shortened full pull. */
  deadShare: 0.3,
  /** Share of the band the launcher is raised by, upright (its rest point and pouch leave the edge). */
  liftShare: 1,
  /** With no band (a mouse), a full pull never asks for more room than there is under the press, less this margin; nor is it ever shorter than this. */
  edgePadPx: 10,
  shortestFullPx: 96,
} as const;
