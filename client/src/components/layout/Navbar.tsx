import { Link, useLocation } from 'react-router-dom';
import { useRoomStore } from '../../stores/roomStore';

export function Navbar() {
  const location = useLocation();
  const { roomCode, playerName, players } = useRoomStore();
  const isInRoom = location.pathname.startsWith('/room/');

  return (
    <nav className="h-12 bg-gray-900 border-b border-gray-800 flex items-center px-4 gap-4 shrink-0">
      {/* Logo */}
      <Link
        to="/"
        className="text-dragon-gold font-bold text-lg hover:text-amber-400 transition-colors"
      >
        🎲 骰子桌游
      </Link>

      {/* Room info */}
      {isInRoom && roomCode && (
        <>
          <div className="flex items-center gap-2 ml-4">
            <span className="text-xs text-gray-500">房间</span>
            <span className="text-sm font-mono text-dragon-gold bg-gray-800 px-2 py-0.5 rounded">
              {roomCode}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">在线</span>
            <span className="text-sm text-green-400">
              {players.length}
            </span>
          </div>
        </>
      )}

      <div className="flex-1" />

      {/* Player name */}
      {playerName && (
        <span className="text-sm text-gray-400">
          {playerName}
        </span>
      )}

      {/* Nav links */}
      <Link
        to="/characters"
        className="text-sm text-gray-400 hover:text-gray-200 transition-colors"
      >
        角色卡
      </Link>
    </nav>
  );
}
