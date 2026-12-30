import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { BOSS_CLIP, BOSS_RIG_B } from '../../src/r3d/bossrig/bossB.data';
import { boss3dBOn, readBoss } from '../../src/r3d/bossrig/bossB';
import { bossPose, driveOf, stepBoss, type BossDrive } from '../../src/r3d/bossrig/bossClips';
import { isLaughing, laughLeft, setWinding } from '../../src/r3d/bossrig/bossSeam';
import { START, stepClip, type ClipState } from '../../src/r3d/rigged/clipRules';
import type { PoseIn } from '../../src/r3d/rigged/rigPose';
import { VILLAINS } from '../../src/scenes/carnival/bosses/villains.data';

const DT = 1 / 60;
const run = (s: ClipState, b: BossDrive, seconds: number, squash = 0): ClipState => {
  let out = s;
  for (let t = 0; t < seconds; t += DT) out = stepBoss(out, b, squash, DT).state;
  return out;
};
const calm: BossDrive = { face: 'ok', taunting: false };

describe('whose body it is', () => {
  it('reads the two villains by their pictures, and nobody else', () => {
    expect(readBoss('visitor_jack_windup')).toEqual({
      spec: { rig: 'jack_rig', motion: 'ground' },
      face: 'wind',
    });
    expect(readBoss('visitor_grimm_defeated')?.face).toBe('sad');
    for (const k of [
      'visitor_crow_bar_idle',
      'visitor_jack',
      'visitor_jack_box',
      'visitor_constructor_idle',
      'jack_idle',
    ])
      expect(readBoss(k)).toBeNull();
  });
  it('knows every painted pose of both', () => {
    for (const place of ['toyshop', 'funfair', 'disco']) {
      const poses = Object.values(
        VILLAINS.find((v) => v.placeId === place)?.poses ?? {},
      ) as string[];
      expect(poses.length).toBeGreaterThan(3);
      for (const pose of poses) expect(readBoss(`visitor_${pose}`), pose).not.toBeNull();
    }
  });
  it('is switched off by either test link, only where test links work', () => {
    expect(boss3dBOn('', true)).toBe(true);
    expect(boss3dBOn('?boss3d=0', true)).toBe(false);
    expect(boss3dBOn('?boss3dB=0', true)).toBe(false);
    expect(boss3dBOn('?boss3d=0', false)).toBe(true);
  });
});

describe('what he plays', () => {
  it('winds up, holds it, then throws once and goes back to menacing', () => {
    let s = run(START, { ...calm, face: 'wind' }, 1.5);
    expect(s.clip).toBe('attack');
    s = stepBoss(s, calm, 0, DT).state;
    expect(s.clip).toBe('throw');
    s = run(s, calm, BOSS_CLIP.throwS * 0.8);
    expect(s.clip).toBe('throw');
    expect(run(s, calm, 0.3).clip).toBe('idle');
  });
  it('a hit cuts in on anything but his fall, once a hit', () => {
    let s = stepBoss(
      { clip: 'attack', ageS: 0.2, armed: true },
      { ...calm, face: 'wind' },
      0.9,
      DT,
    ).state;
    expect(s.clip).toBe('hit');
    s = run(s, { ...calm, face: 'hit' }, 0.6, 0.9);
    expect(s.clip).toBe('dizzy');
    expect(stepBoss(s, { ...calm, face: 'sad' }, 1, DT).state.clip).toBe('defeat');
  });
  it('reels while his picture is a hurt one, and gloats when he laughs', () => {
    expect(run(START, { ...calm, face: 'hit' }, 0.1).clip).toBe('dizzy');
    expect(run(START, { face: 'hit', taunting: true }, 0.1).clip).toBe('gloat');
    expect(run(START, { face: 'wind', taunting: true }, 0.1).clip).toBe('attack');
  });
  it('is reached through the clip rule every body uses', () => {
    const drive = {
      flung: false,
      squash: 0,
      speed: 400,
      motion: 'ground',
      attacking: false,
    } as const;
    expect(stepClip(START, { ...drive, boss: calm }, DT).state.clip).toBe('idle');
    expect(stepClip(START, drive, DT).state.clip).toBe('run');
  });
});

describe('what the fight tells him', () => {
  it('a blinking warning is one wind-up; beaten is beaten', () => {
    const who = {};
    setWinding(who, true);
    expect(driveOf('ok', who).face).toBe('wind');
    expect(driveOf('sad', who).face).toBe('sad');
    setWinding(who, false);
    expect(driveOf('ok', who).face).toBe('ok');
    expect(driveOf('wind', null).face).toBe('wind');
  });
  it('a laugh runs down', () => {
    const who = {};
    expect(laughLeft(who, 100, 40)).toBe(60);
    expect(isLaughing(who)).toBe(true);
    expect(laughLeft(who, 60, 90)).toBe(0);
    expect(isLaughing(who)).toBe(false);
  });
});

it('hardly turns while he throws, so his hand stays where the missile is held', () => {
  const at = (clip: PoseIn['clip']): number =>
    bossPose({ yaw: 2, pitch: 0, roll: 0, clip } as PoseIn, {
      yaw: 0,
      pitch: 0,
      roll: 0,
      sx: 1,
      sy: 1,
      sz: 1,
    }).yaw;
  expect(at('idle')).toBe(BOSS_CLIP.maxYaw);
  expect(at('attack')).toBeLessThan(0.2);
});

it('both models carry every clip, within a boss’s limits', () => {
  for (const rig of Object.values(BOSS_RIG_B)) {
    const f = readFileSync(`public/r3d/creatures/${rig}.glb`);
    expect(f.length).toBeLessThan(136 * 1024);
    const json = JSON.parse(f.subarray(20, 20 + f.readUInt32LE(12)).toString()) as {
      animations: { name: string }[];
      skins: { joints: number[] }[];
    };
    expect(json.animations.map((a) => a.name).sort()).toEqual([
      'attack',
      'defeat',
      'dizzy',
      'gloat',
      'hit',
      'idle',
      'throw',
    ]);
    expect(json.skins[0]?.joints.length).toBeLessThanOrEqual(26);
  }
});
