import { dt } from "./system";
import {
  getCharItemPassive,
  StatKey,
  type SlotInstance,
} from "./upgrade_types";

export const PASSIVES_MAX = 4;
export const WEAPONS_MAX = 4;
export const START_HP = 100;
export const START_DAMAGE = 10;
export const BASE_MOVE_SPEED = 2;
export const BASE_MAGNET_RADIUS = 30;
export let level: number = 0;
export let xp: number = 0;
export let frags: number = 0;
export let playTime: number = 0;

export const baseStats: number[] = [
  // hp
  100,
  // damage
  10,
  // regen
  0,
  // move speed
  2,
  // magnet radius
  30,
  // xp
  1,
  // luck
  0,
  // CooldownReduction
  0,
  // ExtraProjectiles
  0,
  // Armor
  0,
  // Area
  0,
  // BulletSpeed
  0,
  // WeaponSlots
  WEAPONS_MAX,
  // PassiveSlots
  PASSIVES_MAX,
];

export let bonus: number[];
export let mods: number[];

export const slots: SlotInstance[] = [];

export const resetStats = () => {
  slots.length = 0;
  bonus = new Array(14).fill(0);
  mods = bonus.concat();
  level = 0;
  xp = 0;
  frags = 0;
};

export const getStat = (stat: StatKey): number =>
  baseStats[stat] * (1 + mods[stat]) + bonus[stat];
export const addStat = (stat: StatKey, mod: number, add: number) => (
  (bonus[stat] += add), (mods[stat] += mod)
);

export const getWeaponOrPassiveCount = (passive: number) =>
  slots.filter((s) => passive == getCharItemPassive(s.type)).length;

export const getPawDamage = () => (10 * (1 + 0.2 * 0)) | 0;
export const getPawDistance = () => 40 * (1 + 0.2 * 0);

export const getNextLevelXp = () => 5 * (level + 1) ** 2;

export const updateStats = () => {
  playTime += dt;
};

export const addXp = (count: number) => {
  xp += count * getStat(StatKey.Xp);
  const nextLevelXp = getNextLevelXp();
  if (xp >= nextLevelXp) {
    xp -= nextLevelXp;
    ++level;
    return true;
  }
  return false;
};

export const addFrag = () => ++frags;
