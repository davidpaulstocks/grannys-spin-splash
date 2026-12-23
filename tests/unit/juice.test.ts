import { describe, expect, it } from 'vitest';

import { mixLayers, peakOf, rmsOf, voiceSamples } from '../../src/audio/hits/hitSynth';
import { juiceLength, juiceSamples, type JuiceLayer } from '../../src/audio/hits/juiceSynth';
import { ChainBook } from '../../src/scenes/carnival/chain/chainRules';
import { planHit, PEAK_RATE } from '../../src/scenes/carnival/hitsound/hitPlan';
import {
  HIT_PEAK_CAP,
  HIT_RATE_MAX,
  HIT_RATE_MIN,
} from '../../src/scenes/carnival/hitsound/hitPlan.data';
import {
  CHIME,
  COUNTER,
  JUICE_IN_PLAIN_BUILD,
  NEAR_MISS,
  RELEASE,
  SPLATS,
  THREAD,
} from '../../src/scenes/carnival/juice/juice.data';
import {
  counterLook,
  linkColour,
  nearMiss,
  splatAlpha,
  splatScale,
  takeOldest,
  threadAt,
  threadLine,
} from '../../src/scenes/carnival/juice/juiceRules';
import {
  chimeLayers,
  chimeMidi,
  flourishLayers,
  flourishMidi,
  nextAbove,
  releaseLayers,
  whiffLayers,
} from '../../src/scenes/carnival/juice/juiceSoundPlan';
import { resolveJuiceArm } from '../../src/systems/btFactors';

/** G major's chord as the band reports it: every pitch of G, B and D across the range, low to high. */
const G_MAJOR = Array.from({ length: 61 }, (_, i) => 36 + i).filter((m) =>
  [7, 11, 2].includes(m % 12),
);
const A_MINOR = Array.from({ length: 61 }, (_, i) => 36 + i).filter((m) =>
  [9, 0, 4].includes(m % 12),
);

/** The loudest sample of juice layers mixed, read over their whole length. */
function juicePeak(layers: readonly JuiceLayer[]): number {
  const mixed = mixLayers(
    layers.map((l) => ({
      samples: juiceSamples(l.voice, PEAK_RATE),
      rate: l.rate,
      gain: l.gain,
      delayS: l.delayS,
    })),
    PEAK_RATE,
    juiceLength(layers) + 0.01,
  );
  return peakOf(mixed);
}

/** The loudest sample of a plain lone soft hit (the commonest splash), as the hits' cap reads it. */
function softHitPeak(): number {
  const layers = planHit({
    material: 'soft',
    size: 140,
    chain: 1,
    final: true,
    bullseye: false,
    chord: G_MAJOR,
  });
  return peakOf(
    mixLayers(
      layers.map((l) => ({
        samples: voiceSamples(l.voice, PEAK_RATE),
        rate: l.rate,
        gain: l.gain,
        delayS: l.delayS,
      })),
      PEAK_RATE,
      0.3,
    ),
  );
}

describe('the juice arm', () => {
  it('is on in a test-link build wherever the Carnival is played, and can be forced off', () => {
    expect(resolveJuiceArm('?verb=carnival', true)).toBe('on');
    expect(resolveJuiceArm('', true)).toBe('on');
    expect(resolveJuiceArm('?verb=carnival&arm=juice:off', true)).toBe('off');
    expect(resolveJuiceArm('?verb=concert', true)).toBe('off');
    expect(resolveJuiceArm('?verb=concert&arm=juice:on', true)).toBe('on');
  });

  it('is off in a plain build unless the plain-build switch is set', () => {
    expect(JUICE_IN_PLAIN_BUILD).toBe(false);
    expect(resolveJuiceArm('?arm=juice:on', false)).toBe('off');
    expect(resolveJuiceArm('', false, true)).toBe('on');
  });
});

describe('the chain chime', () => {
  it('climbs one chord tone a link, inside its register, and only in the chord', () => {
    let prev = -Infinity;
    for (let link = 2; link <= 7; link++) {
      const m = chimeMidi(G_MAJOR, link);
      expect([7, 11, 2]).toContain(m % 12);
      expect(m).toBeGreaterThanOrEqual(CHIME.floor);
      expect(m).toBeLessThanOrEqual(CHIME.top);
      expect(m).toBeGreaterThan(prev);
      prev = m;
    }
  });

  it('has no chime on a chain first pop, a sparkle from the fifth link, none on a slow phone', () => {
    expect(chimeLayers(G_MAJOR, 1, false)).toEqual([]);
    expect(chimeLayers(G_MAJOR, 4, false)).toHaveLength(1);
    expect(chimeLayers(G_MAJOR, CHIME.sparkleFrom, false)).toHaveLength(2);
    expect(chimeLayers(G_MAJOR, CHIME.sparkleFrom, true)).toHaveLength(1);
  });

  it('works with no chord sounding (C major)', () => {
    expect([0, 4, 7]).toContain(chimeMidi([], 3) % 12);
  });
});

describe('the flourish at the end of a chain', () => {
  it('climbs chord tones and lands on the octave of its first note: three notes, four at the cap', () => {
    for (const [chord, classes] of [
      [G_MAJOR, [7, 11, 2]],
      [A_MINOR, [9, 0, 4]],
      [[], [0, 4, 7]],
    ] as const) {
      for (const links of [3, 5, 7]) {
        for (const capped of [false, true]) {
          const notes = flourishMidi(chord, links, capped);
          expect(notes).toHaveLength(capped ? 4 : 3);
          for (let i = 1; i < notes.length; i++)
            expect(notes[i]).toBeGreaterThan(notes[i - 1] as number);
          for (const n of notes) expect(classes).toContain(n % 12);
          expect((notes[notes.length - 1] as number) % 12).toBe((notes[0] as number) % 12);
        }
      }
    }
  });

  it('is not played under its length, and its last note is the loudest', () => {
    expect(flourishLayers(G_MAJOR, CHIME.flourishFrom - 1, false)).toEqual([]);
    const l = flourishLayers(G_MAJOR, 5, true);
    const last = l[l.length - 1];
    expect(last?.gain).toBe(CHIME.flourishLastGain);
    expect(last?.delayS).toBeCloseTo((l.length - 1) * CHIME.flourishGapS);
  });

  it('finds the next note of a pitch class strictly above', () => {
    expect(nextAbove(0, 60)).toBe(72);
    expect(nextAbove(7, 60)).toBe(67);
    expect(nextAbove(11, 59)).toBe(71);
  });
});

describe('the release', () => {
  it('is louder and brighter with the pull, with a thwump only past a light tap', () => {
    const soft = releaseLayers(0.1);
    const hard = releaseLayers(1);
    expect(soft.map((l) => l.voice)).toEqual(['whoosh']);
    expect(hard.map((l) => l.voice)).toEqual(['whoosh', 'thwump']);
    expect(hard[0]?.gain).toBeGreaterThan(soft[0]?.gain ?? 0);
    expect(hard[0]?.rate).toBeGreaterThan(soft[0]?.rate ?? 0);
    expect(releaseLayers(RELEASE.thwumpFrom).some((l) => l.voice === 'thwump')).toBe(true);
  });
});

describe('the juice sounds are within the hits own loudness', () => {
  const sounds: Record<string, JuiceLayer[]> = {
    chime2: chimeLayers(G_MAJOR, 2, false),
    chime7: chimeLayers(G_MAJOR, 7, false),
    flourishCapped: flourishLayers(G_MAJOR, 7, true),
    flourishMinor: flourishLayers(A_MINOR, 4, false),
    releaseHard: releaseLayers(1),
    releaseSoft: releaseLayers(0.3),
    whiff: whiffLayers(),
  };

  it('keeps every playback rate inside the hits range', () => {
    for (const layers of Object.values(sounds))
      for (const l of layers) {
        expect(l.rate).toBeGreaterThanOrEqual(HIT_RATE_MIN);
        expect(l.rate).toBeLessThanOrEqual(HIT_RATE_MAX);
      }
  });

  it('never peaks above the hits cap, nor above a plain soft hit', () => {
    const hit = softHitPeak();
    for (const [name, layers] of Object.entries(sounds)) {
      const peak = juicePeak(layers);
      expect(peak, name).toBeLessThanOrEqual(HIT_PEAK_CAP);
      expect(peak, name).toBeLessThanOrEqual(hit);
      expect(peak, name).toBeGreaterThan(0.05);
    }
  });

  it('draws each voice peaking at 1 and fading to silence', () => {
    for (const id of ['chime', 'whoosh', 'thwump', 'whiff'] as const) {
      const s = juiceSamples(id, PEAK_RATE);
      expect(peakOf(s)).toBeCloseTo(1, 5);
      expect(rmsOf(s, s.length - 64)).toBeLessThan(0.02);
    }
  });
});

describe('the link counter and colours', () => {
  it('changes colour each link and grows, never past its cap', () => {
    expect(linkColour(2)).not.toBe(linkColour(3));
    expect(counterLook(2).grow).toBe(1);
    expect(counterLook(4).grow).toBeGreaterThan(counterLook(3).grow);
    expect(counterLook(40).grow).toBe(COUNTER.growMax);
    expect(counterLook(COUNTER.bigFrom).big).toBe(true);
    expect(counterLook(2).big).toBe(false);
  });
});

describe('the thread', () => {
  it('lies between two links, inset at both ends, and skips a too-short gap', () => {
    const t = threadLine(0, 0, 100, 0);
    expect(t?.x).toBeCloseTo(THREAD.insetPx);
    expect(t?.len).toBeCloseTo(100 - THREAD.insetPx * 2);
    expect(t?.angle).toBeCloseTo(0);
    expect(threadLine(0, 0, 20, 0)).toBeNull();
  });

  it('draws on, then fades, then is gone', () => {
    expect(threadAt(0)?.drawn).toBe(0);
    expect(threadAt(THREAD.drawS)?.drawn).toBe(1);
    expect(threadAt(THREAD.drawS)?.alpha).toBeCloseTo(THREAD.alpha);
    expect(threadAt(THREAD.lifeS * 0.9)?.alpha ?? 1).toBeLessThan(THREAD.alpha * 0.3);
    expect(threadAt(THREAD.lifeS)).toBeNull();
  });
});

describe('the pools and the splats', () => {
  it('takes a free piece, else the oldest', () => {
    const a = { on: true, bornS: 3 };
    const b = { on: true, bornS: 1 };
    const c = { on: false, bornS: 9 };
    expect(takeOldest([a, b, c])).toBe(c);
    expect(takeOldest([a, b])).toBe(b);
    expect(takeOldest([])).toBeNull();
  });

  it('holds a splat, fades it to nothing, and sizes it to the creature within limits', () => {
    const life = SPLATS.lifeS;
    expect(splatAlpha(0, life)).toBe(SPLATS.alpha);
    const mid = splatAlpha(life * 0.7, life) ?? 1;
    expect(mid).toBeLessThan(SPLATS.alpha);
    expect(splatAlpha(life * 0.99, life) ?? 1).toBeLessThan(0.02);
    expect(splatAlpha(life, life)).toBeNull();
    expect(splatScale(139, 139)).toBeCloseTo(SPLATS.sizeShare);
    expect(splatScale(10, 139)).toBe(SPLATS.minScale);
    expect(splatScale(900, 139)).toBe(SPLATS.maxScale);
  });
});

describe('the near miss', () => {
  const spots = [
    { id: 1, x: 100, y: 0, r: 40 },
    { id: 2, x: 300, y: 0, r: 40 },
  ];

  it('names the creature whose edge the bomb only just missed', () => {
    expect(nearMiss(30, 0, spots)?.spot.id).toBe(1);
    expect(nearMiss(30, 0, spots)?.gap).toBeCloseTo(30);
  });

  it('is not a near miss on the creature, nor far from every one', () => {
    expect(nearMiss(100, 0, spots)).toBeNull();
    expect(nearMiss(100, 40 + NEAR_MISS.px + 10, spots)).toBeNull();
  });
});

describe('the chain book', () => {
  it('reports how many links a chain has so far', () => {
    const book = new ChainBook();
    const { chain } = book.burst(1, 0, 0, 100, 0);
    expect(book.linksOf(chain)).toBe(1);
    book.soakedBy(chain, [2], 140);
    book.burst(2, 50, 0, 100, 150);
    expect(book.linksOf(chain)).toBe(2);
    expect(book.linksOf(999)).toBe(0);
  });
});
