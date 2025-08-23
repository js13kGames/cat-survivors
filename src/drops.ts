import { WORLD_SCALE_Y } from "./const";
import { EntityType } from "./entity_type";
import { ctx } from "./system";

export const enum DropItem {
  Xp = 0,
  Hp = 1,
}

export interface Drop {
  x: number;
  y: number;
  item: DropItem;
  type: EntityType.Drop;
  count: number;
  vx: number;
  vy: number;
  shadowSize: number;
  radius: number;
  captured: number;
}

export const drops: Drop[] = [];

export const drawDrop = (drop: Drop) => {
  ctx.save();
  ctx.translate(drop.x, drop.y * WORLD_SCALE_Y);
  ctx.beginPath();
  ctx.arc(0, -2, 2, 0, Math.PI * 2);
  ctx.fillStyle = "#0f0";
  ctx.fill();
  ctx.restore();
};

export const addXpDrop = (x: number, y: number) => {
  const l = Math.random() * 100;
  const a = Math.random() * Math.PI * 2;
  drops.push({
    x,
    y,
    item: DropItem.Xp,
    type: EntityType.Drop,
    count: 1,
    vx: l * Math.cos(a),
    vy: l * Math.sin(a),
    shadowSize: 2,
    radius: 2,
    captured: 0,
  });
};
