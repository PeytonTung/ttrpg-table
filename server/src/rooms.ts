import { v4 as uuidv4 } from 'uuid';
import { Player, Room } from './types';

const rooms: Map<string, Room> = new Map();

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no I/O/0/1 to avoid confusion
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  // Check uniqueness (extremely unlikely collision but be safe)
  for (const room of rooms.values()) {
    if (room.code === code) return generateRoomCode();
  }
  return code;
}

export function createRoom(): { roomId: string; roomCode: string } {
  const roomId = uuidv4();
  const roomCode = generateRoomCode();
  const room: Room = {
    id: roomId,
    code: roomCode,
    players: new Map(),
    createdAt: Date.now(),
  };
  rooms.set(roomId, room);
  return { roomId, roomCode };
}

export function getRoomByCode(code: string): Room | undefined {
  const upperCode = code.toUpperCase();
  for (const room of rooms.values()) {
    if (room.code === upperCode) return room;
  }
  return undefined;
}

export function getRoomById(roomId: string): Room | undefined {
  return rooms.get(roomId);
}

export function addPlayer(roomId: string, player: Player): boolean {
  const room = rooms.get(roomId);
  if (!room) return false;
  room.players.set(player.id, player);
  return true;
}

export function removePlayer(roomId: string, playerId: string): boolean {
  const room = rooms.get(roomId);
  if (!room) return false;
  const removed = room.players.delete(playerId);

  // Clean up empty rooms
  if (room.players.size === 0) {
    rooms.delete(roomId);
  }
  return removed;
}

export function getPlayers(roomId: string): Player[] {
  const room = rooms.get(roomId);
  if (!room) return [];
  return Array.from(room.players.values());
}

export function getPlayer(roomId: string, playerId: string): Player | undefined {
  const room = rooms.get(roomId);
  if (!room) return undefined;
  return room.players.get(playerId);
}

export function updatePlayer(
  roomId: string,
  playerId: string,
  updates: Partial<Player>
): Player | undefined {
  const room = rooms.get(roomId);
  if (!room) return undefined;
  const player = room.players.get(playerId);
  if (!player) return undefined;
  Object.assign(player, updates);
  return player;
}
