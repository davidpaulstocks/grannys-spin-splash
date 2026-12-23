/** How a part with no HUD of its own asks for the one big banner word: the HUD registers itself here, and the banner's own ranking decides who is shown. */

type Shout = (text: string, colour: string, ms: number) => void;

let hook: Shout | null = null;

/** The HUD says how to shout (null when it is gone). */
export function setBannerShout(fn: Shout | null): void {
  hook = fn;
}

/** Asks for the banner; nothing happens with no HUD. */
export function shoutBanner(text: string, colour: string, ms: number): void {
  hook?.(text, colour, ms);
}
