import { dt } from "./system";
import {
  CharItem,
  createSlotInstance,
  getCharItemPassive,
  StatKey,
  type SlotInstance,
} from "./upgrade_types";

export const PASSIVES_MAX = 4;
export const WEAPONS_MAX = 4;
export const START_HP = 100;
export const START_DAMAGE = 10;
export let level: number = 0;
export let xp: number = 0;
export let frags: number = 0;
export let playTime: number = 0;

export const startStats: number[] = [
  START_HP,
  10,
  0,
  1,
  1,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  WEAPONS_MAX,
  PASSIVES_MAX,
];

export let stats: number[];

export const slots: SlotInstance[] = [];

export const resetStats = () => {
  slots.length = 0;
  stats = startStats.concat();
  level = 0;
  xp = 0;
  frags = 0;
};

export const getWeaponOrPassiveCount = (passive: number) =>
  slots.filter((s) => passive == getCharItemPassive(s.type)).length;

export const getHpMax = () => stats[StatKey.Hp];
export const getMagnetRadius = () =>
  20 * (1 + 0.2 * stats[StatKey.MagnetRadius]);
export const getMoveSpeed = () => 2 + stats[StatKey.MoveSpeed];

export const getPawDamage = () => (10 * (1 + 0.2 * 0)) | 0;
export const getPawReloadSpeed = () => 0.5 + 0;
export const getPawDistance = () => 50 * (1 + 0.2 * 0);

export const getDodgeChance = () => level * 0.01;

export const getNextLevelXp = () => 5 * (level + 1) ** 2;

export const updateStats = () => {
  playTime += dt;
};

export const addXp = (count: number) => {
  xp += count;
  const nextLevelXp = getNextLevelXp();
  if (xp >= nextLevelXp) {
    xp -= nextLevelXp;
    ++level;
    return true;
  }
  return false;
};

export const addFrag = () => ++frags;
