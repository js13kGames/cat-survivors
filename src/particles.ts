import { testVisible, visibleX0 } from "./camera";
import { WORLD_SCALE_Y } from "./const";
import { ctx, dt } from "./system";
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
  for (let i = 0; i < list.length; ++i) {
    const p = list[i];
    p.t += dt;
    if (p.t >= p.maxTime) {
      list.splice(i--, 1);
    } else {
      const t = p.t / p.maxTime;
      p.vx *= Math.exp(-dt * p.damp);
      p.vy *= Math.exp(-dt * p.damp);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (testVisible(p.x, p.y, 10)) {
        switch (p.type) {
          case ParticleType.Paw:
            drawPaw(p.x, p.y, p.r, t, p.color);
            break;
          case ParticleType.RoundSpark:
            drawSpark(
              p.x,
              p.y,
              Math.atan2(p.vy, p.vx),
              t,
              p.color,
              p.scale ?? 1
            );
            break;
          case ParticleType.Whip:
            drawWhip(
              p.x,
              p.y,
              Math.atan2(p.vy, p.vx),
              t,
              p.color,
              p.scale ?? 1
            );
            break;
          case ParticleType.Smoke:
            drawSmoke(p.x, p.y, p.r, t, p.color, p.scale ?? 1, p.sy ?? 1);
            break;
        }
      }
    }
  }
};

const drawPaw = (x: number, y: number, r: number, t: number, color: string) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r + Math.sin(t * Math.PI));
  ctx.translate(0, 10 * Math.sin(-Math.PI / 2 + t * Math.PI));
  ctx.scale(1, 15 * Math.sin(t * t * Math.PI));
  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.moveTo(0, -1);
  ctx.lineTo(0, 0);
  ctx.moveTo(-2, -1);
  ctx.lineTo(-2, 0);
  ctx.moveTo(2, -1);
  ctx.lineTo(2, 0);
  ctx.stroke();

  ctx.restore();
};

const drawSpark = (
  x: number,
  y: number,
  r: number,
  t: number,
  color: string,
  scale: number
) => {
  const s = scale * (1 - t ** 2);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r);
  ctx.scale(s, s * 0.5);
  ctx.beginPath();
  ctx.fillStyle = color;
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
};

const drawWhip = (
  x: number,
  y: number,
  r: number,
  t: number,
  color: string,
  scale: number
) => {
  const s = scale * (1 - t ** 2);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r);
  ctx.scale(s, s * 0.5);
  ctx.beginPath();
  ctx.fillStyle = color;
  // const p = new Path2D();
  if (t < 0.5) {
    ctx.arc(0, 0, 4, 0, Math.PI * 2, true);
    ctx.clip();
    ctx.arc(-3 + 3 * t, 0, 8 * easeQuadOut(t), 0, Math.PI * 2, false);
    ctx.fill();
  }

  ctx.restore();
};

const drawSmoke = (
  x: number,
  y: number,
  r: number,
  t: number,
  color: string,
  scale: number,
  sy: number
) => {
  const s = scale * (1 - t ** 2);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r);
  ctx.scale(s, s * sy);
  ctx.beginPath();
  ctx.fillStyle = color;
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
};
