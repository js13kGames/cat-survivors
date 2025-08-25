export const enum EntityType {
  Player = 0,
  Enemy = 1,
  Drop = 2,
}

export const enum EnemyType {
  Blob = 0,
  Box = 1,
  Fly = 2,
  Snake = 3,
}

export interface Entity {
  type: EntityType;
  hp: number;
  hpMax: number;
  x: number;
  y: number;
  shadowSize: number;
  radius: number;
  hit: number;
  vx: number;
  vy: number;
  deadTime: number;
}

export interface Cat extends Entity {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  x3: number;
  y3: number;
  hitRadius: number;
  wobble: number;
}

export interface Enemy extends Entity {
  moveTime: number;
  attackTimer: number;
  dropXp: number;
  maxVelocity: number;
  enemyType: EnemyType;
  deadTimeMax: number;
  sinMove: number;
}
