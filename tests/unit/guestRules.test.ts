import { describe, expect, it } from 'vitest';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import {
  GUEST_BOOK_MS,
  GUEST_BOOK_TAPS,
  GUEST_BOOK_WATER_MS,
  GUEST_ENCORE_MS,
  GUEST_FIRST_MS,
  GUEST_GAP_MAX_MS,
  GUEST_GAP_MIN_MS,
  GUEST_SOLO_MS,
  GUESTS,
} from '../../src/scenes/concert/guests/guest.data';
import { guestSpotAt, rightStackTop } from '../../src/scenes/concert/guests/guestLayout';
import { bounceLift } from '../../src/scenes/concert/guests/guestBounce';
import {
  GuestSchedule,
  GuestVisit,
  guestsFor,
  pickGuest,
  recordGuestMet,
} from '../../src/scenes/concert/guests/guestRules';
import { EventConductor } from '../../src/scenes/concert/events/eventConductor';
import { GUEST_SLOT_MS } from '../../src/scenes/concert/guests/guest.data';
import type { SaveData } from '../../src/types/save';

const ARRIVED = 1300;

function booked(): GuestVisit {
  const v = new GuestVisit();
  v.advance(ARRIVED);
  v.addWater(GUEST_BOOK_WATER_MS);
  v.advance(16);
  return v;
}

describe('guest rules', () => {
  it('twelve guests with unique ids, and every place has someone to send', () => {
    expect(GUESTS).toHaveLength(12);
    expect(new Set(GUESTS.map((g) => g.id)).size).toBe(12);
    for (const p of MAP_PLACES) expect(guestsFor(p.id).length).toBeGreaterThan(0);
  });

  it('sends an unseen guest first, then any', () => {
    const here = guestsFor('garden');
    const met = here.slice(1).map((g) => g.id);
    expect(pickGuest('garden', met, () => 0.99).id).toBe(here[0]?.id);
    expect(here.map((g) => g.id)).toContain(
      pickGuest(
        'garden',
        here.map((g) => g.id),
        () => 0,
      ).id,
    );
  });

  it('the first guest is due at 200 s, then 160 to 220 s after each arrival', () => {
    const s = new GuestSchedule(() => 0);
    expect(s.isDue(GUEST_FIRST_MS - 1)).toBe(false);
    expect(s.isDue(GUEST_FIRST_MS)).toBe(true);
    s.arrived(GUEST_FIRST_MS);
    expect(s.dueMs).toBe(GUEST_FIRST_MS + GUEST_GAP_MIN_MS);
    const late = new GuestSchedule(() => 0.999999);
    late.arrived(0);
    expect(late.dueMs).toBeLessThanOrEqual(GUEST_GAP_MAX_MS);
  });

  it('is booked by a second of water or three taps, and not before it has arrived', () => {
    const early = new GuestVisit();
    early.addWater(5000);
    expect(early.advance(100)).toEqual([]);
    expect(early.phase).toBe('arriving');
    const v = new GuestVisit();
    expect(v.advance(ARRIVED)).toEqual(['arrived']);
    for (let i = 0; i < GUEST_BOOK_TAPS - 1; i++) v.tap();
    expect(v.advance(10)).toEqual([]);
    v.tap();
    expect(v.advance(10)).toEqual(['booked']);
    expect(v.phase).toBe('solo');
  });

  it('shrugs and leaves when not booked in six seconds', () => {
    const v = new GuestVisit();
    v.advance(ARRIVED);
    expect(v.advance(GUEST_BOOK_MS)).toEqual([]);
    expect(v.phase).toBe('shrug');
    expect(v.advance(2000)).toEqual(['left']);
    expect(v.booked).toBe(false);
  });

  it('plays a 15 s solo, then bows and leaves', () => {
    const v = booked();
    expect(v.soloLeftMs).toBeGreaterThan(GUEST_SOLO_MS - 100);
    expect(v.advance(GUEST_SOLO_MS)).toEqual(['soloEnd']);
    expect(v.phase).toBe('bow');
    expect(v.advance(3000)).toEqual(['left']);
  });

  it('offers one Encore in the last five seconds, worth 15 s more', () => {
    const v = booked();
    expect(v.encoreOffer).toBe(false);
    expect(v.encore()).toBe(false);
    v.advance(GUEST_SOLO_MS - 4000);
    expect(v.encoreOffer).toBe(true);
    expect(v.encore()).toBe(true);
    expect(v.encoreOffer).toBe(false);
    expect(v.encore()).toBe(false);
    expect(v.advance(4000)).toEqual([]);
    expect(v.soloLeftMs).toBeGreaterThan(GUEST_ENCORE_MS - 100);
  });

  it('records a signed photo once', () => {
    const save = { guestsMet: [] } as unknown as SaveData;
    const once = recordGuestMet(save, 'yeti');
    expect(once.guestsMet).toEqual(['yeti']);
    expect(recordGuestMet(once, 'yeti')).toBe(once);
    expect(recordGuestMet({} as SaveData, 'moose').guestsMet).toEqual(['moose']);
  });

  it('keeps to one big event at a time through the conductor', () => {
    const c = new EventConductor(() => 0.5, 1e9);
    expect(c.register(0, { kind: 'guestStar', menaceOut: false }, GUEST_SLOT_MS)).toBe(true);
    expect(c.register(30_000, { kind: 'rain', menaceOut: false }, 18_000)).toBe(false);
    c.end('guestStar');
    expect(c.register(30_000, { kind: 'rain', menaceOut: false }, 18_000)).toBe(true);
  });

  it('stands at the right edge above the buttons, and bounces on the beat', () => {
    expect(
      rightStackTop(
        [
          { x: 0, y: 50, width: 100 },
          { x: 900, y: 600, width: 100 },
        ],
        500,
        800,
      ),
    ).toBe(600);
    expect(rightStackTop([], 500, 800)).toBe(800);
    const spot = guestSpotAt(1280, 600, 0, 720, 1280);
    expect(spot.x).toBeLessThan(1280);
    expect(spot.footY).toBeLessThan(600);
    expect(guestSpotAt(1280, 100, 0, 720, 1280).footY).toBeGreaterThan(360);
    expect(bounceLift(0, 12)).toBeCloseTo(0);
    expect(bounceLift(0.5, 12)).toBeCloseTo(-12);
  });
});
