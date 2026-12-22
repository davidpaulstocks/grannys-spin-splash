/** The carnival's two extras, each a toy inside the toy: soak-to-find (hidden critters) and the beach ball. Kept apart so the scene needs only a few lines to host them. */

import type Phaser from 'phaser';

import type { CarnivalFire } from './CarnivalFire';
import type { CarnivalFx } from './CarnivalFx';
import { Hidden } from './hidden/Hidden';
import type { Box } from './hidden/hiddenRules';
import { Ball } from './props/Ball';
import { SeamThief } from './seam/SeamThief';
import { seamOn } from './seam/seamArm';
import { PropSet } from './props/PropSet';
import { propsOn } from './props/propsArm';
import { PROPS_UNLOCK_MS } from './props/props.data';
import { ChainSplash } from './chain/ChainSplash';
import { LauncherPrize } from './prize/LauncherPrize';
import { chainOn, prizeOn, simpleOn } from './verb/verbArms';

/** What the extras watch each frame, read off the scene: the round, the cage's burst. */
export interface ExtrasView {
  readonly round: number;
  readonly mode: 'play' | 'results';
  /** The cage's last lock has burst (or the burst is over). */
  readonly bursting: boolean;
  /** The cage's climax has played out. */
  readonly finished: boolean;
  /** A boss has the stage: the extras' side furniture steps aside. */
  readonly bossUp: boolean;
}

const NO_VIEW: ExtrasView = {
  round: 0,
  mode: 'play',
  bursting: false,
  finished: false,
  bossUp: false,
};

export interface ExtrasHost {
  readonly scene: Phaser.Scene;
  readonly fx: CarnivalFx;
  readonly fire: CarnivalFire;
  readonly bounds: Box;
  readonly placeId: string;
  pay(gold: number, x: number, y: number): void;
  shout(text: string): void;
}

export class CarnivalExtras {
  readonly hidden: Hidden;
  readonly ball: Ball;
  readonly props: PropSet | null;
  readonly seam: SeamThief | null;
  /** The verb-design parts (docs/CARNIVAL_VERB_DESIGN.md), each behind its arm. */
  readonly chain: ChainSplash | null;
  readonly prize: LauncherPrize | null;
  /** Kept simple: soak-to-find is a second game inside the game, so it sits out. */
  private readonly _simple = simpleOn();
  private readonly _scene: Phaser.Scene;

  constructor(h: ExtrasHost) {
    this._scene = h.scene;
    this.hidden = new Hidden(h);
    this.ball = new Ball(h);
    this.props = propsOn() ? new PropSet(h) : null;
    this.seam = seamOn() ? new SeamThief(h) : null;
    this.chain = chainOn() ? new ChainSplash(h) : null;
    this.prize = prizeOn() ? new LauncherPrize(h) : null;
    h.fire.onLand = (x, y) => (this._simple ? undefined : this.hidden.landed(x, y));
    h.fire.onStep = (x0, y0, x1, y1, angle, size) => {
      const now = this._scene.time.now;
      this.ball.bolt(x0, y0, x1, y1, angle, size, now);
      this.props?.bolt(x0, y0, x1, y1, now);
      this.seam?.bolt(x0, y0, x1, y1);
    };
  }

  /** One frame: `dtS` world seconds, `runMs` ms of play. */
  update(dtS: number, runMs: number, v: ExtrasView = NO_VIEW): void {
    this.hidden.setBossUp(v.bossUp);
    this.ball.setHeld(v.bossUp);
    this.props?.setHeld(v.bossUp);
    if (!this._simple) this.hidden.update(dtS, runMs);
    this.chain?.update(dtS);
    this.prize?.update(v.finished);
    if (runMs >= PROPS_UNLOCK_MS) {
      if (this.props) this.ball.show(); // the ball is a prop: off with them (static furniture low on screen read as odd)
      this.props?.show();
    }
    this.ball.update(dtS);
    this.props?.update(dtS, this.ball.info());
    this.seam?.update(dtS, v);
  }

  /** True while the seam thief holds the freed round's ending. */
  get seamBusy(): boolean {
    return this.seam?.busy ?? false;
  }

  destroy(): void {
    this.hidden.destroy();
    this.ball.destroy();
    this.props?.destroy();
    this.seam?.destroy();
    this.chain?.destroy();
    this.prize?.destroy();
  }
}
