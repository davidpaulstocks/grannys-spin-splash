/**
 * Safe writes to a Phaser Text. A Text touched after its scene shut down, or after it was destroyed
 * (its canvas is then null), throws "Cannot read properties of null (reading 'drawImage')" from
 * inside Phaser, and one uncaught error in a frame is a lost frame. These check first.
 */

import type Phaser from 'phaser';

/** True when `text` can still be drawn on: not destroyed, and its scene is still running. */
export function textAlive(text: Phaser.GameObjects.Text | null | undefined): boolean {
  if (!text || !text.active) return false;
  const scene = text.scene as Phaser.Scene | undefined;
  return !!scene && !!scene.sys && !!text.canvas;
}

/** `text.setText(value)` only while the text is alive; returns whether it was written. */
export function setTextSafe(
  text: Phaser.GameObjects.Text | null | undefined,
  value: string,
): boolean {
  if (!text || !textAlive(text)) return false;
  if (text.text !== value) text.setText(value);
  return true;
}

/** Runs `fn` with the text only while it is alive (for colour, scale and the like after a delay). */
export function withText(
  text: Phaser.GameObjects.Text | null | undefined,
  fn: (live: Phaser.GameObjects.Text) => void,
): void {
  if (text && textAlive(text)) fn(text);
}
