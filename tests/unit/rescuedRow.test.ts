import { describe, expect, it } from 'vitest';

import {
  ROW,
  firstSlotX,
  rescuedOrder,
  rowCap,
  rowLayout,
  slotsThatFit,
  type RowFrame,
} from '../../src/scenes/show/row/rescuedRules';

/** The screens the show's layout is tested at: sideways, a phone upright, a tablet upright, a wide phone, a narrow one. */
const FRAMES: Record<string, RowFrame> = {
  sideways: { grannyX: 640, viewRight: 1280, portrait: false, lowPower: false },
  wide: { grannyX: 640, viewRight: 1420, portrait: false, lowPower: false },
  upright: { grannyX: 360, viewRight: 720, portrait: true, lowPower: false },
  tablet: { grannyX: 520, viewRight: 1040, portrait: true, lowPower: false },
  phone: { grannyX: 360, viewRight: 720, portrait: true, lowPower: true },
};

describe('who stands in the row', () => {
  const journey = ['garden', 'kitchen', 'workshop', 'toyshop'];
  it('is the freed leaders of other places, newest (furthest along) first', () => {
    const freed = new Set(['garden', 'kitchen', 'toyshop']);
    expect(rescuedOrder(journey, 'toyshop', (id) => freed.has(id))).toEqual(['kitchen', 'garden']);
  });
  it('is empty when none is freed', () => {
    expect(rescuedOrder(journey, 'garden', () => false)).toEqual([]);
  });
});

describe('how many fit', () => {
  it('is about eight sideways and five upright', () => {
    expect(rowCap(FRAMES.sideways as RowFrame)).toBe(ROW.capSideways);
    expect(slotsThatFit(FRAMES.sideways as RowFrame)).toBeGreaterThanOrEqual(8);
    expect(rowCap(FRAMES.upright as RowFrame)).toBe(ROW.capUpright);
    expect(slotsThatFit(FRAMES.upright as RowFrame)).toBeGreaterThanOrEqual(5);
  });
  it('is four on a phone', () => {
    expect(rowCap(FRAMES.phone as RowFrame)).toBe(4);
  });
});

describe('the row layout', () => {
  for (const [name, frame] of Object.entries(FRAMES)) {
    it(`keeps every slot to Granny's free side and inside the view (${name})`, () => {
      const layout = rowLayout(frame, 24);
      const first = firstSlotX(frame);
      for (const x of [...layout.slots, ...(layout.pill === null ? [] : [layout.pill])]) {
        expect(x).toBeGreaterThanOrEqual(first);
        expect(x + ROW.spacing / 2).toBeLessThanOrEqual(frame.viewRight);
      }
    });
  }
  it('is absent with none, and plain with a few', () => {
    const frame = FRAMES.sideways as RowFrame;
    expect(rowLayout(frame, 0)).toEqual({ slots: [], shown: 0, more: 0, pill: null });
    const three = rowLayout(frame, 3);
    expect(three.shown).toBe(3);
    expect(three.pill).toBeNull();
    expect(three.slots[0]).toBe(firstSlotX(frame));
  });
  it('puts the newest nearest Granny: slots run away from her', () => {
    const slots = rowLayout(FRAMES.sideways as RowFrame, 5).slots;
    slots.forEach((x, i) => {
      if (i > 0) expect(x - (slots[i - 1] ?? 0)).toBe(ROW.spacing);
    });
  });
  it('ends in a +N pill when there are more than fit, counting every one', () => {
    const layout = rowLayout(FRAMES.upright as RowFrame, 12);
    expect(layout.shown + 1).toBe(ROW.capUpright);
    expect(layout.more).toBe(12 - layout.shown);
    expect(layout.pill).toBe(firstSlotX(FRAMES.upright as RowFrame) + layout.shown * ROW.spacing);
    expect(rowLayout(FRAMES.sideways as RowFrame, 8).pill).toBeNull();
    expect(rowLayout(FRAMES.sideways as RowFrame, 9).more).toBe(2);
  });
  it('shows at most four on a phone', () => {
    const layout = rowLayout(FRAMES.phone as RowFrame, 10);
    expect(layout.shown).toBe(3);
    expect(layout.pill).not.toBeNull();
    expect(rowLayout(FRAMES.phone as RowFrame, 4).shown).toBe(4);
  });
  it('shows fewer on a narrow view', () => {
    const narrow: RowFrame = { grannyX: 200, viewRight: 420, portrait: true, lowPower: false };
    expect(rowLayout(narrow, 9).shown + 1).toBeLessThanOrEqual(slotsThatFit(narrow));
  });
});
