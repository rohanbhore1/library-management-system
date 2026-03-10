import type { Genre } from '../types';
// import { ALL_GENRES, GENRE_META } from '../constants';

interface GenreFilterTabsProps {
  selected: Genre | undefined;
  onSelect: (genre: Genre | undefined) => void;
}

export default function GenreFilterTabs({ selected, onSelect }: GenreFilterTabsProps) {
  const tabs: Array<{ id: Genre | 'ALL'; label: string }> = [
    { id: 'ALL', label: 'All' },
    // ...ALL_GENRES.map((g) => ({ id: g, label: GENRE_META[g].label })),
  ];

  return (
    <div className="flex items-center gap-1 flex-wrap">
      {tabs.map((tab) => {
        const isActive = tab.id === 'ALL' ? !selected : selected === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => onSelect(tab.id === 'ALL' ? undefined : tab.id)}
            className="px-3 py-1.5 rounded-badge text-xs font-medium transition-all duration-150 whitespace-nowrap"
            style={
              isActive
                ? {
                    backgroundColor: '#6366f1',
                    color: '#ffffff',
                  }
                : {
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-muted)',
                    border: '1px solid var(--border)',
                  }
            }
            onMouseEnter={(e) => {
              if (!isActive) {
                (e.currentTarget as HTMLButtonElement).style.color = 'var(--text)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive) {
                (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)';
              }
            }}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
