// Renders the 90-second loop frame by frame through the page's renderAt(seconds), then encodes an MP4 with ffmpeg.
// Usage: npm run export -- [--4k] [--fps 30|60]   (needs `npm run build` first and ffmpeg on PATH)
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { chromium } from 'playwright';

const LOOP_SECONDS = 90;
const PORT = 4179;
const FRAMES_DIR = 'frames';
const args = process.argv.slice(2);
const fps = args.includes('--fps') && Number(args[args.indexOf('--fps') + 1]) === 60 ? 60 : 30;
const [width, height] = args.includes('--4k') ? [3840, 2160] : [1920, 1080];
const out = `reasoning-${height}p${fps}.mp4`;

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
try {
  await new Promise((r) => setTimeout(r, 2000));
  rmSync(FRAMES_DIR, { recursive: true, force: true });
  mkdirSync(FRAMES_DIR);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(`http://localhost:${PORT}/?record`);
  await page.waitForFunction(() => 'renderAt' in window);
  const total = LOOP_SECONDS * fps;
  for (let i = 0; i < total; i++) {
    await page.evaluate((s) => window.renderAt(s), i / fps);
    await page.locator('canvas').screenshot({ path: `${FRAMES_DIR}/${String(i).padStart(5, '0')}.png` });
    if (i % fps === 0) process.stdout.write(`\r${i / fps}/${LOOP_SECONDS}s`);
  }
  await browser.close();
  const ff = spawnSync('ffmpeg', ['-y', '-framerate', String(fps), '-i', `${FRAMES_DIR}/%05d.png`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', out], { stdio: 'inherit' });
  if (ff.status !== 0) throw new Error('ffmpeg failed');
  console.log(`\nWrote ${out}`);
} finally {
  server.kill();
}
