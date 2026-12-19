import { describe, expect, it } from 'vitest';

import {
  concertResizeAction,
  markSizeRestart,
  takeSizeRestart,
} from '../../src/utils/concertResize';

const phone = { width: 720, height: 1280, portrait: true };

describe('concertResizeAction', () => {
  it('absorbs a phone address bar hiding', () => {
    expect(concertResizeAction(phone, { ...phone, height: 1380 })).toBe('keep');
  });
  it('restarts when the phone is turned', () => {
    expect(concertResizeAction(phone, { width: 1280, height: 720, portrait: false })).toBe(
      'restart',
    );
  });
  it('restarts when the width grows a lot (a tablet widening)', () => {
    expect(concertResizeAction(phone, { ...phone, width: 900 })).toBe('restart');
  });
  it('keeps an unchanged size', () => {
    expect(concertResizeAction(phone, phone)).toBe('keep');
  });
});

describe('size restart flag', () => {
  it('is taken once', () => {
    expect(takeSizeRestart()).toBe(false);
    markSizeRestart();
    expect(takeSizeRestart()).toBe(true);
    expect(takeSizeRestart()).toBe(false);
  });
});
