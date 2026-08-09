import { create } from 'zustand';

export interface MapToken {
  id: string;
  name: string;
  x: number;
  y: number;
  color: string;
  size: number; // grid units
  imageUrl?: string;
  isPlayer: boolean;
  characterId?: string;
  visible: boolean;
}

export interface MapState {
  gridSize: number; // pixels per grid cell
  gridType: 'square' | 'hex';
  gridColor: string;
  showGrid: boolean;
  backgroundUrl: string | null;
  tokens: MapToken[];
  fogOfWar: boolean;
  selectedTokenId: string | null;
  panX: number;
  panY: number;
  zoom: number;

  setGridSize: (size: number) => void;
  setGridType: (type: 'square' | 'hex') => void;
  setGridColor: (color: string) => void;
  toggleGrid: () => void;
  setBackground: (url: string | null) => void;
  addToken: (token: MapToken) => void;
  updateToken: (id: string, updates: Partial<MapToken>) => void;
  removeToken: (id: string) => void;
  moveToken: (id: string, x: number, y: number) => void;
  selectToken: (id: string | null) => void;
  toggleFogOfWar: () => void;
  setPan: (x: number, y: number) => void;
  setZoom: (zoom: number) => void;
  clearMap: () => void;
}

export const useMapStore = create<MapState>((set) => ({
  gridSize: 50,
  gridType: 'square',
  gridColor: 'rgba(255,255,255,0.15)',
  showGrid: true,
  backgroundUrl: null,
  tokens: [],
  fogOfWar: false,
  selectedTokenId: null,
  panX: 0,
  panY: 0,
  zoom: 1,

  setGridSize: (size) => set({ gridSize: size }),
  setGridType: (type) => set({ gridType: type }),
  setGridColor: (color) => set({ gridColor: color }),
  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
  setBackground: (url) => set({ backgroundUrl: url }),

  addToken: (token) =>
    set((state) => ({ tokens: [...state.tokens, token] })),

  updateToken: (id, updates) =>
    set((state) => ({
      tokens: state.tokens.map((t) =>
        t.id === id ? { ...t, ...updates } : t
      ),
    })),

  removeToken: (id) =>
    set((state) => ({
      tokens: state.tokens.filter((t) => t.id !== id),
      selectedTokenId:
        state.selectedTokenId === id ? null : state.selectedTokenId,
    })),

  moveToken: (id, x, y) =>
    set((state) => ({
      tokens: state.tokens.map((t) => (t.id === id ? { ...t, x, y } : t)),
    })),

  selectToken: (id) => set({ selectedTokenId: id }),

  toggleFogOfWar: () => set((s) => ({ fogOfWar: !s.fogOfWar })),

  setPan: (x, y) => set({ panX: x, panY: y }),
  setZoom: (zoom) => set({ zoom: Math.max(0.25, Math.min(3, zoom)) }),

  clearMap: () =>
    set({
      tokens: [],
      backgroundUrl: null,
      selectedTokenId: null,
      panX: 0,
      panY: 0,
      zoom: 1,
    }),
}));
