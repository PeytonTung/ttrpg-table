import { useState } from 'react';
import { useRoomStore } from '../../stores/roomStore';
import { PlayerList } from './PlayerList';
import { ChatPanel } from '../chat/ChatPanel';
import { DiceRoller } from '../dice/DiceRoller';
import { DiceHistory } from '../dice/DiceHistory';
import { CharacterSheet } from '../character/CharacterSheet';
import { GameMap } from '../map/GameMap';
import { CombatTracker } from '../combat/CombatTracker';

type SidePanel = 'players' | 'character' | 'combat' | 'dice';

export function RoomPage() {
  const { isGM, roomCode } = useRoomStore();
  const [sidePanel, setSidePanel] = useState<SidePanel>('players');

  if (!roomCode) {
    return (
      <div className="h-full flex items-center justify-center text-gray-500">
        未连接到房间
      </div>
    );
  }

  const sidePanels: Array<{ key: SidePanel; label: string; icon: string }> = [
    { key: 'players', label: '玩家', icon: '👥' },
    { key: 'character', label: '角色', icon: '📋' },
    { key: 'combat', label: '战斗', icon: '⚔️' },
    { key: 'dice', label: '骰子', icon: '🎲' },
  ];

  return (
    <div className="h-full flex flex-col">
      {/* Main content area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Chat */}
        <div className="w-80 shrink-0 border-r border-gray-800 flex flex-col">
          <ChatPanel />
        </div>

        {/* Center: Map */}
        <div className="flex-1 relative">
          <GameMap />
        </div>

        {/* Right: Side panel */}
        <div className="w-72 shrink-0 border-l border-gray-800 flex flex-col">
          {/* Panel tabs */}
          <div className="flex border-b border-gray-700">
            {sidePanels.map((p) => (
              <button
                key={p.key}
                onClick={() => setSidePanel(p.key)}
                className={`flex-1 py-2 text-xs text-center transition-colors
                  ${
                    sidePanel === p.key
                      ? 'text-dragon-gold border-b border-dragon-gold bg-gray-800/50'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                title={p.label}
              >
                {p.icon}
              </button>
            ))}
          </div>

          {/* Panel content */}
          <div className="flex-1 overflow-y-auto p-3">
            {sidePanel === 'players' && <PlayerList />}
            {sidePanel === 'character' && <CharacterSheet />}
            {sidePanel === 'combat' && <CombatTracker />}
            {sidePanel === 'dice' && <DiceHistory />}
          </div>
        </div>
      </div>

      {/* Bottom: Dice roller bar */}
      <div className="border-t border-gray-800">
        <DiceRoller />
      </div>
    </div>
  );
}
