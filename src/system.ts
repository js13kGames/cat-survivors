import { min } from "./math";
import { audioContext } from "./zzfx";

const FALSE = !1;
export const ctx = c.getContext("2d", { alpha: FALSE })!;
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

export let keyboardIsDown: Record<string, number> = {};
export let keyboardDown: Record<string, number> = {};
export let keyboardUp: Record<string, number> = {};

export const setGamePause = (pauseFactor: number) => {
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

export const beginFrame = (_t: number) => {
  prevTime = rawTime;
  rawTime = _t / 1000;
  rawDeltaTime = rawTime - prevTime;
  dt = rawDeltaTime * timeScale;
  time += dt;
  ++frameIndex;
  const w = b.clientWidth;
  const h = b.clientHeight;

  gameScale = (min(w, h) * devicePixelRatio) / SIZE;
  gameWidth = (w * devicePixelRatio) / gameScale;
  gameHeight = (h * devicePixelRatio) / gameScale;
  c.width = w * devicePixelRatio;
  c.height = h * devicePixelRatio;
  c.style.width = w + "px";
  c.style.height = h + "px";
  ctx.transform(gameScale, 0, 0, gameScale, 0, 0);
};

export const endFrame = () => {
  pointerDown = 0;
  keyboardDown = {};
  keyboardUp = {};
};

c.onpointerdown = (p) => {
  unlockAudio();
  if (p.isPrimary) {
    const w = b.clientWidth;
    const h = b.clientHeight;
    const SIZE = 320;
    const scale = min(w, h) / SIZE;
    pointerX = p.clientX / scale;
    pointerY = p.clientY / scale;
    pointerIsDown = 1;
    pointerDown = 1;
    pointerIsMouse = +(p.pointerType === "mouse");
  }
};

c.onpointermove = (p) => {
  if (p.isPrimary) {
    const w = b.clientWidth;
    const h = b.clientHeight;
    const SIZE = 320;
    const scale = min(w, h) / SIZE;
    pointerX = p.clientX / scale;
    pointerY = p.clientY / scale;
  }
};

c.onpointerup = (p) => {
  unlockAudio();
  if (p.isPrimary) {
    pointerIsDown = 0;
  }
};
