import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useRoomStore } from '../../stores/roomStore';

interface HomePageProps {
  onCreateRoom: () => void;
  onJoinRoom: (code: string) => void;
}

export function HomePage({ onCreateRoom, onJoinRoom }: HomePageProps) {
  const navigate = useNavigate();
  const { playerName, setPlayerName, error } = useRoomStore();
  const [roomCode, setRoomCode] = useState('');
  const [mode, setMode] = useState<'menu' | 'create' | 'join'>('menu');

  const handleCreate = () => {
    if (!playerName.trim()) return;
    onCreateRoom();
    // navigate will happen after socket event
  };

  const handleJoin = () => {
    if (!playerName.trim() || !roomCode.trim()) return;
    onJoinRoom(roomCode.trim().toUpperCase());
  };

  return (
    <div className="h-full flex items-center justify-center bg-gradient-to-b from-gray-950 to-gray-900">
      <div className="w-full max-w-md mx-auto">
        {/* Title */}
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold mb-3">
            <span className="text-dragon-gold">🎲 骰子桌游</span>
          </h1>
          <p className="text-gray-500 text-lg">
            在线跑团平台 — 和朋友一起冒险
          </p>
        </div>

        {mode === 'menu' && (
          <div className="flex flex-col gap-3">
            <Input
              label="你的名字"
              placeholder="输入你的冒险者名字"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
            />
            <Button
              variant="primary"
              size="lg"
              className="w-full"
              disabled={!playerName.trim()}
              onClick={() => setMode('create')}
            >
              🏰 创建房间
            </Button>
            <Button
              variant="secondary"
              size="lg"
              className="w-full"
              disabled={!playerName.trim()}
              onClick={() => setMode('join')}
            >
              🚪 加入房间
            </Button>
            <Button
              variant="ghost"
              size="md"
              className="w-full"
              onClick={() => navigate('/characters')}
            >
              📋 管理角色卡
            </Button>
          </div>
        )}

        {mode === 'create' && (
          <div className="flex flex-col gap-4">
            <div className="dnd-card p-4 text-center">
              <p className="text-sm text-gray-400 mb-1">创建者</p>
              <p className="text-lg font-bold text-dragon-gold">
                {playerName}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                你将成为 GM（游戏主持人）
              </p>
            </div>
            <Button
              variant="primary"
              size="lg"
              className="w-full"
              onClick={handleCreate}
            >
              ⚡ 立即创建
            </Button>
            <Button
              variant="ghost"
              size="md"
              className="w-full"
              onClick={() => setMode('menu')}
            >
              返回
            </Button>
          </div>
        )}

        {mode === 'join' && (
          <div className="flex flex-col gap-4">
            <Input
              label="房间码"
              placeholder="输入6位房间码，如 A3F8K2"
              value={roomCode}
              onChange={(e) =>
                setRoomCode(e.target.value.toUpperCase().slice(0, 6))
              }
              maxLength={6}
            />
            {error && (
              <div className="text-sm text-red-400 bg-red-900/20 rounded p-3">
                {error}
              </div>
            )}
            <Button
              variant="primary"
              size="lg"
              className="w-full"
              disabled={!playerName.trim() || roomCode.length !== 6}
              onClick={handleJoin}
            >
              🚪 加入房间
            </Button>
            <Button
              variant="ghost"
              size="md"
              className="w-full"
              onClick={() => {
                setMode('menu');
                useRoomStore.getState().setError(null);
              }}
            >
              返回
            </Button>
          </div>
        )}

        {/* Features preview */}
        <div className="mt-10 grid grid-cols-3 gap-3 text-center">
          {[
            { icon: '💬', label: '实时聊天' },
            { icon: '🎲', label: '掷骰系统' },
            { icon: '📋', label: 'D&D角色卡' },
            { icon: '🗺️', label: '网格地图' },
            { icon: '⚔️', label: '战斗追踪' },
            { icon: '👥', label: '多人联机' },
          ].map((f) => (
            <div
              key={f.label}
              className="bg-gray-800/50 rounded-lg p-3 text-center"
            >
              <div className="text-2xl mb-1">{f.icon}</div>
              <div className="text-xs text-gray-500">{f.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
