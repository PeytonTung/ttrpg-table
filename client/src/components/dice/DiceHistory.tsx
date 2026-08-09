import { useChatStore } from '../../stores/chatStore';

export function DiceHistory() {
  const { messages } = useChatStore();
  const diceMessages = messages
    .filter((m) => m.diceResult)
    .reverse()
    .slice(0, 20);

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-gray-400 mb-3">
        🎲 骰子历史
      </h3>
      {diceMessages.length === 0 && (
        <div className="text-xs text-gray-600 text-center py-4">
          还没有骰子记录
        </div>
      )}
      {diceMessages.map((msg) => (
        <div
          key={msg.id}
          className="bg-gray-800/50 rounded-lg p-2 text-xs"
        >
          <div className="text-gray-400 mb-1">{msg.senderName}</div>
          <div className="text-gray-300">
            {msg.diceResult!.expression}
          </div>
          <div className="text-gray-500">
            骰值: [{msg.diceResult!.rolls.join(', ')}]
            {msg.diceResult!.modifier !== 0 &&
              ` ${msg.diceResult!.modifier >= 0 ? '+' : ''}${msg.diceResult!.modifier}`}
          </div>
          <div className="text-dragon-gold font-bold text-sm mt-0.5">
            = {msg.diceResult!.total}
          </div>
        </div>
      ))}
    </div>
  );
}
