import { useCharacterStore } from '../../stores/characterStore';
import { getAbilityMod, formatMod } from '../../utils/dndRules';
import { ABILITY_SCORES, ABILITY_LABELS } from '../../types/dnd';
import type { AbilityScore } from '../../types/dnd';

export function CharacterSheet() {
  const { characters, activeCharacterId } = useCharacterStore();
  const character = characters.find((c) => c.id === activeCharacterId);

  if (!character) {
    return (
      <div className="text-center text-gray-600 text-sm py-8">
        <p className="mb-2">📋</p>
        <p>未选择角色</p>
        <p className="text-xs mt-2">
          请先在角色管理页面创建角色<br />
          或在右侧选择一个已激活的角色
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 text-sm">
      {/* Header */}
      <div className="text-center pb-3 border-b border-gray-700">
        <h3 className="text-lg font-bold text-dragon-gold">
          {character.name}
        </h3>
        <p className="text-xs text-gray-500">
          {character.race} {character.class}
          {character.level > 0 && ` Lv.${character.level}`}
        </p>
      </div>

      {/* Abilities */}
      <div className="grid grid-cols-3 gap-2">
        {ABILITY_SCORES.map((ab) => {
          const score = character.abilities[ab];
          const mod = getAbilityMod(score);
          return (
            <div
              key={ab}
              className="bg-gray-800 rounded-lg p-2 text-center"
            >
              <div className="text-xs text-gray-500">
                {ABILITY_LABELS[ab].split(' ')[0]}
              </div>
              <div className="text-lg font-bold text-gray-200">
                {score}
              </div>
              <div
                className={`text-xs font-medium ${mod >= 0 ? 'text-green-400' : 'text-red-400'}`}
              >
                {formatMod(mod)}
              </div>
            </div>
          );
        })}
      </div>

      {/* Combat stats */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { label: 'AC', value: character.ac },
          { label: 'HP', value: `${character.hpCurrent}/${character.hpMax}` },
          { label: '先攻', value: formatMod(getAbilityMod(character.abilities.dex)) },
          { label: '速度', value: `${character.speed}ft` },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-gray-800 rounded-lg p-2 text-center"
          >
            <div className="text-xs text-gray-500">{stat.label}</div>
            <div className="text-sm font-bold text-gray-200">
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Proficiency */}
      <div className="text-xs text-gray-500 text-center">
        熟练加值: +{character.proficiencyBonus}
      </div>
    </div>
  );
}
