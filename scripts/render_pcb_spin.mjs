// Renders the Home page Highlights clip of the flight computer PCB: one full turntable spin of the
// KiCad 3D model, as a seamlessly looping H.264 .mp4 plus a poster .jpg in public/media/.
// Not part of the build; re-run it after the PCB model changes.
//
// How it works: headless Chrome loads the model in Google's <model-viewer> (the same viewer the TVC
// page uses), turns the camera a fixed step per frame, and screenshots each frame at 3x size. ffmpeg
// then scales the frames down (keeps the silkscreen text sharp) and joins them into the video.
//
// Usage:
//   1. Start the dev server in another terminal: npm run dev
//   2. node scripts/render_pcb_spin.mjs
//   Don't edit site files while it runs: the dev server reloads the page on changes, which stops it.
// Needs Google Chrome and ffmpeg (on PATH). Set CHROME to Chrome's path if it's installed elsewhere.

import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// --- Settings ---------------------------------------------------------------------------------
const DEV_SERVER = 'http://localhost:4321';
const MODEL = '/media/tvc-fc-pcb-3d.glb'; // served from public/media/
const OUTPUT = 'public/media/tvc-fc-pcb-spin'; // writes OUTPUT.mp4 and OUTPUT.jpg
const DEG_PER_SEC = 20; // spin speed; matches rotation-per-second="20deg" on the TVC page viewer
const FPS = 30;
const ELEVATION = 50; // camera angle down from straight overhead, degrees
const DISTANCE = 0.4; // camera distance, meters (far enough that the board fits at every angle)
const OUT_W = 720, OUT_H = 1280; // final video size (matches the other Highlights clips)
const SCALE = 1.5; // frames are rendered at this multiple of OUT_W x OUT_H, then scaled down
const CRF = 27; // H.264 quality: lower is sharper and larger (27 looks the same as 23 here at ~60% of the size)
const MODEL_VIEWER = 'https://cdn.jsdelivr.net/npm/@google/model-viewer@4.3.1/dist/model-viewer.min.js';
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
// ----------------------------------------------------------------------------------------------

const frames = Math.round((360 / DEG_PER_SEC) * FPS);
const framesDir = mkdtempSync(join(tmpdir(), 'pcb-spin-'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Start headless Chrome with a debugging port so this script can drive it
const port = 9350;
const chrome = spawn(CHROME, [
  '--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars',
  '--window-size=800,800', `--remote-debugging-port=${port}`,
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'pcb-spin-chrome-'))}`, 'about:blank',
]);
let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(300);
  try {
    target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
  } catch {}
}
if (!target) throw new Error('Could not start Chrome; set CHROME to its path');

const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let msgId = 0;
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const id = ++msgId;
    const onMessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id !== id) return;
      ws.removeEventListener('message', onMessage);
      resolve(m.result);
    };
    ws.addEventListener('message', onMessage);
    ws.send(JSON.stringify({ id, method, params }));
  });
const run = async (js) => {
  const r = await send('Runtime.evaluate', { expression: js, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result?.value;
};

try {
  // A small window at high pixel density gives large, crisp frames
  await send('Emulation.setDeviceMetricsOverride', {
    width: OUT_W / 2, height: OUT_H / 2, deviceScaleFactor: 2 * SCALE, mobile: false,
  });
  await send('Page.enable');
  await send('Page.navigate', { url: DEV_SERVER + '/' });
  await sleep(2000);

  // Replace the page with a full-window viewer on the same grey gradient as the TVC page
  const orbit = (theta) => `${theta}deg ${ELEVATION}deg ${DISTANCE}m`;
  await run(`new Promise((resolve, reject) => {
    document.head.innerHTML = '<style>html,body{margin:0;overflow:hidden}' +
      '#spin{position:fixed;inset:0;width:100vw;height:100vh;' +
      'background:radial-gradient(circle at 50% 45%, #ffffff, #dfe2e7 80%)}</style>';
    document.body.innerHTML = '<model-viewer id="spin" src="${MODEL}" shadow-intensity="0.7" exposure="1.1" ' +
      'field-of-view="18deg" camera-target="0m 0.004m 0m" camera-orbit="${orbit(0)}" interaction-prompt="none">' +
      '</model-viewer>';
    document.getElementById('spin').addEventListener('load', () => resolve(true), { once: true });
    document.getElementById('spin').addEventListener('error', (e) => reject(new Error('model failed to load')));
    const s = document.createElement('script');
    s.type = 'module';
    s.src = '${MODEL_VIEWER}';
    document.head.append(s);
  })`);
  await sleep(1500);

  // One frame per camera step; the last frame stops one step short of 360° so the loop is seamless
  for (let i = 0; i < frames; i++) {
    await run(`new Promise((resolve) => {
      const mv = document.getElementById('spin');
      mv.cameraOrbit = '${orbit((i * 360) / frames)}';
      mv.jumpCameraToGoal();
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))));
    })`);
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(framesDir, `f${String(i).padStart(4, '0')}.png`), Buffer.from(shot.data, 'base64'));
    if (i % 60 === 0) console.log(`frame ${i} / ${frames}`);
  }
} finally {
  ws.close();
  chrome.kill();
}

// Join the frames into the video, and save the first frame as the poster
const ffmpeg = (args) => {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error('ffmpeg failed');
};
const scale = `scale=${OUT_W}:${OUT_H}:flags=lanczos`;
ffmpeg([
  '-framerate', String(FPS), '-i', join(framesDir, 'f%04d.png'), '-vf', `${scale},format=yuv420p`,
  '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', String(CRF),
  '-movflags', '+faststart', '-an', `${OUTPUT}.mp4`,
]);
ffmpeg(['-i', join(framesDir, 'f0000.png'), '-vf', scale, '-q:v', '3', `${OUTPUT}.jpg`]);
rmSync(framesDir, { recursive: true, force: true });
console.log(`Saved ${OUTPUT}.mp4 and ${OUTPUT}.jpg (${frames} frames, ${(frames / FPS).toFixed(1)} s)`);
process.exit(0);
