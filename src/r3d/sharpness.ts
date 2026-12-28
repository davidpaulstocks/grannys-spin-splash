/** Whether this device can carry the overlay at full sharpness: smoothed edges and up to two pixels a CSS pixel (pure over what the device says, unit-tested). The frame-rate watch has the last word. */

import { LAYER } from './r3d.data';

export interface DeviceSays {
  readonly agent: string;
  readonly touchPoints: number;
  /** GB, or 0 where the browser does not say. */
  readonly memory: number;
  readonly cores: number;
}

export function deviceSays(): DeviceSays {
  const n = navigator as Navigator & { deviceMemory?: number };
  return {
    agent: n.userAgent ?? '',
    touchPoints: n.maxTouchPoints ?? 0,
    memory: n.deviceMemory ?? 0,
    cores: n.hardwareConcurrency ?? 0,
  };
}

/** `handheld` is the game's own light-device test: a computer is always sharp, an iPhone or iPad too, an Android only when it says it is a strong one. */
export function sharpWanted(handheld: boolean, d: DeviceSays): boolean {
  if (!handheld) return true;
  // An iPad calls itself a Mac with fingers.
  if (/iPhone|iPad|iPod/.test(d.agent) || (/Macintosh/.test(d.agent) && d.touchPoints > 1))
    return true;
  return d.memory >= LAYER.sharpMemoryGb && d.cores >= LAYER.sharpCores;
}
