import { drawIcon, drawTextCenter } from "./bubble";
import {
  playSound_getXp,
  playSound_levelup,
  playSound_levelup2,
} from "./sounds";
import {
  addStat,
  addXp,
  getStat,
  getWeaponOrPassiveCount,
  slots,
} from "./stats";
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
  CharItem,
  CharItem_Icons,
  CharItem_Names,
  createSlotInstance,
  getCharItemMaxLevel,
  getCharItemPassive,
  StatKey,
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

const effectTexts = [
  // Might = 0,
  "+10% base damage",
  // Armor = 1,
  "+1 armor",
  // Candle = 2,
  `+10% damage area`,
  // Bracer = 3,
  "+10% bullet speed",
  // EmptyTome = 4,
  `+8% fire rate`,
  // Duplicator = 5,
  `+1 extra projectile`,
  // Wings = 6,
  `+10% move speed`,
  // Clover = 7,
  "Luck +2%",
  // Hp = 8,
  "+10 Max HP",
  // Regen = 9,
  `+1 hp per sec.`,
  // Magnet = 10,
  `+20% pick radius`,
  // Education = 11,
  `+10% more XP`,

  // weapons
  // (MagicWand = 12),
  "+1 bullet",
  // (FireWand = 13),
  "+1 fireball",
  // (Axe = 14),
  "+1 axe",
  // (Knife = 15),
  "+1 knife",
  // (Whip = 16),
  "whip",
  // (Cross = 17),
  "cross",
  //(Garlic = 18),
  "damage in radius",
  // (Bible = 19),
  "Spin around",
  // (Lightning = 20),
  "Random area attack",
  // (SantaWater = 21),
  "Drops unholy water",
  // (Claws = 22),
  "Attacks enemy",
  // Super
  // (BloodyTear = 23),
  "Drops blood",
  // (HolyWand = 24),
  "Fires holy light",
  // (ThousandEdge = 25),
  "xfire",
  // (DeathSpiral = 26),
  "random spirals",
  // (HeavenSword = 27),
  "big area sword",
  // (Hellfire = 28),
  "random fire spots",
  // (ThunderLoop = 29),
  "many lightnings",
];

const effectFunc = [
  // Might = 0,
  () => addStat(StatKey.BaseDamage, 0.1, 0),
  // Armor = 1,
  () => addStat(StatKey.Armor, 0, 1),
  // Candle = 2,
  () => addStat(StatKey.DamageRadiusBonus, 0, 0.1),
  // Bracer = 3,
  () => addStat(StatKey.BulletSpeed, 0, 0.1),
  // EmptyTome = 4,
  () => addStat(StatKey.CooldownReduction, 0, 0.08),
  // Duplicator = 5,
  () => addStat(StatKey.ExtraProjectiles, 0, 1),
  // Wings = 6,
  () => addStat(StatKey.MoveSpeed, 0, 0.1),
  // Clover = 7,
  () => addStat(StatKey.Luck, 0, 0.02),
  // Hp = 8,
  () => addStat(StatKey.Hp, 0, 10),
  // Regen = 9,
  () => addStat(StatKey.Regen, 0, 1),
  // Magnet = 10,
  () => addStat(StatKey.MagnetRadius, 0, 0.2),
  // Education = 11,
  () => addStat(StatKey.Xp, 0.1, 0),

  // weapons
  // (MagicWand = 12),

  // (FireWand = 13),

  // (Axe = 14),

  // (Knife = 15),

  // (Whip = 16),

  // (Cross = 17),

  //(Garlic = 18),

  // (Bible = 19),
  // (Lightning = 20),

  // (SantaWater = 21),
  // (Claws = 22),

  // Super

  // (BloodyTear = 23),

  // (HolyWand = 24),

  // (ThousandEdge = 25),

  // (DeathSpiral = 26),

  // (HeavenSword = 27),

  // (Hellfire = 28),

  // (ThunderLoop = 29),
];

const getEffectText = (item: CharItem, level: number) => effectTexts[item];

const applyItem = (item: CharItem, level: number) => effectFunc[item]?.();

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
  const lvl = level + levelUpActive;
  drawTextCenter(
    0,
    -h / 2 + 30,
    level ? "Lvl. " + lvl : "New!",
    level ? "#fff" : "#FF0",
    10
  );
  drawTextCenter(0, -h / 2 + 15, CharItem_Names[upgrade], "#fff", 10);
  drawIcon(0, 0, CharItem_Icons[upgrade], 40 + Math.sin(rawTime * 8));
  drawTextCenter(0, 48, getEffectText(upgrade, lvl), "#fff", 8);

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

const checkUpgradeIsFine = (charItem: CharItem): boolean => {
  const slot = slots.find((s) => s.type == charItem);
  if (slot) {
    return slot.level < getCharItemMaxLevel(charItem);
  }
  if (getCharItemPassive(charItem)) {
    return getWeaponOrPassiveCount(1) < getStat(StatKey.PassiveSlots);
  }
  return getWeaponOrPassiveCount(0) < getStat(StatKey.WeaponSlots);
};

export const openLevelUp = (isNewItem: number) => {
  if (!levelUpPaused && !levelUpActive) {
    rolledUpgrades.length = 0;
    for (let x = 0; x < 22; ++x) {
      if (checkUpgradeIsFine(x)) {
        rolledUpgrades.push(x);
      }
    }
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
  let s = slots.find((s) => s.type === charItem);
  if (s) {
    ++s.level;
  } else {
    s = createSlotInstance(charItem);
    slots.push(s);
  }
  applyItem(charItem, s.level);
};

export const addCatXp = (count: number) => {
  playSound_getXp();
  if (addXp(count)) {
    openLevelUp(0);
  }
};
