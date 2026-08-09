import { useState, useRef, KeyboardEvent } from 'react';
import { useRoomStore } from '../../stores/roomStore';
import { useChatStore } from '../../stores/chatStore';

export function ChatInput() {
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { playerId, playerName, isGM } = useRoomStore();
  const { activeChannel, addMessage, addSystemMessage, addDiceMessage } =
    useChatStore();

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    // Commands
    if (trimmed.startsWith('/roll ') || trimmed.startsWith('/r ')) {
      const expr = trimmed.replace(/^\/(roll|r)\s+/, '');
      // Dice rolling handled in DiceRoller component
      // For now just add as text
      addMessage(
        activeChannel === 'system' ? 'ooc' : activeChannel,
        playerId || 'unknown',
        playerName || '?',
        trimmed
      );
    } else if (trimmed.startsWith('/me ')) {
      const action = trimmed.replace('/me ', '');
      addSystemMessage(`* ${playerName} ${action} *`);
    } else {
      addMessage(
        activeChannel === 'system' ? 'narrative' : activeChannel,
        playerId || 'unknown',
        playerName || '?',
        trimmed,
        isGM
      );
    }

    setInput('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-2 border-t border-gray-800">
      <div className="flex gap-2">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            activeChannel === 'narrative'
              ? '描述你的行动...'
              : '发送消息...'
          }
          className="dnd-input flex-1 text-sm"
        />
        <button
          onClick={handleSend}
          className="dnd-btn-primary text-sm px-3 py-2"
        >
          发送
        </button>
      </div>
      <div className="flex gap-3 mt-1.5 text-xs text-gray-600">
        <span>/roll 2d20+5</span>
        <span>/me 拔出长剑</span>
      </div>
    </div>
  );
}
