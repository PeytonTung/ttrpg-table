import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useRoomStore } from '../stores/roomStore';
import { useChatStore } from '../stores/chatStore';
import type { GameMessage, Player } from '../types/message';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3001';

export function useSocket() {
  const socketRef = useRef<Socket | null>(null);
  const {
    setRoom,
    setConnected,
    setPlayers,
    addPlayer,
    removePlayer,
    setError,
    playerName,
    leaveRoom,
  } = useRoomStore();
  const { addMessage, addSystemMessage } = useChatStore();

  const connect = useCallback(() => {
    if (socketRef.current?.connected) return;

    const socket = io(SERVER_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });

    socket.on('connect', () => {
      console.log('[Socket] Connected:', socket.id);
      setConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('[Socket] Disconnected');
      setConnected(false);
    });

    // ─── Room events ───
    socket.on(
      'room:created',
      (data: { roomCode: string; playerId: string }) => {
        setRoom(data.roomCode, data.playerId, true);
        addSystemMessage('房间已创建，等待玩家加入...');
      }
    );

    socket.on(
      'room:joined',
      (data: {
        roomCode: string;
        playerId: string;
        players: Player[];
      }) => {
        setRoom(data.roomCode, data.playerId, false);
        setPlayers(data.players);
        addSystemMessage(
          `成功加入房间！当前 ${data.players.length} 人在线`
        );
      }
    );

    socket.on('room:error', (data: { message: string }) => {
      setError(data.message);
    });

    socket.on(
      'room:players',
      (data: { players: Player[] }) => {
        setPlayers(data.players);
      }
    );

    socket.on(
      'room:player-joined',
      (data: { player: Player }) => {
        addPlayer(data.player);
        addSystemMessage(`${data.player.name} 加入了房间`);
      }
    );

    socket.on(
      'room:player-left',
      (data: { playerId: string }) => {
        removePlayer(data.playerId);
      }
    );

    // ─── Game messages ───
    socket.on('game:message', (message: GameMessage) => {
      handleGameMessage(message);
    });

    socketRef.current = socket;
    return socket;
  }, []);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.emit('room:leave');
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    leaveRoom();
  }, []);

  const createRoom = useCallback(() => {
    const name = useRoomStore.getState().playerName || 'GM';
    socketRef.current?.emit('room:create', { playerName: name });
  }, []);

  const joinRoom = useCallback((roomCode: string) => {
    const name = useRoomStore.getState().playerName || '冒险者';
    socketRef.current?.emit('room:join', {
      roomCode,
      playerName: name,
    });
  }, []);

  const sendMessage = useCallback((message: GameMessage) => {
    socketRef.current?.emit('game:message', message);
    // Also process locally
    handleGameMessage(message);
    // Also send as broadcast so server relays to others
    socketRef.current?.emit('game:broadcast', message);
  }, []);

  const handleGameMessage = useCallback(
    (message: GameMessage) => {
      switch (message.type) {
        case 'chat': {
          const payload = message.payload as {
            channel: 'narrative' | 'ooc';
            content: string;
            whisperTo?: string;
          };
          addMessage(
            payload.channel,
            message.senderId,
            message.senderName,
            payload.content,
            false,
            payload.whisperTo
          );
          break;
        }
        case 'dice': {
          const payload = message.payload as {
            expression: string;
            result: {
              rolls: Array<{
                count: number;
                sides: number;
                values: number[];
              }>;
              modifier: number;
              total: number;
            };
          };
          const details = payload.result.rolls
            .filter((r) => r.values.length > 0)
            .map((r) => `${r.values.join(', ')}`)
            .join(' | ');
          const modStr =
            payload.result.modifier !== 0
              ? ` ${payload.result.modifier >= 0 ? '+' : ''}${payload.result.modifier}`
              : '';
          const content = `${payload.expression}: [${details}]${modStr} = **${payload.result.total}**`;

          // Add dice message through the store
          useChatStore.getState().addDiceMessage(
            message.senderId,
            message.senderName,
            `${message.senderName} 掷出了 ${payload.expression}`,
            {
              expression: payload.expression,
              rolls: payload.result.rolls.flatMap((r) => r.values),
              modifier: payload.result.modifier,
              total: payload.result.total,
            }
          );
          break;
        }
        case 'system': {
          const payload = message.payload as { content: string };
          addSystemMessage(payload.content);
          break;
        }
      }
    },
    [addMessage, addSystemMessage]
  );

  // Auto-connect on mount
  useEffect(() => {
    connect();
    return () => {
      disconnect();
    };
  }, []);

  return {
    socket: socketRef.current,
    createRoom,
    joinRoom,
    sendMessage,
    disconnect,
  };
}
