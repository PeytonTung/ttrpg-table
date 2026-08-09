import { useState } from 'react';
import { useCombatStore } from '../../stores/combatStore';
import { useRoomStore } from '../../stores/roomStore';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { CONDITION_LABELS } from '../../types/combat';
import type { DnDCondition } from '../../types/combat';

export function CombatTracker() {
  const {
    combatants,
    currentTurn,
    round,
    isActive,
    addCombatant,
    removeCombatant,
    nextTurn,
    prevTurn,
    startCombat,
    endCombat,
    damage,
    heal,
    toggleCondition,
    clearCombat,
  } = useCombatStore();
  const { isGM } = useRoomStore();
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newInit, setNewInit] = useState('0');
  const [newHp, setNewHp] = useState('10');
  const [newAc, setNewAc] = useState('10');
  const [damageAmounts, setDamageAmounts] = useState<Record<string, string>>({});

  const handleAdd = () => {
    if (!newName.trim()) return;
    addCombatant({
      name: newName.trim(),
      initiative: parseInt(newInit) || 0,
      hpMax: parseInt(newHp) || 10,
      hpCurrent: parseInt(newHp) || 10,
      ac: parseInt(newAc) || 10,
      isPlayer: false,
      conditions: [],
      notes: '',
    });
    setNewName('');
    setNewInit('0');
    setNewHp('10');
    setNewAc('10');
    setShowAdd(false);
  };

  const handleDamage = (id: string) => {
    const amount = parseInt(damageAmounts[id]) || 0;
    if (amount > 0) {
      damage(id, amount);
      setDamageAmounts((prev) => ({ ...prev, [id]: '' }));
    } else if (amount < 0) {
      heal(id, Math.abs(amount));
      setDamageAmounts((prev) => ({ ...prev, [id]: '' }));
    }
  };

  if (!isActive && combatants.length === 0) {
    return (
      <div className="text-center text-gray-600 text-sm py-8">
        <p className="mb-2">⚔️</p>
        <p>战斗尚未开始</p>
        {isGM && (
          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={() => setShowAdd(true)}
          >
            添加参战者
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2 text-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-400">
          ⚔️ 战斗追踪
          {isActive && (
            <span className="ml-2 text-xs text-dragon-gold">
              回合 {round}
            </span>
          )}
        </h3>
        <div className="flex gap-1">
          {isGM && !isActive && combatants.length > 0 && (
            <Button variant="primary" size="sm" onClick={startCombat}>
              开始
            </Button>
          )}
          {isActive && (
            <Button variant="danger" size="sm" onClick={endCombat}>
              结束
            </Button>
          )}
        </div>
      </div>

      {/* Combatants list */}
      {combatants.map((c, i) => {
        const isCurrent = isActive && i === currentTurn;
        const hpPercent = (c.hpCurrent / c.hpMax) * 100;

        return (
          <div
            key={c.id}
            className={`rounded-lg p-2 transition-all
              ${isCurrent ? 'bg-dragon-gold/10 border border-dragon-gold/50 ring-1 ring-dragon-gold/30' : 'bg-gray-800/50 border border-gray-700/50'}
            `}
          >
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                {isCurrent && (
                  <span className="text-xs text-dragon-gold">▶</span>
                )}
                <span
                  className={`font-medium ${isCurrent ? 'text-dragon-gold' : 'text-gray-200'}`}
                >
                  {c.name}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-xs text-gray-500">
                  AC{c.ac}
                </span>
                <span className="text-xs text-gray-500">
                  先攻{c.initiative}
                </span>
              </div>
            </div>

            {/* HP bar */}
            <div className="flex items-center gap-2 mb-1">
              <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300
                    ${hpPercent > 50 ? 'bg-green-500' : hpPercent > 25 ? 'bg-yellow-500' : 'bg-red-500'}
                  `}
                  style={{ width: `${hpPercent}%` }}
                />
              </div>
              <span className="text-xs text-gray-400 w-16 text-right">
                {c.hpCurrent}/{c.hpMax}
              </span>
            </div>

            {/* DMG/Heal controls */}
            {isActive && (
              <div className="flex items-center gap-1 mt-1">
                <input
                  type="number"
                  placeholder="伤害"
                  className="dnd-input text-xs py-0.5 px-1 w-14"
                  value={damageAmounts[c.id] || ''}
                  onChange={(e) =>
                    setDamageAmounts((prev) => ({
                      ...prev,
                      [c.id]: e.target.value,
                    }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleDamage(c.id);
                  }}
                />
                <button
                  onClick={() => handleDamage(c.id)}
                  className="text-xs bg-red-900/50 hover:bg-red-800/50 text-red-300 px-2 py-0.5 rounded"
                >
                  伤害
                </button>
                <button
                  onClick={() => {
                    const amt = parseInt(damageAmounts[c.id]) || 0;
                    if (amt > 0) heal(c.id, amt);
                    setDamageAmounts((prev) => ({ ...prev, [c.id]: '' }));
                  }}
                  className="text-xs bg-green-900/50 hover:bg-green-800/50 text-green-300 px-2 py-0.5 rounded"
                >
                  治疗
                </button>
              </div>
            )}

            {/* Conditions */}
            {c.conditions.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1">
                {c.conditions.map((cond) => (
                  <span
                    key={cond}
                    onClick={() => toggleCondition(c.id, cond)}
                    className="text-xs bg-magic-purple/20 text-magic-purple px-1.5 py-0.5 rounded cursor-pointer hover:bg-magic-purple/40"
                    title="点击移除"
                  >
                    {CONDITION_LABELS[cond]}
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      })}

      {/* Turn controls */}
      {isActive && (
        <div className="flex gap-2 pt-2">
          <Button variant="secondary" size="sm" onClick={prevTurn}>
            ◀ 上一位
          </Button>
          <Button variant="primary" size="sm" className="flex-1" onClick={nextTurn}>
            下一位 ▶
          </Button>
        </div>
      )}

      {/* Add combatant */}
      {isGM && !isActive && (
        <>
          {showAdd ? (
            <div className="bg-gray-800 rounded-lg p-3 space-y-2 mt-3">
              <Input
                label="名称"
                placeholder="怪物/NPC名称"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="text-xs py-1.5"
              />
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="text-xs text-gray-500">先攻</label>
                  <input
                    type="number"
                    className="dnd-input text-xs py-1.5 w-full"
                    value={newInit}
                    onChange={(e) => setNewInit(e.target.value)}
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-gray-500">HP</label>
                  <input
                    type="number"
                    className="dnd-input text-xs py-1.5 w-full"
                    value={newHp}
                    onChange={(e) => setNewHp(e.target.value)}
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-gray-500">AC</label>
                  <input
                    type="number"
                    className="dnd-input text-xs py-1.5 w-full"
                    value={newAc}
                    onChange={(e) => setNewAc(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => setShowAdd(false)}>
                  取消
                </Button>
                <Button variant="primary" size="sm" onClick={handleAdd}>
                  添加
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              className="w-full mt-2"
              onClick={() => setShowAdd(true)}
            >
              + 添加参战者
            </Button>
          )}
        </>
      )}

      {/* Clear button */}
      {!isActive && combatants.length > 0 && isGM && (
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-red-400 hover:text-red-300 mt-2"
          onClick={() => {
            if (confirm('确定清除所有参战者？')) clearCombat();
          }}
        >
          清除全部
        </Button>
      )}
    </div>
  );
}
