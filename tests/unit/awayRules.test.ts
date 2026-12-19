import { describe, expect, it } from 'vitest';

import { awayPauses } from '../../src/systems/awayRules';

const desktop = { handheld: false, width: 1280, height: 720 };
const phone = { handheld: true, width: 390, height: 844 };
const phoneFrame = { handheld: false, width: 360, height: 640 };

describe('which window events pause', () => {
  it('a hidden document always pauses', () => {
    for (const facts of [desktop, phone, phoneFrame])
      expect(awayPauses('hidden', facts)).toBe(true);
  });
  it('a blur never pauses, on a computer or a phone (iframe focus changes are not the player)', () => {
    expect(awayPauses('blur', desktop)).toBe(false);
    expect(awayPauses('blur', phone)).toBe(false);
    expect(awayPauses('blur', phoneFrame)).toBe(false);
  });
});
