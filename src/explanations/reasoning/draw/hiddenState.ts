import { COLOR } from '../../../shared/constants/colors';
import { HIDDEN_STATE_RADIUS } from '../constants/layout';
import { STATE_CLUSTERS } from '../constants/sim';
import type { HiddenStateFrame } from '../frame/types';
import { createRng } from '../../../shared/rng';
import { CLOUD } from '../constants/look';
import { glow, mixColor, type Paint } from './context';

/** Cluster centres in a unit volume: the state is a projection of a high-dimensional vector, not a literal shape. */
const CENTRES = [
  [0, 0, 0],
  [0.5, 0.22, 0.05],
  [-0.5, -0.12, 0.2],
  [0.12, -0.5, -0.3],
  [-0.22, 0.5, -0.25],
  [0.38, -0.3, 0.42],
] as const;
const SHAPE_SIZE = 0.3;
const SPREAD = 0.55;
const LINK_STRIDE = 7;
const LINKS = 70;
const TILT = 0.38;
const SPIN = 0.35;
const FOCAL = 3.2;

interface Cloud {
  local: Float32Array;
  drift: Float32Array;
  perCluster: number;
}

/** Each cluster has its own mathematical form: shell, ring, gaussian, helix, disc and nested ellipsoids. */
function shapePoint(cluster: number, i: number, n: number, rand: () => number): [number, number, number] {
  const f = i / n;
  const golden = Math.PI * (3 - Math.sqrt(5));
  switch (cluster) {
    case 0: {
      const y = 1 - 2 * f;
      const r = Math.sqrt(1 - y * y);
      return [Math.cos(golden * i) * r, y, Math.sin(golden * i) * r];
    }
    case 1: {
      const a = f * Math.PI * 2 * 3;
      const b = rand() * Math.PI * 2;
      return [(1 + 0.25 * Math.cos(b)) * Math.cos(a), 0.25 * Math.sin(b), (1 + 0.25 * Math.cos(b)) * Math.sin(a)];
    }
    case 2: {
      const g = () => (rand() + rand() + rand() - 1.5) * 0.9;
      return [g() * 1.3, g() * 0.7, g() * 0.7];
    }
    case 3: {
      const a = f * Math.PI * 8;
      return [Math.cos(a) * 0.6, f * 2 - 1, Math.sin(a) * 0.6];
    }
    case 4: {
      const r = Math.sqrt(rand());
      const a = golden * i;
      return [r * Math.cos(a), 0.04 * (rand() - 0.5), r * Math.sin(a)];
    }
    default: {
      const shell = 0.4 + 0.3 * (i % 3);
      const y = 1 - 2 * f;
      const r = Math.sqrt(1 - y * y);
      return [Math.cos(golden * i) * r * shell * 1.4, y * shell, Math.sin(golden * i) * r * shell];
    }
  }
}

export function buildCloud(points: number): Cloud {
  const rand = createRng(1);
  const perCluster = Math.floor(points / STATE_CLUSTERS);
  const local = new Float32Array(perCluster * STATE_CLUSTERS * 3);
  const drift = new Float32Array(local.length);
  for (let c = 0; c < STATE_CLUSTERS; c++) {
    for (let i = 0; i < perCluster; i++) {
      const k = (c * perCluster + i) * 3;
      const s = shapePoint(c, i, perCluster, rand);
      for (let d = 0; d < 3; d++) {
        local[k + d] = s[d] * SHAPE_SIZE;
        drift[k + d] = (rand() - 0.5) * 2 * SPREAD;
      }
    }
  }
  return { local, drift, perCluster };
}

const proj = new Float32Array(2);

/** Rotates, flattens and projects one point into world coordinates around the state's centre. */
function project(x: number, y: number, z: number, spin: number, flatten: number, r: number, cx: number, cy: number): number {
  const cs = Math.cos(spin);
  const sn = Math.sin(spin);
  const x1 = x * cs + z * sn;
  const z1 = -x * sn + z * cs;
  const y2 = y * Math.cos(TILT) - z1 * Math.sin(TILT);
  const z2 = y * Math.sin(TILT) + z1 * Math.cos(TILT);
  const k = FOCAL / (FOCAL + z2);
  proj[0] = cx + x1 * k * r * (1 - 0.92 * flatten);
  proj[1] = cy + y2 * k * r;
  return k;
}

/** The hidden state: thousands of points in clusters whose tightness and brightness follow their weights. */
export function drawHiddenState(p: Paint, cloud: Cloud, s: HiddenStateFrame, latent: boolean, dim: number, reduced: boolean): void {
  if (s.alpha <= 0) return;
  const { ctx } = p;
  const r = HIDDEN_STATE_RADIUS * s.scale;
  const spin = reduced ? 0.6 : p.t * SPIN;
  const dot = 1.7 * p.px;
  ctx.globalCompositeOperation = 'lighter';
  glow(p, latent ? COLOR.latent : COLOR.activation, s.x, s.y, r * 1.9, CLOUD.halo * s.alpha * dim);
  for (let c = 0; c < STATE_CLUSTERS; c++) {
    const w = s.weights[c] ?? 0.5;
    const color = latent ? mixColor(COLOR.alternative, COLOR.latent, w) : COLOR.activation;
    const [ox, oy, oz] = CENTRES[c];
    const scatter = 1 - w;
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.globalAlpha = s.alpha * dim * (CLOUD.particle + CLOUD.particleGain * w);
    ctx.beginPath();
    const breathe = 0.85 + 0.15 * w;
    for (let i = 0; i < cloud.perCluster; i++) {
      const k = (c * cloud.perCluster + i) * 3;
      const depth = project(
        ox + cloud.local[k] * breathe + cloud.drift[k] * scatter,
        oy + cloud.local[k + 1] * breathe + cloud.drift[k + 1] * scatter,
        oz + cloud.local[k + 2] * breathe + cloud.drift[k + 2] * scatter,
        spin + c * 0.4 * w,
        s.flatten,
        r,
        s.x,
        s.y,
      );
      ctx.rect(proj[0], proj[1], dot * depth, dot * depth);
    }
    ctx.fill();
    if (w > 0.35) {
      ctx.globalAlpha = s.alpha * dim * CLOUD.link * w;
      ctx.lineWidth = p.px;
      ctx.beginPath();
      for (let i = 0; i < LINKS && (i + 1) * LINK_STRIDE < cloud.perCluster; i++) {
        const a = (c * cloud.perCluster + i * LINK_STRIDE) * 3;
        const b = (c * cloud.perCluster + i * LINK_STRIDE + LINK_STRIDE) * 3;
        const at = (k: number): number => project(ox + cloud.local[k] * breathe + cloud.drift[k] * scatter, oy + cloud.local[k + 1] * breathe + cloud.drift[k + 1] * scatter, oz + cloud.local[k + 2] * breathe + cloud.drift[k + 2] * scatter, spin + c * 0.4 * w, s.flatten, r, s.x, s.y);
        at(a);
        ctx.moveTo(proj[0], proj[1]);
        at(b);
        ctx.lineTo(proj[0], proj[1]);
      }
      ctx.stroke();
    }
  }
  ctx.globalCompositeOperation = 'source-over';
}
