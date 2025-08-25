import { zzfx } from "./zzfx";

export const playSound_levelup = () =>
  zzfx(
    ...[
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
    ]
  );

export const playSound_levelup2 = () =>
  zzfx(...[0.1, , , 0.07, 0.23, 0.29, , 3.8, -5, , , , , 0.3, , , , 0.8, 0.25]);

export const playSound_getXp = () =>
  zzfx(
    ...[
      0.3,
      ,
      207,
      ,
      0.08,
      0.19,
      3,
      1.7,
      1,
      ,
      ,
      ,
      0.09,
      0.4,
      ,
      0.1,
      0.07,
      0.61,
      0.02,
      0.01,
      -2045,
    ]
  );

export const playSound_hit = () =>
  zzfx(
    ...[
      2.5,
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
    ]
  );

let kick0 = 0;
export const playSound_kick = () =>
  !kick0++ &&
  zzfx(
    ...[
      2.1,
      ,
      914,
      0.01,
      0.02,
      0.03,
      ,
      3.9,
      -52,
      ,
      ,
      ,
      ,
      ,
      24,
      ,
      0.08,
      0.53,
      0.01,
    ]
  );

export const resetSounds = () => {
  kick0 = 0;
};

export const playSound_noise = () =>
  zzfx(
    ...[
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
    ]
  );
