import { zzfx } from "./zzfx";

// old XP = [
//   0.1,
//   ,
//   207,
//   ,
//   0.08,
//   0.19,
//   3,
//   1.7,
//   1,
//   ,
//   ,
//   ,
//   0.09,
//   0.4,
//   ,
//   0.1,
//   0.07,
//   0.61,
//   0.02,
//   0.01,
//   -2045,
// ],
const sounds = [
  // levelup
  [
    0.4,
    ,
    237,
    0.02,
    0.28,
    0.35,
    ,
    2.5,
    ,
    5,
    196,
    0.14,
    ,
    ,
    ,
    ,
    0.17,
    0.59,
    0.11,
    ,
    -536,
  ],
  // level up 2
  [0.1, , , 0.07, 0.23, 0.29, , 3.8, -5, , , , , 0.3, , , , 0.8, 0.25],
  // collect
  [1 / 8, , 1675, , 0.06, 0.24, 1, 1.82, , , 837, 0.06],
  // [, , 224, 0.02, 0.02, 0.08, 1, 1.7, -13.9, , , , , , 6.7],
  [
    ,
    ,
    101,
    0.01,
    0.01,
    0.15,
    1,
    2.9,
    -5,
    7,
    ,
    ,
    ,
    1.2,
    17,
    ,
    0.13,
    0.52,
    0.04,
    ,
    -2025,
  ],
  [, , 914, 0.01, 0.02, 0.03, , 3.9, -52, , , , , , 24, , 0.08, 0.53, 0.01],
  [
    0.1,
    ,
    415,
    0.02,
    0.02,
    0.08,
    4,
    2.6,
    -1,
    16,
    ,
    ,
    ,
    1.5,
    ,
    0.1,
    ,
    0.88,
    0.09,
  ],
  // cat Ouch
  [1 / 2, 1, 56, , 0.16, 0.46, 2, , 14, -49, , , , , , , , 0.81, , 0.17, -527],
  // lightning
  [1 / 8, , 304, 0.1, 0.3, , 5, 0.1, -46, , , , , , -165],
  // shoot wind
  [, , 150, 0.05, , 0.05, , 1.3, , , , , , 3],
];

export const enum Snd {
  LevelUp1 = 0,
  LevelUp2 = 1,
  Collect = 2,
  Hit = 3,
  Kick = 4,
  Noise = 5,
  CatOuch = 6,
  Lightning = 7,
  ShootWind = 8,
}

let r: number[] = [];

export const playSound = (id: number) => {
  if (!r[id]) {
    zzfx(...sounds[id]);
    r[id] = 1;
  }
};

export const playSound_getXp = () => playSound(2);
export const playSound_hit = () => playSound(3);

export const playSound_kick = () => playSound(4);

export const resetSounds = () => (r = []);

export const playSound_noise = () => playSound(5);

export const playSound_catOuch = () => playSound(6);
