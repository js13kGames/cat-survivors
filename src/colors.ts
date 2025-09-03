// export let color_ground = "#234";
// export let color_shadows = "#223";
// export let color_ground_dark = "#1F2F3F";

import { css_rgba, lerp_rgb } from "./utils";

export let color_ground = "#672";
export let color_ground_dark = "#647322";
export let color_shadows = "#561";
// export let color_shadows = "#647322";

export let color_deco_base = "gray";
export let color_deco_hl = "white";
export const color_debug_red = "#F00";
export let color_stroke_black = "black";
export let color_gray = "gray";

export const enum ColorId {
  Black = 0,
  White = 1,
  Ground = 2,
  GroundDark = 3,
  Shadows = 4,
}

export const COLORS = [
  0, 0xffffff,

  //color_ground
  0x667722,
  //color_ground_dark
  0x647322,
  //shadows
  0x556611,
];

export const bwColor = (t: number) =>
  css_rgba(lerp_rgb(COLORS[0], COLORS[1], t));
