// Renders the 90-second loop frame by frame through the page's renderAt(seconds), then encodes an MP4 with ffmpeg.
// Usage: npm run export -- [--4k] [--fps 30|60] | [--og]   (--og writes the 1200x630 social card public/og.png; needs `npm run build` first, `npx playwright install chromium` once, and ffmpeg on PATH)
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { chromium } from 'playwright';
import { preview } from 'vite';

const LOOP_SECONDS = 90;
const PORT = 4179;
const FRAMES_DIR = 'frames';
const args = process.argv.slice(2);
const fps = args.includes('--fps') && Number(args[args.indexOf('--fps') + 1]) === 60 ? 60 : 30;
const [width, height] = args.includes('--4k') ? [3840, 2160] : [1920, 1080];
const out = `reasoning-${height}p${fps}.mp4`;
const OG = { width: 1200, height: 630, seconds: 87, path: 'public/og.png' };
const og = args.includes('--og');

const server = await preview({ preview: { port: PORT, strictPort: true } });
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: og ? { width: OG.width, height: OG.height } : { width, height } });
  await page.goto(`http://localhost:${PORT}/?record`);
  await page.waitForFunction(() => 'renderAt' in window);
  if (og) {
    await page.evaluate((s) => window.renderAt(s), OG.seconds);
    await page.locator('canvas').screenshot({ path: OG.path });
    console.log(`Wrote ${OG.path}`);
  } else {
    rmSync(FRAMES_DIR, { recursive: true, force: true });
    mkdirSync(FRAMES_DIR);
    const total = LOOP_SECONDS * fps;
    for (let i = 0; i < total; i++) {
      await page.evaluate((s) => window.renderAt(s), i / fps);
      await page.locator('canvas').screenshot({ path: `${FRAMES_DIR}/${String(i).padStart(5, '0')}.png` });
      if (i % fps === 0) process.stdout.write(`\r${i / fps}/${LOOP_SECONDS}s`);
    }
    const ff = spawnSync('ffmpeg', ['-y', '-framerate', String(fps), '-i', `${FRAMES_DIR}/%05d.png`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', out], { stdio: 'inherit' });
    if (ff.status !== 0) throw new Error('ffmpeg failed');
    console.log(`\nWrote ${out}`);
  }
} finally {
  await browser?.close();
  await server.close();
}
