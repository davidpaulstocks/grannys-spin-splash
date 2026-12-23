import { describe, expect, it } from 'vitest';

import { COLOUR } from '../../src/utils/colour';
import { FLASH, IMPACT } from '../../src/scenes/carnival/jeopardy/damageFeel.data';
import { capRed, stripAlpha, frameAlpha } from '../../src/scenes/carnival/jeopardy/damageFeelRules';
import {
  EDGE_LOOK,
  edgeAtView,
  edgeBand,
  edgeProfile,
  hitPulse,
  hitPulseMs,
} from '../../src/scenes/carnival/jeopardy/edgeLook';

/** WCAG relative luminance of a 0xRRGGBB colour. */
function luminance(hex: number): number {
  const lin = (c: number): number => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return (
    0.2126 * lin((hex >> 16) & 0xff) + 0.7152 * lin((hex >> 8) & 0xff) + 0.0722 * lin(hex & 0xff)
  );
}

/** `over` laid on `under` at `alpha` (plain blending, as the edge is drawn). */
function blend(under: number, over: number, alpha: number): number {
  const ch = (shift: number): number =>
    Math.round(((under >> shift) & 0xff) * (1 - alpha) + ((over >> shift) & 0xff) * alpha);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

/** How much the edge at its peak changes the brightness of a backdrop, as a share of it. */
const darkening = (backdrop: number, colour: number): number =>
  1 - luminance(blend(backdrop, colour, FLASH.maxAlpha)) / luminance(backdrop);

const BRIGHT = [0xf5f2e8, 0xf2d27a, 0xbfe3f2, 0xe8f0f5]; // paper, sunny wall, sky, snow
const SHORT_SIDES = [720, 800, 900, 1040];

describe('the red edge reads on a bright backdrop (QA, 2026-12-23)', () => {
  it('shows its whole peak at the very edge of the view, never a share of it', () => {
    expect(edgeAtView()).toBe(1);
    expect(edgeProfile(0)).toBe(1);
    expect(edgeProfile(EDGE_LOOK.solidShare)).toBe(1);
    expect(edgeProfile(1)).toBe(0);
    let last = 1;
    for (let u = 0; u <= 1.0001; u += 0.01) {
      const a = edgeProfile(u);
      expect(a).toBeLessThanOrEqual(last + 1e-9);
      last = a;
    }
  });
  it('is a thicker band with a solid rim inside the view, and its overhang still hides the shake', () => {
    for (const short of SHORT_SIDES) {
      for (const low of [false, true]) {
        const b = edgeBand(short, low);
        expect(b.thick).toBe(Math.round((low ? FLASH.shareLowPower : FLASH.share) * short));
        expect(b.overhang).toBeGreaterThanOrEqual(FLASH.overhangPx);
        expect(b.length).toBeCloseTo(b.thick + b.overhang, 6);
        // The solid part reaches past the view's edge: a rim of full colour shows inside it.
        const rimPx = (EDGE_LOOK.solidShare - EDGE_LOOK.overhangShare) * b.length;
        expect(rimPx).toBeGreaterThanOrEqual(12);
        // The band covers well under half the screen: the middle is never coloured.
        expect(b.thick).toBeLessThan(short / 3);
      }
    }
    expect(FLASH.share).toBeGreaterThan(0.22);
    expect(FLASH.shareLowPower).toBeGreaterThan(0.17);
  });
  it('darkens a bright backdrop clearly, more than the old light red did, at the same capped alpha', () => {
    for (const backdrop of BRIGHT) {
      expect(darkening(backdrop, FLASH.colour)).toBeGreaterThan(0.25);
      expect(darkening(backdrop, FLASH.colour)).toBeGreaterThan(darkening(backdrop, COLOUR.danger));
    }
  });
  it('still reddens a dark backdrop', () => {
    const night = 0x2a3140;
    const after = blend(night, FLASH.colour, FLASH.maxAlpha);
    expect((after >> 16) & 0xff).toBeGreaterThan(((night >> 16) & 0xff) + 25);
    expect(after & 0xff).toBeLessThan(night & 0xff);
  });
  it('is a different colour from the boss warning glow (orange) and the heart won back (green)', () => {
    const red = (FLASH.colour >> 16) & 0xff;
    const green = (FLASH.colour >> 8) & 0xff;
    expect(red).toBeGreaterThan(green * 3);
    expect(((COLOUR.heatOrange >> 8) & 0xff) / ((COLOUR.heatOrange >> 16) & 0xff)).toBeGreaterThan(
      0.5,
    );
  });
});

describe('a hit holds its red a moment, inside the safety caps', () => {
  it('rises fast, holds at its peak, then fades and ends', () => {
    const peak = IMPACT.minion.edgeAlpha;
    expect(hitPulse(-1, peak, 350)).toBe(0);
    expect(hitPulse(FLASH.attackMs / 2, peak, 350)).toBeCloseTo(peak / 2);
    for (let ms = FLASH.attackMs; ms <= FLASH.attackMs + EDGE_LOOK.holdMs; ms += 10)
      expect(hitPulse(ms, peak, 350)).toBeCloseTo(peak);
    expect(hitPulse(FLASH.attackMs + EDGE_LOOK.holdMs + 175, peak, 350)).toBeLessThan(peak / 2);
    expect(hitPulse(hitPulseMs(350), peak, 350)).toBe(0);
    expect(hitPulseMs(350)).toBe(FLASH.attackMs + EDGE_LOOK.holdMs + 350);
  });
  it('never passes the cap, whatever is asked', () => {
    for (let ms = 0; ms < 2000; ms += 5) {
      expect(hitPulse(ms, 9, IMPACT.ko.edgeMs)).toBeLessThanOrEqual(FLASH.maxAlpha + 1e-9);
      expect(hitPulse(ms, 9, IMPACT.ko.edgeMs)).toBeGreaterThanOrEqual(0);
    }
    expect(FLASH.maxAlpha).toBeLessThanOrEqual(0.35);
    for (const k of Object.values(IMPACT)) expect(k.edgeAlpha).toBeLessThanOrEqual(FLASH.maxAlpha);
  });
  it('gives every hit the whole capped red at the nearest edge (frame and strip together)', () => {
    for (const k of Object.values(IMPACT)) {
      const target = capRed(k.edgeAlpha);
      expect(target).toBe(FLASH.maxAlpha);
      const frame = frameAlpha(target);
      expect(1 - (1 - frame) * (1 - stripAlpha(target, frame))).toBeCloseTo(FLASH.maxAlpha, 6);
      // The far edges show half of it, so the whole frame reads, not just the bottom.
      expect(frame).toBeGreaterThanOrEqual(FLASH.maxAlpha * 0.45);
    }
  });
  it('is one flash a hit, and over before the next hit can land (a hit buys mercy)', () => {
    // A hit is one rise and one fall; the gate in DamageFeel keeps any second under three flashes.
    for (const k of Object.values(IMPACT)) expect(hitPulseMs(k.edgeMs)).toBeLessThan(1500);
    expect(FLASH.maxPerSecond).toBeLessThanOrEqual(3);
  });
});
