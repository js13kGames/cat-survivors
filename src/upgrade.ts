import { drawIcon, drawTextCenter } from "./bubble";
import { playSound, Snd } from "./sounds";
import {
  addLevelDebug,
  addStat,
  addXp,
  baseStats,
  getSlotWithItem,
  getStat,
  getWeaponOrPassiveCount,
  level,
  slots,
} from "./stats";
import {
  ctx,
  dt,
  gameHeight,
  gameWidth,
  isAnyKeyDown,
  pointerDown,
  pointerIsDown,
  pointerX,
  pointerY,
  rawDeltaTime,
  rawTime,
  setGameTimeScale,
  sleepGame,
} from "./system";
import {
  CharItem,
  CharItem_Icons,
  CharItem_Names,
  createSlotInstance,
  getCharItemMaxLevel,
  getCharItemPassive,
  StatKey,
  WeaponStatKey,
  type SlotInstance,
} from "./upgrade_types";
import { easeQuadOut, lerp, reach, shuffle } from "./utils";
import { round, sin } from "./math";
import { setScreenDimming } from "./screen_dimming";
import { shakeCamera } from "./camera";
import { drawChest } from "./draw";
import { cat } from "./entities";
import { startMusic, stopMusic } from "./music";
import {
  generateLevelUpParticles,
  resetLevelUpParticles,
} from "./levelup_particles";

let rolledUpgrades: CharItem[] = [0, 1, 2];
let cardPush: number[] = [0, 0, 0];
let nextLevelUpEvent: number = 0;
let levelUpEvents: number[] = [];
export let levelUpOpen = 0;
let newItem = 0;
export let levelUpActive = 0;
let levelUpPaused = 0;
let levelUpPausedTime = 0;
let newItemSpinTime = 0;

const effectTexts = [
  // Might = 0,
  "Base damage",
  // Armor = 1,
  "Armor",
  // Candle = 2,
  "Damage area",
  // Bracer = 3,
  "Bullet speed",
  // EmptyTome = 4,
  "Fire rate",
  // Duplicator = 5,
  "Extra bullet",
  // Wings = 6,
  "Move speed",
  // Clover = 7,
  "Luck",
  // Hp = 8,
  "Max HP",
  // Regen = 9,
  "Recover HP",
  // Magnet = 10,
  "Pick radius",
  // Education = 11,
  "XP gain",

  // weapons
  // (MagicWand = 12),
  "Milk bullets",
  // (FireWand = 13),
  "Fireballs",
  // (Axe = 14),
  "Throw Axe up",
  // (Knife = 15),
  "Throw Knife in front",
  // (Whip = 16),
  "Area damage in front",
  // (Cross = 17),
  "Boomerang",
  //(Garlic = 18),
  "Damage aura",
  // (Sawblades = 19),
  "Orbit and slice",
  // (Lightning = 20),
  "Damage random area",
  // (SantaWater = 21),
  "Generates damaging zones",
  // (Claws = 22),
  "Attacks around you",
  // Super
  // (BloodyTear = 23),
  // "Drops blood",
  // // (HolyWand = 24),
  // "Fires holy light",
  // // (ThousandEdge = 25),
  // "xfire",
  // // (DeathSpiral = 26),
  // "random spirals",
  // // (HeavenSword = 27),
  // "big area sword",
  // // (Hellfire = 28),
  // "random fire spots",
  // // (ThunderLoop = 29),
  // "many lightnings",
];

const newWeaponUpgrade = (
  key: WeaponStatKey,
  value: number,
  _v: number[] = []
): number[] => {
  _v[key] = value;
  return _v;
};

const getWeaponUpgradeStats = (type: CharItem, level: number): number[] => {
  const idx = type - 12;
  if (idx >= 0) {
    return weaponUpgrades[idx][level];
  }
  return [];
};

const weaponUpgrades: number[][][] = [
  // MagicWand = 12,
  [
    [1, 1, 1, 1, 1, 1],
    newWeaponUpgrade(WeaponStatKey.Projectile, 1),
    newWeaponUpgrade(WeaponStatKey.FireSpeed, 1),
    newWeaponUpgrade(WeaponStatKey.Projectile, 1),
    newWeaponUpgrade(WeaponStatKey.Damage, 1),
  ],
  // FireWand = 13,
  [
    [1, 1, 1, 1, 1, 1],
    newWeaponUpgrade(WeaponStatKey.Projectile, 1),
    newWeaponUpgrade(WeaponStatKey.Damage, 0.5),
    newWeaponUpgrade(WeaponStatKey.Projectile, 1),
    newWeaponUpgrade(WeaponStatKey.FireSpeed, 0.2),
  ],
  //Axe = 14,
  [
    [1, 0.5, 1, 1, 1, 1],
    newWeaponUpgrade(WeaponStatKey.Projectile, 1),
    newWeaponUpgrade(WeaponStatKey.Projectile, 1),
    newWeaponUpgrade(WeaponStatKey.Damage, 0.5),
    newWeaponUpgrade(WeaponStatKey.FireSpeed, 0.2),
  ],
  // Knife = 15,
  [
    [1, 0.3, 1, 1, 1, 1],
    newWeaponUpgrade(WeaponStatKey.Projectile, 1),
    newWeaponUpgrade(WeaponStatKey.Damage, 0.5),
    newWeaponUpgrade(WeaponStatKey.Projectile, 1),
    newWeaponUpgrade(WeaponStatKey.FireSpeed, 0.3),
  ],
  // Whip = 16,
  [
    [1, 1, 1, 1, 1, 1],
    newWeaponUpgrade(WeaponStatKey.Projectile, 1),
    newWeaponUpgrade(WeaponStatKey.Damage, 0.3),
    newWeaponUpgrade(WeaponStatKey.DamageArea, 1),
    newWeaponUpgrade(WeaponStatKey.FireSpeed, 0.5),
  ],
  // Cross = 17,
  [
    [1, 0.5, 1, 1, 1, 1],
    newWeaponUpgrade(WeaponStatKey.Projectile, 1),
    newWeaponUpgrade(WeaponStatKey.Damage, 0.4),
    newWeaponUpgrade(WeaponStatKey.Projectile, 1),
    newWeaponUpgrade(WeaponStatKey.FireSpeed, 0.2),
  ],
  // Garlic = 18,
  [
    [1, 0.2, 1, 1, 5, 1],
    newWeaponUpgrade(WeaponStatKey.DamageArea, 0.2),
    newWeaponUpgrade(WeaponStatKey.FireSpeed, 0.5),
    newWeaponUpgrade(WeaponStatKey.Damage, 0.3),
    newWeaponUpgrade(WeaponStatKey.DamageArea, 0.2),
  ],
  // Sawblades = 19,
  [
    [1, 1, 0.5, 1, 0.5, 1],
    newWeaponUpgrade(WeaponStatKey.Projectile, 1),
    newWeaponUpgrade(WeaponStatKey.Damage, 0.3),
    newWeaponUpgrade(WeaponStatKey.Projectile, 1),
    newWeaponUpgrade(WeaponStatKey.FireSpeed, 0.3),
  ],
  // Lightning = 20,
  [
    [1, 1, 1, 1, 1, 1],
    newWeaponUpgrade(WeaponStatKey.Projectile, 1),
    newWeaponUpgrade(WeaponStatKey.Damage, 0.1),
    newWeaponUpgrade(WeaponStatKey.Projectile, 1),
    newWeaponUpgrade(WeaponStatKey.FireSpeed, 0.1),
  ],
  // SantaWater = 21,
  [
    [2, 0.5, 1, 1, 10, 1],
    newWeaponUpgrade(WeaponStatKey.DamageArea, 0.5),
    newWeaponUpgrade(WeaponStatKey.Damage, 0.3),
    newWeaponUpgrade(WeaponStatKey.FireSpeed, 0.3),
    newWeaponUpgrade(WeaponStatKey.Damage, 1),
  ],
  // Claws = 22,
  [
    [1, 1, 1, 1, 1, 1],
    newWeaponUpgrade(WeaponStatKey.FireSpeed, 0.2),
    newWeaponUpgrade(WeaponStatKey.Damage, 0.2),
    newWeaponUpgrade(WeaponStatKey.FireSpeed, 0.2),
    newWeaponUpgrade(WeaponStatKey.Damage, 0.2),
  ],
];

const applySlotStats = (slot: SlotInstance) => {
  const upgrade = getWeaponUpgradeStats(slot.type, slot.level);
  for (let i = 0; i < upgrade.length; ++i) {
    if (upgrade[i] != null) {
      slot.stats[i] += upgrade[i];
    }
  }
};

const passiveEffectMod = (key: StatKey, mod: number): [number, number] => [
  key,
  baseStats[key] * mod,
];

const passiveEffectParams: [number, number][] = [
  // Might = 0,
  passiveEffectMod(StatKey.BaseDamage, 0.1),
  // Armor = 1,
  [StatKey.Armor, 1],
  // Candle = 2,
  passiveEffectMod(StatKey.DamageRadius, 0.1),
  // Bracer = 3,
  passiveEffectMod(StatKey.BulletSpeed, 0.1),
  // EmptyTome = 4,
  passiveEffectMod(StatKey.FireRate, 0.08),
  // Duplicator = 5,
  [StatKey.ExtraProjectiles, 1],
  // Wings = 6,
  passiveEffectMod(StatKey.MoveSpeed, 0.1),
  // Clover = 7,
  [StatKey.Luck, 0.02],
  // Hp = 8,
  [StatKey.Hp, 10],
  // Regen = 9,
  [StatKey.Regen, 1],
  // Magnet = 10,
  passiveEffectMod(StatKey.MagnetRadius, 0.2),
  // Education = 11,
  passiveEffectMod(StatKey.Xp, 0.2),
];
// const effectFunc = [
//   // Might = 0,
//   () => addStat(StatKey.BaseDamage, 0.1, 0),
//   // Armor = 1,
//   () => addStat(StatKey.Armor, 0, 1),
//   // Candle = 2,
//   () => addStat(StatKey.DamageRadius, 0.1, 0),
//   // Bracer = 3,
//   () => addStat(StatKey.BulletSpeed, 0.1, 0),
//   // EmptyTome = 4,
//   () => addStat(StatKey.FireRate, 0.08, 0),
//   // Duplicator = 5,
//   () => addStat(StatKey.ExtraProjectiles, 0, 1),
//   // Wings = 6,
//   () => addStat(StatKey.MoveSpeed, 0.1, 0),
//   // Clover = 7,
//   () => addStat(StatKey.Luck, 0, 0.02),
//   // Hp = 8,
//   () => addStat(StatKey.Hp, 0, 10),
//   // Regen = 9,
//   () => addStat(StatKey.Regen, 0, 1),
//   // Magnet = 10,
//   () => addStat(StatKey.MagnetRadius, 0, 0.2),
//   // Education = 11,
//   () => addStat(StatKey.Xp, 0.1, 0),

//   // Weapons:

//   // (MagicWand = 12),
//   // (slot: SlotInstance) => (slot.projectiles += 1),

//   // (FireWand = 13),

//   // (Axe = 14),

//   // (Knife = 15),

//   // (Whip = 16),

//   // (Cross = 17),

//   //(Garlic = 18),

//   // (Bible = 19),
//   // (Lightning = 20),

//   // (SantaWater = 21),
//   // (Claws = 22),

//   // Super

//   // (BloodyTear = 23),

//   // (HolyWand = 24),

//   // (ThousandEdge = 25),

//   // (DeathSpiral = 26),

//   // (HeavenSword = 27),

//   // (Hellfire = 28),

//   // (ThunderLoop = 29),
// ];

const getEffectText = (
  type: number,
  level: number,
  upgrade = getWeaponUpgradeStats(type, level)
) => {
  if (upgrade?.length && level > 0) {
    for (let i = 0; i < upgrade.length; ++i) {
      const value = upgrade[i];
      if (value != null) {
        return [
          "Bullets",
          "Damage",
          "Bullet Speed",
          "Damage Area",
          "Burst Speed",
        ][i];
      }
    }
  }
  return effectTexts[type];
};

const getStatIncreaseText = (a: number, b: number) => a + " → " + (a + b);
const getEffectChangeText = (
  type: number,
  level: number,
  passiveEffect = passiveEffectParams[type],
  upgrade = getWeaponUpgradeStats(type, level)
) => {
  if (upgrade?.length && level > 0) {
    for (let i = 0; i < upgrade.length; ++i) {
      const value = upgrade[i];
      if (value != null) {
        return getStatIncreaseText(getSlotWithItem(type)!.stats[i], value);
      }
    }
  }
  if (passiveEffect) {
    return getStatIncreaseText(...passiveEffect);
  }
  return "";
};

const applyItem = (
  slot: SlotInstance,
  _params: [number, number] | undefined = passiveEffectParams[slot.type]
) => _params && addStat(..._params);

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
  const tx = (gameWidth - w) / 2 + x;
  const ty = (gameHeight - h) / 2 + y;
  const over =
    enabled &&
    pointerX >= tx &&
    pointerY >= ty &&
    pointerX <= tx + w &&
    pointerY <= ty + h;

  ctx.fillStyle = over ? "gray" : "#444";
  ctx.save();
  ctx.translate(
    x,
    y +
      (gameHeight / 2) * (1 - levelUpOpen) ** 3 +
      2 * sin(index - rawTime * 8) -
      (+over - cardPush[index]) * 4
  );
  ctx.rotate(0.03 * (index - 1));
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.fillStyle = getCharItemPassive(upgrade) ? "#446" : "#644";
  ctx.strokeStyle = over ? "#fff" : "#222";
  ctx.roundRect(-w / 2, -h / 2, w, h, 5);
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.stroke();
  // ctx.fillRect(-w / 2, -h / 2, w, h);
  const slot = getSlotWithItem(upgrade);
  const nextLevel = slot ? slot.level + 1 : 0;
  const nextLvl = nextLevel + levelUpActive;
  drawTextCenter(
    0,
    -h / 2 + 30,
    nextLevel ? "Lvl " + nextLvl : "New!",
    nextLevel ? "#fff" : "#FF0",
    10
  );
  drawTextCenter(0, -h / 2 + 15, CharItem_Names[upgrade], "#fff", 10);
  drawIcon(0, 0, CharItem_Icons[upgrade], 40 + sin(rawTime * 8));
  drawTextCenter(0, 48, getEffectText(upgrade, nextLevel), "#fff", 8);
  drawTextCenter(0, 60, getEffectChangeText(upgrade, nextLevel), "#0f0", 8);

  ctx.restore();

  if (over && pointerDown && levelUpOpen >= 1) {
    cardPush[index] = 1;
  } else if (!pointerIsDown) {
    if (over && cardPush[index]) {
      pickCharItem(upgrade);
      pickLevelUp();
    } else {
      cardPush[index] = 0;
    }
  }
};

const pickLevelUp = () => {
  levelUpActive = 0;
  playSound(Snd.LevelUp1);
  levelUpPaused = 1;
  cardPush.fill(0);
};

const checkUpgradeIsFine = (charItem: CharItem): boolean => {
  const slot = getSlotWithItem(charItem);
  if (slot) {
    return slot.level < getCharItemMaxLevel(charItem);
  }
  if (getCharItemPassive(charItem)) {
    return getWeaponOrPassiveCount(1) < getStat(StatKey.PassiveSlots);
  }
  return getWeaponOrPassiveCount(0) < getStat(StatKey.WeaponSlots);
};

export const openLevelUpDelayed = (newItemType: number) =>
  levelUpEvents.push(newItemType);

export const openLevelUp = (newItemType: number) => {
  if (!levelUpPaused && !levelUpActive) {
    resetLevelUpParticles();
    stopMusic();
    cardPush.fill(0);
    rolledUpgrades.length = 0;
    for (let x = 0; x < 23; ++x) {
      if (checkUpgradeIsFine(x)) {
        rolledUpgrades.push(x);
      }
    }
    if (level === 1) {
      rolledUpgrades = rolledUpgrades.filter((x) => !getCharItemPassive(x));
    }
    shuffle(rolledUpgrades);
    levelUpActive = 1;
    newItemSpinTime = 0;
    setGameTimeScale(0);
    newItem = newItemType;
    if (newItemType) {
      for (let i = 0; i < rolledUpgrades.length; ) {
        const type = rolledUpgrades[i];
        if (!getSlotWithItem(type)) {
          rolledUpgrades.splice(0, 1);
          rolledUpgrades.push(type);
        } else {
          break;
        }
      }
    }
    playSound(Snd.LevelUp2);
    setScreenDimming(1);
    shakeCamera(0);
  }
};

export const levelUpDebug = (newItemType: number) => {
  rolledUpgrades.length = 0;
  for (let x = 0; x < 23; ++x) {
    if (checkUpgradeIsFine(x)) {
      rolledUpgrades.push(x);
    }
  }
  if (!newItemType) {
    addLevelDebug();
  }
  if (level === 1) {
    rolledUpgrades = rolledUpgrades.filter((x) => !getCharItemPassive(x));
  }
  shuffle(rolledUpgrades);
  if (newItemType) {
    for (let i = 0; i < rolledUpgrades.length; ) {
      const type = rolledUpgrades[i];
      if (!getSlotWithItem(type)) {
        rolledUpgrades.splice(0, 1);
        rolledUpgrades.push(type);
      } else {
        break;
      }
    }
  }
  pickCharItem(rolledUpgrades[0]);
};

export const resetLevelUps = () => {
  levelUpEvents = [];
  nextLevelUpEvent = 0;
};

export const levelUpScreen = (): void => {
  if (levelUpEvents.length && !levelUpPaused && !levelUpActive) {
    nextLevelUpEvent += dt;
    if (nextLevelUpEvent > 0.5) {
      nextLevelUpEvent = 0;
      openLevelUp(levelUpEvents.shift()!);
    }
  }

  levelUpOpen = reach(levelUpOpen, levelUpActive, rawDeltaTime * 4);
  levelUpPausedTime = reach(levelUpPausedTime, levelUpPaused, rawDeltaTime * 4);
  newItemSpinTime = reach(newItemSpinTime, 1, rawDeltaTime / 8);
  if (levelUpPaused && isAnyKeyDown()) {
    levelUpPaused = 0;
    setGameTimeScale(1);
    setScreenDimming(0);
    startMusic();
  }
  ctx.save();
  ctx.translate(gameWidth / 2, gameHeight / 2);
  if (levelUpPausedTime > 0) {
    const s = ((1 - levelUpOpen) * levelUpPausedTime) ** 2;
    drawTextCenter(
      0,
      -70,
      "GET READY",
      "#fff",
      (20 + 2 * sin(rawTime * 8)) * s
    );
    drawTextCenter(
      0,
      70,
      "TAP TO CONTINUE",
      "#fff",
      (13 + sin(rawTime * 4)) * s
    );
  }
  if (levelUpOpen > 0) {
    drawTextCenter(
      0,
      -100 - (gameHeight / 2) * (1 - levelUpOpen) ** 3,
      newItem ? "REWARDS:" : "NEW LEVEL!",
      "#ff0",
      20 + 2 * sin(rawTime * 8)
    );
    if (newItem) {
      generateLevelUpParticles(lerp(1, 0, newItemSpinTime ** 5));
      const r = 200 * (1 - (1 - (1 - newItemSpinTime) ** 5));
      const i = round(r);
      const rr = 1 - (1 - newItemSpinTime) ** 2;
      upgradeCard(0, 0, 0, rolledUpgrades[i % rolledUpgrades.length], rr, 0);
      if (newItem - 1) {
        upgradeCard(
          -110,
          0,
          0,
          rolledUpgrades[(i + 1) % rolledUpgrades.length],
          rr,
          0
        );

        upgradeCard(
          110,
          0,
          0,
          rolledUpgrades[(i + 2) % rolledUpgrades.length],
          rr,
          0
        );
      }

      ctx.save();
      ctx.translate(0, 120);
      ctx.scale(5, 5);
      drawChest(rawTime * 4 + easeQuadOut(newItemSpinTime) * 100);
      ctx.restore();

      if (newItemSpinTime >= 1) {
        drawTextCenter(0, 100, "TAP TO COLLECT", "#0F0", 13 + sin(rawTime * 4));
        if (isAnyKeyDown()) {
          pickCharItem(rolledUpgrades[i % rolledUpgrades.length]);
          if (newItem - 1) {
            pickCharItem(rolledUpgrades[(i + 1) % rolledUpgrades.length]);
            pickCharItem(rolledUpgrades[(i + 2) % rolledUpgrades.length]);
          }
          pickLevelUp();
        }
      }
    } else {
      generateLevelUpParticles(0);
      upgradeCard(-110, 0, 0, rolledUpgrades[0], 1, 1);
      upgradeCard(0, 0, 1, rolledUpgrades[1], 1, 1);
      upgradeCard(110, 0, 2, rolledUpgrades[2], 1, 1);
    }
  }
  ctx.restore();
};

export const pickCharItem = (charItem: CharItem) => {
  let s = getSlotWithItem(charItem);
  if (s) {
    ++s.level;
  } else {
    s = createSlotInstance(charItem);
    slots.push(s);
  }
  applySlotStats(s);
  applyItem(s);
  cat.deco |= 1 << charItem;
  ++cat.len;
};

export const addCatXp = (count: number) => {
  if (addXp(count)) {
    openLevelUpDelayed(0);
  }
};
