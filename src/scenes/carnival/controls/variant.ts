/** Which control scheme is in use: a test link or the stored pick in a test build, else the recommended one for the device. */

export type CtlVariant = 'tap' | 'sling' | 'stick' | 'flick' | 'point';

export const CTL_VARIANTS: readonly CtlVariant[] = ['sling', 'flick', 'stick', 'tap', 'point'];
export const CTL_STORAGE_KEY = 'carnival.ctl';
/** What a finger gets by default, and what a mouse gets. */
export const DEFAULT_TOUCH_VARIANT: CtlVariant = 'sling';
export const DEFAULT_MOUSE_VARIANT: CtlVariant = 'point';

/** A variant name from text, or null. */
export function parseVariant(text: string | null | undefined): CtlVariant | null {
  return CTL_VARIANTS.find((v) => v === text) ?? null;
}

/** The scheme to start with: in a test build the link, then the stored pick; else the device's default. */
export function chooseVariant(o: {
  links: boolean;
  search: string;
  stored: string | null;
  touch: boolean;
}): CtlVariant {
  if (o.links) {
    const fromLink = parseVariant(new URLSearchParams(o.search).get('ctl'));
    if (fromLink) return fromLink;
    const stored = parseVariant(o.stored);
    if (stored) return stored;
  }
  return o.touch ? DEFAULT_TOUCH_VARIANT : DEFAULT_MOUSE_VARIANT;
}

/** The next scheme in the cycle. */
export function nextVariant(v: CtlVariant): CtlVariant {
  const i = CTL_VARIANTS.indexOf(v);
  return CTL_VARIANTS[(i + 1) % CTL_VARIANTS.length] ?? DEFAULT_TOUCH_VARIANT;
}

/** The DOM event the tempo lock counts as a press: the pointer-down, or the release for schemes that fire on release. */
export function pressEventFor(v: CtlVariant): 'pointerdown' | 'ctlrelease' {
  return v === 'sling' || v === 'flick' || v === 'point' ? 'ctlrelease' : 'pointerdown';
}
