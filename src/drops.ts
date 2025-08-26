import { WORLD_SCALE_Y } from "./const";
import { drawChest } from "./draw";
import { DropItem, EntityType, type Drop, type Entity } from "./entity_type";
import { ctx, time } from "./system";
import { bwColor } from "./utils";

export const drops: Drop[] = [];

export const drawDrop = (drop: Drop) => {
  ctx.save();
  ctx.translate(
    drop.x,
    drop.y * WORLD_SCALE_Y -
      3 +
      Math.sin(time + drop.anim0) +
      // -5 * (1 - (1 - drop.captureTime) ** 2)
      -12 * Math.sin(drop.captureTime * 2.5)
  );
  if (drop.item === DropItem.Magnet) {
    ctx.rotate(Math.PI / 6);
    ctx.fillStyle = bwColor(Math.sin(time * 8) / 2 + 0.5);
    ctx.fillRect(-3, -2, 6, 4);
    ctx.fillStyle = "#f00";
    ctx.fillRect(-2, -1, 2, 2);
    ctx.fillStyle = "#00f";
    ctx.fillRect(0, -1, 2, 2);
  } else if (drop.item === DropItem.Bomb) {
    // ctx.rotate(Math.PI / 4);
    // ctx.fillStyle = bwColor(Math.sin(time * 4) / 2 + 0.5);
    // ctx.fillRect(-2, -2, 4, 4);

    ctx.rotate((Math.sin(time * 4) * Math.PI) / 10);
    const s = Math.cos(time * 4);
    //ctx.scale(Math.cos(time * 4) ** 0.5, 1);
    ctx.fillStyle = bwColor(Math.sin(time * 8) / 2 + 0.5);
    ctx.fillRect(-2 * s, -2, 4 * s, 1);
    ctx.fillRect(-0.5, -4, 1, 6);
  } else if (drop.item === DropItem.Chest) {
    drawChest();
  } else {
    ctx.beginPath();
    ctx.ellipse(
      0,
      0,
      drop.radius + Math.sin(drop.anim0 + time * 13) / 8,
      drop.radius + Math.cos(drop.anim0 + time * 19) / 8,
      0,
      0,
      Math.PI * 2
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
  const l = Math.random() * 100;
  const a = Math.random() * Math.PI * 2;
  const radius = item === DropItem.Chest ? 5 : amount;
  drops.push({
    x,
    y,
    item: item,
    type: EntityType.Drop,
    count: amount,
    vx: l * Math.cos(a),
    vy: l * Math.sin(a),
    shadowSize: radius,
    radius: radius,
    captured: 0,
    captureTime: 0,
    anim0: Math.random() * 10,
  });
};
