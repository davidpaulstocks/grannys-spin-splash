import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { CREATURES, creaturePath } from '../../src/r3d/creatures/cast.data';
import { isVillain, readKey } from '../../src/r3d/creatures/pictures';
import { BOSS_CLIPS, BOSS_RIGS, type BossRigId } from '../../src/r3d/rigged/boss/boss3d.data';
import {
  BOSS_START,
  stepBoss,
  type BossIn,
  type BossState,
} from '../../src/r3d/rigged/boss/bossClips';
import { glowing } from '../../src/r3d/rigged/boss/BossBody';
import { bossOfRig, bossRigOf, readBossPicture } from '../../src/r3d/rigged/boss/bossRig';
import {
  bodySays,
  carriesOwn,
  loadLeft,
  dazes,
  isWorn,
  onHead,
  showsDaze,
  wearsOwnDaze,
  struck,
  wasStruck,
  stillTaunts,
  taunts,
} from '../../src/r3d/rigged/boss/bossSeam';
import { RIG_KINDS } from '../../src/r3d/rigged/rigArt.data';
import { RIGGED_KINDS, RIG_IDS, RIG_PATH } from '../../src/r3d/rigged/rigged.data';
import { VILLAINS } from '../../src/scenes/carnival/bosses/villains.data';

const IDS = Object.keys(BOSS_RIGS) as BossRigId[];
const T = BOSS_RIGS.rivet;
const calm: BossIn = { pose: 'idle', squash: 0, speed: 0, laughing: false, worn: false };
/** Plays `s` seconds of `i` at 60 frames a second. */
const run = (s: BossState, i: BossIn, secs: number): { state: BossState; clips: string[] } => {
  const clips: string[] = [];
  for (let t = 0; t < secs; t += 1 / 60) {
    s = stepBoss(s, i, 1 / 60, T).state;
    if (clips.at(-1) !== s.clip) clips.push(s.clip);
  }
  return { state: s, clips };
};

describe.each(IDS)('the villain %s', (id) => {
  const row = BOSS_RIGS[id];
  it('has a skeleton file, a place and a row in every table', () => {
    const file = resolve('public', RIG_PATH(row.rig));
    expect(existsSync(file)).toBe(true);
    expect(statSync(file).size).toBeLessThanOrEqual(128 * 1024);
    expect(creaturePath(id)).toBe(RIG_PATH(row.rig));
    expect(RIG_IDS).toContain(row.rig);
    expect(RIGGED_KINDS[id]?.rig).toBe(row.rig);
    expect(RIG_KINDS[row.rig]).toBe(CREATURES[id]);
    expect(bossRigOf(row.place, true)).toBe(id);
    expect(bossRigOf(row.place, false)).toBeNull();
    expect(bossOfRig(row.rig)).toBe(row);
    expect(isVillain(id)).toBe(true);
  });

  it('stands in for every painted pose the fight puts him in', () => {
    for (const [pose, face] of [
      ['idle', 'ok'],
      ['windup', 'wind'],
      ['hurt', 'hit'],
      ['defeated', 'sad'],
    ] as const)
      expect(readKey(`visitor_${id}_${pose}`)).toEqual({ id, face, gold: false });
  });

  it('has his head where the weak spot is', () => {
    const def = Object.values(VILLAINS).find((v) => JSON.stringify(v).includes(`${id}_idle`));
    // Both heads were modelled round picture pixel (128, 77) of 256: 0.2 of his size over his middle.
    expect(def && JSON.stringify(def)).toContain('"y":-0.2');
  });
});

describe('a villain by his picture', () => {
  it('is read from the name before the last underscore', () => {
    expect(readBossPicture('chef_windup')).toEqual({ id: 'chef', pose: 'windup' });
    expect(readBossPicture('crow_bar_idle')).toBeNull();
    expect(readBossPicture('chef')).toBeNull();
    expect(bossOfRig('crowling')).toBeNull();
  });
});

describe('the clips of a villain', () => {
  it('stands, and walks when he crosses the screen', () => {
    expect(run(BOSS_START, calm, 0.2).clips).toEqual(['idle']);
    expect(run(BOSS_START, { ...calm, speed: 200 }, 0.2).clips).toEqual(['walk']);
  });

  it('winds up through the blinking warning, then throws, then stands', () => {
    let s = BOSS_START;
    const clips: string[] = [];
    for (let ms = 0; ms < 650; ms += 1000 / 60) {
      const pose = Math.floor(ms / 90) % 2 === 0 ? 'windup' : 'idle';
      s = stepBoss(s, { ...calm, pose }, 1 / 60, T).state;
      if (clips.at(-1) !== s.clip) clips.push(s.clip);
    }
    expect(clips).toEqual(['wind']);
    const after = run(s, calm, 2);
    expect(after.clips).toEqual(['wind', 'throw', 'idle']);
  });

  it('starts the throw part-way in, so the hand is empty when the missile leaves', () => {
    const wound = run(BOSS_START, { ...calm, pose: 'windup' }, 0.5).state;
    let s = wound;
    for (let i = 0; i < 20; i++) {
      const r = stepBoss(s, calm, 1 / 60, T);
      s = r.state;
      if (r.started) {
        expect(s.clip).toBe('throw');
        expect(r.from).toBe(T.throwFrom);
        return;
      }
    }
    throw new Error('never threw');
  });

  it('reels from a hit, once a hit, and starts over for the next', () => {
    const a = stepBoss(BOSS_START, { ...calm, squash: 1 }, 1 / 60, T);
    expect(a.state.clip).toBe('hit');
    expect(stepBoss(a.state, { ...calm, squash: 0.9 }, 1 / 60, T).started).toBe(false);
    const rested = stepBoss(a.state, calm, 1 / 60, T).state;
    const b = stepBoss(rested, { ...calm, squash: 1 }, 1 / 60, T);
    expect([b.started, b.again]).toEqual([true, true]);
  });

  it('is only jolted out of a wind-up, and still throws', () => {
    const wind = { ...calm, pose: 'windup' };
    let s = run(BOSS_START, wind, 0.3).state;
    s = stepBoss(s, { ...calm, pose: 'hurt', squash: 1 }, 1 / 60, T).state;
    expect(s.clip).toBe('hit');
    const back = run(s, { ...calm, pose: 'hurt' }, BOSS_CLIPS.hitWindS + 0.05);
    expect(back.clips).toContain('throw');
  });

  it('is not stopped in the middle of a throw', () => {
    const s: BossState = { ...BOSS_START, clip: 'throw', ageS: 0.2 };
    expect(stepBoss(s, { ...calm, squash: 1 }, 1 / 60, T).state.clip).toBe('throw');
    // Once it has left his hand, a hit makes him reel.
    const gone: BossState = { ...s, ageS: T.goneS };
    expect(stepBoss(gone, { ...calm, squash: 1 }, 1 / 60, T).state.clip).toBe('hit');
  });

  it('is woozy when he is nearly beaten, laughs when he taunts, and drops when he is beaten', () => {
    expect(run(BOSS_START, { ...calm, pose: 'hurt' }, 0.1).clips).toEqual(['dizzy']);
    expect(run(BOSS_START, { ...calm, laughing: true }, 0.1).clips).toEqual(['gloat']);
    // From the finish line on he is out on his feet whatever else he would do between attacks, but still throws.
    expect(run(BOSS_START, { ...calm, worn: true, laughing: true }, 0.1).clips).toEqual(['dizzy']);
    expect(run(BOSS_START, { ...calm, worn: true, pose: 'windup' }, 0.1).clips).toEqual(['wind']);
    expect(run(BOSS_START, { ...calm, pose: 'defeated', squash: 1 }, 0.1).clips).toEqual([
      'defeat',
    ]);
  });
});

describe('what the fight and the body tell each other', () => {
  it('laughs for as long as it was told', () => {
    const who = {};
    expect(stillTaunts(who, 16)).toBe(false);
    expect(taunts(who, 40)).toBe(40);
    expect([stillTaunts(who, 25), stillTaunts(who, 25), stillTaunts(who, 25)]).toEqual([
      true,
      true,
      false,
    ]);
  });

  it('shows its own missile only while the model holds it, so a painted villain keeps the picture', () => {
    const who = {};
    expect(carriesOwn(who, 300, 1000)).toBe(false);
    bodySays(who, { carries: true, dazed: true, head: { x: 0, y: 0 } }, 1000);
    expect(carriesOwn(who, 200, 1016)).toBe(true);
    expect(loadLeft(who)).toBe(200);
    expect(showsDaze(who, 1016)).toBe(true);
    expect(showsDaze({}, 1016)).toBe(false);
    expect(wearsOwnDaze(who, 1016)).toBe(true);
    expect(wearsOwnDaze({}, 1016)).toBe(false);
    bodySays(who, { carries: false, dazed: false, head: { x: 0, y: 0 } }, 1032);
    expect(carriesOwn(who, 200, 1040)).toBe(false);
  });

  it('puts the weak spot on his head while his body is drawn, and back when the stage gives it up', () => {
    const who = { x: 600, y: 200 };
    const w = { x: 600, y: 120, r: 50 };
    expect(onHead(who, w, 1000)).toBe(w);
    bodySays(who, { carries: true, dazed: true, head: { x: -30, y: -60 } }, 1000);
    expect(onHead(who, w, 1016)).toEqual({ x: 570, y: 140, r: 50 });
    expect(onHead(who, w, 1300)).toBe(w);
    expect(carriesOwn(who, 200, 1300)).toBe(false);
  });

  it('is told he is nearly beaten, and says when his body shows it, so no cue is laid over him', () => {
    const who = {};
    expect(isWorn(who, 1000)).toBe(false);
    expect(dazes(who, 1000)).toBe(false);
    expect(isWorn(who, 1016)).toBe(true);
    bodySays(who, { carries: false, dazed: true, head: { x: 0, y: 0 } }, 1016);
    expect(dazes(who, 1032)).toBe(true);
    expect(isWorn(who, 2000)).toBe(false);
  });

  it('hears of each splash once', () => {
    const who = {};
    expect(wasStruck(who)).toBe(false);
    struck(who);
    expect(wasStruck(who)).toBe(true);
    expect(wasStruck(who)).toBe(false);
  });

  it('glows only at the end of the wind-up, and leaves gold and the white flash alone', () => {
    expect(glowing([1, 1, 1], 900, 0.03)).toEqual([1, 1, 1]);
    expect(glowing([1, 1, 1], 100, 0.03)[0]).toBeGreaterThan(1);
    expect(glowing([9, 9, 9], 100, 0.03)).toEqual([9, 9, 9]);
    expect(glowing([-1, 0, 0], 100, 0.03)).toEqual([-1, 0, 0]);
  });
});
