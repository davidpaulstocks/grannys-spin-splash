import { describe, expect, it } from 'vitest';

import { imageIsDrawable } from '../../src/scenes/show/blotFrame';

describe('imageIsDrawable', () => {
  it('accepts a picture with a live frame', () => {
    expect(imageIsDrawable({ frame: { data: {}, source: {} } })).toBe(true);
  });

  it('rejects a picture whose frame was destroyed by another scene', () => {
    expect(imageIsDrawable({ frame: { data: null, source: null } })).toBe(false);
    expect(imageIsDrawable({ frame: { data: {}, source: null } })).toBe(false);
    expect(imageIsDrawable({ frame: null })).toBe(false);
  });
});
