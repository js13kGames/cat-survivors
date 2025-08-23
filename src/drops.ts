import { WORLD_SCALE_Y } from "./const";
import { EntityType } from "./entity_type";
import { ctx, time } from "./system";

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
  anim0: number;
}

export const drops: Drop[] = [];

export const drawDrop = (drop: Drop) => {
  ctx.save();
  ctx.translate(drop.x, drop.y * WORLD_SCALE_Y);
  ctx.beginPath();
  ctx.ellipse(
    0,
    -2,
    drop.radius + Math.sin(drop.anim0 + time * 13) / 8,
    drop.radius + Math.cos(drop.anim0 + time * 19) / 8,
    0,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = "#0f0";
  ctx.lineWidth = 1;
  ctx.strokeStyle = "#9f6";
  ctx.stroke();
  ctx.fill();
  ctx.restore();
};

export const addXpDrop = (x: number, y: number, amount: number) => {
  const l = Math.random() * 100;
  const a = Math.random() * Math.PI * 2;
  const radius = amount;
  drops.push({
    x,
    y,
    item: DropItem.Xp,
    type: EntityType.Drop,
    count: amount,
    vx: l * Math.cos(a),
    vy: l * Math.sin(a),
    shadowSize: radius,
    radius: radius,
    captured: 0,
    anim0: Math.random() * 10,
  });
};
