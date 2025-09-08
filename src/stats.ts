import { min } from "./math";
import { dt } from "./system";
import {
  getCharItemPassive,
  StatKey,
  type CharItem,
  type SlotInstance,
} from "./upgrade_types";
import { makeArray } from "./utils";

export const PASSIVES_MAX = 6;
export const WEAPONS_MAX = 6;
export const START_HP = 100;
export const START_DAMAGE = 10;
export const BASE_MOVE_SPEED = 2;
export const BASE_MAGNET_RADIUS = 30;
export let level: number;
export let xp: number;
export let frags: number;
export let playTime: number;

export const baseStats: number[] = [
  // hp
  100,
  // damage
  10,
  // regen
  0,
  // move speed
  3,
  // magnet radius
  30,
  // xp
  1,
  // luck
  0,
  // attack speed mod
  0.5,
  // ExtraProjectiles
  0,
  // Armor
  0,
  // Area
  1,
  // BulletSpeed
  1,
  // WeaponSlots
  WEAPONS_MAX,
  // PassiveSlots
  PASSIVES_MAX,
];

export let bonus: number[];
export let mods: number[];
export let slots: SlotInstance[];

export const resetStats = () => {
  slots = [];
  bonus = makeArray(14, 0);
  mods = makeArray(14, 0);
  level = 0;
  xp = 0;
  frags = 0;
  playTime = 0;
};

export const getStat = (stat: StatKey): number =>
  baseStats[stat] * (1 + mods[stat]) + bonus[stat];
export const addStat = (stat: StatKey, mod: number, add: number) => (
  (bonus[stat] += add), (mods[stat] += mod)
);

export const getWeaponOrPassiveCount = (passive: number) =>
  slots.filter((s) => passive == getCharItemPassive(s.type)).length;

// export const getNextLevelXp = () => (5 * (level + 1) ** 0.9) | 0;
export const getNextLevelXp = () => (5 + 5 * level ** 0.9) | 0;

export const addPlayTime = (v: number, dur: number) => {
  playTime = min(dur, playTime + v);
  return playTime >= dur;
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

export const addLevelDebug = () => {
  ++level;
};

export const getSlotWithItem = (charItem: CharItem): SlotInstance | undefined =>
  slots.find((s) => s.type === charItem);
