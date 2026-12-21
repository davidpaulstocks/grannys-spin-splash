/** The console's hands on a running Colour-In Tour (`window.__restoreDebug`, src/dev/restoreDebug.ts). LEAD ONLY. */

import type { GiftReason, RestoreDebugHooks, RestoreDebugState } from './restore.types';
import type { RestoreKit } from './restoreKit';

/** The hooks over `kit`. `soak` takes seconds of water as aimed (soak power is applied, as for real water). */
export function makeRestoreDebugHooks(
  kit: RestoreKit,
): RestoreDebugHooks & { openGift(): void; offerGift(reason: GiftReason): void } {
  const { ports, ctx } = kit;
  const state = (): RestoreDebugState => ({
    placeId: ctx.run.placeId,
    placeIndex: ctx.run.placeIndex,
    stage: ctx.run.stage,
    padlocks: ctx.run.padlocks,
    leader: ctx.run.leader,
    bus: ctx.run.bus,
    live: ctx.run.live,
    blaster: ctx.run.blaster.id,
    coverage: ports.wash.coverage(),
    attention: ports.calm.attention,
    glows: ports.guide.glows,
    hands: ports.guide.hands,
    aim: ports.hose.aim,
    flowing: ports.hose.flowing,
    members: ports.cast.members.map((m) => ({
      seat: m.seat,
      state: m.state,
      soak: m.soak,
      size: m.size,
    })),
  });
  return {
    state,
    soak: (seat, seconds) => ports.cast.soakSeat(seat, seconds * ports.gifts.soakPower()),
    bringBack: (seat) => ports.cast.bringBack(seat),
    finishStage: () => ports.script.finishStage(),
    skipTo: (mark) => ports.script.skipTo(mark),
    openGift: () => (ports.gifts as { openNow?: () => void }).openNow?.(),
    offerGift: (reason) => ports.gifts.offer(reason),
  };
}
