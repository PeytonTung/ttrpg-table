import type { AbilityScore } from '../types/dnd';

/**
 * Parse a dice expression like "2d20+5", "1d8+2d6+3", "d100", etc.
 * Supports advantage/disadvantage: "2d20kh1+5" (keep highest), "2d20kl1+5" (keep lowest)
 */
export interface ParsedDice {
  dice: Array<{ count: number; sides: number }>;
  modifier: number;
  advantage?: 'advantage' | 'disadvantage';
}

export function parseDiceExpression(expr: string): ParsedDice | null {
  const trimmed = expr.trim().toLowerCase();
  if (!trimmed) return null;

  let advantage: 'advantage' | 'disadvantage' | undefined;

  // Check for advantage/disadvantage patterns
  const advMatch = trimmed.match(/^(\d+)d(\d+)kh1$/);
  const disMatch = trimmed.match(/^(\d+)d(\d+)kl1$/);

  let working = trimmed;
  if (advMatch) {
    advantage = 'advantage';
    // For display purposes we keep the original
  } else if (disMatch) {
    advantage = 'disadvantage';
  }

  // Remove advantage/disadvantage suffix for parsing
  working = working.replace(/kh\d+|kl\d+/, '');

  const dice: Array<{ count: number; sides: number }> = [];
  let modifier = 0;

  // Split by + and - to get components
  // Use regex to split while keeping the sign
  const parts = working.split(/(?=[+-])/);

  for (const part of parts) {
    const trimmedPart = part.trim();
    if (!trimmedPart) continue;

    const sign = trimmedPart.startsWith('-') ? -1 : 1;
    const content = trimmedPart.replace(/^[+-]/, '').trim();

    // Try to match dice pattern: NdS or dS
    const diceMatch = content.match(/^(\d+)?d(\d+)$/i);
    if (diceMatch) {
      const count = parseInt(diceMatch[1] || '1', 10);
      const sides = parseInt(diceMatch[2], 10);
      dice.push({ count: count * sign, sides });
    } else {
      // It's a flat modifier
      const num = parseInt(content, 10);
      if (isNaN(num)) return null;
      modifier += num * sign;
    }
  }

  if (dice.length === 0 && modifier === 0) return null;

  return { dice, modifier, advantage };
}

/**
 * Roll parsed dice and return results
 */
export interface RollResult {
  expression: string;
  rolls: Array<{ count: number; sides: number; values: number[] }>;
  modifier: number;
  total: number;
  advantage?: 'advantage' | 'disadvantage';
}

export function rollDice(parsed: ParsedDice): RollResult {
  const rolls = parsed.dice.map((d) => {
    const values: number[] = [];
    const count = Math.abs(d.count);
    for (let i = 0; i < count; i++) {
      const roll = Math.floor(Math.random() * d.sides) + 1;
      values.push(d.count < 0 ? -roll : roll);
    }
    return { count: d.count, sides: d.sides, values };
  });

  let total = parsed.modifier;
  for (const r of rolls) {
    for (const v of r.values) {
      total += v;
    }
  }

  return {
    expression: '',
    rolls,
    modifier: parsed.modifier,
    total,
    advantage: parsed.advantage,
  };
}

/**
 * Roll with advantage/disadvantage: roll twice, take higher/lower
 */
export function rollWithAdvantage(
  parsed: ParsedDice
): RollResult & { originalRolls: RollResult[] } {
  const roll1 = rollDice(parsed);
  const roll2 = rollDice(parsed);

  const better =
    parsed.advantage === 'advantage'
      ? roll1.total >= roll2.total
        ? roll1
        : roll2
      : roll1.total <= roll2.total
        ? roll1
        : roll2;

  return {
    ...better,
    advantage: parsed.advantage,
    originalRolls: [roll1, roll2],
  };
}

/**
 * Format dice expression for display
 */
export function formatRollExpression(parsed: ParsedDice): string {
  const parts: string[] = [];
  for (const d of parsed.dice) {
    if (d.count === 0) continue;
    parts.push(`${d.count > 0 ? '' : '-'}${Math.abs(d.count)}d${d.sides}`);
  }
  if (parsed.modifier > 0) parts.push(`+${parsed.modifier}`);
  else if (parsed.modifier < 0) parts.push(`${parsed.modifier}`);

  let expr = parts.join('');
  if (parsed.advantage === 'advantage') expr += ' (优势)';
  else if (parsed.advantage === 'disadvantage') expr += ' (劣势)';

  return expr;
}

/**
 * Calculate ability modifier from score
 */
export function getAbilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function formatModifier(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

/**
 * Quick roll: NdS + mod
 */
export function quickRoll(count: number, sides: number, modifier = 0): RollResult {
  const parsed: ParsedDice = {
    dice: [{ count, sides }],
    modifier,
  };
  const result = rollDice(parsed);
  result.expression = `${count}d${sides}${modifier >= 0 ? '+' : ''}${modifier || ''}`;
  return result;
}
