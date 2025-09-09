import { fillCircle } from "./draw";
import { exp, PI, random, sin } from "./math";
import { type Particle } from "./particle_types";
import { gameHeight, gameWidth, rawDeltaTime } from "./system";

let gen = 0;
let list: Particle[] = [];

export const resetLevelUpParticles = () => {
  gen = 0;
  list = [];
};

export const doLevelUpParticles = () => {
  gen += rawDeltaTime * 300;
  while (gen > 0) {
    list.push({
      x: random() * gameWidth,
      y: random() * gameHeight - 50,
      r: 0,
      damp: 3,
      t: 0,
      va: 0,
      maxTime: 1 + random(),
      color: "hsl(" + ((random() * 360) | 0) + ",100%,70%)",
      type: 0,
      vx: 100 * (random() - 0.5),
      vy: 100 + random() * 100,
      scale: random() * 4,
    });

    --gen;
  }

  for (let i = 0; i < list.length; ++i) {
    const p = list[i];
    p.t += rawDeltaTime;
    if (p.t >= p.maxTime) {
      list.splice(i--, 1);
    } else {
      const t = p.t / p.maxTime;
      p.vx *= exp(-rawDeltaTime * p.damp);
      p.vy *= exp(-rawDeltaTime * p.damp);
      p.x += p.vx * rawDeltaTime;
      p.y += p.vy * rawDeltaTime;
      fillCircle(
        p.x,
        p.y,
        0.001 + p.scale! * sin(t * PI) * (0.7 + 0.3 * sin(t * 32)),
        p.color
      );
    }
  }
};
