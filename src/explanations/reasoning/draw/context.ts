/** What every draw function receives: the 2D context in world coordinates and the size of one screen pixel. */
export interface Paint {
  ctx: CanvasRenderingContext2D;
  /** World units per device pixel, so lines stay hairline-thin at any zoom. */
  px: number;
  zoom: number;
  t: number;
  labels: boolean;
}

const sprites = new Map<string, HTMLCanvasElement>();
const SPRITE = 64;

/** A pre-rendered soft round glow per colour: cheaper than shadowBlur, drawn with additive blending. */
export function glowSprite(color: string): HTMLCanvasElement {
  const cached = sprites.get(color);
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = c.height = SPRITE;
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  const grad = g.createRadialGradient(SPRITE / 2, SPRITE / 2, 0, SPRITE / 2, SPRITE / 2, SPRITE / 2);
  grad.addColorStop(0, color);
  grad.addColorStop(0.25, `${color}88`);
  grad.addColorStop(1, `${color}00`);
  g.fillStyle = grad;
  g.fillRect(0, 0, SPRITE, SPRITE);
  sprites.set(color, c);
  return c;
}

export function glow(p: Paint, color: string, x: number, y: number, r: number, alpha: number): void {
  if (alpha <= 0.002) return;
  p.ctx.globalAlpha = Math.min(alpha, 1);
  p.ctx.drawImage(glowSprite(color), x - r, y - r, r * 2, r * 2);
}

/** Deterministic 0..1 hash of integers, for fixed per-node variation without Math.random. */
export function hash(a: number, b = 0, c = 0): number {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function mixColor(a: string, b: string, f: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - f) + ((pb >> s) & 255) * f);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0')}`;
}
