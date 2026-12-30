import { describe, expect, it } from 'vitest';

import {
  impacted,
  killed,
  onImpact,
  onKill,
  type ImpactEvent,
} from '../../src/scenes/carnival/hitfeel/hooks';

const e = { x: 1, y: 2, dx: 0, dy: -1, strength: 1, chain: 3 } as ImpactEvent;

describe('hitfeel hooks', () => {
  it('each listener hears its own call, until it is taken off', () => {
    const heard: string[] = [];
    const offs = [
      onImpact((q) => heard.push(`hit${q.chain}`)),
      onKill((q) => heard.push(`kill${q.chain}`)),
    ];
    impacted(e);
    killed(e);
    expect(heard).toEqual(['hit3', 'kill3']);
    for (const off of offs) off();
    impacted(e);
    killed(e);
    expect(heard).toHaveLength(2);
  });
});
