export interface WeaponDef {
  name: string;
  category: 'simple' | 'martial';
  type: 'melee' | 'ranged';
  damage: string;
  damageType: string;
  properties: string[];
}

export const WEAPONS: WeaponDef[] = [
  // Simple Melee
  {
    name: 'Club',
    category: 'simple',
    type: 'melee',
    damage: '1d4',
    damageType: 'bludgeoning',
    properties: ['Light'],
  },
  {
    name: 'Dagger',
    category: 'simple',
    type: 'melee',
    damage: '1d4',
    damageType: 'piercing',
    properties: ['Finesse', 'Light', 'Thrown (20/60)'],
  },
  {
    name: 'Quarterstaff',
    category: 'simple',
    type: 'melee',
    damage: '1d6',
    damageType: 'bludgeoning',
    properties: ['Versatile (1d8)'],
  },
  // Simple Ranged
  {
    name: 'Light Crossbow',
    category: 'simple',
    type: 'ranged',
    damage: '1d8',
    damageType: 'piercing',
    properties: ['Ammunition (80/320)', 'Loading', 'Two-Handed'],
  },
  {
    name: 'Shortbow',
    category: 'simple',
    type: 'ranged',
    damage: '1d6',
    damageType: 'piercing',
    properties: ['Ammunition (80/320)', 'Two-Handed'],
  },
  // Martial Melee
  {
    name: 'Longsword',
    category: 'martial',
    type: 'melee',
    damage: '1d8',
    damageType: 'slashing',
    properties: ['Versatile (1d10)'],
  },
  {
    name: 'Greatsword',
    category: 'martial',
    type: 'melee',
    damage: '2d6',
    damageType: 'slashing',
    properties: ['Heavy', 'Two-Handed'],
  },
  {
    name: 'Rapier',
    category: 'martial',
    type: 'melee',
    damage: '1d8',
    damageType: 'piercing',
    properties: ['Finesse'],
  },
  // Martial Ranged
  {
    name: 'Longbow',
    category: 'martial',
    type: 'ranged',
    damage: '1d8',
    damageType: 'piercing',
    properties: ['Ammunition (150/600)', 'Heavy', 'Two-Handed'],
  },
];
