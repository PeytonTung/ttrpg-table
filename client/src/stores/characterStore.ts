import { create } from 'zustand';
import type { Character } from '../types/dnd';
import { DEFAULT_ABILITIES, DEFAULT_CURRENCY } from '../types/dnd';
import { generateId } from '../utils/id';
import { getProficiencyBonus, getDefaultSkills } from '../utils/dndRules';

interface CharacterStore {
  characters: Character[];
  activeCharacterId: string | null;
  isLoading: boolean;

  loadCharacters: () => Promise<void>;
  createCharacter: (name: string) => Character;
  updateCharacter: (id: string, updates: Partial<Character>) => void;
  deleteCharacter: (id: string) => void;
  setActiveCharacter: (id: string | null) => void;
  saveCharacters: () => Promise<void>;

  // Import/Export
  exportCharacter: (id: string) => string | null;
  importCharacter: (json: string) => boolean;
}

// We use localStorage for simplicity (IndexedDB via Dexie can be added later for large data)
const STORAGE_KEY = 'ttrpg-characters';

function loadFromStorage(): Character[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveToStorage(characters: Character[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(characters));
}

export const useCharacterStore = create<CharacterStore>((set, get) => ({
  characters: [],
  activeCharacterId: null,
  isLoading: false,

  loadCharacters: async () => {
    set({ isLoading: true });
    const characters = loadFromStorage();
    set({ characters, isLoading: false });
  },

  createCharacter: (name) => {
    const level = 1;
    const character: Character = {
      id: generateId(),
      name,
      class: '',
      level,
      race: '',
      background: '',
      alignment: 'True Neutral',
      abilities: { ...DEFAULT_ABILITIES },
      hpMax: 10,
      hpCurrent: 10,
      hpTemp: 0,
      ac: 10,
      initiative: 0,
      speed: 30,
      hitDice: '1d8',
      proficiencyBonus: getProficiencyBonus(level),
      savingThrows: {},
      skills: [
        ...getDefaultSkills('str'),
        ...getDefaultSkills('dex'),
        ...getDefaultSkills('int'),
        ...getDefaultSkills('wis'),
        ...getDefaultSkills('cha'),
      ].map((s) => ({
        name: s.name,
        ability: s.ability,
        proficient: false,
        expertise: false,
      })),
      features: [],
      traits: [],
      spellSlots: {},
      spells: [],
      weapons: [],
      armor: null,
      items: [],
      currency: { ...DEFAULT_CURRENCY },
      notes: '',
      appearance: '',
      backstory: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    set((state) => {
      const updated = [...state.characters, character];
      saveToStorage(updated);
      return { characters: updated };
    });

    return character;
  },

  updateCharacter: (id, updates) => {
    set((state) => {
      const updated = state.characters.map((c) =>
        c.id === id ? { ...c, ...updates, updatedAt: Date.now() } : c
      );
      saveToStorage(updated);
      return { characters: updated };
    });
  },

  deleteCharacter: (id) => {
    set((state) => {
      const updated = state.characters.filter((c) => c.id !== id);
      saveToStorage(updated);
      return {
        characters: updated,
        activeCharacterId:
          state.activeCharacterId === id ? null : state.activeCharacterId,
      };
    });
  },

  setActiveCharacter: (id) => set({ activeCharacterId: id }),

  saveCharacters: async () => {
    const { characters } = get();
    saveToStorage(characters);
  },

  exportCharacter: (id) => {
    const character = get().characters.find((c) => c.id === id);
    if (!character) return null;
    return JSON.stringify(character, null, 2);
  },

  importCharacter: (json) => {
    try {
      const data = JSON.parse(json);
      // Basic validation
      if (!data.name || !data.abilities) return false;

      const character: Character = {
        ...data,
        id: generateId(), // new ID to avoid conflicts
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      set((state) => {
        const updated = [...state.characters, character];
        saveToStorage(updated);
        return { characters: updated };
      });

      return true;
    } catch {
      return false;
    }
  },
}));
