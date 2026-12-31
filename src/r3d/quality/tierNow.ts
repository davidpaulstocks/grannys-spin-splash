/** The session's tier: started from what the device says, stepped down by the watch, kept in the page's session, read wherever the 3D decides how much of itself to be. `?tier=full|mid|reduced|flat` holds one in a test link. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../systems/testSave';
import { featureOn } from '../../systems/featureSwitch';
import { deviceSays } from '../sharpness';
import { leanNow } from '../lean/leanNow';
import { LEAN_REDUCED, TIER, TIERS_ON, TIER_PLANS, type Tier, type TierPlan } from './quality.data';
import { gearSettingsNow } from '../../slowgear/slowGear';
import { asTier, lowerOf, startTier, type Facts } from './tierRules';

let kept: Tier | null = null;
/** The link's words are read once: these are asked for many times a frame. */
let on: boolean | null = null;
let hold: Tier | null | undefined;

export const tiersOn = (): boolean => (on ??= featureOn('tier', TIERS_ON) && featureOn('tiers', TIERS_ON));

function held(): Tier | null {
  hold ??= TEST_LINKS_ENABLED ? asTier(new URLSearchParams(pageSearch()).get('tier')) : null;
  return hold;
}

/** The browser may refuse storage (a private window, a blocked frame): then the page alone remembers. */
function recall(): Tier | null {
  try {
    return asTier(sessionStorage.getItem(TIER.key));
  } catch {
    return null;
  }
}

function store(t: Tier): void {
  try {
    sessionStorage.setItem(TIER.key, t);
  } catch {
    // Remembered by the page alone.
  }
}

/** What the device says it is. */
function facts(): Facts {
  const d = deviceSays();
  const ios = /iPhone|iPad|iPod/.test(d.agent) || (/Macintosh/.test(d.agent) && d.touchPoints > 1);
  // The game's own light-device test (config.ts: a touchscreen whose main pointer is a finger), kept here so this file stays free of Phaser.
  const handheld = d.touchPoints > 0 && (window.matchMedia?.('(pointer: coarse)').matches ?? false);
  return { handheld, ios, memory: d.memory, cores: d.cores };
}

/** Where this device starts: by what it says it has (a computer and an iPhone, full). */
const started = (): Tier => startTier(facts());

/** A phone or a tablet that is not Apple's: it may say it has plenty and still turn out slow. */
export function androidLike(): boolean {
  const f = facts();
  return f.handheld && !f.ios;
}

/** What to draw now: the start tier until something has been measured; full with the switch off. */
export function tierNow(): Tier {
  if (!tiersOn()) return 'full';
  kept ??= recall() ?? started();
  return held() ?? kept;
}

/** What a tier draws on this device. */
export const planOf = (t: Tier): TierPlan => {
  const plan = t === 'reduced' && leanNow() ? LEAN_REDUCED : TIER_PLANS[t];
  const g = gearSettingsNow();
  if (g.bodyCap >= plan.bodyCap && !g.plain) return plan;
  // A slow gear lightens the picture (fewer bodies, no extras); it never changes whether bodies are there at all.
  const bodyCap = plan.bodyCap > 0 ? Math.max(1, Math.min(plan.bodyCap, g.bodyCap)) : 0;
  return g.plain
    ? { ...plan, bodyCap, env: false, glow: false, air: false, streaks: false, camera: false }
    : { ...plan, bodyCap };
};

/** What the tier draws now. */
export const planNow = (): TierPlan => planOf(tierNow());

/** The session stepped down to `t` (never up): remembered, so the next world starts there. */
export function keepTier(t: Tier): void {
  if (!tiersOn() || held()) return;
  kept = lowerOf(tierNow(), t);
  store(kept);
}

/** Forgets the session (tests). */
export function resetTier(): void {
  kept = null;
  on = null;
  hold = undefined;
  try {
    sessionStorage.removeItem(TIER.key);
  } catch {
    // Nothing was kept.
  }
}
