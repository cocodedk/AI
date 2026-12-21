import { DEFAULT_SPEED } from './constants/playback';
import { type SceneSpec, timelineOf } from './timeline';

const CENTISECONDS = 100;

/** The clock of one explanation and every playback action a button or an agent tool can take. */
export class Playback {
  t = 0;
  playing = true;
  speed: number = DEFAULT_SPEED;
  private listeners: (() => void)[] = [];
  private timeline: ReturnType<typeof timelineOf>;

  constructor(readonly scenes: readonly SceneSpec[], readonly loopSeconds: number) {
    this.timeline = timelineOf(scenes, loopSeconds);
  }

  onChange(fn: () => void): void {
    this.listeners.push(fn);
  }

  protected changed(): void {
    for (const fn of this.listeners) fn();
  }

  advance(dt: number): void {
    if (this.playing) this.t = this.timeline.wrap(this.t + dt * this.speed);
  }

  /** The scene the clock is in. */
  scene(): SceneSpec {
    return this.scenes[this.timeline.sceneIndexAt(this.t)];
  }

  setPlaying(on: boolean): void {
    this.playing = on;
    this.changed();
  }

  seek(t: number): void {
    this.t = this.timeline.wrap(t);
    this.changed();
  }

  restart(): void {
    this.seek(0);
    this.setPlaying(true);
  }

  step(direction: 1 | -1): void {
    this.seek(this.timeline.stepTarget(this.t, direction));
  }

  setSpeed(speed: number): void {
    this.speed = speed;
    this.changed();
  }

  state(): Record<string, unknown> {
    const scene = this.timeline.sceneIndexAt(this.t);
    return {
      seconds: Math.round(this.t * CENTISECONDS) / CENTISECONDS,
      loopSeconds: this.loopSeconds,
      scene: scene + 1,
      sceneId: this.scenes[scene].id,
      playing: this.playing,
      speed: this.speed,
    };
  }
}
