/** What the grabbed gun's aim is drawn to and kept inside: the instruments, the empty chair and the other buy targets. */

import type { VisitorAimPoint } from '../../../entities/visitor/Visitor';
import { view } from '../../../utils/view';
import type { ConcertKit } from '../concertKit.types';
import { WALL_BOX_GROW } from './touch.data';
import type { AssistDisc } from './touchFeel';
import { boxOf, type Box, type Disc } from './touchRules';

/** The chair's id among the assist's discs (instruments have ids from 0). */
const CHAIR_ASSIST_ID = -1;
/** The other ports' id among the assist's discs. */
const PORT_ASSIST_ID = -2;

/** The hittable targets other than instruments: the chair, the blaster crate, the gramophone and the paint droplet. */
function ports(kit: ConcertKit): readonly { readonly aimPoints: readonly VisitorAimPoint[] }[] {
  return [kit.ghost, kit.crate, kit.gramophone, kit.paint];
}

/** The instruments and the empty chair the pull can settle onto. */
export function assistDiscs(kit: ConcertKit): AssistDisc[] {
  const found: AssistDisc[] = kit.wall.spinners.map((s) => ({
    id: s.id,
    x: s.x,
    y: s.y,
    r: s.hitRadius,
  }));
  let n = 0;
  for (const port of ports(kit)) {
    for (const p of port.aimPoints) {
      found.push({ id: PORT_ASSIST_ID - n++, x: p.x, y: p.y, r: p.aimRadius });
    }
  }
  const chair = kit.ghost.spot;
  if (chair) found.push({ id: CHAIR_ASSIST_ID, x: chair.x, y: chair.y, r: chair.radius });
  return found;
}

/** The wall's box: the instruments and every buy target, grown by an instrument radius. */
export function wallBox(kit: ConcertKit): Box {
  const discs: Disc[] = kit.wall.spinners.map((s) => ({ x: s.x, y: s.y, r: s.def.r * s.scaleX }));
  for (const port of ports(kit)) {
    for (const p of port.aimPoints) discs.push({ x: p.x, y: p.y, r: p.aimRadius });
  }
  // The empty chair is a place to aim whether or not it can be bought yet (aimPoints lists it only when it can).
  const chair = kit.ghost.spot;
  if (chair) discs.push({ x: chair.x, y: chair.y, r: chair.radius });
  return (
    boxOf(discs, WALL_BOX_GROW) ?? {
      left: view.left,
      top: view.top,
      right: view.right,
      bottom: view.bottom,
    }
  );
}
