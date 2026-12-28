#!/usr/bin/env node
/**
 * Photographs launchers in 3D as the game draws them, a few to a sheet, to be looked at.
 *   node tools/r3d/contact-sheet.mjs <out.jpg> <id,id,...> [turn]
 * Takes .claude/chrome.lock (shared by every worktree) only while Chrome is up, and leaves nothing running.
 */
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const [out, ids, turn] = process.argv.slice(2);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const git = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: root });
const lock = join(dirname(git.toString().trim()), '.claude', 'chrome.lock');
const mine = `contact-sheet ${process.pid}\n`;
/** Two ports nobody has: other helpers run servers and browsers of their own. */
const freePort = () =>
  new Promise((r) => {
    const s = createServer().listen(0, () => { const { port } = s.address(); s.close(() => r(port)); });
  });
const PORT = await freePort();
const EYE = await freePort();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const started = [];

function stop() {
  for (const c of started.splice(0)) try { process.kill(-c.pid, 'SIGKILL'); } catch { /* gone */ }
  if (existsSync(lock) && readFileSync(lock, 'utf8') === mine) rmSync(lock);
}
process.on('exit', stop);
process.on('SIGINT', () => process.exit(130));
process.on('SIGTERM', () => process.exit(143));

async function until(ask, ms, what) {
  for (const t0 = Date.now(); Date.now() - t0 < ms; await wait(150)) {
    const got = await ask().catch(() => null);
    if (got) return got;
  }
  throw new Error(`waited too long for ${what}`);
}

const start = (cmd, args) => {
  const c = spawn(cmd, args, { cwd: root, stdio: 'ignore', detached: true });
  started.push(c);
};

start(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), '--port', String(PORT), '--strictPort']);
const page = `http://localhost:${PORT}/tools/r3d/contact-sheet.html?ids=${ids}${turn ? '&turn=1' : ''}`;
await until(async () => (await (await fetch(page)).text()).includes('contact-sheet.ts'), 60000, 'the dev server');
await until(async () => { try { writeFileSync(lock, mine, { flag: 'wx' }); return true; } catch { return false; } }, 1200000, lock);
const home = mkdtempSync(join(tmpdir(), 'sheet-'));
start(CHROME, ['--headless=new', `--remote-debugging-port=${EYE}`, `--user-data-dir=${home}`,
  '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-first-run', 'about:blank']);
const tab = await until(async () => (await (await fetch(`http://127.0.0.1:${EYE}/json`)).json()).find((t) => t.type === 'page'), 30000, 'Chrome');
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
const waits = new Map();
let n = 0;
ws.onmessage = ({ data }) => {
  const d = JSON.parse(data);
  if (d.method === 'Runtime.exceptionThrown') console.error(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text);
  if (d.method === 'Runtime.consoleAPICalled' && d.params.type !== 'debug') console.error(d.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 900));
  waits.get(d.id)?.(d.result);
};
const send = (method, params = {}) => new Promise((r) => { waits.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const across = turn ? 1430 : 1190;
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: across, height: 334 * ids.split(',').length, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: page });
try {
  await until(async () => (await send('Runtime.evaluate', { expression: 'document.body?.dataset.ready' }))?.result?.value === '1', 90000, 'the sheet');
} finally {
  const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88, captureBeyondViewport: true });
  writeFileSync(out, Buffer.from(data, 'base64'));
}
stop();
rmSync(home, { recursive: true, force: true, maxRetries: 5 });
process.exit(0);
