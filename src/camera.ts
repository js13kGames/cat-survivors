import { DEBUG_CAMERA } from "./const";
import {
  ctx,
  gameHeight,
  gameWidth,
  pointerX,
  pointerY,
  rawDeltaTime,
} from "./system";
import { max, random } from "./math";

let cameraX = 0;
let cameraY = 0;
export let cameraPointerX = 0;
export let cameraPointerY = 0;
export let visibleX0 = 0;
export let visibleY0 = 0;
export let visibleX1 = 0;
export let visibleY1 = 0;
let shakeTime = 0;
export const beginCamera = (x: number, y: number, scale: number) => {
  cameraX = x;
  cameraY = y;
  shakeTime = max(0, shakeTime - rawDeltaTime * 8);
  const cameraShakeValueX = (4 * shakeTime * (random() - 0.5)) | 0;
  const cameraShakeValueY = (4 * shakeTime * (random() - 0.5)) | 0;
  ctx.save();
  ctx.translate(gameWidth / 2, gameHeight / 2);
  ctx.scale(scale, scale);
  ctx.translate(-cameraX + cameraShakeValueX, -cameraY + cameraShakeValueY);
  cameraPointerX = (pointerX - gameWidth / 2) / scale + cameraX;
  cameraPointerY = (pointerY - gameHeight / 2) / scale + cameraY;

  const frac = (DEBUG_CAMERA ? 0.4 : 0.5) / scale;
  visibleX0 = cameraX - frac * gameWidth;
  visibleX1 = cameraX + frac * gameWidth;
  visibleY0 = cameraY - frac * gameHeight;
  visibleY1 = cameraY + frac * gameHeight;
};

export const shakeCamera = (value: number) => (shakeTime = value);

export const testVisible = (x: number, y: number, padding: number) =>
  x > visibleX0 - padding &&
  x < visibleX1 + padding &&
  y > visibleY0 - padding &&
  y < visibleY1 + padding;
