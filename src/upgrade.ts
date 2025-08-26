import { drawTextCenter } from "./bubble";
import {
  playSound_getXp,
  playSound_levelup,
  playSound_levelup2,
} from "./sounds";
import {
  ctx,
  dt,
  gameHeight,
  gameWidth,
  pointerDown,
  pointerIsDown,
  pointerX,
  pointerY,
  rawDeltaTime,
  setGamePause,
} from "./system";
import { reach, shuffle } from "./utils";

export const enum UpgradeKind {
  MaxHp = 0,
  MoveSpeed = 1,
  MagnetRadius = 2,
  PawDamage = 3,
  PawSpeed = 4,
  PawDistance = 5,
}

const texts = [
  "+ Max HP",
  "+ Move Speed",
  "+ Pick Radius",
  "+ Paw damage",
  "+ paw speed",
  "+ paw distance",
];

let rolledUpgrades: UpgradeKind[] = [0, 1, 2];
let cardPush: number[] = [0, 0, 0];
let levelUpOpen = 0;
let newItem = 0;
let levelUpActive = 0;
let levelUpPaused = 0;
let levelUpPausedTime = 0;
let newItemSpin = 0;
let newItemSpinTime = 0;
export let xp: number = 0;
export let level: number = 0;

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
  drawTextCenter(0, -h / 2 + 15, "Lvl. " + (levels[upgrade] + 1), "#fff", 10);
  drawTextCenter(0, 0, texts[upgrade], "#fff", 10);

  ctx.restore();

  if (over && pointerDown) {
    cardPush[index] = 1;
  } else if (!pointerIsDown) {
    if (over && cardPush[index]) {
      doUpgrade(upgrade);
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
    rolledUpgrades = [0, 1, 2, 3, 4, 5];
    shuffle(rolledUpgrades);
    levelUpActive = 1;
    newItemSpin = 0;
    newItemSpinTime = 0;
    setGamePause(0);
    newItem = isNewItem;
    if (isNewItem) {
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
      const r = 50 * (1 - Math.pow(1 - newItemSpinTime, 5));
      // const r = 3 * newItemSpinTime;
      const i = Math.round(r);
      const sh = r - i;

      upgradeCard(
        gameWidth / 2,
        gameHeight / 2, // - 50 * Math.sin(Math.PI * newItemSpinTime ** 2),
        1,
        rolledUpgrades[(i - 1) % rolledUpgrades.length],
        1 - (1 - newItemSpinTime) ** 2,
        +(i >= 50)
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

let levels = [0, 0, 0, 0, 0, 0];
// let levels = [10, 5, 10, 10, 10, 10];

export const resetUpgrades = () => {
  levels = [0, 0, 0, 0, 0, 0];
  xp = 0;
  level = 0;
};

export const getHpMax = () => 50 + levels[UpgradeKind.MaxHp] * 10;
export const getMagnetRadius = () =>
  (20 * (1 + 0.2 * levels[UpgradeKind.MagnetRadius])) | 0;
export const getMoveSpeed = () => 2 + levels[UpgradeKind.MoveSpeed];

export const getPawDamage = () =>
  (10 * (1 + 0.2 * levels[UpgradeKind.PawDamage])) | 0;
export const getPawReloadSpeed = () => 0.5 + levels[UpgradeKind.PawSpeed];
export const getPawDistance = () =>
  50 * (1 + 0.2 * levels[UpgradeKind.PawDistance]);

export const getDodgeChance = () => level * 0.01;

export const getNextLevelXp = () => 5 * (level + 1) ** 2;

const doUpgrade = (upgrade: UpgradeKind) => {
  ++levels[upgrade];
};

export const addCatXp = (count: number) => {
  xp += count;
  const nextLevelXp = getNextLevelXp();
  if (xp >= nextLevelXp) {
    xp -= nextLevelXp;
    ++level;
    openLevelUp(0);
  }
  playSound_getXp();
};
