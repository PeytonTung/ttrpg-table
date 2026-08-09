import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCharacterStore } from '../../stores/characterStore';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';

export function CharacterListPage() {
  const navigate = useNavigate();
  const {
    characters,
    activeCharacterId,
    setActiveCharacter,
    createCharacter,
    deleteCharacter,
    importCharacter,
    exportCharacter,
  } = useCharacterStore();
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [importJson, setImportJson] = useState('');
  const [showImport, setShowImport] = useState(false);

  const handleCreate = () => {
    if (!newName.trim()) return;
    const char = createCharacter(newName.trim());
    setNewName('');
    setShowCreate(false);
  };

  const handleImport = () => {
    if (!importJson.trim()) return;
    const success = importCharacter(importJson.trim());
    if (success) {
      setImportJson('');
      setShowImport(false);
    } else {
      alert('导入失败：无效的角色卡数据');
    }
  };

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-dragon-gold">
              📋 角色卡管理
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              角色卡存储在本地浏览器中
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowImport(true)}>
              📥 导入
            </Button>
            <Button variant="secondary" size="sm" onClick={() => navigate('/')}>
              ← 返回
            </Button>
          </div>
        </div>

        {/* Character list */}
        {characters.length === 0 ? (
          <div className="dnd-card p-8 text-center">
            <p className="text-5xl mb-4">📋</p>
            <p className="text-gray-400 mb-4">还没有角色卡</p>
            <Button onClick={() => setShowCreate(true)}>
              ✨ 创建第一张角色卡
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {characters.map((char) => (
              <div
                key={char.id}
                className={`dnd-card p-4 flex items-center gap-4 cursor-pointer transition-all
                  ${activeCharacterId === char.id ? 'border-dragon-gold/50 ring-1 ring-dragon-gold/30' : 'hover:border-gray-600'}
                `}
                onClick={() =>
                  setActiveCharacter(
                    activeCharacterId === char.id ? null : char.id
                  )
                }
              >
                {/* Avatar placeholder */}
                <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center text-2xl shrink-0">
                  {char.race ? '🧝' : '🧑'}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-200 truncate">
                    {char.name}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {[char.race, char.class, `Lv.${char.level}`]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {activeCharacterId === char.id && (
                    <span className="text-xs text-dragon-gold bg-dragon-gold/10 px-2 py-0.5 rounded">
                      已激活
                    </span>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const data = exportCharacter(char.id);
                      if (data) {
                        navigator.clipboard.writeText(data);
                        alert('角色卡已复制到剪贴板！');
                      }
                    }}
                    className="text-gray-600 hover:text-gray-400 p-1"
                    title="导出"
                  >
                    📤
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`确定删除角色 "${char.name}"？`)) {
                        deleteCharacter(char.id);
                      }
                    }}
                    className="text-gray-600 hover:text-red-400 p-1"
                    title="删除"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}

            <Button
              variant="secondary"
              className="w-full"
              onClick={() => setShowCreate(true)}
            >
              ✨ 创建新角色
            </Button>
          </div>
        )}
      </div>

      {/* Create modal */}
      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="创建角色卡"
        size="sm"
      >
        <Input
          label="角色名称"
          placeholder="输入角色名字"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          autoFocus
        />
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="ghost" onClick={() => setShowCreate(false)}>
            取消
          </Button>
          <Button
            variant="primary"
            disabled={!newName.trim()}
            onClick={handleCreate}
          >
            创建
          </Button>
        </div>
      </Modal>

      {/* Import modal */}
      <Modal
        isOpen={showImport}
        onClose={() => setShowImport(false)}
        title="导入角色卡"
        size="md"
      >
        <p className="text-sm text-gray-400 mb-3">
          粘贴之前导出的角色卡 JSON 数据
        </p>
        <textarea
          className="dnd-input w-full h-40 resize-none font-mono text-xs"
          value={importJson}
          onChange={(e) => setImportJson(e.target.value)}
          placeholder='{"name": "...", "abilities": {...}, ...}'
        />
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="ghost" onClick={() => setShowImport(false)}>
            取消
          </Button>
          <Button
            variant="primary"
            disabled={!importJson.trim()}
            onClick={handleImport}
          >
            导入
          </Button>
        </div>
      </Modal>
    </div>
  );
}
