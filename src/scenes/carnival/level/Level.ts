/**
 * LEVEL on the scene (docs/UPLIFT_2026-12-25.md, package 2): feeds the session's level with the
 * player's own pops, shows the bar, and plays each level-up's moment when the stage is open (never in
 * a boss fight, a card, the cold open, the cage's finale or a win; a level earned there waits, the bar
 * full and glowing). Built by `CarnivalExtras` and stepped by it each frame; with `LEVEL_ON` false it
 * is never built.
 */

import { bigStarted, mayStart } from '../moments/busyBudget';
import { setDebugHook } from '../../../utils/debugHook';
import { heartSlots } from '../hud/hudLayout';
import { HUD } from '../hud/hud.data';
import { BOSS_LIVE_ENTRY_ON } from '../bossentry/bossEntry.data';
import { playHeld } from '../carnivalPlay';
import { activeJeopardy } from '../jeopardy/jeopardyRuntime';
import type { ScenePieces } from '../sceneHosts';
import { LEVEL_FEED, LEVEL_UP } from './level.data';
import { levelReached } from './levelFunnel';
import { LevelHud } from './LevelHud';
import { barShare, stageOpen, xpFor } from './levelRules';
import { addLevelXp, giveLevel, levelEarned, levelNow, levelXp, setLevelState } from './levelState';
import { LevelUp } from './LevelUp';
import { first10Pending } from '../first10/first10Gate';
import { levelAt } from '../first10/first10Rules';
import { badgeBlock, resetBadgeGate } from './levelBadgeGate';
import { LEVEL_LITERAL, LITERAL } from './levelLiteral.data';
import { badgeChoice } from './levelLiteralRules';
import { hudLean } from '../hud/hudLeanState';

/** What the scene shows that the level must step aside for. */
export interface LevelView {
  readonly mode: 'play' | 'results';
  readonly bossUp: boolean;
  readonly bursting: boolean;
  readonly finished: boolean;
}

export class Level {
  private readonly _hud: LevelHud;
  private readonly _up: LevelUp;
  private _shots = -1;
  private _kills = -1;
  private _ownAt = -Infinity;
  private _quietUntil = -Infinity;
  private _nextUpAt: number;
  /** World ms since this scene's level began (its own clock: the scene's may be stepped by hand). */
  private _clock = 0;
  /** The last frame's stage, for the debug read-out. */
  private _flags: Record<string, boolean> = {};
  /** When a level-up owed began waiting for a chain stamp or the banner to go (null: not waiting). */
  private _waitFrom: number | null = null;

  constructor(
    private readonly _p: ScenePieces,
    private readonly _cardUp: () => boolean,
  ) {
    this._nextUpAt = levelAt(first10Pending(_p.placeId));
    resetBadgeGate();
    this._hud = new LevelHud(_p.scene, this._slots(), levelNow());
    this._hud.onStep = (i) => _p.audio.accent('combo', Math.min(4, i + 1));
    this._up = new LevelUp(_p, this._hud);
    setDebugHook('__levelDebug', {
      state: () => ({
        xp: levelXp(),
        level: levelNow(),
        earned: levelEarned(),
        next: xpFor(levelNow() + 1),
        flags: this._flags,
        clock: Math.round(this._clock),
      }),
      give: (n: number) => addLevelXp(n),
      set: (xp: number, level: number) => setLevelState(xp, level),
      up: () => this._levelUp(this._clock, true),
    });
  }

  private _slots(): number {
    const j = activeJeopardy();
    return j ? heartSlots(j.health.hearts, j.health.max) : HUD.hearts.shown;
  }

  /** One frame: `dtMs` world ms. */
  update(dtMs: number, v: LevelView): void {
    const p = this._p;
    this._clock += dtMs;
    const now = this._clock;
    this._feed(now);
    this._up.update(dtMs);
    const flags = {
      play: v.mode === 'play',
      boss: v.bossUp || p.boss() !== null,
      card: this._cardUp() || playHeld(),
      coldOpen: p.state.coldOpenHolds,
      cage: p.cage()?.active ?? false,
      win: v.bursting || v.finished,
    };
    this._flags = flags;
    const open = stageOpen(flags);
    const owed = levelEarned() > levelNow();
    if (owed && open && now >= this._nextUpAt && mayStart('level')) {
      this._waitFrom ??= now;
      const block = LEVEL_LITERAL ? badgeBlock(p.scene) : null;
      const max = block === 'scene' ? LITERAL.sceneWaitMaxMs : LITERAL.waitMaxMs;
      const c = badgeChoice(block === null, now - this._waitFrom, max);
      if (c !== 'wait') {
        this._waitFrom = null;
        this._levelUp(now, c === 'badge');
      }
    } else this._waitFrom = null;
    const level = levelNow();
    // With the live entrance the bar stays through a boss fight (`bossentry/`); its moments still wait.
    const boss = flags.boss && !BOSS_LIVE_ENTRY_ON;
    const taken = boss || flags.coldOpen || flags.cage || flags.win;
    const hidden = hudLean() || !flags.play || taken;
    this._hud.update(
      dtMs / 1000,
      level,
      barShare(level, levelXp()),
      levelEarned() > level,
      hidden,
      this._slots(),
      owed && !open,
    );
  }

  /** Counts the player's own pops: kills within a moment of one of their throws, never an idle lure's or a wash's. */
  private _feed(now: number): void {
    const s = this._p.state;
    if (this._shots < 0 || s.ownShots < this._shots || s.kills < this._kills) {
      this._shots = s.ownShots;
      this._kills = s.kills;
      return;
    }
    if (s.ownShots > this._shots) this._ownAt = now;
    this._shots = s.ownShots;
    const got = s.kills - this._kills;
    this._kills = s.kills;
    if (got <= 0) return;
    const own = now - this._ownAt <= LEVEL_FEED.ownWindowMs;
    const lured = this._p.hits().payScale !== 1;
    if (own && !lured && now >= this._quietUntil && !this._up.washing) addLevelXp(got);
  }

  private _levelUp(now: number, badge: boolean): void {
    const level = giveLevel();
    bigStarted('level');
    this._nextUpAt = now + LEVEL_UP.gapMs;
    this._quietUntil = now + LEVEL_FEED.washQuietMs;
    this._up.play(level, badge);
    levelReached(level);
  }

  destroy(): void {
    this._up.destroy();
    this._hud.destroy();
  }
}
