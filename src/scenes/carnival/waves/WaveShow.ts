/**
 * What a wave looks like as a little show (the director only says what to throw): the wave's number
 * and its creatures slide in (intro), a row of pictures fills gold as they are splashed (meter), the
 * wave ends with a stamp, stars and coins and a poof of what is left (clear), a breather, and a
 * silhouette of the next wave's creatures sliding in (tease). Wordless but for the banner's number.
 */

import { gearSafe } from '../../../slowgear/slowGear';
import { waveBreak } from '../../../slowfight/paintFall';
import { view } from '../../../utils/view';
import { carnivalWave } from '../../../systems/funnelCarnival';
import type { CarnivalTarget } from '../CarnivalTarget';
import type { ScenePieces } from '../sceneHosts';
import type { DirectorOut, WaveDirector } from '../waveDirector';
import { sendBandOff } from './bandOff';
import { rewardOn } from '../reward/rewardSwitch';
import { usherFormations } from './formations';
import { tickWaveFlow } from './tickWaveFlow';
import { BossShadow } from './BossShadow';
import { INTRO_SHOW_MS, IconRow } from './IconRow';
import { WaveMeter } from './WaveMeter';
import { WaveStamp } from './WaveStamp';
import { WaveWash } from './WaveWash';
import { FillFlock } from './fillFlock';
import { waveLayout } from './waveLayout';
import { paceFor } from './placePace';
import { chainHeld, clearGold, clearStars, clearWord } from './waveRules';
import { simpleOn } from '../verb/verbArms';
import { formatCount } from '../../../utils/formatCount';

const CLEAR_SHOUT_MS = 1300;
const SPLASH_DROPS = 8;
const GOLD = '#FFC93C';
const CLOUD = '#F5F2E8';

export class WaveShow {
  private readonly _row: IconRow;
  private readonly _meter: WaveMeter;
  private readonly _stamp: WaveStamp;
  private readonly _shadow: BossShadow;
  private readonly _wash: WaveWash;
  private readonly _flock: FillFlock;
  /** Targets thrown this wave: false while open, true once splashed. */
  private readonly _tracked = new Map<CarnivalTarget, boolean>();
  private _hit = 0;
  private _escaped = 0;
  private _introMs = Infinity;

  constructor(
    private readonly _p: ScenePieces,
    readonly director: WaveDirector,
  ) {
    this._row = new IconRow(_p.scene);
    this._meter = new WaveMeter(_p.scene, view);
    this._stamp = new WaveStamp(_p.scene);
    this._shadow = new BossShadow(_p.scene, view, _p.placeId);
    this._wash = new WaveWash(_p);
    this._flock = new FillFlock(_p);
  }

  /** One frame, after the director's step (`dtMs` is world time). */
  frame(out: DirectorOut, dtMs: number): void {
    if (out.newWave !== null) {
      carnivalWave(out.newWave);
      gearSafe(); // a safe moment: a slow phone's waiting gear is engaged
      waveBreak(this._p.scene, this._p.placeId);
    }
    this._wash.update(dtMs);
    this._flock.frame(this.director, dtMs);
    usherFormations(this._p.field(), dtMs / 1000);
    tickWaveFlow(this._p.scene, this._p.field(), dtMs);
    const st = this.director.stage;
    for (const ev of out.events ?? []) {
      if (ev === 'intro') this._intro();
      else if (ev === 'clear') this._clear(out.clearReason);
      else if (ev === 'tease') this._tease();
      else if (ev === 'calm') {
        this._calm();
        waveBreak(this._p.scene, this._p.placeId); // the last break before the boss
      } else if (ev === 'boss') this._shadow.end();
    }
    if (chainHeld(this.director.phase, st.phase, this._p.boss()?.state))
      this._p.combo.hold(this._p.scene.game.loop.delta);
    if (this.director.phase !== 'waves') {
      this._meter.show(false);
      if (this.director.phase === 'calm') this._poofAll();
      return;
    }
    if (st.phase === 'run' || st.phase === 'intro') this._track(st.quota);
    this._introMs += dtMs;
    if (this._introMs >= INTRO_SHOW_MS && this._row.up && st.phase !== 'tease') {
      this._row.fadeOut();
      this._introMs = -Infinity;
    }
    this._meter.show(!simpleOn() && (st.phase === 'run' || st.phase === 'intro'));
  }

  /** Where the wave stands (for the debug read-out). */
  get progress(): { hit: number; escaped: number } {
    return { hit: this._hit, escaped: this._escaped };
  }

  private _lay(): ReturnType<typeof waveLayout> {
    return waveLayout(view);
  }

  private _intro(): void {
    const st = this.director.stage;
    const p = this._p;
    this._tracked.clear();
    this._hit = 0;
    this._escaped = 0;
    this._introMs = 0;
    if (!st.next && paceFor(p.placeId).shadowLooms) this._shadow.foreshadow();
    // Kept simple: no number, no row of pictures; the creatures arriving are the announcement.
    if (simpleOn()) return;
    p.hud().shout(`WAVE ${st.inRound}`, st.theme.colour, INTRO_SHOW_MS);
    p.audio.accent('powerup');
    if (this._row.up && this._row.theme === st.theme) this._row.reveal();
    else this._row.slideIn(st.theme, this._lay(), view.centreX, view.right, false);
    this._meter.start(st.theme, st.quota);
    this._meter.set(0, 0);
  }

  /** Counts what this wave threw: splashed things fill the row from the left, escapes fade it from the right. */
  private _track(quota: number): void {
    const field = this._p.field();
    for (const t of field.list)
      if (!this._tracked.has(t) && !t.isBoss && t.def.kind !== 'singer')
        this._tracked.set(t, false);
    for (const [t, done] of this._tracked) {
      if (!done && t.state !== 'live') {
        this._hit++;
        this._tracked.set(t, true);
      } else if (!t.alive) {
        if (!done) this._escaped++;
        this._tracked.delete(t);
      }
    }
    this._meter.grow(quota);
    this._meter.set(
      Math.min(this._hit, quota),
      Math.min(this._escaped, Math.max(0, quota - this._hit)),
    );
  }

  private _clear(reason: DirectorOut['clearReason']): void {
    const st = this.director.stage;
    const p = this._p;
    const lay = this._lay();
    this._track(st.quota);
    const hit = Math.min(this._hit, st.quota);
    const stars = clearStars(hit, this._escaped, st.quota);
    const gold = clearGold(st.inRound, stars);
    this._meter.clear();
    this._tracked.clear();
    this._row.clear();
    p.state.wavesCleared = Math.max(p.state.wavesCleared, st.inRound);
    // The wave ends clean: what is left is washed away and paid, so the next one starts afresh.
    this._wash.start();
    const word = clearWord(reason, hit);
    // The one word of the waves: it is about what the player just did.
    if (rewardOn() && word.earned) p.hud().shout(word.text, GOLD, CLEAR_SHOUT_MS);
    // Kept simple: no stamp, stars or bonus.
    if (simpleOn()) return;
    p.hud().shout(word.text, word.earned ? GOLD : CLOUD, CLEAR_SHOUT_MS);
    // A wave the clock ended with nothing splashed is not a clear: no stamp, no stars, no coins.
    if (!word.earned) return;
    this._stamp.play(lay, stars);
    const paid = p.hits().pay(gold, lay.stampX, lay.stampY);
    p.fx().float(lay.stampX, lay.stampY + lay.stampR + 18, `+${formatCount(paid, 6)}`, GOLD, true);
    if (stars === 3) p.fx().confetti(lay.stampX, lay.stampY, 26);
    p.fx().kick(false);
    p.audio.accent('cheer');
  }

  /** Whatever is left on the wall goes in a poof (not the boss, not the band). */
  private _poofAll(): void {
    const p = this._p;
    for (const t of p.field().list) {
      if (t.isBoss || t.def.kind === 'singer') continue;
      p.fx().splash(t.x, t.y, SPLASH_DROPS, 0.8);
      p.fx().ring(t.x, t.y, 0.8);
      t.alive = false;
    }
  }

  /** The last wave is done: the wall goes dark and quiet, the ground rumbles, the boss's shadow looms. */
  private _calm(): void {
    this._row.clear();
    this._meter.clear();
    this._tracked.clear();
    // The stage is cleared for the villain: the band slips away before his shadow looms.
    sendBandOff(this._p.field());
    this._shadow.begin();
  }

  private _tease(): void {
    const next = this.director.stage.next;
    if (next && !simpleOn()) this._row.slideIn(next, this._lay(), view.centreX, view.right, true);
    // Held until the intro begins (which resets the clock): the row is kept for it, not faded early.
    this._introMs = -Infinity;
  }
}
