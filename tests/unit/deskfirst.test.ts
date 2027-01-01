import { describe, expect, it } from 'vitest';

import { DESKFIRST, DESK_CLICK } from '../../src/scenes/carnival/deskfirst/deskfirst.data';
import {
  assistDue,
  assistOn,
  clickFrame,
  deskOver,
  deskfirstWanted,
  handDue,
  keepSpot,
} from '../../src/scenes/carnival/deskfirst/deskfirstRules';

const clock = (playMs: number, ownShots = 0, lastShotMs = 0) => ({ playMs, ownShots, lastShotMs });
const BOX = { left: 0, right: 1000, top: 0, bottom: 500 };
const FROM = { x: 500, y: 600 };

describe('who gets the clicking hand', () => {
  it('a first-ever mouse player in the Garden, with the switch on', () => {
    expect(deskfirstWanted('garden', true, 'point', true)).toBe(true);
    expect(deskfirstWanted('garden', true, 'sling', true)).toBe(false);
    expect(deskfirstWanted('garden', false, 'point', true)).toBe(false);
    expect(deskfirstWanted('kitchen', true, 'point', true)).toBe(false);
    expect(deskfirstWanted('garden', true, 'point', false)).toBe(false);
  });
});

describe('when it is up', () => {
  it('from the first second until the first throw, however long that takes', () => {
    expect(handDue(clock(0))).toBe(false);
    expect(handDue(clock(DESKFIRST.firstMs))).toBe(true);
    expect(handDue(clock(DESKFIRST.windowMs * 2))).toBe(true);
    expect(deskOver(clock(DESKFIRST.windowMs * 2))).toBe(false);
  });
  it('back after a pause, in the first minute only', () => {
    expect(handDue(clock(5000, 1, 2000))).toBe(false);
    expect(handDue(clock(8000, 1, 2000))).toBe(true);
    expect(handDue(clock(DESKFIRST.windowMs, 1, 2000))).toBe(false);
    expect(deskOver(clock(DESKFIRST.windowMs, 1, 2000))).toBe(true);
  });
});

describe('one creature', () => {
  const a = { id: 1, x: 500, y: 100 };
  const b = { id: 2, x: 500, y: 400 };
  it('keeps the one it has though another comes nearer', () => {
    expect(keepSpot([a], null, FROM, BOX)).toBe(a);
    expect(keepSpot([a, b], 1, FROM, BOX)).toBe(a);
  });
  it('moves on when it has gone or left the screen', () => {
    expect(keepSpot([b], 1, FROM, BOX)).toBe(b);
    expect(keepSpot([{ ...a, x: -50 }, b], 1, FROM, BOX)).toBe(b);
    expect(keepSpot([], 1, FROM, BOX)).toBeNull();
  });
});

describe('the click', () => {
  it('touches the creature while pressed, then a drop flies and the ring answers', () => {
    const at = (ms: number) => clickFrame(ms);
    expect(at(DESK_CLICK.downAtMs)).toMatchObject({ down: true, lift: 0, drop: -1 });
    expect(at(DESK_CLICK.upAtMs).drop).toBe(0);
    expect(at(DESK_CLICK.landAtMs)).toMatchObject({ drop: -1, answer: 1 });
    expect(at(DESK_CLICK.cycleMs + 1).alpha).toBe(1);
  });
});

describe('the free throws', () => {
  it('only a test link switches them on', () => {
    expect(assistOn('', true)).toBe(false);
    expect(assistOn('?deskassist=1', true)).toBe(true);
    expect(assistOn('?deskassist=1', false)).toBe(false);
  });
  it('three at most, and none after a throw of the player', () => {
    expect(assistDue(clock(3499), 0)).toBe(false);
    expect(assistDue(clock(3500), 0)).toBe(true);
    expect(assistDue(clock(3600), 1)).toBe(false);
    expect(assistDue(clock(8000), 1)).toBe(true);
    expect(assistDue(clock(99999), 3)).toBe(false);
    expect(assistDue(clock(3500, 1, 3000), 0)).toBe(false);
  });
});
