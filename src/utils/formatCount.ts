/**
 * How a big count of coins (or anything else a child saves up) is printed, so a number never
 * outgrows its button or pill: whole digits with thousands separators up to 9,999,999 (the
 * largest number a player is meant to see, docs/DRY_SPELL_PLAN.md section 5), then a compact
 * "12M", "125M", "1.2B". A caller with little room passes `maxChars`: a count whose full text is
 * longer than that is printed compactly instead ("2,100,000" is "2.1M"). One decimal only while
 * the leading part is below 100; a trailing ".0" is dropped.
 */

/** From this value on, a count is always printed compactly. */
export const COMPACT_FROM = 10_000_000;
/** A count under this is never shortened (there is no unit for it). */
const COMPACT_MIN = 1_000;
/** Below this leading figure (the 2 of "2.5M") one decimal is kept. */
const ONE_DECIMAL_BELOW = 100;
/** The unit has to roll over to the next one at this leading figure ("1000K" is "1M"). */
const ROLLOVER = 1000;
const UNITS: readonly (readonly [number, string])[] = [
  [1_000, 'K'],
  [1_000_000, 'M'],
  [1_000_000_000, 'B'],
  [1_000_000_000_000, 'T'],
];

/** A count in whole digits with thousands separators: "1,120", "2,100,000". */
function fullText(abs: number): string {
  return Math.round(abs).toLocaleString('en-US');
}

/**
 * "1,120", "99,999", "2,100,000", then "12M", "1.2B". With `maxChars`, a count whose whole digits
 * run longer than that is printed as "2.1M" or "330K" instead. Rounds to a whole number first.
 */
export function formatCount(value: number, maxChars = Infinity): string {
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  if (Math.round(abs) < COMPACT_FROM) {
    const full = fullText(abs);
    if (full.length <= maxChars || abs < COMPACT_MIN) return `${sign}${full}`;
  }
  let index = 0;
  for (let i = UNITS.length - 1; i >= 0; i--) {
    if (abs >= (UNITS[i] as readonly [number, string])[0]) {
      index = i;
      break;
    }
  }
  for (;;) {
    const [size, suffix] = UNITS[index] as readonly [number, string];
    const lead = abs / size;
    const text = lead < ONE_DECIMAL_BELOW ? `${Number(lead.toFixed(1))}` : `${Math.round(lead)}`;
    if (Number(text) >= ROLLOVER && index < UNITS.length - 1) {
      index += 1;
      continue;
    }
    return `${sign}${text}${suffix}`;
  }
}

/** From this size on a multiplier has no use for decimals and is printed as a count. */
const WHOLE_MULTIPLIER_FROM = 100;
const MULTIPLIER_DECIMALS = 2;

/**
 * A multiplier or a gain in one, without its sign: "1.5", "1.15", "45.8" while it is small, then
 * "154", "8,506", "974K" once it is big enough that decimals are noise (the top of the gun ladder
 * multiplies coins by hundreds of thousands).
 */
export function formatMultiplier(value: number): string {
  if (Math.abs(value) >= WHOLE_MULTIPLIER_FROM) return formatCount(value);
  return `${Number(value.toFixed(MULTIPLIER_DECIMALS))}`;
}
