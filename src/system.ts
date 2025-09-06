import { min } from "./math";
import { audioContext } from "./zzfx";

export const ctx = c.getContext("2d", { alpha: false })!;
ctx.imageSmoothingEnabled = false;
//ctx.imageSmoothingQuality = "low";

export let pointerX = 0;
export let pointerY = 0;
export let pointerIsDown = 0;
export let pointerDown = 0;
export let pointerIsMouse = 0;
export let frameIndex = 0;
export let time = 0;
export let rawTime = 0;
export let dt = 0;
export let rawDeltaTime = 0;
let prevTime = 0;
export const SIZE = 320;
export let gameWidth = 0;
export let gameHeight = 0;
export let gameScale = 1;

export let timeScale = 1;
let gameSleepTimer = 0;

export let keyboardIsDown: Record<string, number> = {};
export let keyboardDown: Record<string, number> = {};
export let keyboardUp: Record<string, number> = {};

export const setGameTimeScale = (pauseFactor: number) => {
  timeScale = pauseFactor;
};

const unlockAudio = () => audioContext.state[0] == "s" && audioContext.resume();

document.onkeydown = (e) => {
  keyboardIsDown[e.code] = 1;
  keyboardDown[e.code] = 1;
};

document.onkeyup = (e) => {
  unlockAudio();
  keyboardIsDown[e.code] = 0;
  keyboardDown[e.code] = 0;
  keyboardUp[e.code] = 1;
};

export const isAnyKeyDown = () =>
  pointerDown || Object.keys(keyboardDown).length;

export const beginFrame = (_t: number) => {
  // if (_t - rawTime < 1 / 60) return 1;
  prevTime = rawTime;
  rawTime = _t;
  rawDeltaTime = rawTime - prevTime;
  dt = gameSleepTimer > 0 ? 0.0005 : rawDeltaTime * timeScale;
  time += dt;
  ++frameIndex;
  ctx.reset();
  ctx.scale(gameScale, gameScale);
  gameSleepTimer -= rawDeltaTime;
};

export const sleepGame = (time: number) => {
  gameSleepTimer = time;
};

const resize = (
  _?: UIEvent,
  w: number = b.clientWidth,
  h: number = b.clientHeight,
  dpr: number = devicePixelRatio
) => {
  c.style.width = w + "px";
  c.style.height = h + "px";
  c.width = w *= dpr;
  c.height = h *= dpr;
  gameScale = min(w, h) / SIZE;
  gameWidth = w / gameScale;
  gameHeight = h / gameScale;
};
onresize = resize;
resize();

export const endFrame = () => {
  pointerDown = 0;
  keyboardDown = {};
  keyboardUp = {};
};

c.onpointerdown = (
  p: PointerEvent,
  scale = min(b.clientWidth, b.clientHeight) / SIZE
) => {
  unlockAudio();
  if (p.isPrimary) {
    pointerX = p.x / scale;
    pointerY = p.y / scale;
    pointerIsDown = pointerDown = 1;
    pointerIsMouse = +(p.pointerType === "mouse");
  }
};

c.onpointermove = (
  p: PointerEvent,
  scale = min(b.clientWidth, b.clientHeight) / SIZE
) => {
  if (p.isPrimary) {
    pointerX = p.x / scale;
    pointerY = p.y / scale;
  }
};

c.onpointerup = (p) => {
  unlockAudio();
  if (p.isPrimary) {
    pointerIsDown = 0;
  }
};
