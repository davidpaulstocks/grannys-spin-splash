/**
 * The guest stars: twelve absurd celebrity musicians who drop in for a short solo. The table is the
 * one place a guest is defined; painted pictures (tools/visitor-sheets.json, sheets
 * `sheet-guests-1` and `-2`) are dropped in by adding the id to `GUEST_ART_READY`. Until then each
 * guest wears a bandleader's picture (`standIn`) with a gold tint and a star badge.
 */

/** One guest star. */
export interface GuestDef {
  readonly id: string;
  readonly name: string;
  readonly instrument: string;
  /** The places (map ids) it may visit; a place no guest lists gets any guest. */
  readonly towns: readonly string[];
  /** The bandleader whose picture stands in for it until its own is painted. */
  readonly standIn: string;
}

export const GUESTS: readonly GuestDef[] = [
  {
    id: 'yeti',
    name: 'Yodel the Yeti',
    instrument: 'alphorn',
    towns: ['mountains', 'antarctica', 'castle', 'cricket'],
    standIn: 'antarctica',
  },
  {
    id: 'elephant',
    name: 'Trumpet Tusk',
    instrument: 'trumpet',
    towns: ['jungle', 'stadium', 'funfair', 'bowling'],
    standIn: 'jungle',
  },
  {
    id: 'sloth',
    name: 'DJ Slowmo',
    instrument: 'turntable',
    towns: ['garden', 'jungle', 'disco', 'office'],
    standIn: 'disco',
  },
  {
    id: 'whale',
    name: 'Blue Bubbles',
    instrument: 'organ',
    towns: ['sea', 'beach', 'speedboat', 'ship'],
    standIn: 'sea',
  },
  {
    id: 'hippo',
    name: 'Prima Hippo',
    instrument: 'violin',
    towns: ['toyshop', 'dino', 'beach', 'car'],
    standIn: 'toyshop',
  },
  {
    id: 'giraffe',
    name: 'Slide Gigi',
    instrument: 'trombone',
    towns: ['garden', 'desert', 'stadium', 'train'],
    standIn: 'stadium',
  },
  {
    id: 'capybara',
    name: 'Chill Capy',
    instrument: 'ukulele',
    towns: ['garden', 'beach', 'jungle', 'kitchen'],
    standIn: 'beach',
  },
  {
    id: 'snail',
    name: 'Sunny Shell',
    instrument: 'drums',
    towns: ['garden', 'kitchen', 'workshop', 'haunted'],
    standIn: 'workshop',
  },
  {
    id: 'kangaroo',
    name: 'Cowbell Roo',
    instrument: 'cowbells',
    towns: ['desert', 'saloon', 'cricket', 'bowling'],
    standIn: 'saloon',
  },
  {
    id: 'moose',
    name: 'Maple Moose',
    instrument: 'French horn',
    towns: ['mountains', 'saloon', 'train', 'antarctica'],
    standIn: 'mountains',
  },
  {
    id: 'walrus',
    name: 'Captain Tuba',
    instrument: 'tuba',
    towns: ['ship', 'speedboat', 'antarctica', 'dino'],
    standIn: 'ship',
  },
  {
    id: 'alien',
    name: 'Zorp Zing',
    instrument: 'light harp',
    towns: ['space', 'haunted', 'office', 'car'],
    standIn: 'space',
  },
];

/** Ids whose own painted picture has been cut and shipped (`public/sprites/visitors/guest_<id>.webp`). */
export const GUEST_ART_READY: readonly string[] = [];

/** The texture key of a guest's picture, painted or stand-in. */
export function guestPictureKey(guest: GuestDef): string {
  return GUEST_ART_READY.includes(guest.id) ? `guest_${guest.id}` : `bandleader_${guest.standIn}`;
}

/** Where a guest's picture is fetched from. */
export function guestPicturePath(guest: GuestDef): string {
  return GUEST_ART_READY.includes(guest.id)
    ? `sprites/visitors/guest_${guest.id}.webp`
    : `sprites/bandleaders/${guest.standIn}.webp`;
}

/** The schedule: the first guest after this much play, then one every so often (ms). */
export const GUEST_FIRST_MS = 200_000;
export const GUEST_GAP_MIN_MS = 160_000;
export const GUEST_GAP_MAX_MS = 220_000;

/** A visit: the arrival (drum roll), the time to book it, the solo, the bow and the shrug (ms). */
export const GUEST_ARRIVE_MS = 1200;
export const GUEST_BOOK_MS = 6000;
export const GUEST_SOLO_MS = 15_000;
export const GUEST_ENCORE_MS = 15_000;
export const GUEST_BOW_MS = 1600;
export const GUEST_SHRUG_MS = 900;
/** The encore offer shows in the last stretch of a solo (ms). */
export const GUEST_ENCORE_OFFER_MS = 5000;
/** Booking: this much water (ms of stream), or this many taps. */
export const GUEST_BOOK_WATER_MS = 1000;
export const GUEST_BOOK_TAPS = 3;
/** Water one particle counts for when it lands on the guest (ms of stream). */
export const GUEST_PARTICLE_WATER_MS = 60;
/** The coin multiplier during a solo. */
export const GUEST_COIN_SCALE = 3;
/** The conductor holds the big-event slot for the longest a visit can last (ms). */
export const GUEST_SLOT_MS =
  GUEST_ARRIVE_MS + GUEST_BOOK_MS + GUEST_SOLO_MS + GUEST_ENCORE_MS + GUEST_BOW_MS;

/** Look and feel: sizes and depths in px. */
export const GUEST_HEIGHT = 190;
export const GUEST_HIT_RADIUS = 75;
export const GUEST_AIM_RADIUS = 85;
/** The aim locks onto a guest within this distance (the same reach a treat has). */
export const GUEST_AIM_REACH = 110;
export const GUEST_DEPTH = 40;
export const GUEST_BOUNCE_PX = 12;
export const GUEST_TINT = 0xfff0b8;
export const GUEST_ENCORE_BUTTON_GAP = 12;
export const GUEST_WASH_ALPHA = 0.28;
export const GUEST_PHOTO_MS = 900;
