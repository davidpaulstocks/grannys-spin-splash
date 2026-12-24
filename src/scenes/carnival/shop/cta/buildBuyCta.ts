/**
 * Wires the big buy button to a carnival scene (built with the progress layer in the late chunk, only
 * when the shop has its READY gate): each frame it reads the gate (is the next launcher's price in the
 * purse?), what has the stage (the stickers' rules, `progress/stickers/stageTaken.ts`), whether a
 * sticker is up and whether a creature is behind it, and shows, ducks, fades or hides the card. While it is offered the gate holds the
 * full bar from opening by itself; a tap forces the gate's own opening at the card, so the purchase is
 * the shop's, the same as ever (`LauncherShop._buy` and the unlock moment). Ignored for `CTA.ignoreMs`
 * it lets go for that launcher in that world, and the bar opens by itself as before. Console:
 * `[shop] cta show|tap|let-go <id>`.
 */

import Phaser from 'phaser';

import { audioOrchestra } from '../../../../audio/AudioOrchestra';
import { COLOUR } from '../../../../utils/colour';
import { setDebugHook } from '../../../../utils/debugHook';
import { view } from '../../../../utils/view';
import type { ExtrasHost } from '../../CarnivalExtras';
import { hudBottom } from '../../hud/hudLayout';
import { playBottom } from '../../playArea';
import type { LauncherPrize } from '../../prize/LauncherPrize';
import { progressHost } from '../../progress/progressHost';
import { stageTaken } from '../../progress/stickers/stageTaken';
import { stickerNote } from '../../progress/stickers/stickerSound';
import type { LauncherShop } from '../LauncherShop';
import { affordSession } from '../afford/affordSession';
import { priceOf } from '../launcherEconomy';
import { isHandover } from '../handover';
import { BUY } from '../shop.data';
import { BuyCta } from './BuyCta';
import { buyCtaOn } from './ctaArm';
import { CtaBrain, ctaRect, touchesCard, type CtaOut } from './ctaRules';

/** Builds the button on `h`'s scene; returns its clean-up (nothing when the arm is off or there is no gate). */
export function buildBuyCta(
  h: ExtrasHost,
  prize: LauncherPrize | null,
  shop: LauncherShop | null,
  stickerUp: () => boolean,
): () => void {
  const gate = shop?.gate;
  if (!gate || !buyCtaOn()) return () => undefined;
  const scene = h.scene;
  const road = progressHost(scene);
  const brain = new CtaBrain();
  let out: CtaOut = { shown: false, ducked: false, hold: false, appeared: false, nudge: false };
  let id: string | null = null;
  /** The launcher whose card came in loud (it keeps its nudges and may be let go to open by itself). */
  let loudId: string | null = null;
  const cta = new BuyCta(scene, () => {
    const at = cta.centre;
    if (!id || !at) return;
    brain.tap();
    gate.force(at);
    h.fx.ring(at.x, at.y, 2, COLOUR.sunnyGold);
    h.fx.confetti(at.x, at.y, 14);
    console.info(`[shop] cta tap ${id}`);
  });
  gate.hold = () => out.hold;
  const tick = (_t: number, delta: number): void => {
    const dtMs = Math.min(delta, 50);
    const g = gate.view;
    // After a purchase the next card waits for the purchase gap (one launcher a show, never a stream);
    // launchers 2 to 6 are handed over with no card at all (`shop/handover.ts`): it shows from the seventh.
    const gapOver = affordSession.sinceBuy() >= BUY.minGapMs;
    id = g.next !== null && g.share >= 1 && gapOver && !isHandover(g.next) ? g.next : null;
    const taken = stageTaken(h, road, prize);
    const rect = ctaRect(view, hudBottom(view), playBottom());
    // A hit-stop alone never hides it (it used to pop back in, chiming, after each one); the calm and
    // the villain do (`shop/afford/affordCueRules.ts`).
    const freezeOnly = h.pieces.state.freezeMs > 0;
    const hard = (g.dimmed && !freezeOnly) || taken.moment || taken.unlock || road.bossOut();
    const cue = affordSession.cue(hard);
    out = brain.step({
      id,
      round: h.pieces.state.round,
      hard,
      duck: taken.warning || stickerUp(),
      dtMs,
      calm: cue !== 'big' && loudId !== id,
    });
    if (out.appeared && id) {
      const big = cue === 'big' && !out.again;
      affordSession.offered(big);
      if (big) {
        loudId = id;
        cta.popIn();
        audioOrchestra.accent('golden');
      }
      console.info(`[shop] cta ${big ? 'show' : 'calm'} ${id}`);
    } else if (out.nudge) {
      cta.bounce();
      stickerNote(8);
    } else if (out.gone && id) console.info(`[shop] cta let-go ${id}`);
    const behind = h.pieces.field().list.some((c) => c.alive && touchesCard(rect, c, c.size / 2));
    cta.update(dtMs, out, behind, id, id ? priceOf(id, view.portrait) : 0, rect);
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
  setDebugHook('__ctaDebug', () => ({
    id,
    ...out,
    afford: {
      ...affordSession.memo,
      cue: affordSession.cue(false),
      sinceBuy: affordSession.sinceBuy(),
    },
    dimmed: gate.view.dimmed,
    taken: stageTaken(h, road, prize),
    sticker: stickerUp(),
    aim: { x: h.fire.aimX, y: h.fire.aimY },
    rect: ctaRect(view, hudBottom(view), playBottom()),
  }));
  return () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
    if (gate.hold) gate.hold = null;
    cta.destroy();
  };
}
