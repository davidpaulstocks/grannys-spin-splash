/**
 * Lane 0's stub for leader/: the bandleader's sad picture (when loaded) inside a baked cage outline
 * at the Concert's leader spot, three gold padlocks above it. A padlock beat hides one; the open cage
 * fades and water on it soaks the bandleader back (the happy picture). Lane 5 replaces it with the
 * painted cage, the spark, the pop, the leap and the flood (docs/FINAL_STRATEGY.md, lane 5).
 */

import type Phaser from 'phaser';

import { bandleaderFor } from '../../../entities/bandleader/bandleader.data';
import { COLOUR } from '../../../utils/colour';
import { addBaked, bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { concertLeaderSpotFor } from '../../concert/concertLeaderSpot';
import { LEADER_SOAK_S, RESTORE_DEPTH } from '../restore.data';
import type {
  Landing,
  LeaderPort,
  LeaderState,
  Point,
  Rect,
  RestoreContext,
} from '../restore.types';
import { STUB_CAGE, STUB_FADE_MS } from '../stubLook.data';

const CAGE_KEY = 'restore_stub_cage';
const LOCK_KEY = 'restore_stub_padlock';
const PADLOCKS = 3;

export class LeaderStub implements LeaderPort {
  private _soak = 0;
  private readonly _box: Rect;
  private readonly _cage: Phaser.GameObjects.Image;
  private readonly _locks: Phaser.GameObjects.Image[] = [];
  private readonly _face: Phaser.GameObjects.Image | null;

  constructor(private readonly _ctx: RestoreContext) {
    const { scene, world } = _ctx;
    const spot = concertLeaderSpotFor(world.id);
    this._box = {
      x: spot.x - spot.cageWidth / 2,
      y: spot.footY - spot.cageHeight,
      width: spot.cageWidth,
      height: spot.cageHeight,
    };
    const { x, y, width, height } = this._box;
    bakeGraphicsRect(scene, CAGE_KEY, width / 2, height / 2, (g) => {
      g.lineStyle(STUB_CAGE.outlinePx, COLOUR.ink, 1);
      const i = STUB_CAGE.inset;
      g.strokeRoundedRect(
        -width / 2 + i,
        -height / 2 + i,
        width - 2 * i,
        height - 2 * i,
        STUB_CAGE.cornerPx,
      );
    });
    bakeGraphics(scene, LOCK_KEY, STUB_CAGE.padlockR, (g) => {
      g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, STUB_CAGE.padlockR);
    });
    const leader = bandleaderFor(world.id);
    const sad = leader && scene.textures.exists(leader.sadKey) ? leader.sadKey : null;
    this._face = sad
      ? scene.add
          .image(x + width / 2, y + height, sad)
          .setOrigin(0.5, 1)
          .setDepth(RESTORE_DEPTH.leader)
      : null;
    if (this._face) this._face.setScale((height * STUB_CAGE.faceShare) / this._face.height);
    this._cage = addBaked(scene, CAGE_KEY)
      .setPosition(x + width / 2, y + height / 2)
      .setDepth(RESTORE_DEPTH.leader);
    for (let i = 0; i < PADLOCKS; i++) {
      const lx = x + width / 2 + (i - 1) * STUB_CAGE.padlockGap;
      this._locks.push(addBaked(scene, LOCK_KEY).setPosition(lx, y).setDepth(RESTORE_DEPTH.leader));
    }
  }

  get state(): LeaderState {
    return this._ctx.run.leader;
  }

  get soak(): number {
    return this._soak;
  }

  start(): void {
    // Nothing in the stub.
  }

  update(): void {
    // Nothing in the stub.
  }

  destroy(): void {
    this._cage.destroy();
    this._face?.destroy();
    for (const lock of this._locks) lock.destroy();
  }

  padlockBeat(index: number, _from: Point | null): void {
    const lock = this._locks[index];
    if (lock) this._ctx.scene.tweens.add({ targets: lock, alpha: 0, duration: STUB_FADE_MS });
  }

  openCage(): void {
    if (this._ctx.run.leader !== 'caged') return;
    this._ctx.run.leader = 'open';
    this._ctx.scene.tweens.add({
      targets: this._cage,
      alpha: STUB_CAGE.openAlpha,
      duration: STUB_FADE_MS,
    });
    this._ctx.bus.emit('cageOpen');
  }

  hop(): void {
    // Nothing in the stub.
  }

  sniffle(): void {
    // Nothing in the stub.
  }

  cageBox(): Rect {
    return this._box;
  }

  standPoint(): Point {
    return {
      x: this._box.x + this._box.width + STUB_CAGE.padlockGap,
      y: this._box.y + this._box.height,
    };
  }

  takeWater(landing: Landing, soakSeconds: number): boolean {
    const run = this._ctx.run;
    if (run.leader !== 'open' && run.leader !== 'soaking') return false;
    const b = this._box;
    const inside =
      landing.x >= b.x &&
      landing.x <= b.x + b.width &&
      landing.y >= b.y &&
      landing.y <= b.y + b.height;
    if (!inside) return false;
    run.leader = 'soaking';
    run.lastSoakAt = this._ctx.scene.time.now;
    this._soak = Math.min(1, this._soak + soakSeconds / LEADER_SOAK_S);
    if (this._soak >= 1) this._back();
    return true;
  }

  private _back(): void {
    const { run, scene, world, bus } = this._ctx;
    run.leader = 'back';
    const leader = bandleaderFor(world.id);
    if (this._face && leader && scene.textures.exists(leader.spriteKey)) {
      this._face.setTexture(leader.spriteKey);
    }
    bus.emit('leaderBack');
  }
}
