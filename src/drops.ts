import { WORLD_SCALE_Y } from "./const";
import { drawChest } from "./draw";
import { DropItem, EntityType, type Drop, type Entity } from "./entity_type";
import { ctx, time } from "./system";
import { cos, PI, random, sin, TAU } from "./math";
import { bwColor } from "./colors";
import { drops } from "./entities";

export const drawDrop = (drop: Drop) => {
  ctx.save();
  ctx.translate(
    drop.x,
    drop.y * WORLD_SCALE_Y -
      2 +
      sin(time * 4 + drop.anim0) / 2 +
      // -5 * (1 - (1 - drop.captureTime) ** 2)
      -12 * sin(drop.captureTime * 2.5)
  );
  if (drop.item === DropItem.Magnet) {
    ctx.rotate(PI / 6);
    ctx.fillStyle = bwColor(sin(time * 8) / 2 + 0.5);
    ctx.fillRect(-3, -2, 6, 4);
    ctx.fillStyle = "#f00";
    ctx.fillRect(-2, -1, 2, 2);
    ctx.fillStyle = "#00f";
    ctx.fillRect(0, -1, 2, 2);
  } else if (drop.item === DropItem.Bomb) {
    // ctx.rotate(PI / 4);
    // ctx.fillStyle = bwColor(sin(time * 4) / 2 + 0.5);
    // ctx.fillRect(-2, -2, 4, 4);

    ctx.rotate((sin(time * 4) * PI) / 10);
    const s = cos(time * 4);
    //ctx.scale(cos(time * 4) ** 0.5, 1);
    ctx.fillStyle = bwColor(sin(time * 8) / 2 + 0.5);
    ctx.fillRect(-2 * s, -2, 4 * s, 1);
    ctx.fillRect(-0.5, -4, 1, 6);
  } else if (drop.item === DropItem.Chest) {
    drawChest(drop.anim0);
  } else {
    ctx.beginPath();
    ctx.ellipse(
      0,
      0,
      drop.radius + sin(drop.anim0 + time * 13) / 8,
      drop.radius + cos(drop.anim0 + time * 19) / 8,
      0,
      0,
      TAU
    );
    ctx.lineWidth = 1;
    if (drop.item === DropItem.Xp) {
      ctx.fillStyle = "#0f0";
      ctx.strokeStyle = "#9f6";
    } else {
      ctx.fillStyle = "#900";
      ctx.strokeStyle = "#fcc";
    }
    ctx.stroke();
    ctx.fill();
  }
  ctx.restore();
};

export const addDropItem = (
  x: number,
  y: number,
  item: DropItem,
  amount: number
) => {
  const radius = item === DropItem.Chest ? 5 : amount;
  drops.push({
    x,
    y: y + 1,
    item: item,
    type: EntityType.Drop,
    count: amount,
    vx: 0,
    vy: 0,
    shadowSize: radius,
    radius: radius,
    captured: 0,
    captureTime: 0,
    anim0: random() * 10,
  });
};
