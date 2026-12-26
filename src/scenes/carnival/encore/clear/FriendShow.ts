/**
 * THE ENCORE, made clear: each friend of the line-up pops out of the band strip as its own picture (no
 * disc) in a glow of its own colour, perches a moment above its face, then dashes to each creature it
 * pops with a trail of its colour, bonks it with a star (full pay, the chain counts; the boss, when open
 * and nobody else is left, takes one capped chip), and bounces home into the strip, where its perk's badge
 * bursts. Friends start one after another; the whole show is under `FRIEND.maxMs`. Takes no input.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../../audio/AudioOrchestra';
import { BAKED_SCALE } from '../../../../utils/bake';
import { view } from '../../../../utils/view';
import { BAND_INSTRUMENT } from '../../band/band.data';
import { TOSS_NOTE, type PerkFamily } from '../../bandpower/bandpower.data';
import { familyOf } from '../../bandpower/bandPowerRules';
import { BADGE_R, FAMILY_TINT, badgeKey, bakeBandPower } from '../../bandpower/perkArt';
import type { CarnivalTarget } from '../../CarnivalTarget';
import { leaderKey } from '../../carnivalLoad';
import type { ShowHost } from '../EncoreShow';
import { NOTES } from '../encore.data';
import { bossAfterChip } from '../encoreRules';
import { poppable } from '../showParts';
import { stripFaces } from '../stripFaces';
import { FRIEND } from './encoreClear.data';
import { GLOW_R, bakeFriends, glowKey } from './friendArt';
import { badgeBurst, bonkStar } from './friendFx';
import { backOut, dealFriends, segmentAt, showMs } from './friendRules';

interface Pt {
  x: number;
  y: number;
}

interface Friend {
  readonly id: string;
  readonly family: PerkFamily;
  readonly box: Phaser.GameObjects.Container;
  readonly pic: Phaser.GameObjects.Image;
  readonly home: Pt & { size: number };
  readonly perch: Pt;
  /** Creature ids to dash to; the boss is `-1`. */
  readonly goals: number[];
  last: Pt;
  hit: number;
  trailMs: number;
  home2: boolean;
}

const BOSS_GOAL = -1;

export class FriendShow {
  private readonly _friends: Friend[];
  private readonly _size: number;
  private readonly _endMs: number;
  private _ms = 0;
  private _chipped = false;
  pops = 0;
  done = false;

  constructor(
    private readonly _h: ShowHost,
    ids: readonly string[],
    private readonly _light: boolean,
  ) {
    bakeBandPower(_h.scene);
    bakeFriends(_h.scene);
    this._size = FRIEND.px[view.portrait ? 'portrait' : 'landscape'];
    const homes = ids.map((id, i) => this._homeOf(id, i, ids.length));
    const perches = homes.map((h) => ({
      x: Math.max(view.left + this._size, h.x - FRIEND.perchIn),
      y: h.y - FRIEND.perchUp[view.portrait ? 'portrait' : 'landscape'],
    }));
    const live = _h.field.list.filter(poppable).map((c) => ({ id: c.id, x: c.x, y: c.y }));
    const dealt = dealFriends(live, perches, FRIEND.maxEach, NOTES.maxPops);
    const boss = _h.boss();
    if (boss?.vulnerable && live.length === 0) dealt[Math.floor(ids.length / 2)]?.push(BOSS_GOAL);
    this._friends = ids.map((id, i) =>
      this._make(
        id,
        homes[i] ?? { x: view.right, y: view.bottom, size: 40 },
        perches[i] ?? homes[i] ?? { x: 0, y: 0 },
        dealt[i] ?? [],
      ),
    );
    this._endMs = Math.min(
      FRIEND.maxMs,
      showMs(ids.length, Math.max(1, ...this._friends.map((f) => f.goals.length))),
    );
    _h.fx.kick(false);
    audioOrchestra.guestNote('triangle', null, NOTES.gain);
  }

  private _homeOf(id: string, i: number, n: number): Pt & { size: number } {
    const f = stripFaces()?.faceOf(id);
    if (f) return { x: f.x, y: f.y, size: Math.max(24, f.size) };
    return { x: view.right - 60, y: view.bottom - 120 - (n - 1 - i) * 70, size: 40 };
  }

  private _make(id: string, home: Pt & { size: number }, perch: Pt, goals: number[]): Friend {
    const s = this._h.scene;
    const family = familyOf(id);
    const glow = s.add
      .image(0, 0, glowKey(family))
      .setScale((BAKED_SCALE * this._size * FRIEND.glowShare) / (GLOW_R * 2));
    const key = s.textures.exists(leaderKey(id)) ? leaderKey(id) : badgeKey(family);
    const pic = s.add.image(0, 0, key);
    pic.setScale(
      key === badgeKey(family)
        ? (BAKED_SCALE * this._size * 0.45) / BADGE_R
        : this._size / Math.max(pic.width, pic.height),
    );
    const box = s.add
      .container(home.x, home.y, [glow, pic])
      .setDepth(FRIEND.depth)
      .setScale(home.size / this._size)
      .setVisible(false);
    return {
      id,
      family,
      box,
      pic,
      home,
      perch,
      goals,
      last: perch,
      hit: -1,
      trailMs: 0,
      home2: false,
    };
  }

  /** One frame (real ms: the show keeps time through a hit-stop). */
  update(dtMs: number): void {
    if (this.done) return;
    this._ms += dtMs;
    this._friends.forEach((f, i) => this._step(f, i, dtMs));
    if (this._ms >= this._endMs + 60) this._finish();
  }

  private _goal(f: Friend, k: number): Pt | null {
    const g = f.goals[k];
    if (g === undefined) return null;
    if (g === BOSS_GOAL) return this._h.boss()?.target ?? null;
    const c = this._h.field.list.find((t) => t.id === g);
    if (c && c.alive) f.last = { x: c.x, y: c.y };
    return c && c.alive ? { x: c.x, y: c.y } : f.last;
  }

  private _step(f: Friend, i: number, dtMs: number): void {
    const seg = segmentAt(this._ms, i, f.goals.length);
    const b = f.box;
    if (seg.kind === 'wait') return;
    b.setVisible(seg.kind !== 'done');
    if (seg.kind === 'out') {
      if (seg.p < 0.2 && !b.getData('out')) this._outCue(f, i);
      const e = backOut(seg.p);
      b.setPosition(lerp(f.home.x, f.perch.x, e), lerp(f.home.y, f.perch.y, e));
      b.setScale(lerp(f.home.size / this._size, 1, e)).setAngle(0);
      return;
    }
    if (seg.kind === 'dash' || seg.kind === 'bonk') {
      const from = seg.k === 0 ? f.perch : (this._goal(f, seg.k - 1) ?? f.perch);
      const to = this._goal(f, seg.k);
      if (!to) {
        // A friend with no creature: a happy spin on its perch.
        b.setPosition(f.perch.x, f.perch.y - Math.sin(seg.p * Math.PI) * 30).setAngle(seg.p * 360);
        return;
      }
      if (seg.kind === 'dash') {
        const e = seg.p * seg.p * (3 - 2 * seg.p);
        b.setPosition(lerp(from.x, to.x, e), lerp(from.y, to.y, e) - Math.sin(e * Math.PI) * 40);
        b.setAngle(e * 360).setScale(1);
        f.trailMs -= dtMs;
        if (f.trailMs <= 0 && !this._light) {
          f.trailMs = FRIEND.trailMs;
          this._h.fx.ring(b.x, b.y, 0.32, FAMILY_TINT[f.family]);
        }
        return;
      }
      if (f.hit < seg.k) {
        f.hit = seg.k;
        this._bonk(f, i, seg.k, to);
      }
      b.setPosition(to.x, to.y)
        .setAngle(0)
        .setScale(1 + 0.18 * Math.sin(seg.p * Math.PI));
      return;
    }
    if (seg.kind === 'back') {
      const from = this._goal(f, Math.max(0, f.goals.length - 1)) ?? f.perch;
      const e = seg.p * seg.p;
      b.setPosition(
        lerp(from.x, f.home.x, e),
        lerp(from.y, f.home.y, e) - Math.sin(seg.p * Math.PI) * 60,
      );
      b.setScale(lerp(1, f.home.size / this._size, e)).setAngle(0);
      return;
    }
    if (!f.home2) {
      f.home2 = true;
      b.setVisible(false);
      this._homeCue(f);
    }
  }

  private _outCue(f: Friend, i: number): void {
    f.box.setData('out', true);
    const icon = BAND_INSTRUMENT[f.id];
    const n = icon ? TOSS_NOTE[icon] : undefined;
    if (n) audioOrchestra.guestNote(n.id, n.pitched ? i % 3 : null, NOTES.gain);
    this._h.fx.ring(f.home.x, f.home.y, 1.2, FAMILY_TINT[f.family]);
  }

  private _bonk(f: Friend, i: number, k: number, at: Pt): void {
    bonkStar(this._h.scene, at);
    this._h.fx.ring(at.x, at.y, 1.1, FAMILY_TINT[f.family]);
    const icon = BAND_INSTRUMENT[f.id];
    const n = icon ? TOSS_NOTE[icon] : undefined;
    if (n) audioOrchestra.guestNote(n.id, n.pitched ? (i + k + 1) % 3 : null, NOTES.gain);
    const g = f.goals[k];
    if (g === BOSS_GOAL) return this._chip();
    const c = this._h.field.list.find((t) => t.id === g);
    if (c && poppable(c) && this.pops < NOTES.maxPops) this._pop(c, at, f);
  }

  private _pop(c: CarnivalTarget, from: Pt, f: Friend): void {
    const dx = c.x - f.perch.x || 0.01;
    const dy = c.y - f.perch.y;
    const len = Math.hypot(dx, dy) || 1;
    c.hp = Math.min(c.hp, 0.01);
    this._h.hits.hitTarget(
      c,
      c.hitRadius * 0.4,
      from.x,
      from.y,
      dx / len,
      dy / len,
      false,
      NOTES.impact,
    );
    if (c.state !== 'live') this.pops++;
  }

  private _chip(): void {
    const boss = this._h.boss();
    if (!boss || this._chipped || !boss.vulnerable) return;
    this._chipped = true;
    boss.hp = bossAfterChip(boss.hp, boss.maxHp);
    this._h.fx.splash(boss.target.x, boss.target.y, 14, 1.4);
  }

  private _homeCue(f: Friend): void {
    stripFaces()?.hop(f.id, 1.35);
    badgeBurst(this._h.scene, f.home, f.family);
    this._h.fx.ring(f.home.x, f.home.y, 1.4, FAMILY_TINT[f.family]);
  }

  private _finish(): void {
    for (const f of this._friends) if (!f.home2) this._homeCue(f);
    this.done = true;
    this.destroy();
  }

  destroy(): void {
    for (const f of this._friends) f.box.destroy();
    this._friends.length = 0;
  }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
