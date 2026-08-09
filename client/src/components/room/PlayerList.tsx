import { useRoomStore } from '../../stores/roomStore';

export function PlayerList() {
  const { players } = useRoomStore();

  return (
    <div className="flex flex-col gap-1">
      {players.map((p) => (
        <div
          key={p.id}
          className="flex items-center gap-2 px-2 py-1.5 rounded text-sm"
        >
          <span
            className={`w-2 h-2 rounded-full ${p.isGM ? 'bg-dragon-gold' : 'bg-green-400'}`}
          />
          <span className="text-gray-300 truncate">{p.name}</span>
          {p.isGM && (
            <span className="text-xs text-dragon-gold font-medium ml-auto">
              GM
            </span>
          )}
        </div>
      ))}
      {players.length === 0 && (
        <div className="text-sm text-gray-600 text-center py-4">
          暂无玩家
        </div>
      )}
    </div>
  );
}
