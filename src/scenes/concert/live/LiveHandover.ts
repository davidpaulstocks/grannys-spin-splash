/**
 * The LIVE hand-over between two places (replaces the full-screen map ride for every place but the
 * last). Right after the third padlock's climax: the old place's last frame is frozen under a
 * "PLACE COMPLETE" stamp (about 1.2 s) while the next place is built hidden, humming, with the
 * chest's blaster already in Granny's hands; the completion bonus and the chest are granted and
 * saved as the scene opens. Then the frozen frame dissolves (0.35 s) into the new place, LIVE and
 * playable at once (Poki's gameplay is carried across, `playCarry.ts`), while a slim bus strip rides
 * across the top for 3.5 s (`LiveStrip`) and the chest's blaster slams in over the live wall. A press
 * (from 0.3 s) runs the rest of the scene at ten times speed; it never skips a grant. The old
 * full-screen ride (`TourBus`) remains for the road after the last place.
 */

import Phaser from 'phaser';

import { AD_MUTE_HOOKS } from '../../../audio/AudioBus';
import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { bandleaderFor } from '../../../entities/bandleader/bandleader.data';
import { adManager } from '../../../systems/AdManager';
import { busSkipped } from '../../../systems/funnel';
import { saveManager } from '../../../systems/SaveManager';
import { COLOUR } from '../../../utils/colour';
import { queuePicture } from '../../../utils/onDemandArt';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH } from '../../../utils/view';
import { NextPlace } from '../bus/NextPlace';
import { BUS_TOP_ART, BUS_TOP_READY } from '../bus/busMap.data';
import { busBreakDue, busPlan, type BusPlan } from '../busRules';
import type { TourBusData } from '../busDeparture';
import { grantPlaceChest, type ChestGrant } from '../chest/busOpenChest';
import { showHandoverReveal } from '../chest/chestHandover';
import { bankCompletion } from '../complete/bankCompletion';
import { lingerMs, placeNumber } from '../complete/completeRules';
import { CONCERT_SCENE } from '../concertRouting';
import { endCarried } from '../playCarry';
import { countRide } from '../rideCount';
import { FreezeFrameHolder } from './FreezeFrameHolder';
import { LiveStamp } from './LiveStamp';
import { LiveStrip } from './LiveStrip';
import { DISSOLVE_MS, LIVE_PRESS_FROM_MS, LIVE_SCENE, LIVE_SKIP_SPEED } from './live.data';

export class LiveHandover extends Phaser.Scene {
  private _fromId = '';
  private _plan: BusPlan = { chest: false };
  private _next!: NextPlace;
  private _grant: ChestGrant | null = null;
  private _begun = false;
  private _sped = false;
  private _startedAt = 0;
  private _freeze!: FreezeFrameHolder;
  private _stamp: LiveStamp | null = null;
  private _strip: LiveStrip | null = null;

  constructor() {
    super(LIVE_SCENE);
  }

  init(data: Partial<TourBusData>): void {
    this._fromId = data.fromId ?? '';
    this._sped = false;
    this._begun = false;
    this._grant = null;
    this._stamp = null;
    this._strip = null;
    this._freeze = new FreezeFrameHolder(this);
    this._next = new NextPlace(this, this._fromId);
    this._plan = busPlan(saveManager.load(), this._fromId);
  }

  /** Fetches the two bandleaders the strip shows and the bus. */
  preload(): void {
    const from = bandleaderFor(this._fromId);
    if (from) queuePicture(this, from.spriteKey, from.path);
    const nextId = this._next.nextId;
    const captive = nextId === null ? undefined : bandleaderFor(nextId);
    if (captive) queuePicture(this, captive.sadKey, captive.sadPath);
    if (BUS_TOP_READY) queuePicture(this, BUS_TOP_ART.key, BUS_TOP_ART.path);
  }

  create(): void {
    this.scene.bringToTop();
    this._startedAt = this.time.now;
    this.input.on('pointerdown', () => {
      if (this.time.now - this._startedAt >= LIVE_PRESS_FROM_MS) this._speedUp();
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this._stamp?.destroy();
      this._strip?.destroy();
      this._freeze.destroy();
    });
    void this._run().catch(() => this._bail());
  }

  /** A press makes the rest of the scene run fast (the grants were made as it opened: only animation is skipped). */
  private _speedUp(): void {
    if (this._sped) return;
    this._sped = true;
    busSkipped(this._fromId);
    audioOrchestra.accent('spin');
    this.tweens.timeScale = LIVE_SKIP_SPEED;
    this.time.timeScale = LIVE_SKIP_SPEED;
  }

  private async _run(): Promise<void> {
    const n = placeNumber(this._fromId);
    // Everything the hand-over gives is given and saved now; a press can only skip the animation of it.
    const { bonus } = bankCompletion(this._fromId, n);
    if (this._plan.chest) this._grant = grantPlaceChest(this._fromId);
    // The old place's last frame stays under the stamp while the next place is built.
    if (!(await this._freeze.take())) this._cover();
    const chestCoins = this._grant?.held.kind === 'coins' ? this._grant.held.coins : 0;
    this._stamp = new LiveStamp(this, n, this._fromId, bonus + chestCoins);
    this._stamp.play();
    this._next.start();
    await this._wait(lingerMs(n));
    // An ad is asked for from a session's second hand-over, at this natural stop.
    if (busBreakDue(countRide())) {
      endCarried();
      await adManager.playCommercialBreak(AD_MUTE_HOOKS);
    }
    await this._next.wait();
    this._goLive(n);
    await this._strip?.play();
    this.scene.stop();
  }

  /** The next place is drawn and plays; the stamp and the frozen frame dissolve away over it; the strip and the blaster's slam begin. */
  private _goLive(n: number): void {
    this._next.show();
    this._beginNext();
    this._freeze.dissolve(DISSOLVE_MS);
    this._stamp?.fadeOut(DISSOLVE_MS);
    if (this._grant && this._next.ready) {
      showHandoverReveal(this.scene.get(CONCERT_SCENE), this._grant, this._sped);
    }
    const nextId = this._next.nextId;
    if (nextId !== null) {
      this._strip = new LiveStrip(this, saveManager.load(), this._fromId, nextId, n + 1);
    }
  }

  /** The next place's first seats start to play (once it is built); Poki carries on. */
  private _beginNext(): void {
    if (this._begun || !this._next.ready) return;
    this._begun = true;
    (this.scene.get(CONCERT_SCENE) as { begin?: () => void }).begin?.();
  }

  /** No frozen frame could be taken: a plain cover stands in for it. */
  private _cover(): void {
    this._freeze.setCover(
      this.add
        .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.cloud)
        .setOrigin(0)
        .setDepth(0),
    );
  }

  /** Something failed: the grants are made, the next place starts at once and the scene ends. */
  private async _bail(): Promise<void> {
    try {
      if (this._plan.chest && !this._grant) this._grant = grantPlaceChest(this._fromId);
      this._next.start();
      await this._next.wait();
      this._next.show();
      this._beginNext();
    } finally {
      this.scene.stop();
    }
  }

  private _wait(ms: number): Promise<void> {
    return new Promise((resolve) => this.time.delayedCall(ms, resolve));
  }
}
