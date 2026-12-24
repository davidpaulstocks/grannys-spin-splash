/**
 * Every number of the splurge's sounds (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md section 4; `spendSound.ts`
 * plays them through the unlock bus, so mute and the ads' fade silence them). All synthesised from
 * oscillators and noise, no download. Starting values for tuning by ear: nobody has heard them. Gains
 * stay at or under 0.2, under the band.
 */

export const SPEND_SOUND = {
  /** open: air falling from `whooshFromHz` to `whooshToHz` over `whooshMs` as the present drops. */
  whooshFromHz: 3200,
  whooshToHz: 520,
  whooshMs: 160,
  whooshGain: 0.06,
  /** ... and the box landing `thudAtMs` in (the drop's bounce): a thud falling over `thudMs` and a boxy knock. */
  thudAtMs: 130,
  thudFromHz: 170,
  thudToHz: 60,
  thudMs: 120,
  thudGain: 0.12,
  boxHz: 520,
  boxGain: 0.06,
  /** coin: a short bright tick up the band's scale for each piece that lands, at most one every `coinGapMs`. */
  coinGapMs: 35,
  coinGain: 0.05,
  coinDecayS: 0.07,
  /** paid: the till's ka-ching: a click of noise, then two bells `detuneCents` apart `chingAfterMs` later. */
  clickHz: 2600,
  clickGain: 0.07,
  clickS: 0.03,
  chingAfterMs: 50,
  detuneCents: 14,
  chingGain: 0.12,
  chingDecayS: 0.5,
  /** Its bells' note (MIDI) by the price: C6 under a million, C5 from a million, C4 from a billion. */
  chingMidi: { small: 84, million: 72, billion: 60 },
  million: 1_000_000,
  billion: 1_000_000_000,
  /** From a million a soft thump sits under it (bigger money sounds heavier): a sine falling over `thumpS`. */
  thumpFromHz: 110,
  thumpToHz: 45,
  thumpS: 0.18,
  thumpGain: 0.1,
  /** drain: a quiet glide down an octave from this note over the bar's drain. */
  drainMidi: 79,
  drainGain: 0.03,
  /** burst: a pop with a snap of noise, then paper rustling (`rustles` grains of high noise over `rustleMs`). */
  popFromHz: 420,
  popToHz: 90,
  popS: 0.07,
  popGain: 0.12,
  snapHz: 1500,
  snapS: 0.03,
  rustleHz: 4200,
  rustles: 4,
  rustleMs: 220,
  rustleS: 0.04,
  rustleGain: 0.05,
} as const;
