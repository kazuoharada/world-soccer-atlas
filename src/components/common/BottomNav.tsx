import React from 'react';

export type AppTab = 'map' | 'detail' | 'quiz' | 'collection';

interface BottomNavProps {
  activeTab: AppTab;
  onChange: (tab: AppTab) => void;
}

const TABS: { id: AppTab; icon: string; label: string }[] = [
  { id: 'map', icon: '🗺️', label: 'せかい' },
  { id: 'detail', icon: '📖', label: 'ずかん' },
  { id: 'quiz', icon: '❓', label: 'クイズ' },
  { id: 'collection', icon: '🏆', label: 'マイずかん' },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onChange }) => {
  return (
    <nav className="bottom-nav" aria-label="メインメニュー">
      <div className="bottom-nav-inner">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => onChange(tab.id)}
            aria-current={activeTab === tab.id ? 'page' : undefined}
          >
            <span className="nav-icon" aria-hidden="true">
              {tab.icon}
            </span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};
