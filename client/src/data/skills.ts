import type { AbilityScore } from '../types/dnd';

export interface SkillDef {
  name: string;
  ability: AbilityScore;
}

export const ALL_SKILLS: SkillDef[] = [
  // Strength
  { name: 'Athletics', ability: 'str' },
  // Dexterity
  { name: 'Acrobatics', ability: 'dex' },
  { name: 'Sleight of Hand', ability: 'dex' },
  { name: 'Stealth', ability: 'dex' },
  // Intelligence
  { name: 'Arcana', ability: 'int' },
  { name: 'History', ability: 'int' },
  { name: 'Investigation', ability: 'int' },
  { name: 'Nature', ability: 'int' },
  { name: 'Religion', ability: 'int' },
  // Wisdom
  { name: 'Animal Handling', ability: 'wis' },
  { name: 'Insight', ability: 'wis' },
  { name: 'Medicine', ability: 'wis' },
  { name: 'Perception', ability: 'wis' },
  { name: 'Survival', ability: 'wis' },
  // Charisma
  { name: 'Deception', ability: 'cha' },
  { name: 'Intimidation', ability: 'cha' },
  { name: 'Performance', ability: 'cha' },
  { name: 'Persuasion', ability: 'cha' },
];
