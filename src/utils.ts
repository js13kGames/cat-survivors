export const clamp = (x: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, x));

export const reach = (t0: number, t1: number, v: number): number => {
  if (t0 < t1) {
    return Math.min(t0 + v, t1);
  } else if (t0 > t1) {
    return Math.max(t0 - v, t1);
  }
  return t0;
};

export const lerp = (a: number, b: number, t: number): number =>
  a * (1 - t) + b * t;

export const shuffle = <T>(array: T[]): void => {
  for (let i = 0; i < array.length; ++i) {
    const idx = (Math.random() * array.length) | 0;
    // swap
    const temp = array[idx];
    array[idx] = array[i];
    array[i] = temp;
  }
};

export const bwColor = (t: number) =>
  "#" + ((t * 16) | 0).toString(16).repeat(3);

export const easeQuadOut = (t: number) => t * (2 - t);

export const css_rgb = (x: number) => "#" + x.toString(16).padStart(6, "0");

export const formatMMSS = (seconds: number) => {
  const m = "" + ((seconds / 60) | 0);
  const s = "" + (seconds % 60 | 0);
  return m.padStart(2, "0") + ":" + s.padStart(2, "0");
};
