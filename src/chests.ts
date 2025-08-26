import { testVisible } from "./camera";
import { WORLD_SCALE_Y } from "./const";
import type { EntityBase } from "./entity_type";

export const chests: EntityBase[] = [];
export const arrowsToDraw: EntityBase[] = [];

export const updateChests = (cat: EntityBase, objectsToDraw: EntityBase[]) => {
  arrowsToDraw.length = 0;
  for (let i = 0; i < chests.length; ++i) {
    const chest = chests[i];
    const l = Math.hypot(cat.x - chest.x, cat.y - chest.y);
    if (l <= cat.radius + chest.radius) {
      chests.splice(i--, 1);
    } else {
      if (testVisible(chest.x, chest.y * WORLD_SCALE_Y, chest.radius * 4)) {
        objectsToDraw.push(chest);
      } else {
      }
    }
  }
};

export const drawArrows = () => {
  for (let i = 0; i < arrowsToDraw.length; ++i) {
    const arrow = arrowsToDraw[i];
  }
};
