/** The one handle the preview line uses to tell the power meter a sling is being pulled (null: no meter, so the call does nothing). */

/** What the preview line calls: the pull's press x. */
export interface PullListener {
  pulling(anchorX: number): void;
}

export const meterHook: { live: PullListener | null } = { live: null };
