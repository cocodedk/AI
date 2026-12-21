import { DEFAULT_DIFFICULTY, type Difficulty } from './constants/sim';
import { DEFAULT_SPEED, LOOP_SECONDS, SCENES } from './constants/timing';
import { buildFrame } from './frame/model';
import { sceneIndexAt, stepTarget, wrap } from './frame/timeline';
import type { Camera, Frame } from './frame/types';
import { createRun, type Run } from './sim/run';

const MIN_ZOOM = 0.6;
const MAX_ZOOM = 4;

/** Playback state and every action a button or an agent tool can take. The frame itself is computed from `t`. */
export class Player {
  t = 0;
  playing = true;
  speed: number = DEFAULT_SPEED;
  labels = true;
  run: Run = createRun(DEFAULT_DIFFICULTY);
  pan = { x: 0, y: 0 };
  zoom = 1;
  private listeners: (() => void)[] = [];

  onChange(fn: () => void): void {
    this.listeners.push(fn);
  }

  private changed(): void {
    for (const fn of this.listeners) fn();
  }

  advance(dt: number): void {
    if (this.playing) this.t = wrap(this.t + dt * this.speed);
  }

  frame(): Frame {
    const f = buildFrame(this.run, this.t);
    const camera: Camera = { x: f.camera.x + this.pan.x, y: f.camera.y + this.pan.y, zoom: f.camera.zoom * this.zoom };
    return { ...f, camera };
  }

  setPlaying(on: boolean): void {
    this.playing = on;
    this.changed();
  }

  seek(t: number): void {
    this.t = wrap(t);
    this.changed();
  }

  restart(): void {
    this.seek(0);
    this.setPlaying(true);
  }

  step(direction: 1 | -1): void {
    this.seek(stepTarget(this.t, direction));
  }

  setSpeed(speed: number): void {
    this.speed = speed;
    this.changed();
  }

  setLabels(on: boolean): void {
    this.labels = on;
    this.changed();
  }

  setDifficulty(d: Difficulty): void {
    this.run = createRun(d);
    this.changed();
  }

  panBy(dx: number, dy: number): void {
    this.pan.x += dx;
    this.pan.y += dy;
  }

  zoomBy(factor: number): void {
    this.zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, this.zoom * factor));
  }

  resetCamera(): void {
    this.pan = { x: 0, y: 0 };
    this.zoom = 1;
    this.changed();
  }

  state() {
    const scene = sceneIndexAt(this.t);
    return {
      seconds: Math.round(this.t * 100) / 100,
      loopSeconds: LOOP_SECONDS,
      scene: scene + 1,
      sceneId: SCENES[scene].id,
      playing: this.playing,
      speed: this.speed,
      labels: this.labels,
      difficulty: this.run.difficulty,
      explicitTokens: this.run.tokens.length,
      cameraMoved: this.zoom !== 1 || this.pan.x !== 0 || this.pan.y !== 0,
    };
  }
}
