import { create } from 'zustand';
import type { Player } from '../types/message';

interface RoomStore {
  roomCode: string | null;
  playerId: string | null;
  playerName: string;
  isGM: boolean;
  isConnected: boolean;
  players: Player[];
  error: string | null;

  setPlayerName: (name: string) => void;
  setRoom: (code: string, playerId: string, isGM: boolean) => void;
  setConnected: (connected: boolean) => void;
  setPlayers: (players: Player[]) => void;
  addPlayer: (player: Player) => void;
  removePlayer: (playerId: string) => void;
  setError: (error: string | null) => void;
  leaveRoom: () => void;
}

export const useRoomStore = create<RoomStore>((set) => ({
  roomCode: null,
  playerId: null,
  playerName: '',
  isGM: false,
  isConnected: false,
  players: [],
  error: null,

  setPlayerName: (name) => set({ playerName: name }),

  setRoom: (code, playerId, isGM) =>
    set({ roomCode: code, playerId, isGM, error: null }),

  setConnected: (connected) => set({ isConnected: connected }),

  setPlayers: (players) => set({ players }),

  addPlayer: (player) =>
    set((state) => {
      const exists = state.players.find((p) => p.id === player.id);
      if (exists) {
        return {
          players: state.players.map((p) =>
            p.id === player.id ? player : p
          ),
        };
      }
      return { players: [...state.players, player] };
    }),

  removePlayer: (playerId) =>
    set((state) => ({
      players: state.players.filter((p) => p.id !== playerId),
    })),

  setError: (error) => set({ error }),

  leaveRoom: () =>
    set({
      roomCode: null,
      playerId: null,
      isGM: false,
      players: [],
      error: null,
    }),
}));
