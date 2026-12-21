import { S } from '../i18n';
import {
  COUNTER_Y,
  HALF_W,
  HEADING_Y,
  HINT_SIZE,
  HINT_Y,
  LOOP_Y,
  MAZE_FOREGROUND,
  MAZE_FOREGROUND_Y,
  MAZE_INTRO,
  MAZE_SMALL,
  MAZE_Y,
  NETWORK_Y,
  SIDE_CENTER_X,
  STAGE_H,
  STRIP_Y,
} from '../constants/layout';
import { HINT_FADE_SECONDS } from '../../../shared/constants/playback';
import { CAMERA_EASE_SECONDS, SCENES, T } from '../constants/timing';
import { decodePoint, embedPoint, outputPoint } from './paths';
import { SCENE } from './sides';
import { ease, lerp, ramp, window4 } from './timeline';
import { WIDE_CAMERA } from '../../../shared/view';
import type { Camera, Frame, Label, MazePlacement } from './types';

const WIDE = WIDE_CAMERA;
/** Where the camera rests in each scene; it eases from the previous scene's framing. */
/** How far the small mazes fade while the camera is close on one network, so they do not crowd the heading. */
const CLOSE_UP_MAZE_FADE = 0.85;

const CAMERAS: readonly Camera[] = [
  WIDE,
  { x: HALF_W, y: 580, zoom: 1.08 },
  { x: SIDE_CENTER_X[0] + 10, y: 570, zoom: 1.5 },
  { x: SIDE_CENTER_X[1] - 10, y: 570, zoom: 1.5 },
  WIDE,
  WIDE,
  WIDE,
  WIDE,
];

export function cameraAt(w: number, scene: number): Camera {
  const from = CAMERAS[(scene + CAMERAS.length - 1) % CAMERAS.length];
  const to = CAMERAS[scene];
  const f = ease(ramp(w, SCENES[scene].start, SCENES[scene].start + CAMERA_EASE_SECONDS));
  return { x: lerp(from.x, to.x, f), y: lerp(from.y, to.y, f), zoom: lerp(from.zoom, to.zoom, f) };
}

/** Scene 1: one maze in the centre that splits into two copies; scene 6: both copies come to the foreground. */
export function mazesAt(w: number): MazePlacement[] {
  const appear = ease(ramp(w, T.mazeIn[0], T.mazeIn[1]));
  const split = ease(ramp(w, T.split[0], T.split[1]));
  const fore = ease(ramp(w, T.foreground[0], T.foreground[1])) * (1 - ease(ramp(w, T.background[0], T.background[1])));
  const out = 1 - ramp(w, T.fadeOut[0], T.fadeOut[1]);
  return [0, 1].map((side) => {
    const x = lerp(lerp(HALF_W, SIDE_CENTER_X[side], split), SIDE_CENTER_X[side], fore);
    const y = lerp(lerp(STAGE_H / 2 - 60, MAZE_Y, split), MAZE_FOREGROUND_Y, fore);
    const size = lerp(lerp(MAZE_INTRO, MAZE_SMALL, split), MAZE_FOREGROUND, fore);
    return { x, y, size, alpha: appear * out * (1 - CLOSE_UP_MAZE_FADE * window4(w, ...T.closeUps)) };
  });
}

export function labelsAt(w: number): Label[] {
  const small = 26;
  const out: Label[] = [
    { text: S.labels.findPath, x: HALF_W, y: STAGE_H / 2 + 230, size: 34, alpha: window4(w, ...T.findPath) },
    { text: S.labels.decode, x: decodePoint(0).x, y: NETWORK_Y - 150, size: small, alpha: window4(w, 18.6, 19.4, 24.5, 25.3) },
    { text: S.labels.embed, x: embedPoint(0).x, y: NETWORK_Y - 150, size: small, alpha: window4(w, 22.6, 23.4, 26.5, 27.3) },
    { text: S.labels.continuousState, x: SIDE_CENTER_X[1], y: LOOP_Y + 110, size: small, alpha: window4(w, 33, 33.8, 38.5, 39.3) },
    { text: S.labels.sameAnswer, x: HALF_W, y: NETWORK_Y + 130, size: 34, alpha: window4(w, ...T.sameAnswer) },
    { text: S.labels.thinkTokens, x: SIDE_CENTER_X[0], y: STRIP_Y + 20, size: 34, alpha: window4(w, ...T.closing) },
    { text: S.labels.thinkVectors, x: SIDE_CENTER_X[1], y: STRIP_Y + 20, size: 34, alpha: window4(w, ...T.closing) },
  ];
  for (const side of [0, 1]) {
    out.push({ text: S.labels.hiddenState, x: outputPoint(side).x, y: NETWORK_Y - 100, size: small, alpha: window4(w, ...T.hiddenLabel) });
  }
  return out;
}

/** One short caption per scene, fading in and out with the scene. */
export function hintsAt(w: number): Label[] {
  return SCENES.map((s) => ({
    text: S.hints[s.id as keyof typeof S.hints], x: HALF_W, y: HINT_Y, size: HINT_SIZE, caption: true,
    alpha: window4(w, s.start, s.start + HINT_FADE_SECONDS, s.end - HINT_FADE_SECONDS, s.end),
  }));
}

export function counterLabel(side: number, value: number, alpha: number): Label {
  return { text: `${S.labels.tokens}: ${value}`, x: SIDE_CENTER_X[side], y: COUNTER_Y, size: 24, alpha };
}

export function headingsAt(w: number): Label[] {
  const alpha = ease(ramp(w, T.headingsIn[0], T.headingsIn[1]));
  return [
    { text: S.labels.explicit, x: SIDE_CENTER_X[0], y: HEADING_Y, size: 30, alpha, pinTop: true },
    { text: S.labels.latent, x: SIDE_CENTER_X[1], y: HEADING_Y, size: 30, alpha, pinTop: true },
  ];
}

export function answerAt(w: number): Frame['answer'] {
  const alpha = ramp(w, T.finalDecode[1] - 0.5, T.finalDecode[1]) * (1 - ramp(w, SCENES[SCENE.answer].end - 0.6, SCENES[SCENE.answer].end));
  if (alpha <= 0) return null;
  return { alpha, merge: ease(ramp(w, T.answerMerge[0], T.answerMerge[1])), from: [decodePoint(0), decodePoint(1)] };
}

export function separatorAt(w: number): number {
  return ease(ramp(w, T.headingsIn[0], T.headingsIn[1])) * (1 - window4(w, 18, 19.5, 44.5, 46));
}

export function fadeAt(w: number): number {
  return Math.min(ease(ramp(w, T.fadeIn[0], T.fadeIn[1])), 1 - ease(ramp(w, T.fadeOut[0], T.fadeOut[1])));
}

export function solvedAt(w: number): number {
  return ease(ramp(w, T.solved[0], T.solved[1])) * (w < SCENES[SCENE.conclusion].end ? 1 : 0);
}
