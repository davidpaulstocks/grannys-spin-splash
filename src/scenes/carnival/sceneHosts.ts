/** The hosts the scene hands to its parts: what the blaster may hit and where it fires from, and what the boss needs. */

import type Phaser from 'phaser';

import { withBigShots } from './bigattack/bigShots';
import { withRush } from './rush/attachRush';
import { withShooters } from './shooters/attachShooters';
import { withHold } from './hold/attachHold';
import { enterRapid } from './rapidfire/rapidRules';
import { closestOnSegment } from './bossRules';
import { shieldDeflect } from './skill/shieldDeflect';
import { blowFreezeMs } from './BossDefeat';
import type { Bounds } from './behaviours';
import type { BarrelRig } from '../show/rig/BarrelRig';
import type { BossHost, CarnivalBoss } from './CarnivalBoss';
import type { CarnivalAudio } from './CarnivalAudio';
import type { ArcStage } from './ArcStage';
import type { Bolt, CarnivalFire, FireHost, Hittable } from './CarnivalFire';
import type { DramaRig } from './rig/DramaRig';
import type { CarnivalFx } from './CarnivalFx';
import type { CarnivalHits } from './CarnivalHits';
import type { CarnivalHud } from './CarnivalHud';
import type { Combo } from './carnivalRules';
import type { CageController } from './CageController';
import { cageAssist } from './cageRules';
import type { CarnivalState } from './carnivalState';
import { GONG_HIT_ID } from './gong/Gong';
import { gongAssistTargets } from './gong/gongAssist';
import { isFloaterId } from './jeopardy/Floaters';
import { leadPoint } from './aimLead';
import { leadSecondsOf } from './launchers/flight/flightTimeRules';
import { depthLead } from './depthfire/DepthFire';
import { boomerangCaught } from './launchers/payloads/boomerangCatch';
import { shatter, takeFrozen, type ShatterScene } from './launchers/payloads/freezeShatter';
import { railAssistTargets } from './rails/railAssist';
import { isSwooperId } from './rails/swoopRules';
import { worldNumber } from './jeopardy/jeopardyRules';
import { activeJeopardy, withJeopardy } from './jeopardy/jeopardyRuntime';
import { hostTier } from './level/levelState';
import type { TargetField } from './TargetField';
import { worldStarted } from '../../systems/funnelVerb';
import { view } from '../../utils/view';
import type { HintHand } from './FirstHand';
import { playCharge } from './juice/juiceAudio';
import { chestSeam } from './chest/chestSeam';
import { enterOneBomb } from './onebomb/onebombRules';
import { onePay } from './onebomb/onePay';
import { runBlast } from './charge/blastHost';
import { bankShot } from './wallbounce/bankShot';
import {
  goldenAssistTargets,
  goldenShot,
  isGoldenId,
  noteChargeBlast,
} from './golden/attachGolden';
import { goldThingTargets } from './duel/goldAim';
import { isGoldBody } from './duel/goldLive';
import { withExtras } from './surprise/attachSurprise';
import { withBigWin } from './reward/withBigWin';

/** What the scene lends its hosts: live views of its parts. */
export interface ScenePieces {
  readonly scene: Phaser.Scene;
  readonly state: CarnivalState;
  readonly combo: Combo;
  readonly audio: CarnivalAudio;
  readonly placeId: string;
  field(): TargetField;
  fx(): CarnivalFx;
  hud(): CarnivalHud;
  hits(): CarnivalHits;
  boss(): CarnivalBoss | null;
  rig(): BarrelRig | null;
  hand(): HintHand | null;
  hittables(): Hittable[];
  bounds(): Bounds;
  begin(): void;
  endRound(won: boolean): void;
  freeCreature(): void;
  cage(): CageController | null;
  /** The blaster fired (the cold open's trophy hops). */
  shotFired?(): void;
  /** Something (the seam thief) is holding the freed round's ending. */
  holdEnd?(): boolean;
  /** The equipped launcher's bomb speed against the plain bomb (for leading moving targets). */
  boltSpeed?(): number;
  arc(): ArcStage | null;
  drama(): DramaRig | null;
  fire(): CarnivalFire;
  /** The villain of the world's opening while he is on the stage (the water can reach him), else null. */
  openingHittable?(): Hittable | null;
  /** The blaster in Granny's hands, and a way to put another launcher there (its id with it). */
  gunId(): string;
  setRig(r: BarrelRig | null, gunId?: string): void;
}

const MUZZLE_FALLBACK_PX = 40;
const NEAR_FIRST_PX = 260;
/** The tiny scale pop a creature gives as the lock-on closes on it (1 is the biggest squash). */
const LOCK_POP = 0.4;

/** A bolt reached a hittable `off` px from its centre. */
export function routeBolt(
  p: ScenePieces,
  h: Hittable,
  b: Bolt,
  off: number,
  px: number,
  py: number,
): void {
  const dx = Math.cos(b.angle);
  const dy = Math.sin(b.angle);
  const boss = p.boss();
  if (h.kind === 'cage') {
    p.cage()?.hit(b.press, px, py);
    return;
  }
  if (h.kind === 'gong') {
    (h.ref as { strike(): void }).strike();
    return;
  }
  if (h.kind === 'prop') {
    (h.ref as { hitAt(x: number, y: number): void } | null)?.hitAt(px, py);
    return;
  }
  if (h.kind === 'missile') {
    const m = boss?.missiles.find((q) => q.id === h.id);
    if (m && boss) p.hits().shootMissile(boss, m);
    return;
  }
  const t = p.field().list.find((q) => q.id === h.id);
  if (!t) return;
  let hx = px;
  let hy = py;
  if (t.isBoss && boss) {
    const w = boss.weakNow();
    const c = closestOnSegment(
      b.prevX,
      b.prevY,
      b.prevX + dx * (b.left + 40),
      b.prevY + dy * (b.left + 40),
      w.x,
      w.y,
    );
    hx = c.x;
    hy = c.y;
  }
  // The `pay` arm's freeze: a frozen creature hit is let go, and shatters (its gold again, shards round it).
  const frozen = t.state === 'live' && takeFrozen(t);
  p.hits().hitTarget(t, off, hx, hy, dx, dy, b.perfect, b.size);
  if (frozen) shatter(shatterFor(p), t, t.id, t.def.gold, b);
}

/** What a shatter asks of the scene: its things, its pay and words, and this same hit route. */
function shatterFor(p: ScenePieces): ShatterScene {
  return {
    hittables: () => p.hittables(),
    pay: (gold, x, y) => p.hits().pay(gold, x, y),
    float: (x, y, str, colour, big) => p.fx().float(x, y, str, colour, big),
    hit: (h, bolt, off, x, y) => routeBolt(p, h, bolt, off, x, y),
  };
}

/** The blaster's host. */
export function fireHost(p: ScenePieces): FireHost {
  enterOneBomb(p.placeId);
  enterRapid(p.placeId);
  const muzzle = (): { x: number; y: number } =>
    p.rig()?.muzzle() ?? { x: view.centreX, y: view.bottom - MUZZLE_FALLBACK_PX };
  /** Everything the water can reach: the scene's things, the heart balloon, the opening's villain. */
  const things = (): Hittable[] => {
    const base = withExtras(
      withHold(withShooters(withRush(withBigShots(withJeopardy(p.hittables()))))),
    );
    const villain = p.openingHittable?.();
    return villain ? [...base, villain] : base;
  };
  return {
    hittables: things,
    onHit: (h, b, off, px, py) =>
      onePay(p, () => bankShot(p, h, b, () => routeBolt(p, h, b, off, px, py))),
    deflect: (h, b, dx, dy) =>
      shieldDeflect(
        p.boss(),
        !!h && p.field().list.some((t) => t.id === h.id && t.isBoss),
        b,
        dx,
        dy,
      ),
    caught: (x, y) => boomerangCaught(p, x, y),
    blast: (o, onPop) => (noteChargeBlast(), runBlast(p, o, onPop)),
    muzzle,
    shotHold: () => p.rig()?.shotHold() ?? 0,
    pull: (f) => {
      p.rig()?.setPull(f);
      playCharge(f);
    },
    forks: () => p.rig()?.forks() ?? null,
    assistTargets: () => [
      ...p
        .field()
        // A boss is only locked onto while it can be hurt: not as it arrives, not once it is beaten.
        .list.filter((t) => t.solid && !(t.isBoss && !p.boss()?.vulnerable))
        // Aimed where the bomb will meet it: a falling or bouncing creature is hit on its body.
        .map((t) => {
          // A boss is aimed at its weak point (its bullseye), every other creature at its body's centre.
          const w = t.isBoss ? p.boss()?.weakNow() : undefined;
          const l = p.fire()?.launcher;
          const clock = depthLead(l, muzzle(), leadSecondsOf(l));
          const at = w ?? leadPoint(t, muzzle(), p.bounds(), p.boltSpeed?.() ?? 1, clock);
          const body = w ? Math.max(56, w.r * 1.7) : t.size * 0.45;
          return {
            id: t.id,
            t: {
              x: at.x,
              y: at.y,
              r: t.hitRadius,
              body,
              boss: t.isBoss,
              prize: t.def.kind === 'treat' || isGoldBody(t.id),
            },
            seen: w ? { x: w.x, y: w.y } : { x: t.x, y: t.y },
          };
        }),
      ...[...gongAssistTargets(), ...railAssistTargets()].map((e) => ({
        id: e.id,
        t: { ...e.t, fixed: true, prize: e.id === GONG_HIT_ID },
      })),
      ...things()
        .filter((h) => h.kind === 'prop' && !isSwooperId(h.id) && !isGoldenId(h.id))
        .map((h) => ({
          id: h.id,
          t: { x: h.x, y: h.y, r: h.r, fixed: true, prize: isFloaterId(h.id) },
        })),
      ...goldenAssistTargets(),
      ...goldThingTargets(muzzle(), p.fire()?.launcher, p.boltSpeed?.()),
    ],
    cageAim: (x, y) => {
      const c = p.cage();
      const t = c?.target();
      return c && t ? cageAssist({ x, y }, t, c.assistRadius) : null;
    },
    cageTarget: () => {
      const c = p.cage();
      const t = c?.target();
      return c && t ? { ...t, reach: c.assistRadius, final: c.final } : null;
    },
    runMs: () => p.state.runMs,
    chain: () => p.combo.chain,
    tier: () => hostTier(p.state.lendTier, p.combo.chain, p.state.runMs),
    beforeFirstShot: (x, y) => {
      const f = p.field();
      if (p.state.coldOpenHolds || p.boss() || p.cage()?.active) return;
      const near = f.list.some((t) => t.solid && Math.hypot(t.x - x, t.y - y) < NEAR_FIRST_PX);
      if (!near) f.spawn('cupcake', { speedScale: 1, hpScale: 1, at: { x, y } });
    },
    onLock: (id) => {
      const t = p.field().list.find((q) => q.id === id);
      if (t) t.squash = Math.max(t.squash, LOCK_POP);
    },
    onShot: (first, ax, ay, touch) => {
      goldenShot(ax, ay);
      p.audio.shot(touch, first);
      p.rig()?.kick();
      p.shotFired?.();
      p.begin();
      if (!first) return;
      p.hand()?.dismiss();
      worldStarted(worldNumber(p.placeId));
    },
  };
}

/** The boss's host. */
export function bossHost(p: ScenePieces): BossHost {
  return withBigWin(p, {
    scene: p.scene,
    field: p.field(),
    fx: p.fx(),
    hud: p.hud(),
    rng: Math.random,
    bounds: () => p.bounds(),
    aimPoint: () => p.rig()?.muzzle() ?? { x: view.centreX, y: view.bottom - MUZZLE_FALLBACK_PX },
    missileLanded: (x, aimed) => p.hits().missileLanded(x, aimed),
    shotDown: (m) => activeJeopardy()?.shotDown(m) ?? 1,
    pay: (g, x, y) => p.hits().pay(g, x, y, g > 0),
    defeatImpact: () => {
      p.state.freezeMs = Math.max(p.state.freezeMs, blowFreezeMs());
      p.hits().bossDown();
      p.audio.bossFinal();
    },
    cheer: () => {
      if (!chestSeam.hold?.(() => p.freeCreature())) p.freeCreature(); // his chest opens first (`chest/`)
      p.audio.accent('cheer');
    },
    finished: (won) => p.endRound(won),
    climaxDone: () => (p.cage()?.finished ?? true) && !(p.holdEnd?.() ?? false),
  });
}
