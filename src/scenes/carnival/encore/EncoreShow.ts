/**
 * One Encore, about 2.5 s: the line-up's faces burst out of the band strip to the bottom of the screen,
 * big and facing the camera on a sunburst; each in turn plays its instrument and throws a fan of notes in
 * its family's colour that sweep over the field and pop what they touch (full pay, the chain counts; never
 * the boss's shield, never a singer, at most `NOTES.maxPops`); the boss, if he is open, takes one capped
 * chip. A flash and a kick as it starts. Nothing here takes input: the player throws all the while.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { BAND_INSTRUMENT } from '../band/band.data';
import { TOSS_NOTE, type PerkFamily } from '../bandpower/bandpower.data';
import { familyOf } from '../bandpower/bandPowerRules';
import { FAMILY_TINT, BADGE_R, badgeKey, bakeBandPower } from '../bandpower/perkArt';
import type { CarnivalBoss } from '../CarnivalBoss';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalHits } from '../CarnivalHits';
import type { CarnivalTarget } from '../CarnivalTarget';
import { leaderKey } from '../carnivalLoad';
import type { TargetField } from '../TargetField';
import { NOTES, SHOW } from './encore.data';
import { BURST, BURST_R, NOTE_R, noteKey } from './encoreArt';
import { bossAfterChip, dealShots, notesEach, showSpots, type Shot } from './encoreRules';
import { flyHome, poppable } from './showParts';
import { stripFaces } from './stripFaces';

export interface ShowHost {
  readonly scene: Phaser.Scene;
  readonly field: TargetField;
  readonly hits: CarnivalHits;
  readonly fx: CarnivalFx;
  boss(): CarnivalBoss | null;
}

interface Face {
  readonly id: string;
  readonly family: PerkFamily;
  readonly box: Phaser.GameObjects.Container;
  readonly spot: { x: number; y: number; size: number };
  played: boolean;
}

interface Note {
  readonly img: Phaser.GameObjects.Image;
  readonly shot: Shot;
  readonly from: { x: number; y: number };
  target: CarnivalTarget | null;
  last: { x: number; y: number };
  ms: number;
}

const FREE_REACH = 980;

export class EncoreShow {
  private readonly _faces: Face[];
  private readonly _notes: Note[] = [];
  private _shots: Shot[] = [];
  private _ms = 0;
  private _chipped = false;
  /** Creatures the Encore popped (not the player's: they do not charge the meter). */
  pops = 0;
  done = false;

  constructor(
    private readonly _h: ShowHost,
    ids: readonly string[],
    private readonly _light: boolean,
  ) {
    bakeBandPower(_h.scene);
    const spots = showSpots(ids.length, view);
    this._faces = ids.map((id, i) =>
      this._face(id, spots[i] ?? { x: view.centreX, y: view.bottom, size: 150 }, i),
    );
    if (!_light) _h.scene.cameras.main.flash(170, 255, 236, 170);
    _h.fx.kick(true);
    audioOrchestra.guestNote('triangle', null, NOTES.gain);
  }

  private _face(id: string, spot: { x: number; y: number; size: number }, i: number): Face {
    const s = this._h.scene;
    const family = familyOf(id);
    const disc = s.add
      .image(0, 0, BURST)
      .setScale((BAKED_SCALE * spot.size * SHOW.discShare) / (BURST_R * 2));
    const key = s.textures.exists(leaderKey(id)) ? leaderKey(id) : badgeKey(family);
    const pic = s.add.image(0, 0, key);
    const fit =
      key === badgeKey(family)
        ? (BAKED_SCALE * spot.size * 0.4) / BADGE_R
        : spot.size / Math.max(pic.width, pic.height);
    pic.setScale(fit);
    const from = stripFaces()?.faceOf(id) ?? { x: spot.x, y: view.bottom + spot.size, size: 40 };
    const box = s.add
      .container(from.x, from.y, [disc, pic])
      .setDepth(SHOW.depth)
      .setScale(from.size / spot.size);
    s.tweens.add({
      targets: box,
      x: spot.x,
      y: spot.y,
      scale: 1,
      delay: i * SHOW.staggerMs,
      duration: SHOW.outMs,
      ease: 'Back.Out',
    });
    return { id, family, box, spot, played: false };
  }

  /** One frame of the show (real ms: the Encore keeps time through a hit-stop). */
  update(dtMs: number): void {
    if (this.done) return;
    this._ms += dtMs;
    const t = this._ms;
    if (this._shots.length === 0 && t >= SHOW.playAtMs) this._deal();
    this._faces.forEach((f, i) => {
      const disc = f.box.list[0] as Phaser.GameObjects.Image;
      disc.setAngle(disc.angle + dtMs * 0.05);
      const playAt = SHOW.playAtMs + i * SHOW.playStaggerMs;
      if (!f.played && t >= playAt) this._play(f, i);
      // The shots leave one after another while it plays.
      const mine = this._shots.filter((s) => s.m === i);
      const due = Math.min(mine.length, Math.floor((t - playAt) / SHOW.shotGapMs) + 1);
      const sent = this._notes.filter((n) => n.shot.m === i).length + this._spentOf(i);
      for (let k = sent; f.played && k < due; k++) {
        const shot = mine[k];
        if (shot) this._launch(f, shot);
      }
    });
    this._fly(dtMs);
    if (t >= SHOW.backAtMs && !this._faces[0]?.box.getData('back')) this._back();
    if (t >= SHOW.endMs && this._notes.length === 0) this._finish();
  }

  private readonly _spent: number[] = [];
  private _spentOf(i: number): number {
    return this._spent[i] ?? 0;
  }

  private _deal(): void {
    const live = this._h.field.list.filter(poppable);
    this._shots = dealShots(
      live.map((c) => ({ id: c.id, x: c.x, y: c.y })),
      this._faces.map((f) => f.spot.x),
      notesEach(this._faces.length, this._light),
    );
  }

  private _play(f: Face, i: number): void {
    f.played = true;
    const s = this._h.scene;
    s.tweens.add({ targets: f.box, scale: 1.14, duration: 110, yoyo: true, ease: 'Quad.Out' });
    this._h.fx.ring(f.spot.x, f.spot.y, 1.6, FAMILY_TINT[f.family]);
    const icon = BAND_INSTRUMENT[f.id];
    const n = icon ? TOSS_NOTE[icon] : undefined;
    if (!n) return;
    for (let k = 0; k < 3; k++)
      s.time.delayedCall(k * 120, () =>
        audioOrchestra.guestNote(n.id, n.pitched ? (i + k) % 3 : null, NOTES.gain),
      );
  }

  private _launch(f: Face, shot: Shot): void {
    const s = this._h.scene;
    let target =
      shot.target === null ? null : (this._h.field.list.find((c) => c.id === shot.target) ?? null);
    const boss = this._h.boss();
    // The middle face's first note goes to the boss when he is open (one chip an Encore).
    if (
      boss &&
      boss.vulnerable &&
      !this._chipped &&
      shot.m === Math.floor(this._faces.length / 2) &&
      !target
    )
      target = boss.target;
    const from = { x: f.spot.x, y: f.spot.y - f.spot.size * 0.3 };
    const img = s.add
      .image(from.x, from.y, noteKey(f.family))
      .setDepth(SHOW.depth + 1)
      .setScale((BAKED_SCALE * NOTES.px) / (NOTE_R * 2));
    const last = target
      ? { x: target.x, y: target.y }
      : {
          x: from.x + Math.cos(shot.angle) * FREE_REACH,
          y: from.y + Math.sin(shot.angle) * FREE_REACH,
        };
    this._notes.push({ img, shot, from, target, last, ms: 0 });
  }

  private _fly(dtMs: number): void {
    for (let k = this._notes.length - 1; k >= 0; k--) {
      const n = this._notes[k];
      if (!n) continue;
      n.ms += dtMs;
      if (n.target && n.target.state === 'live') n.last = { x: n.target.x, y: n.target.y };
      const p = Math.min(1, n.ms / SHOW.flightMs);
      // A sweep: the arc bows out to the side the fan leans, then onto the creature.
      const lean = Math.cos(n.shot.angle);
      const cx = (n.from.x + n.last.x) / 2 + lean * SHOW.arcPx;
      const cy = Math.min(n.from.y, n.last.y) - SHOW.arcPx;
      const u = 1 - p;
      const x = u * u * n.from.x + 2 * u * p * cx + p * p * n.last.x;
      const y = u * u * n.from.y + 2 * u * p * cy + p * p * n.last.y;
      const dx = x - n.img.x;
      const dy = y - n.img.y;
      n.img.setPosition(x, y).setAngle(Math.sin(n.ms / 60) * 18);
      if (!this._light && Math.floor(n.ms / 55) !== Math.floor((n.ms - dtMs) / 55))
        this._h.fx.trail(x, y);
      this._touch(x, y, dx, dy, n.shot.m);
      const off = x < view.left - 60 || x > view.right + 60 || y < view.top - 60;
      if (p < 1 && !off) continue;
      if (p >= 1 && n.target) this._arrive(n, dx, dy);
      n.img.destroy();
      this._spent[n.shot.m] = this._spentOf(n.shot.m) + 1;
      this._notes.splice(k, 1);
    }
  }

  /** A note pops any creature it passes. */
  private _touch(x: number, y: number, dx: number, dy: number, m: number): void {
    if (this.pops >= NOTES.maxPops) return;
    for (const c of this._h.field.list) {
      if (!poppable(c)) continue;
      if (Math.hypot(c.x - x, c.y - y) > c.hitRadius + NOTES.touchPx) continue;
      this._pop(c, dx, dy, m);
      if (this.pops >= NOTES.maxPops) return;
    }
  }

  private _arrive(n: Note, dx: number, dy: number): void {
    const t = n.target;
    if (!t) return;
    const boss = this._h.boss();
    if (boss && t === boss.target) {
      if (this._chipped || !boss.vulnerable) return;
      this._chipped = true;
      boss.hp = bossAfterChip(boss.hp, boss.maxHp);
      this._h.fx.ring(t.x, t.y, 2.2, FAMILY_TINT[this._faces[n.shot.m]?.family ?? 'keys']);
      this._h.fx.splash(t.x, t.y, 14, 1.4);
      return;
    }
    if (poppable(t) && this.pops < NOTES.maxPops) this._pop(t, dx, dy, n.shot.m);
  }

  private _pop(c: CarnivalTarget, dx: number, dy: number, m: number): void {
    const len = Math.hypot(dx, dy) || 1;
    // A note always bursts what it touches: the creature is left one splash from popping.
    c.hp = Math.min(c.hp, 0.01);
    this._h.hits.hitTarget(
      c,
      c.hitRadius * 0.55,
      c.x,
      c.y,
      dx / len,
      dy / len,
      false,
      NOTES.impact,
    );
    if (c.state !== 'live') this.pops++;
    this._h.fx.ring(c.x, c.y, 1, FAMILY_TINT[this._faces[m]?.family ?? 'keys']);
  }

  /** The faces fly home into the strip. */
  private _back(): void {
    this._faces.forEach((f, i) => flyHome(this._h.scene, f.box, f.id, f.spot, i));
  }

  private _finish(): void {
    this.done = true;
    this.destroy();
  }

  destroy(): void {
    for (const f of this._faces) {
      this._h.scene.tweens.killTweensOf(f.box);
      f.box.destroy();
    }
    for (const n of this._notes) n.img.destroy();
    this._faces.length = 0;
    this._notes.length = 0;
  }
}
