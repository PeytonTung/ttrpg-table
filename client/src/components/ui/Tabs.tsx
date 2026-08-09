import { ReactNode } from 'react';

interface Tab {
  key: string;
  label: string;
  badge?: number;
}

interface TabsProps {
  tabs: Tab[];
  activeKey: string;
  onChange: (key: string) => void;
}

export function Tabs({ tabs, activeKey, onChange }: TabsProps) {
  return (
    <div className="flex border-b border-gray-700">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={`relative px-4 py-2 text-sm font-medium transition-colors
            ${
              activeKey === tab.key
                ? 'text-dragon-gold border-b-2 border-dragon-gold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
        >
          {tab.label}
          {tab.badge !== undefined && tab.badge > 0 && (
            <span
              className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs
                ${activeKey === tab.key ? 'bg-dragon-gold/20 text-dragon-gold' : 'bg-gray-700 text-gray-400'}`}
            >
              {tab.badge}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
