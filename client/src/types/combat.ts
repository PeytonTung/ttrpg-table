export type DnDCondition =
  | 'blinded'
  | 'charmed'
  | 'deafened'
  | 'frightened'
  | 'grappled'
  | 'incapacitated'
  | 'invisible'
  | 'paralyzed'
  | 'petrified'
  | 'poisoned'
  | 'prone'
  | 'restrained'
  | 'stunned'
  | 'unconscious'
  | 'exhaustion';

export const CONDITION_LABELS: Record<DnDCondition, string> = {
  blinded: '目盲',
  charmed: '魅惑',
  deafened: '耳聋',
  frightened: '恐慌',
  grappled: '擒抱',
  incapacitated: '失能',
  invisible: '隐形',
  paralyzed: '麻痹',
  petrified: '石化',
  poisoned: '中毒',
  prone: '倒地',
  restrained: '束缚',
  stunned: '震慑',
  unconscious: '昏迷',
  exhaustion: '力竭',
};

export interface Combatant {
  id: string;
  name: string;
  initiative: number;
  hpMax: number;
  hpCurrent: number;
  ac: number;
  isPlayer: boolean;
  characterId?: string;
  conditions: DnDCondition[];
  notes: string;
}

export interface CombatState {
  combatants: Combatant[];
  currentTurn: number; // index
  round: number;
  isActive: boolean;
}
