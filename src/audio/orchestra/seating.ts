/** Seating a band: one fader-and-pan channel per musician and one for each musician's squirt notes. */

import type { Conductor } from './Conductor';
import { seatChannel, sprayChannel } from './conductorTuning';
import type { OrchestraGraph } from './OrchestraGraph';

/** Creates every seat's channels, panned to where its spinner is (`pans`, -1..1, one per spinner). */
export function seatBand(
  graph: OrchestraGraph,
  conductor: Conductor,
  pans: readonly number[],
): void {
  for (let seat = 0; seat < conductor.seatCount; seat++) {
    const pan = pans[seat] ?? 0;
    const drive = conductor.seatDrive(seat);
    const route = conductor.seatRoute(seat);
    const tremolo = conductor.seatTremolo(seat);
    graph.channel(seatChannel(seat), pan, 0, drive, route, tremolo);
    graph.channel(sprayChannel(seat), pan, 1, drive, route, tremolo);
  }
}
