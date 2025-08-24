import {
  ctx,
  gameHeight,
  gameWidth,
  pointerDown,
  pointerIsDown,
  pointerX,
  pointerY,
  rawDeltaTime,
} from "./system";
import { reach } from "./utils";

let vpadStartX = 0;
let vpadStartY = 0;
let vpadX = 0;
let vpadY = 0;
export let vpadDirX = 0;
export let vpadDirY = 0;
let vPadOpen = 0;
const R1 = 24;
const R2 = 8;
const DR = R1 - R2;

export const updateVPad = () => {
  if (pointerDown) {
    vpadX = pointerX;
    vpadY = pointerY;
    vpadDirX = pointerX - gameWidth / 2;
    vpadDirY = pointerY - gameHeight / 2;
    const l = Math.hypot(vpadDirX, vpadDirY);
    if (l > 0) {
      vpadDirX /= l;
      vpadDirY /= l;
    }
    vpadStartX = pointerX - DR * vpadDirX;
    vpadStartY = pointerY - DR * vpadDirY;
  } else if (pointerIsDown) {
    vpadX = pointerX;
    vpadY = pointerY;
    vpadDirX = pointerX - vpadStartX;
    vpadDirY = pointerY - vpadStartY;
    const l = Math.hypot(vpadDirX, vpadDirY);
    if (l > 0) {
      vpadDirX /= l;
      vpadDirY /= l;
    }
    if (l > DR) {
      vpadStartX = pointerX - DR * vpadDirX;
      vpadStartY = pointerY - DR * vpadDirY;
    }
  }

  vPadOpen = reach(vPadOpen, pointerIsDown, rawDeltaTime * 8);
};

export const drawVPad = (open: number) => {
  const o = open * vPadOpen;
  if (o > 0) {
    ctx.save();
    ctx.globalAlpha = o * 0.7;
    ctx.beginPath();
    ctx.arc(vpadStartX, vpadStartY, vPadOpen * R1, 0, Math.PI * 2);
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = o;
    ctx.fillStyle = "#333";
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(vpadX, vpadY, o * R2, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.restore();
  }
};
