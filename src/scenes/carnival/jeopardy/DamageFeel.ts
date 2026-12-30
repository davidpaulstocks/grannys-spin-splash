/**
 * How taking damage FEELS (docs/CARNIVAL_DAMAGE_FEEL.md): the one place that turns "a heart was
 * lost" into something the player cannot miss. A thrown minion looms and slams into Granny's hands
 * (`MinionSlam`); a lost heart is a shake, a red edge on the side it landed, a freeze, a splat on
 * the glass, knocked hands, a dropped shot, a thump with the band dipped under it and a buzz; one
 * heart left is a slow heartbeat; a heart back is a warm glow; a knock-out is a slow, dark beat.
 * It only shows what `Jeopardy` decides. Every number is in `damageFeel.data.ts`.
 */

import Phaser from 'phaser';

import { lowFeel } from '../../../systems/feelTier';
import { pageSearch, TEST_LINKS_ENABLED } from '../../../systems/testSave';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import { playBottom } from '../playArea';
import {
  duckBand,
  playHealChime,
  playHeartbeat,
  playKoDrop,
  playThump,
  restoreBand,
  vibrate,
} from './damageAudio';
import { HEAL, IMPACT, KO_BEAT, LOOM, LOW, type ImpactKind } from './damageFeel.data';
import { FlashGate, feelOverride, impactKind, lowEdgeAlpha, motionScale } from './damageFeelRules';
import { EdgeVignette } from './EdgeVignette';
import { bakeFeelArt } from './feelArt';
import { ImpactDecal } from './ImpactDecal';
import { diveThreats } from '../hold/holdState';
import type { JeopardyHost } from './jeopardyHost';
import { MinionSlam, type ThreatLike } from './MinionSlam';
import { ScreenShake } from './ScreenShake';
import { BossBlow } from '../bosshit/BossBlow';
import { bossHitOn, setActiveBlow } from '../bosshit/bossHitRuntime';
import { HitLayer } from '../hitlayer/HitLayer';
import { heartLossOn } from '../hitlayer/hitLayerRuntime';
import { infoOr, type HitInfo } from '../hitlayer/hitSources';
import { allThreats } from '../hitlayer/threatRegistry';

interface Pt {
  x: number;
  y: number;
}

/** With no rig to read, Granny's hands are taken to be this far above the bottom edge, px. */
const HANDS_FALLBACK_PX = 110;
const GLOW_TEX_PX = 240;

function reducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
  );
}

export class DamageFeel {
  private readonly _shake: ScreenShake;
  private readonly _edge: EdgeVignette;
  private readonly _decal: ImpactDecal;
  private readonly _slam: MinionSlam;
  private readonly _gate = new FlashGate();
  /** The boss's fist, warning and heart-loss moment (`bosshit/`); null when switched off. */
  private readonly _blow: BossBlow | null;
  private readonly _layer: HitLayer | null;
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _tunnel: Phaser.GameObjects.Image | null;
  /** What all movement is multiplied by (a phone's is smaller; reduced motion a quarter). */
  readonly motion: number;
  /** A minion's slam is landing: the hit that follows is its. */
  private _staged: { kind: ImpactKind; from: Pt; info: HitInfo } | null = null;
  private _clock = 0;
  private _hearts = -1;
  private _ko = false;
  private _beatMs = 0;
  private _beats = 0;
  private _beating = false;
  private _beatSeen = false;
  private _glowMs = Infinity;
  private _dark = 0;
  /** The last hit shown (the debug read-out). */
  last: ImpactKind | 'none' = 'none';

  constructor(private readonly _h: JeopardyHost) {
    const scene = _h.scene;
    bakeFeelArt(scene);
    this.motion = motionScale({
      lowPower: lowFeel(),
      reducedMotion: reducedMotion(),
      override: TEST_LINKS_ENABLED ? feelOverride(pageSearch()) : null,
    });
    this._shake = new ScreenShake(scene, this.motion, lowFeel());
    this._edge = new EdgeVignette(scene, lowFeel());
    this._decal = new ImpactDecal(scene, lowFeel());
    this._slam = new MinionSlam(scene);
    this._blow = bossHitOn() ? new BossBlow(_h) : null;
    setActiveBlow(this._blow);
    this._layer = heartLossOn() ? new HitLayer(_h) : null;
    this._glow = scene.add
      .image(0, 0, ART.glow)
      .setDepth(HEAL.handsGlowDepth)
      .setTint(HEAL.gold)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false);
    this._tunnel = lowFeel()
      ? null
      : scene.add
          .image(view.centreX, view.centreY, ART.vignette)
          .setDepth(KO_BEAT.tunnelDepth)
          .setVisible(false);
    scene.events.on(Phaser.Scenes.Events.POST_UPDATE, this._post, this);
  }

  /** Where Granny's hands are on screen (where a hit lands). */
  hands(): Pt {
    return this._h.rig()?.hands() ?? { x: view.centreX, y: view.bottom - HANDS_FALLBACK_PX };
  }

  private _missiles(): readonly ThreatLike[] {
    const boss = this._h.boss();
    return allThreats(boss && boss.state === 'fight' ? boss.missiles : diveThreats());
  }

  /** After the frame's flying is done: the aimed missiles below the play line loom. */
  private _post(): void {
    if (this._blow) this._slam.skin = this._blow.skin(this._h.boss());
    this._slam.track(this._missiles(), playBottom(), view.bottom - LOOM.floorInsetPx, this.hands());
  }

  /**
   * A thrown thing that can hurt reached the floor at (x, y): it slams onto the hands and `hit` is
   * called at the moment of impact. While Granny cannot be hurt (`mercy`) it is flung off instead.
   */
  slam(x: number, y: number, mercy: boolean, hit: () => void, info?: HitInfo): void {
    const busy = mercy || this._slam.slamming;
    if (busy) this._h.fx.splash(x, y, 8, 1, COLOUR.heatOrange);
    this._slam.land(x, y, this._missiles(), {
      mercy: busy,
      holdMs: IMPACT.minion.hitStopMs,
      hit: () => {
        // The stage may have changed during the lunge: a hit never lands on a results beat or a beaten villain.
        if (this._ko || this._h.state.mode !== 'play' || this._h.boss()?.beaten) return;
        this._staged = {
          kind: this._h.boss()?.state === 'fight' ? 'boss' : 'minion',
          from: { x, y },
          info: infoOr(info, this._h.boss()?.state === 'fight'),
        };
        hit();
        this._staged = null;
      },
    });
  }

  /** A heart was lost (`ko`: the last one): the whole composite, sized by what hit. */
  hurt(ko: boolean): void {
    const kind = impactKind(ko, this._staged?.kind ?? null, this._h.boss() !== null);
    const spec = IMPACT[kind];
    const at = this.hands();
    const from = this._staged?.from ?? { x: at.x, y: at.y - 1 };
    const s = this._h.state;
    this.last = kind;
    s.freezeMs = Math.max(s.freezeMs, spec.hitStopMs);
    if (ko) s.slowMs = Math.max(s.slowMs, KO_BEAT.slowMs);
    this._slam.holdFor(spec.hitStopMs);
    this._blow?.hit(at, this._h.boss() !== null, ko);
    this._blow?.popHeart();
    this._layer?.hit(this._staged?.info ?? null, at, ko);
    this._shake.hit(spec.trauma, spec.punchPx, at.x - from.x, Math.max(1, at.y - from.y));
    if (this._gate.allow(this._clock)) this._edge.pulse(at.x, at.y, spec.edgeAlpha, spec.edgeMs);
    this._decal.show(at.x, at.y, spec.decal, spec.shards);
    this._h.fx.ring(at.x, at.y, 2 * spec.decal, COLOUR.cloud);
    this._h.rig()?.knock(spec.knock, from.x > at.x ? -1 : 1);
    this._h.fire.scheme.drop();
    playThump(spec.thump);
    duckBand(spec.duck, spec.duckMs);
    vibrate(spec.vibrate);
  }

  /** One frame of real time, ms, with the hearts held and whether the knock-out is on. */
  update(dtMs: number, hearts: number, ko: boolean): void {
    this._clock += dtMs;
    if (this._hearts >= 0 && hearts > this._hearts) this._healed();
    this._hearts = hearts;
    if (ko !== this._ko) this._knockedOut(ko);
    this._heartbeat(dtMs, hearts === 1 && !ko && this._h.state.mode === 'play');
    this._shake.update(dtMs / 1000);
    this._edge.update(dtMs);
    this._decal.update(dtMs);
    this._slam.update(dtMs, this.hands());
    this._blow?.drive(dtMs, this._h.boss(), this._missiles(), this._slam.spots(), playBottom());
    this._layer?.update(dtMs);
    this._stepGlow(dtMs);
    this._stepTunnel(dtMs);
  }

  /** A heart came back (a balloon, a retry): a warm glow at the edges and on the hands, and two rising notes. */
  private _healed(): void {
    if (this._gate.allow(this._clock)) this._edge.warm(HEAL.edgeAlpha, HEAL.edgeMs, HEAL.colour);
    this._glowMs = 0;
    playHealChime();
  }

  private _stepGlow(dtMs: number): void {
    if (this._glowMs === Infinity) return;
    this._glowMs += dtMs;
    const k = this._glowMs / HEAL.glowMs;
    if (k >= 1) {
      this._glowMs = Infinity;
      this._glow.setVisible(false);
      return;
    }
    const at = this.hands();
    this._glow
      .setVisible(true)
      .setPosition(at.x, at.y)
      .setAlpha(HEAL.glowAlpha * Math.sin(Math.PI * k))
      .setScale((BAKED_SCALE * HEAL.handsGlowPx * (0.8 + 0.4 * k)) / GLOW_TEX_PX);
  }

  /** The knock-out began (true) or ended (false): the hands sink and the dark closes in, then both lift. */
  private _knockedOut(on: boolean): void {
    this._ko = on;
    this._h.rig()?.setSlump(on);
    if (!on) return;
    this._slam.cancel();
    this._blow?.cancel();
    this._layer?.cancel();
    playKoDrop();
  }

  private _stepTunnel(dtMs: number): void {
    const t = this._tunnel;
    if (!t) return;
    const to = this._ko ? 1 : 0;
    if (this._dark === to) return;
    const step = dtMs / (this._ko ? KO_BEAT.tunnelInMs : KO_BEAT.tunnelOutMs);
    this._dark = this._ko ? Math.min(1, this._dark + step) : Math.max(0, this._dark - step);
    t.setVisible(this._dark > 0)
      .setPosition(view.centreX, view.centreY)
      .setDisplaySize(view.width * 1.6, view.height * 2)
      .setAlpha(KO_BEAT.tunnelAlpha * this._dark);
  }

  /** One heart left: a slow beat at the edge, and a quiet thump while there is something to fear. */
  private _heartbeat(dtMs: number, low: boolean): void {
    if (!low) {
      this._beating = false;
      this._edge.setLow(0);
      return;
    }
    this._beatMs += dtMs;
    if (!this._beating || this._beatMs >= LOW.periodMs) {
      this._beatMs = this._beating ? this._beatMs - LOW.periodMs : 0;
      if (!this._beating) this._beats = 0;
      this._beating = true;
      // A beat is two swells of the edge: both are asked for, so hits and beats together stay under the limit.
      const lub = this._gate.allow(this._clock);
      this._beatSeen = lub && this._gate.allow(this._clock);
      this._beats++;
      const heard = this._h.boss() !== null || this._beats <= LOW.quietAfterBeats;
      if (this._beatSeen && heard) {
        const s = LOW.periodMs / 1000;
        playHeartbeat(LOW.thumpGain, LOW.lubAt * s, (LOW.dubAt - LOW.lubAt) * s);
      }
    }
    this._edge.setLow(lowEdgeAlpha(this._beatMs / LOW.periodMs, this._beatSeen));
  }

  /** What the feel is doing now (`__jeopDebug.feel()`). */
  state(): Record<string, number | string | boolean> {
    return {
      motion: this.motion,
      trauma: Math.round(this._shake.trauma * 1000) / 1000,
      red: Math.round(this._edge.redNow * 1000) / 1000,
      looming: this._slam.live,
      slamming: this._slam.slamming,
      last: this.last,
      low: this._beating,
    };
  }

  destroy(): void {
    this._h.scene.events.off(Phaser.Scenes.Events.POST_UPDATE, this._post, this);
    restoreBand();
    this._shake.reset();
    this._h.rig()?.setSlump(false);
    this._edge.destroy();
    this._decal.destroy();
    this._slam.destroy();
    setActiveBlow(null);
    this._blow?.destroy();
    this._layer?.destroy();
    this._glow.destroy();
    this._tunnel?.destroy();
  }
}
