// ─── D&D 5e Character Types ───

export type AbilityScore = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';

export const ABILITY_SCORES: AbilityScore[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

export const ABILITY_LABELS: Record<AbilityScore, string> = {
  str: '力量 STR',
  dex: '敏捷 DEX',
  con: '体质 CON',
  int: '智力 INT',
  wis: '感知 WIS',
  cha: '魅力 CHA',
};

export interface Skill {
  name: string;
  ability: AbilityScore;
  proficient: boolean;
  expertise: boolean;
}

export interface Character {
  id: string;
  name: string;
  class: string;
  level: number;
  race: string;
  background: string;
  alignment: string;

  // Ability scores
  abilities: Record<AbilityScore, number>;

  // Combat stats
  hpMax: number;
  hpCurrent: number;
  hpTemp: number;
  ac: number;
  initiative: number;
  speed: number;
  hitDice: string; // e.g. "3d8"

  // Proficiencies
  proficiencyBonus: number;
  savingThrows: Partial<Record<AbilityScore, boolean>>;
  skills: Skill[];

  // Features & traits
  features: string[];
  traits: string[];

  // Spellcasting
  spellcastingAbility?: AbilityScore;
  spellSlots: Record<number, { total: number; used: number }>; // level -> slots
  spells: Spell[];

  // Equipment
  weapons: Weapon[];
  armor: Armor | null;
  items: Item[];
  currency: Currency;

  // Notes
  notes: string;
  appearance: string;
  backstory: string;

  createdAt: number;
  updatedAt: number;
}

export interface Spell {
  id: string;
  name: string;
  level: number;
  school: string;
  castingTime: string;
  range: string;
  components: string;
  duration: string;
  description: string;
  prepared: boolean;
}

export interface Weapon {
  id: string;
  name: string;
  attackBonus: number;
  damage: string; // e.g. "1d8+3"
  damageType: string;
  properties: string[];
}

export interface Armor {
  name: string;
  type: 'light' | 'medium' | 'heavy' | 'shield';
  ac: number;
  stealthDisadvantage: boolean;
}

export interface Item {
  id: string;
  name: string;
  quantity: number;
  weight: number;
  description: string;
}

export interface Currency {
  cp: number; // copper
  sp: number; // silver
  ep: number; // electrum
  gp: number; // gold
  pp: number; // platinum
}

// ─── Default values ───
export const DEFAULT_ABILITIES: Record<AbilityScore, number> = {
  str: 10,
  dex: 10,
  con: 10,
  int: 10,
  wis: 10,
  cha: 10,
};

export const DEFAULT_CURRENCY: Currency = {
  cp: 0,
  sp: 0,
  ep: 0,
  gp: 0,
  pp: 0,
};
