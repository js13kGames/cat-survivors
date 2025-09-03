import { testVisible } from "./camera";
import { ctx, dt } from "./system";
import { atan2, exp, PI, sin, TAU } from "./math";
import { easeQuadOut } from "./utils";

export const enum ParticleType {
  Paw = 0,
  RoundSpark = 1,
  Smoke = 2,
  Whip = 3,
  Oval = 4,
}

interface Particle {
  type: ParticleType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  va: number;
  t: number;
  damp: number;
  maxTime: number;
  color: string;
  scale?: number;
  sy?: number;
}

export const groundParticles: Particle[] = [];
export const overlayParticles: Particle[] = [];

export const drawOverlayParticles = () =>
  updateAndDrawParticles(overlayParticles);

export const drawGroundParticles = () =>
  updateAndDrawParticles(groundParticles);

const updateAndDrawParticles = (list: Particle[]) => {
  ctx.lineWidth = 1;
  for (let i = 0; i < list.length; ++i) {
    const p = list[i];
    p.t += dt;
    if (p.t >= p.maxTime) {
      list.splice(i--, 1);
    } else {
      const t = p.t / p.maxTime;
      p.vx *= exp(-dt * p.damp);
      p.vy *= exp(-dt * p.damp);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (testVisible(p.x, p.y, 10)) {
        ctx.save();
        ctx.translate(p.x, p.y);
        const a = p.r + p.va * atan2(p.vy, p.vx);
        ctx.strokeStyle = ctx.fillStyle = p.color;
        switch (p.type) {
          case ParticleType.Paw:
            drawPaw(a, t);
            break;
          case ParticleType.RoundSpark:
            drawSpark(a, t, p.scale ?? 1);
            break;
          case ParticleType.Whip:
            drawWhip(a, t, p.scale ?? 1);
            break;
          case ParticleType.Smoke:
            drawSmoke(a, t, p.scale ?? 1, p.sy ?? 1);
            break;
        }
        ctx.restore();
      }
    }
  }
};

const drawPaw = (r: number, t: number) => {
  ctx.rotate(r + sin(t * PI));
  ctx.translate(0, 10 * sin(-PI / 2 + t * PI));
  ctx.scale(1, 15 * sin(t * t * PI));
  ctx.beginPath();
  ctx.moveTo(0, -1);
  ctx.lineTo(0, 0);
  ctx.moveTo(-2, -1);
  ctx.lineTo(-2, 0);
  ctx.moveTo(2, -1);
  ctx.lineTo(2, 0);
  ctx.stroke();
};

const drawSpark = (r: number, t: number, scale: number) => {
  const s = scale * (1 - t ** 2);
  ctx.rotate(r);
  ctx.scale(s, s * 0.5);
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, TAU);
  ctx.fill();
};

const drawWhip = (r: number, t: number, scale: number) => {
  const s = scale * (1 - t ** 2);
  ctx.rotate(r);
  ctx.scale(s, s * 0.5);
  ctx.beginPath();
  if (t < 0.5) {
    ctx.arc(0, 0, 4, 0, TAU, true);
    ctx.clip();
    ctx.arc(-3 + 3 * t, 0, 8 * easeQuadOut(t), 0, TAU, false);
    ctx.fill();
  }
};

const drawSmoke = (r: number, t: number, scale: number, sy: number) => {
  const s = scale * (1 - t ** 2);
  ctx.rotate(r);
  ctx.scale(s, s * sy);
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, TAU);
  ctx.fill();
};
