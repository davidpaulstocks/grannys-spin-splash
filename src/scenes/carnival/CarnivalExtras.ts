/** The carnival's extras, kept apart so the scene needs only a few lines to host them: the toys inside the toy (soak-to-find, the beach ball, the props) and core loop v2's parts (Chain Splash, the launcher prize). */

import { missEnds } from './onebomb/streak';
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
import { Juice } from './juice/Juice';
import { juiceOn } from './juice/juiceArm';
import { LauncherPrize } from './prize/LauncherPrize';
import { LendMoment } from './lend/LendMoment';
import { PauseHud } from './hud/PauseHud';
import { LauncherShop } from './shop/LauncherShop';
import { CageGoal } from './goal/CageGoal';
import { makeGoalBar } from './goalbar/makeGoalBar';
import type { GoalBar } from './goalbar/GoalBar';
import { loadLate, type LateHandle } from './late/lateLoader';
import { progressOn } from './progress/progressArm';
import { ShopPurse } from './purse/ShopPurse';
import type { ScenePieces } from './sceneHosts';
import { chainOn, prizeOn, simpleOn } from './verb/verbArms';
import { Level } from './level/Level';
import { HudTruth } from './hudtruth/HudTruth';
import { LEVEL_ON } from './level/level.data';
import { Chest } from './chest/Chest';
import { attachWallBounce } from './wallbounce/attachWallBounce';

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
  /** Live views of the scene's parts (the cage, the rig, the field). */
  readonly pieces: ScenePieces;
  pay(gold: number, x: number, y: number): number;
  shout(text: string): void;
}

export class CarnivalExtras {
  readonly hidden: Hidden;
  readonly ball: Ball;
  readonly props: PropSet | null;
  readonly seam: SeamThief | null;
  /** Core loop v2's parts (docs/CARNIVAL_VERB_DESIGN.md), each behind its arm (all on for the Carnival). */
  readonly chain: ChainSplash | null;
  /** The chain's juice (`?arm=juice`): the climbing chime, the threads, the splats, the near-miss glint. */
  readonly juice: Juice | null;
  readonly prize: LauncherPrize | null;
  /** Gold buys the next launcher (with `prize`): its bar, the padlocks' gold, the purchase. */
  readonly shop: LauncherShop | null;
  /** Why you fight, in pictures: the singer's call for help, the sparks to the cage, the padlock's dots. */
  readonly goal: CageGoal;
  /** The one goal bar at the top (`goalbar/`); null with its switch off. */
  readonly goalBar: GoalBar | null;
  /** The top launcher lent at the Garden's boss (P4, `lend/`). */
  readonly lend: LendMoment;
  /** The session's level bar and its level-ups (docs/UPLIFT_2026-12-25.md package 2). */
  readonly level: Level | null;
  /** The lean HUD's coin total and level ring (`hudtruth/`). */
  readonly truth: HudTruth;
  /** One launcher a place, out of the villain's chest (docs/UPLIFT2_2026-12-25.md bet 2). */
  readonly chest: Chest | null;
  /** The pause button, top centre. */
  private readonly _pauseHud: PauseHud;
  private readonly _host: ExtrasHost;
  /** Kept simple: soak-to-find is a second game inside the game, so it sits out. */
  private readonly _simple = simpleOn();
  private readonly _scene: Phaser.Scene;
  /** The unlock moment and the loop's late parts, built when the late chunk arrives (`late/lateLoader.ts`). */
  private readonly _late: LateHandle | null;
  /** The money bag, the gold held and the price under the bar (with the shop). */
  private readonly _purse: ShopPurse | null;

  constructor(h: ExtrasHost) {
    this._scene = h.scene;
    this._host = h;
    this._pauseHud = new PauseHud(h.scene);
    attachWallBounce(h.scene, () => h.fire.host.muzzle());
    this.hidden = new Hidden(h);
    this.ball = new Ball(h);
    this.props = propsOn() ? new PropSet(h) : null;
    this.seam = seamOn() ? new SeamThief(h) : null;
    this.chain = chainOn() ? new ChainSplash(h) : null;
    this.juice = this.chain && juiceOn() ? new Juice(h) : null;
    if (this.chain) this.chain.listener = this.juice;
    h.fire.onMiss = missEnds(h.pieces, (x, y) => this.juice?.missed(x, y));
    this.prize = prizeOn() ? new LauncherPrize(h) : null;
    this.shop = this.prize ? new LauncherShop(h, this.prize) : null;
    this._purse = this.shop && this.prize ? new ShopPurse(h, this.shop, this.prize) : null;
    this.goal = new CageGoal(h.pieces);
    this.goalBar = makeGoalBar(h.pieces);
    this.lend = new LendMoment(h, this.shop);
    this.level = LEVEL_ON ? new Level(h.pieces, () => this.prize?.showing ?? false) : null;
    this.chest = this.prize ? new Chest(h, this.prize, this.shop) : null;
    this.truth = new HudTruth(h.pieces, () => h.fire.host.muzzle());
    h.fire.onLand = (x, y) => (this._simple ? undefined : this.hidden.landed(x, y));
    h.fire.onStep = (x0, y0, x1, y1, angle, size) => {
      const now = this._scene.time.now;
      this.ball.bolt(x0, y0, x1, y1, angle, size, now);
      this.props?.bolt(x0, y0, x1, y1, now);
      this.seam?.bolt(x0, y0, x1, y1);
    };
    // After the landings are wired: the late chunk's unlock moment chains onto them (`?arm=unlock:off` has no gate).
    const late = (this.prize && this.shop?.gate) || progressOn();
    this._late = late ? loadLate(h, this.prize, this.shop) : null;
  }

  /** One frame: `dtS` world seconds, `runMs` ms of play; `dtMs` real ms (the shop's bar runs on it). */
  update(dtS: number, runMs: number, v: ExtrasView = NO_VIEW, dtMs = dtS * 1000): void {
    this.hidden.setBossUp(v.bossUp);
    this.ball.setHeld(v.bossUp);
    this.props?.setHeld(v.bossUp);
    if (!this._simple) this.hidden.update(dtS, runMs);
    this.chain?.update(dtS);
    this.juice?.update(dtMs / 1000);
    this.shop?.update(dtMs, v);
    this.goal.update(dtMs, v.mode);
    this.goalBar?.update(dtMs, v.mode);
    this.lend.update(dtS * 1000, v);
    this.level?.update(dtS * 1000, v);
    this.truth.update(dtMs, v);
    // Out of the way while the stage is taken (the cage's climax, a win, a reveal).
    this._pauseHud.setVisible(
      v.mode === 'play' &&
        !v.bursting &&
        !v.finished &&
        !(this._host.pieces.cage()?.active ?? false) &&
        !(this.prize?.showing ?? false),
    );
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
    this.juice?.destroy();
    this._late?.destroy();
    this._purse?.destroy();
    this.shop?.destroy();
    this.prize?.destroy();
    this.goal.destroy();
    this.goalBar?.destroy();
    this.lend.destroy();
    this.level?.destroy();
    this.truth.destroy();
    this.chest?.destroy();
    this._pauseHud.destroy();
  }
}
