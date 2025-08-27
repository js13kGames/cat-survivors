import { drawIcon, drawTextCenter } from "./bubble";
import {
  playSound_getXp,
  playSound_levelup,
  playSound_levelup2,
} from "./sounds";
import { addXp, getWeaponOrPassiveCount, slots, stats } from "./stats";
import {
  ctx,
  gameHeight,
  gameWidth,
  pointerDown,
  pointerIsDown,
  pointerX,
  pointerY,
  rawDeltaTime,
  rawTime,
  setGamePause,
} from "./system";
import {
  CharItem_Icons,
  CharItem_Names,
  createSlotInstance,
  getCharItemMaxLevel,
  getCharItemPassive,
  StatKey,
  type CharItem,
} from "./upgrade_types";
import { reach, shuffle } from "./utils";

let rolledUpgrades: CharItem[] = [0, 1, 2];
let cardPush: number[] = [0, 0, 0];
let levelUpOpen = 0;
let newItem = 0;
let levelUpActive = 0;
let levelUpPaused = 0;
let levelUpPausedTime = 0;
let newItemSpinTime = 0;

const upgradeCard = (
  x: number,
  y: number,
  index: number,
  upgrade: number,
  scale: number,
  enabled: number
) => {
  const w = 90;
  const h = 150;
  const tx = -w / 2 + x;
  const ty = -h / 2 + y;
  const over =
    enabled &&
    pointerX >= tx &&
    pointerY >= ty &&
    pointerX <= tx + w &&
    pointerY <= ty + h;

  ctx.fillStyle = over ? "gray" : "#444";
  ctx.save();
  ctx.translate(x, y + (gameHeight / 2) * (1 - levelUpOpen) ** 3);
  ctx.rotate(-0.01 + index * 0.01);
  ctx.scale(scale, scale);
  ctx.fillRect(-w / 2, -h / 2, w, h);
  const level = slots.find((s) => s.type === upgrade)?.level || 0;
  drawTextCenter(
    0,
    -h / 2 + 30,
    level ? "Lvl. " + (level + levelUpActive) : "New!",
    level ? "#fff" : "#FF0",
    10
  );
  drawTextCenter(0, -h / 2 + 15, CharItem_Names[upgrade], "#fff", 10);
  drawIcon(0, 0, CharItem_Icons[upgrade], 40 + Math.sin(rawTime * 8));

  ctx.restore();

  if (over && pointerDown) {
    cardPush[index] = 1;
  } else if (!pointerIsDown) {
    if (over && cardPush[index]) {
      pickCharItem(upgrade);
      levelUpActive = 0;
      playSound_levelup();
      levelUpPaused = 1;
      cardPush[index] = 0;
    } else {
      cardPush[index] = 0;
    }
  }
};

export const openLevelUp = (isNewItem: number) => {
  if (!levelUpPaused && !levelUpActive) {
    rolledUpgrades = [
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
    ].filter((x: CharItem) => {
      const slot = slots.find((s) => s.type == x);
      if (slot) {
        if (slot.level < getCharItemMaxLevel(x)) {
          return true;
        }
      } else {
        if (getCharItemPassive(x)) {
          return getWeaponOrPassiveCount(1) < stats[StatKey.PassiveSlots];
        } else {
          return getWeaponOrPassiveCount(0) < stats[StatKey.WeaponSlots];
        }
      }
    });
    shuffle(rolledUpgrades);
    levelUpActive = 1;
    newItemSpinTime = 0;
    setGamePause(0);
    newItem = isNewItem;
    if (isNewItem) {
      for (let i = 0; i < rolledUpgrades.length; ) {
        const type = rolledUpgrades[i];
        if (!slots.find((s) => s.type === type)) {
          rolledUpgrades.splice(0, 1);
          rolledUpgrades.push(type);
        } else {
          break;
        }
      }
    } else {
      playSound_levelup2();
    }
  }
};

export const levelUpScreen = (): void => {
  levelUpOpen = reach(levelUpOpen, levelUpActive, rawDeltaTime * 2);
  levelUpPausedTime = reach(levelUpPausedTime, levelUpPaused, rawDeltaTime * 2);
  newItemSpinTime = reach(newItemSpinTime, 1, rawDeltaTime / 3);
  if (levelUpPaused && pointerDown) {
    levelUpPaused = 0;
    setGamePause(1);
  }
  if (levelUpPausedTime > 0) {
    const s = ((1 - levelUpOpen) * levelUpPausedTime) ** 2;
    drawTextCenter(
      gameWidth / 2,
      gameHeight / 2 + 50,
      "Get Ready!",
      "#fff",
      15 * s
    );
    drawTextCenter(
      gameWidth / 2,
      gameHeight / 2 + 70,
      "Tap to continue!",
      "#fff",
      10 * s
    );
  }
  if (levelUpOpen > 0) {
    drawTextCenter(
      gameWidth / 2,
      50 - (gameHeight / 2) * (1 - levelUpOpen) ** 3,
      newItem ? "New Item!" : "Level Up!",
      "#ff0",
      15
    );
    if (newItem) {
      const r = 50 - 50 * (1 - Math.pow(1 - newItemSpinTime, 5));
      // const r = 3 * newItemSpinTime;
      const i = Math.round(r);
      const sh = r - i;

      upgradeCard(
        gameWidth / 2,
        gameHeight / 2, // - 50 * Math.sin(Math.PI * newItemSpinTime ** 2),
        0,
        rolledUpgrades[i % rolledUpgrades.length],
        1 - (1 - newItemSpinTime) ** 2,
        +(i < 1)
      );
    } else {
      upgradeCard(
        gameWidth / 2 - 110,
        gameHeight / 2,
        0,
        rolledUpgrades[0],
        1,
        1
      );
      upgradeCard(gameWidth / 2, gameHeight / 2, 1, rolledUpgrades[1], 1, 1);
      upgradeCard(
        gameWidth / 2 + 110,
        gameHeight / 2,
        2,
        rolledUpgrades[2],
        1,
        1
      );
    }
  }
};

const pickCharItem = (charItem: CharItem) => {
  const s = slots.find((s) => s.type === charItem);
  if (s) {
    ++s.level;
  } else {
    slots.push(createSlotInstance(charItem));
  }
};

export const addCatXp = (count: number) => {
  playSound_getXp();
  if (addXp(count)) {
    openLevelUp(0);
  }
};
