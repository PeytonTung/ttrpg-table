// ─── Game Message Protocol ───
export interface GameMessage {
  type: 'chat' | 'dice' | 'character' | 'map' | 'combat' | 'system' | 'room';
  action: string;
  payload: unknown;
  senderId: string;
  senderName: string;
  timestamp: number;
}

// ─── Player ───
export interface Player {
  id: string;
  name: string;
  isGM: boolean;
  characterId?: string;
  joinedAt: number;
}

// ─── Room ───
export interface RoomState {
  roomCode: string | null;
  playerId: string | null;
  isGM: boolean;
  players: Player[];
  isConnected: boolean;
}
