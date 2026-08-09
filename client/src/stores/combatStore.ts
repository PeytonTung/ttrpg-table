import { create } from 'zustand';
import type { Combatant, DnDCondition } from '../types/combat';
import { generateId } from '../utils/id';

interface CombatStore {
  combatants: Combatant[];
  currentTurn: number;
  round: number;
  isActive: boolean;

  addCombatant: (c: Omit<Combatant, 'id'>) => void;
  updateCombatant: (id: string, updates: Partial<Combatant>) => void;
  removeCombatant: (id: string) => void;
  reorderCombatants: (fromIndex: number, toIndex: number) => void;
  nextTurn: () => void;
  prevTurn: () => void;
  startCombat: () => void;
  endCombat: () => void;
  damage: (id: string, amount: number) => void;
  heal: (id: string, amount: number) => void;
  toggleCondition: (id: string, condition: DnDCondition) => void;
  clearCombat: () => void;
}

export const useCombatStore = create<CombatStore>((set, get) => ({
  combatants: [],
  currentTurn: 0,
  round: 1,
  isActive: false,

  addCombatant: (c) =>
    set((state) => {
      const newCombatant: Combatant = { ...c, id: generateId() };
      // Insert in initiative order (descending)
      const combatants = [...state.combatants, newCombatant];
      combatants.sort((a, b) => b.initiative - a.initiative);
      return { combatants };
    }),

  updateCombatant: (id, updates) =>
    set((state) => ({
      combatants: state.combatants.map((c) =>
        c.id === id ? { ...c, ...updates } : c
      ),
    })),

  removeCombatant: (id) =>
    set((state) => {
      const idx = state.combatants.findIndex((c) => c.id === id);
      const combatants = state.combatants.filter((c) => c.id !== id);
      // Adjust current turn
      let currentTurn = state.currentTurn;
      if (idx < currentTurn) currentTurn--;
      if (currentTurn >= combatants.length) currentTurn = 0;
      if (combatants.length === 0) currentTurn = 0;
      return { combatants, currentTurn };
    }),

  reorderCombatants: (fromIndex, toIndex) =>
    set((state) => {
      const combatants = [...state.combatants];
      const [moved] = combatants.splice(fromIndex, 1);
      combatants.splice(toIndex, 0, moved);
      return { combatants };
    }),

  nextTurn: () =>
    set((state) => {
      if (state.combatants.length === 0) return state;
      const next = (state.currentTurn + 1) % state.combatants.length;
      const round = next === 0 ? state.round + 1 : state.round;
      return { currentTurn: next, round };
    }),

  prevTurn: () =>
    set((state) => {
      if (state.combatants.length === 0) return state;
      const prev =
        state.currentTurn === 0
          ? state.combatants.length - 1
          : state.currentTurn - 1;
      const round =
        state.currentTurn === 0 ? Math.max(1, state.round - 1) : state.round;
      return { currentTurn: prev, round };
    }),

  startCombat: () =>
    set((state) => ({
      isActive: true,
      round: 1,
      currentTurn: 0,
      combatants: [...state.combatants].sort(
        (a, b) => b.initiative - a.initiative
      ),
    })),

  endCombat: () =>
    set({
      isActive: false,
      currentTurn: 0,
      round: 1,
    }),

  damage: (id, amount) =>
    set((state) => ({
      combatants: state.combatants.map((c) =>
        c.id === id
          ? {
              ...c,
              hpCurrent: Math.max(
                0,
                c.hpCurrent - Math.abs(amount)
              ),
            }
          : c
      ),
    })),

  heal: (id, amount) =>
    set((state) => ({
      combatants: state.combatants.map((c) =>
        c.id === id
          ? {
              ...c,
              hpCurrent: Math.min(
                c.hpMax,
                c.hpCurrent + Math.abs(amount)
              ),
            }
          : c
      ),
    })),

  toggleCondition: (id, condition) =>
    set((state) => ({
      combatants: state.combatants.map((c) => {
        if (c.id !== id) return c;
        const has = c.conditions.includes(condition);
        return {
          ...c,
          conditions: has
            ? c.conditions.filter((cond) => cond !== condition)
            : [...c.conditions, condition],
        };
      }),
    })),

  clearCombat: () =>
    set({
      combatants: [],
      currentTurn: 0,
      round: 1,
      isActive: false,
    }),
}));
