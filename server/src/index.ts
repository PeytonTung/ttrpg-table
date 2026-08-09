import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import {
  createRoom,
  getRoomByCode,
  addPlayer,
  removePlayer,
  getPlayers,
  getPlayer,
} from './rooms';
import { ClientEvents, ServerEvents, Player } from './types';

const app = express();

const ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...(process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : []),
];

app.use(cors({ origin: ALLOWED_ORIGINS }));

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: ALLOWED_ORIGINS,
    methods: ['GET', 'POST'],
  },
});

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', rooms: io.sockets.adapter.rooms.size });
});

io.on('connection', (socket) => {
  console.log(`[连接] 新连接: ${socket.id}`);

  // ─── Room: Create ───
  socket.on('room:create', (data: { playerName: string }) => {
    const { roomId, roomCode } = createRoom();
    const playerId = socket.id;

    const player: Player = {
      id: playerId,
      name: data.playerName || 'GM',
      isGM: true,
      joinedAt: Date.now(),
    };

    addPlayer(roomId, player);
    socket.join(roomId);

    // Store roomId on socket for later use
    socket.data.roomId = roomId;
    socket.data.playerId = playerId;

    socket.emit('room:created', { roomCode, playerId });

    console.log(`[房间] 创建: ${roomCode} (玩家: ${player.name})`);
  });

  // ─── Room: Join ───
  socket.on('room:join', (data: { roomCode: string; playerName: string }) => {
    const room = getRoomByCode(data.roomCode);
    if (!room) {
      socket.emit('room:error', { message: '房间不存在，请检查房间码' });
      return;
    }

    const playerId = socket.id;
    const player: Player = {
      id: playerId,
      name: data.playerName || '冒险者',
      isGM: false,
      joinedAt: Date.now(),
    };

    addPlayer(room.id, player);
    socket.join(room.id);

    socket.data.roomId = room.id;
    socket.data.playerId = playerId;

    const players = getPlayers(room.id);

    // Tell the new player they joined with full player list
    socket.emit('room:joined', {
      roomCode: room.code,
      playerId,
      players,
    });

    // Tell everyone else a new player arrived
    socket.to(room.id).emit('room:player-joined', { player });

    console.log(`[房间] 加入: ${room.code} (玩家: ${player.name})`);
  });

  // ─── Room: Leave ───
  socket.on('room:leave', () => {
    const roomId = socket.data.roomId;
    const playerId = socket.data.playerId;
    if (!roomId || !playerId) return;

    handleLeave(socket, roomId, playerId);
  });

  // ─── Game: Message (broadcast to room) ───
  socket.on('game:message', (message) => {
    const roomId = socket.data.roomId;
    if (!roomId) return;

    // Broadcast to everyone in room except sender
    socket.to(roomId).emit('game:message', message);
  });

  // ─── Disconnect ───
  socket.on('disconnect', () => {
    const roomId = socket.data.roomId;
    const playerId = socket.data.playerId;
    if (roomId && playerId) {
      handleLeave(socket, roomId, playerId);
    }
    console.log(`[断开] ${socket.id}`);
  });
});

function handleLeave(
  socket: any,
  roomId: string,
  playerId: string
) {
  const player = getPlayer(roomId, playerId);
  removePlayer(roomId, playerId);

  socket.to(roomId).emit('room:player-left', { playerId });
  socket.leave(roomId);

  // Send updated player list to remaining players
  const remainingPlayers = getPlayers(roomId);
  if (remainingPlayers.length > 0) {
    io.to(roomId).emit('room:players', { players: remainingPlayers });
  }

  socket.data.roomId = null;
  socket.data.playerId = null;

  if (player) {
    console.log(`[离开] 房间: ${roomId} (玩家: ${player.name})`);
  }
}

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`🎲 TTRPG 服务器启动在端口 ${PORT}`);
});
