import { useState } from 'react';
import { parseDiceExpression, rollDice, rollWithAdvantage, quickRoll } from '../../utils/dice';
import { useRoomStore } from '../../stores/roomStore';
import { useChatStore } from '../../stores/chatStore';

const QUICK_DICE = [
  { sides: 20, label: 'd20' },
  { sides: 12, label: 'd12' },
  { sides: 10, label: 'd10' },
  { sides: 8, label: 'd8' },
  { sides: 6, label: 'd6' },
  { sides: 4, label: 'd4' },
  { sides: 100, label: 'd100' },
];

export function DiceRoller() {
  const [expression, setExpression] = useState('');
  const [advantage, setAdvantage] = useState<'none' | 'advantage' | 'disadvantage'>('none');
  const { playerId, playerName } = useRoomStore();
  const { addDiceMessage } = useChatStore();

  const handleQuickRoll = (sides: number) => {
    const result = quickRoll(1, sides);
    addDiceMessage(
      playerId || 'unknown',
      playerName || '?',
      `${playerName} 掷出了 d${sides}`,
      {
        expression: `1d${sides}`,
        rolls: result.rolls.flatMap((r) => r.values),
        modifier: 0,
        total: result.total,
      }
    );
  };

  const handleExpressionRoll = () => {
    const parsed = parseDiceExpression(expression);
    if (!parsed) return;

    const result =
      advantage !== 'none'
        ? rollWithAdvantage({ ...parsed, advantage })
        : rollDice(parsed);

    const rolls = advantage !== 'none'
      ? result.rolls.flatMap((r) => r.values)
      : result.rolls.flatMap((r) => r.values);

    addDiceMessage(
      playerId || 'unknown',
      playerName || '?',
      `${playerName} 掷出了 ${expression}`,
      {
        expression: expression + (advantage !== 'none' ? ` (${advantage === 'advantage' ? '优势' : '劣势'})` : ''),
        rolls,
        modifier: result.modifier,
        total: result.total,
      }
    );

    setExpression('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleExpressionRoll();
    }
  };

  return (
    <div className="px-4 py-2 flex items-center gap-3">
      {/* Quick dice buttons */}
      <div className="flex gap-1">
        {QUICK_DICE.map((d) => (
          <button
            key={d.sides}
            onClick={() => handleQuickRoll(d.sides)}
            className="w-10 h-10 rounded-lg bg-gray-800 border border-gray-700
                       hover:border-dragon-gold hover:bg-gray-750 transition-all
                       flex items-center justify-center text-sm font-bold text-gray-300
                       hover:text-dragon-gold active:scale-90"
            title={`掷 ${d.label}`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div className="w-px h-8 bg-gray-700" />

      {/* Expression roller */}
      <div className="flex items-center gap-2">
        {/* Advantage toggle */}
        <select
          value={advantage}
          onChange={(e) => setAdvantage(e.target.value as any)}
          className="dnd-input text-xs py-1.5 px-2 w-20"
        >
          <option value="none">普通</option>
          <option value="advantage">优势</option>
          <option value="disadvantage">劣势</option>
        </select>

        <input
          type="text"
          value={expression}
          onChange={(e) => setExpression(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="2d20+5"
          className="dnd-input text-sm py-1.5 w-32"
        />
        <button
          onClick={handleExpressionRoll}
          disabled={!expression.trim()}
          className="dnd-btn-primary text-sm py-1.5 px-3"
        >
          掷骰
        </button>
      </div>
    </div>
  );
}
