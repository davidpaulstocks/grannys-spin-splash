/** The smaller things of the Kitchen's set (3 of 3): the sack, basket, broom, rug, peas, eggshell, steam, mouse hole and mouse. */

import { KC } from '../kitchen.data';
import { darker, dot, ellipse, flat, line, poly, rrect, solid, type C } from './brush';

const box = (w: number, h: number): [number, number, number, number] => [0, 0, w, h];

export function sack(c: C, w: number, h: number): void {
  const body = poly(
    [
      [w * 0.14, h * 0.28],
      [w * 0.86, h * 0.28],
      [w * 0.96, h - 4],
      [w * 0.04, h - 4],
    ],
    14,
  );
  solid(c, body, [w * 0.04, h * 0.28, w * 0.92, h * 0.72], '#d9bf8f', 3);
  const tie = poly(
    [
      [w * 0.2, h * 0.28],
      [w * 0.8, h * 0.28],
      [w * 0.7, h * 0.08],
      [w * 0.3, h * 0.08],
    ],
    6,
  );
  solid(c, tie, [w * 0.2, h * 0.08, w * 0.6, h * 0.2], '#c6aa78', 3);
  line(
    c,
    [
      [w * 0.24, h * 0.26],
      [w * 0.76, h * 0.26],
    ],
    KC.tomato,
    5,
  );
  c.fillStyle = darker('#d9bf8f', 0.5);
  c.font = `bold ${Math.round(h * 0.26)}px Fredoka, sans-serif`;
  c.textAlign = 'center';
  c.fillText('FLOUR', w / 2, h * 0.7);
}

export function basket(c: C, w: number, h: number): void {
  const body = poly(
    [
      [2, h * 0.3],
      [w - 2, h * 0.3],
      [w * 0.88, h - 3],
      [w * 0.12, h - 3],
    ],
    10,
  );
  solid(c, body, [2, h * 0.3, w - 4, h * 0.7], '#c9965e', 3);
  c.save();
  c.clip(body);
  c.strokeStyle = 'rgba(31,33,56,0.35)';
  c.lineWidth = 2.5;
  for (let j = 0; j < 4; j++) {
    c.beginPath();
    c.moveTo(0, h * (0.42 + j * 0.15));
    c.lineTo(w, h * (0.42 + j * 0.15));
    c.stroke();
  }
  c.restore();
  const eggs = [KC.cream, KC.butter, KC.cream];
  eggs.forEach((col, i) => {
    const e = ellipse(w * (0.28 + i * 0.22), h * 0.3, w * 0.1, h * 0.14);
    solid(c, e, [w * (0.18 + i * 0.22), h * 0.16, w * 0.2, h * 0.28], col, 2.5);
  });
}

export function broom(c: C, w: number, h: number): void {
  line(
    c,
    [
      [w / 2, 6],
      [w / 2, h * 0.78],
    ],
    KC.ink,
    13,
  );
  line(
    c,
    [
      [w / 2, 6],
      [w / 2, h * 0.78],
    ],
    KC.wood,
    8,
  );
  const head = poly(
    [
      [w * 0.3, h * 0.74],
      [w * 0.7, h * 0.74],
      [w * 0.98, h - 4],
      [w * 0.02, h - 4],
    ],
    8,
  );
  solid(c, head, [0, h * 0.74, w, h * 0.26], '#d7b45a', 3);
  for (let i = 1; i < 6; i++)
    line(
      c,
      [
        [w * (0.12 + i * 0.15), h * 0.84],
        [w * (0.12 + i * 0.15), h - 8],
      ],
      'rgba(31,33,56,0.35)',
      2,
    );
}

export function rug(c: C, w: number, h: number): void {
  const p = rrect(4, 4, w - 8, h - 8, 26);
  solid(c, p, [4, 4, w - 8, h - 8], KC.tomato, 4);
  const inner = rrect(22, 22, w - 44, h - 44, 16);
  c.fillStyle = KC.cream;
  c.fill(inner);
  c.lineWidth = 3;
  c.strokeStyle = KC.ink;
  c.stroke(inner);
  c.fillStyle = 'rgba(216,67,78,0.55)';
  for (let i = 0; i < 6; i++) c.fillRect(30 + i * ((w - 60) / 6), 28, (w - 60) / 12, h - 56);
  for (let j = 0; j < 4; j++) c.fillRect(30, 28 + j * ((h - 56) / 4), w - 60, (h - 56) / 8);
}

export function peas(c: C, w: number, h: number): void {
  for (const [x, y] of [
    [0.3, 0.4],
    [0.62, 0.3],
    [0.5, 0.66],
    [0.2, 0.74],
    [0.78, 0.62],
  ] as const)
    dot(c, w * x, h * y, w * 0.09, KC.leaf, 2.5);
}

export function eggshell(c: C, w: number, h: number): void {
  const half = poly(
    [
      [w * 0.1, h * 0.45],
      [w * 0.2, h * 0.2],
      [w * 0.4, h * 0.45],
      [w * 0.55, h * 0.2],
      [w * 0.7, h * 0.45],
      [w * 0.92, h * 0.55],
      [w * 0.8, h * 0.85],
      [w * 0.2, h * 0.85],
    ],
    3,
  );
  solid(c, half, box(w, h), KC.cream, 2.5);
}

export function steam(c: C, w: number, h: number): void {
  c.beginPath();
  c.moveTo(w * 0.5, h - 4);
  c.bezierCurveTo(w * 0.1, h * 0.7, w * 0.9, h * 0.45, w * 0.4, h * 0.2);
  c.bezierCurveTo(w * 0.3, h * 0.12, w * 0.5, h * 0.05, w * 0.55, h * 0.04);
  c.lineWidth = 12;
  c.lineCap = 'round';
  c.strokeStyle = 'rgba(255,255,255,0.9)';
  c.stroke();
}

export function hole(c: C, w: number, h: number): void {
  const arch = poly(
    [
      [w * 0.08, h - 4],
      [w * 0.08, h * 0.5],
      [w * 0.2, h * 0.2],
      [w * 0.5, h * 0.06],
      [w * 0.8, h * 0.2],
      [w * 0.92, h * 0.5],
      [w * 0.92, h - 4],
    ],
    14,
  );
  flat(c, arch, '#1d1a24', 3.5);
}

export function mouse(c: C, w: number, h: number): void {
  const body = ellipse(w * 0.5, h * 0.62, w * 0.32, h * 0.3);
  solid(c, body, [w * 0.18, h * 0.32, w * 0.64, h * 0.6], '#b9b3c4', 3);
  for (const x of [0.28, 0.72]) {
    const ear = ellipse(w * x, h * 0.28, w * 0.15, h * 0.17);
    solid(c, ear, [w * (x - 0.15), h * 0.11, w * 0.3, h * 0.34], '#f2b7c0', 2.5);
  }
  for (const x of [0.4, 0.6]) dot(c, w * x, h * 0.55, 4.5, '#ffffff', 1.5);
  for (const x of [0.4, 0.6]) dot(c, w * x, h * 0.56, 2, KC.ink, 0);
  dot(c, w * 0.5, h * 0.68, 4.5, '#f08a9a', 1.5);
  line(
    c,
    [
      [w * 0.2, h * 0.66],
      [w * 0.02, h * 0.6],
    ],
    KC.ink,
    2,
  );
  line(
    c,
    [
      [w * 0.8, h * 0.66],
      [w * 0.98, h * 0.6],
    ],
    KC.ink,
    2,
  );
}
