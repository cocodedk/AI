import { Playback } from '../../shared/playback';
import { DEFAULT_DIFFICULTY, type Difficulty } from './constants/sim';
import { LOOP_SECONDS, SCENES } from './constants/timing';
import { buildFrame } from './frame/model';
import type { Camera, Frame } from './frame/types';
import { createRun, type Run } from './sim/run';

const MIN_ZOOM = 0.6;
const MAX_ZOOM = 4;

/** The shared clock plus what only this animation has: labels, the maze run and a camera the visitor can move. */
export class Player extends Playback {
  labels = true;
  run: Run = createRun(DEFAULT_DIFFICULTY);
  pan = { x: 0, y: 0 };
  zoom = 1;

  constructor() {
    super(SCENES, LOOP_SECONDS);
  }

  frame(): Frame {
    const f = buildFrame(this.run, this.t);
    const camera: Camera = { x: f.camera.x + this.pan.x, y: f.camera.y + this.pan.y, zoom: f.camera.zoom * this.zoom };
    return { ...f, camera };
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

  override state() {
    return {
      ...super.state(),
      labels: this.labels,
      difficulty: this.run.difficulty,
      explicitTokens: this.run.tokens.length,
      cameraMoved: this.zoom !== 1 || this.pan.x !== 0 || this.pan.y !== 0,
    };
  }
}
