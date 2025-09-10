export const enum ParticleType {
  Paw = 0,
  RoundSpark = 1,
  Smoke = 2,
  Whip = 3,
  Oval = 4,
  Hearth = 5,
  Line = 6,
}

export interface Particle {
  type: ParticleType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  rs?: number;
  va: number;
  t: number;
  damp: number;
  maxTime: number;
  color: string;
  scale?: number;
  sy?: number;
  ignoreOcclusion?: number;
}

export interface TextParticle {
  x: number;
  y: number;
  dx: number;
  dy: number;
  r: number;
  t: number;
  s: number;
  text: any;
  color: string;
  scale: number;
}
