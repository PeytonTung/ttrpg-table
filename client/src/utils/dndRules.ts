import type { AbilityScore, Character } from '../types/dnd';

/**
 * Calculate ability modifier from score value
 */
export function getAbilityMod(score: number): number {
  return Math.floor((score - 10) / 2);
}

/**
 * Format ability modifier with sign
 */
export function formatMod(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

/**
 * Calculate proficiency bonus based on level
 */
export function getProficiencyBonus(level: number): number {
  return Math.floor((level - 1) / 4) + 2;
}

/**
 * Calculate skill bonus
 */
export function getSkillBonus(
  character: Character,
  ability: AbilityScore,
  proficient: boolean,
  expertise: boolean
): number {
  const abilityMod = getAbilityMod(character.abilities[ability]);
  let bonus = abilityMod;

  if (proficient) {
    bonus += character.proficiencyBonus;
  }
  if (expertise) {
    bonus += character.proficiencyBonus; // double proficiency
  }

  return bonus;
}

/**
 * Calculate saving throw bonus
 */
export function getSavingThrowBonus(
  character: Character,
  ability: AbilityScore
): number {
  const abilityMod = getAbilityMod(character.abilities[ability]);
  let bonus = abilityMod;

  if (character.savingThrows[ability]) {
    bonus += character.proficiencyBonus;
  }

  return bonus;
}

/**
 * Calculate initiative modifier (DEX mod)
 */
export function getInitiativeMod(character: Character): number {
  let mod = getAbilityMod(character.abilities.dex);
  // Could add feat/feature bonuses here
  return mod;
}

/**
 * Get passive perception (10 + WIS mod + proficiency if proficient in Perception)
 */
export function getPassivePerception(character: Character): number {
  const wisMod = getAbilityMod(character.abilities.wis);
  const perception = character.skills.find((s) => s.name === 'Perception');
  let bonus = wisMod;
  if (perception?.proficient) {
    bonus += character.proficiencyBonus;
  }
  if (perception?.expertise) {
    bonus += character.proficiencyBonus;
  }
  return 10 + bonus;
}

/**
 * Create default skill list for a new character
 */
export function getDefaultSkills(ability: AbilityScore): Array<{
  name: string;
  ability: AbilityScore;
}> {
  const skillsByAbility: Record<AbilityScore, string[]> = {
    str: ['Athletics'],
    dex: ['Acrobatics', 'Sleight of Hand', 'Stealth'],
    con: [],
    int: ['Arcana', 'History', 'Investigation', 'Nature', 'Religion'],
    wis: ['Animal Handling', 'Insight', 'Medicine', 'Perception', 'Survival'],
    cha: ['Deception', 'Intimidation', 'Performance', 'Persuasion'],
  };

  return (skillsByAbility[ability] || []).map((name) => ({ name, ability }));
}
