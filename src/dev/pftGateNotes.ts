/** Dev-only: what the PFT gate's player notes beside its ticks: a trace line a second, and HOLD THE LINE's dives (which one to shoot) and knock-outs as events. */

import { activeHold } from '../scenes/carnival/hold/attachHold';
import { activeJeopardy } from '../scenes/carnival/jeopardy/jeopardyRuntime';
import { COMPETENT } from '../scenes/carnival/shooters/shooters.data';
import type { AnyScene, GateLog } from './pftGatePlayer';

interface EventLog {
  readonly events: { t: number; what: string }[];
}

/** The dive about to land first, once the player has had time to see it (the balance tests' reaction), or null. */
export function diveToShoot(): { x: number; y: number } | null {
  const d = activeHold()
    ?.dives()
    .find((q) => q.ageS >= COMPETENT.reactionS);
  return d ? { x: d.x, y: d.y } : null;
}

let holdWas: Record<string, number | boolean> = {};
let koWas = false;

/** The dives and the knock-outs as events: `dive`, `dive-shot`, `phew`, `dive-landed`, `ko`. */
export function noteHold(log: EventLog, t: number): void {
  const ko = activeJeopardy()?.ko.active ?? false;
  if (ko && !koWas) log.events.push({ t, what: 'ko' });
  koWas = ko;
  const now = activeHold()?.info() ?? {};
  const names = { thrown: 'dive', shot: 'dive-shot', phews: 'phew', landed: 'dive-landed' };
  for (const [key, what] of Object.entries(names))
    if (Number(now[key] ?? 0) > Number(holdWas[key] ?? 0)) log.events.push({ t, what });
  holdWas = now;
}

/** One trace line: gold, mode, the boss's state and the buy card. */
export function traceOf(log: GateLog, scene: AnyScene, t: number): void {
  try {
    const d = scene.debug?.().state() ?? {};
    const boss = d.boss as { state?: string } | null | undefined;
    const ctaHook = (
      window as unknown as { __ctaDebug?: () => { id: string | null; shown: boolean } }
    ).__ctaDebug;
    const c = ctaHook?.();
    log.trace.push({
      t,
      gold: Math.round(Number(d.gold ?? 0)),
      mode: String(d.mode ?? ''),
      boss: boss?.state ?? '-',
      cta: c ? `${c.shown ? 'shown' : 'hidden'}:${c.id ?? '-'}` : 'none',
    });
  } catch {
    /* the scene is between worlds */
  }
}
