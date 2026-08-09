export interface Player {
  id: string;
  name: string;
  isGM: boolean;
  characterId?: string;
  joinedAt: number;
}

export interface Room {
  id: string;
  code: string;
  players: Map<string, Player>;
  createdAt: number;
}

export interface GameMessage {
  type: 'chat' | 'dice' | 'character' | 'map' | 'combat' | 'system' | 'room';
  action: string;
  payload: unknown;
  senderId: string;
  senderName: string;
  timestamp: number;
}

export interface ServerEvents {
  'room:created': (data: { roomCode: string; playerId: string }) => void;
  'room:joined': (data: { roomCode: string; playerId: string; players: Player[] }) => void;
  'room:error': (data: { message: string }) => void;
  'room:players': (data: { players: Player[] }) => void;
  'room:player-joined': (data: { player: Player }) => void;
  'room:player-left': (data: { playerId: string }) => void;
  'game:message': (message: GameMessage) => void;
}

export interface ClientEvents {
  'room:create': (data: { playerName: string }) => void;
  'room:join': (data: { roomCode: string; playerName: string }) => void;
  'room:leave': () => void;
  'game:message': (message: GameMessage) => void;
  'game:broadcast': (message: GameMessage) => void;
}
