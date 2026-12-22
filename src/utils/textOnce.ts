/**
 * A Phaser Text is a canvas drawn and sent to the graphics chip again on every change, and
 * `setText(...).setColor(...)` is two changes: the words are drawn twice. On a slow phone each
 * redraw of a big word costs milliseconds, in the very frame something exciting happens.
 */

import type Phaser from 'phaser';

/** Sets a text's words and (optionally) its colour with at most one redraw; none if nothing changed. */
export function setTextOnce(text: Phaser.GameObjects.Text, words: string, colour?: string): void {
  const recolour = colour !== undefined && text.style.color !== colour;
  // The style's field is set directly: `setColor` would redraw at once.
  if (recolour) text.style.color = colour;
  if (text.text !== words) text.setText(words);
  else if (recolour) text.updateText();
}
