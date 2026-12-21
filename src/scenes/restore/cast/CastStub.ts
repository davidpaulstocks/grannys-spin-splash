/**
 * Lane 0's stub for cast/: the place's musicians as baked sketch discs (a pale disc with a dashed
 * outline) laid out once over the wall, hidden until shown. Water within `SOAK_REACH` radii soaks
 * one; at full it turns gold and is back for good. Lane 3 replaces it with real spinners
 * (`ShowWall.layOut`, painted instruments, the faded look, the pop).
 */

import type Phaser from 'phaser';

import { wallAreaFor } from '../../../entities/world/wallBuilder';
import { COLOUR } from '../../../utils/colour';
import { addBaked, bakeGraphics } from '../../../utils/bake';
import { layoutBand } from '../../../utils/grid';
import { bandMaxPerRow, gigWallArea } from '../../game/gigLayout';
import { RESTORE_DEPTH, SOAK_REACH } from '../restore.data';
import { soakSecondsFor } from '../restoreRules';
import type { CastMember, CastPort, Landing, RestoreContext } from '../restore.types';
import { STUB_FADE_MS, STUB_SEAT } from '../stubLook.data';

const FADED_KEY = 'restore_stub_seat_faded';
const BACK_KEY = 'restore_stub_seat_back';

interface Seat {
  readonly member: CastMember;
  readonly faded: Phaser.GameObjects.Image;
  readonly back: Phaser.GameObjects.Image;
}

export class CastStub implements CastPort {
  private readonly _seats: Seat[] = [];

  constructor(private readonly _ctx: RestoreContext) {
    const { scene, world, run } = _ctx;
    const area = gigWallArea(wallAreaFor(world));
    const plan = layoutBand(
      run.musicians,
      area.x,
      area.y,
      area.width,
      area.height,
      bandMaxPerRow(run.musicians),
    );
    const cell = Math.min(area.width / plan.cols, area.height / plan.rows);
    const r = Math.min(STUB_SEAT.maxR, cell * STUB_SEAT.fill);
    bakeSeatTextures(scene);
    plan.positions.forEach((p, seat) => {
      const member: CastMember = {
        seat,
        size: 'medium',
        x: p.x,
        y: p.y,
        r,
        state: 'hidden',
        soak: 0,
      };
      const scale = r / STUB_SEAT.maxR;
      const faded = addBaked(scene, FADED_KEY)
        .setPosition(p.x, p.y)
        .setAlpha(STUB_SEAT.hiddenAlpha);
      const back = addBaked(scene, BACK_KEY).setPosition(p.x, p.y).setAlpha(0);
      for (const img of [faded, back])
        img.setScale(img.scaleX * scale).setDepth(RESTORE_DEPTH.cast);
      this._seats.push({ member, faded, back });
    });
  }

  get members(): readonly CastMember[] {
    return this._seats.map((s) => s.member);
  }

  start(): void {
    // Nothing in the stub.
  }

  update(): void {
    for (const { member, faded, back } of this._seats) {
      if (member.state === 'hidden') continue;
      back.setAlpha(member.soak);
      if (member.state === 'back') faded.setAlpha(0);
    }
  }

  destroy(): void {
    for (const s of this._seats) {
      s.faded.destroy();
      s.back.destroy();
    }
  }

  show(seats: readonly number[], fadeMs: number): void {
    const shown: number[] = [];
    for (const seat of seats) {
      const s = this._seats[seat];
      if (!s || s.member.state !== 'hidden') continue;
      s.member.state = 'faded';
      shown.push(seat);
      this._ctx.scene.tweens.add({
        targets: s.faded,
        alpha: STUB_SEAT.fadedAlpha,
        duration: fadeMs || STUB_FADE_MS,
      });
    }
    if (shown.length > 0) this._ctx.bus.emit('fadeIn', { seats: shown });
  }

  takeWater(landing: Landing, soakSeconds: number): boolean {
    const hit = this.memberAt(landing.x, landing.y);
    if (!hit) return false;
    this._soak(hit, soakSeconds);
    return true;
  }

  soakSeat(seat: number, seconds: number): void {
    const s = this._seats[seat];
    if (s) this._soak(s.member, seconds);
  }

  bringBack(seat: number): void {
    const s = this._seats[seat];
    if (!s) return;
    if (s.member.state === 'hidden') this.show([seat], 0);
    this._soak(s.member, Number.POSITIVE_INFINITY);
  }

  drain(seat: number, amount: number, floor: number): void {
    const m = this._seats[seat]?.member;
    if (m && m.state === 'back') m.soak = Math.max(floor, m.soak - amount);
  }

  backCount(): number {
    return this._seats.filter((s) => s.member.state === 'back').length;
  }

  memberAt(x: number, y: number): CastMember | null {
    for (const { member } of this._seats) {
      if (member.state !== 'faded' && member.state !== 'soaking') continue;
      if (Math.hypot(x - member.x, y - member.y) <= member.r * SOAK_REACH) return member;
    }
    return null;
  }

  private _soak(member: CastMember, seconds: number): void {
    if (member.state !== 'faded' && member.state !== 'soaking') return;
    const need = soakSecondsFor(member.size, this._ctx.run.placeIndex);
    const gained = Math.min(1 - member.soak, seconds / need);
    member.soak += gained;
    member.state = 'soaking';
    this._ctx.run.lastSoakAt = this._ctx.scene.time.now;
    this._ctx.bus.emit('soak', { member, gained });
    if (member.soak < 1) return;
    member.soak = 1;
    member.state = 'back';
    this._ctx.bus.emit('back', { member });
  }
}

/** The stub's two discs: a pale faded one with a dashed outline, and a gold one for back. */
function bakeSeatTextures(scene: Phaser.Scene): void {
  const r = STUB_SEAT.maxR;
  bakeGraphics(scene, FADED_KEY, r + STUB_SEAT.outlinePx, (g) => {
    g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, r);
    g.lineStyle(STUB_SEAT.outlinePx, COLOUR.softSlate, 1);
    const step = (Math.PI * 2) / STUB_SEAT.dashes;
    for (let i = 0; i < STUB_SEAT.dashes; i++) {
      g.beginPath();
      g.arc(0, 0, r, i * step, i * step + step / 2);
      g.strokePath();
    }
  });
  bakeGraphics(scene, BACK_KEY, r + STUB_SEAT.outlinePx, (g) => {
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, r);
    g.lineStyle(STUB_SEAT.outlinePx, COLOUR.ink, 1).strokeCircle(0, 0, r);
  });
}
