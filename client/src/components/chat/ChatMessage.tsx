import type { ChatMessage as ChatMsgType } from '../../types/chat';
import { useRoomStore } from '../../stores/roomStore';

interface Props {
  message: ChatMsgType;
}

export function ChatMessage({ message }: Props) {
  const { playerId } = useRoomStore();
  const isMine = message.senderId === playerId;
  const isSystem = message.channel === 'system';

  if (isSystem) {
    return (
      <div className="text-center text-xs text-gray-500 py-1">
        {message.diceResult ? (
          <div className="dnd-card inline-block px-3 py-2 my-1 text-left">
            <div className="text-gray-400 mb-1">
              {message.senderName} 掷骰
            </div>
            <div className="text-sm text-gray-300">
              表达式: {message.diceResult.expression}
            </div>
            <div className="text-xs text-gray-500">
              骰值: [{message.diceResult.rolls.join(', ')}]
              {message.diceResult.modifier !== 0 &&
                ` ${message.diceResult.modifier >= 0 ? '+' : ''}${message.diceResult.modifier}`}
            </div>
            <div className="text-lg font-bold text-dragon-gold mt-1">
              = {message.diceResult.total}
            </div>
          </div>
        ) : (
          <span className="italic">{message.content}</span>
        )}
      </div>
    );
  }

  return (
    <div className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
      {/* Sender name */}
      <div className="flex items-center gap-1 mb-0.5">
        <span className="text-xs text-gray-500">{message.senderName}</span>
        {message.isGM && (
          <span className="text-xs text-dragon-gold font-medium">GM</span>
        )}
        {message.whisperTo && (
          <span className="text-xs text-magic-purple">🔒 密语</span>
        )}
      </div>

      {/* Message bubble */}
      <div
        className={`max-w-full px-3 py-1.5 rounded-lg text-sm break-words
          ${
            isMine
              ? 'bg-dragon-gold/10 border border-dragon-gold/30 text-gray-200'
              : message.isGM
                ? 'bg-magic-purple/10 border border-magic-purple/30 text-gray-200'
                : 'bg-gray-800 border border-gray-700 text-gray-200'
          }
          ${message.whisperTo ? 'border-dashed border-magic-purple/50' : ''}
        `}
      >
        {message.content}
      </div>
    </div>
  );
}
