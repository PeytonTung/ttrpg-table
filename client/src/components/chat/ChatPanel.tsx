import { useRef, useEffect } from 'react';
import { useChatStore } from '../../stores/chatStore';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { Tabs } from '../ui/Tabs';

const CHANNEL_TABS = [
  { key: 'narrative', label: '叙事' },
  { key: 'ooc', label: 'OOC' },
  { key: 'system', label: '系统' },
];

export function ChatPanel() {
  const { messages, activeChannel, setActiveChannel, unreadNarrative, unreadOoc } =
    useChatStore();
  const bottomRef = useRef<HTMLDivElement>(null);

  const filteredMessages = messages.filter((m) => {
    if (activeChannel === 'system') return m.channel === 'system';
    return (
      m.channel === activeChannel || m.channel === 'system'
    );
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [filteredMessages.length]);

  const tabs = CHANNEL_TABS.map((t) => ({
    ...t,
    badge:
      t.key === 'narrative'
        ? unreadNarrative
        : t.key === 'ooc'
          ? unreadOoc
          : 0,
  }));

  return (
    <div className="flex flex-col h-full">
      <Tabs
        tabs={tabs}
        activeKey={activeChannel}
        onChange={(k) => setActiveChannel(k as any)}
      />

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredMessages.length === 0 && (
          <div className="text-center text-gray-600 text-sm mt-8">
            {activeChannel === 'narrative'
              ? '冒险即将开始...'
              : activeChannel === 'ooc'
                ? '在这里闲聊讨论策略'
                : '系统消息将在这里显示'}
          </div>
        )}
        {filteredMessages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <ChatInput />
    </div>
  );
}
