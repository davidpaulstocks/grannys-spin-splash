// Reads a painted WebP's alpha channel: sips (macOS) -> PNG -> our own inflate + unfilter. No npm decoder needed.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';

/** @returns {{w:number,h:number,alpha:Uint8Array}} */
export function readAlpha(webpPath) {
  const dir = mkdtempSync(join(tmpdir(), 'relief-'));
  const png = join(dir, 'a.png');
  try {
    execFileSync('sips', ['-s', 'format', 'png', webpPath, '--out', png], { stdio: 'ignore' });
    return parsePng(readFileSync(png));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function parsePng(buf) {
  let pos = 8, w = 0, h = 0, ctype = 0;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos), type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); ctype = data[9]; if (data[8] !== 8 || data[12] !== 0) throw new Error('need 8-bit non-interlaced png'); }
    if (type === 'IDAT') idat.push(data);
    pos += 12 + len;
  }
  const bpp = { 6: 4, 4: 2, 2: 3, 0: 1 }[ctype];
  if (!bpp) throw new Error('colour type ' + ctype);
  const raw = inflateSync(Buffer.concat(idat));
  const stride = w * bpp, out = new Uint8Array(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, dst = y * stride;
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? out[dst + i - bpp] : 0, b = y ? out[dst - stride + i] : 0, c = i >= bpp && y ? out[dst - stride + i - bpp] : 0;
      let p = 0;
      if (f === 3) p = (a + b) >> 1;
      else if (f === 1) p = a;
      else if (f === 2) p = b;
      else if (f === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); p = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[dst + i] = (raw[src + i] + p) & 255;
    }
  }
  const alpha = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) alpha[i] = ctype === 6 ? out[i * 4 + 3] : ctype === 4 ? out[i * 2 + 1] : 255;
  return { w, h, alpha };
}
