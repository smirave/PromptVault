import { useState } from 'react';
import type { Folder } from '../lib/types';
import { FOLDER_COLORS } from '../lib/types';
import { cx } from '../lib/utils';
import { IconFolder, IconPlus, IconStar, IconTrash } from './icons';

interface FolderSidebarProps {
  folders: Folder[];
  activeFilter: string;
  counts: Record<string, number>;
  favoritesCount: number;
  totalCount: number;
  onSelect: (filter: string) => void;
  onCreateFolder: (name: string, color: string) => Promise<Folder>;
  onDeleteFolder: (folder: Folder) => void;
}

export function FolderSidebar({
  folders,
  activeFilter,
  counts,
  favoritesCount,
  totalCount,
  onSelect,
  onCreateFolder,
  onDeleteFolder,
}: FolderSidebarProps) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');

  async function handleCreate() {
    const trimmed = name.trim();
    if (!trimmed) return setCreating(false);
    const color = FOLDER_COLORS[folders.length % FOLDER_COLORS.length];
    await onCreateFolder(trimmed, color);
    setName('');
    setCreating(false);
  }

  return (
    <nav className="flex w-56 shrink-0 flex-col gap-1 border-r border-[var(--color-vault-border)] bg-[var(--color-vault-surface)] p-3">
      <SidebarItem
        icon={<IconFolder width={15} height={15} />}
        label="All prompts"
        count={totalCount}
        active={activeFilter === 'all'}
        onClick={() => onSelect('all')}
      />
      <SidebarItem
        icon={<IconStar filled width={15} height={15} />}
        label="Favorites"
        count={favoritesCount}
        active={activeFilter === 'favorites'}
        onClick={() => onSelect('favorites')}
      />

      <div className="mt-4 mb-1 flex items-center justify-between px-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-[var(--color-vault-mist)]">Folders</span>
        <button
          type="button"
          aria-label="New folder"
          onClick={() => setCreating(true)}
          className="rounded-md p-1 text-[var(--color-vault-mist)] hover:bg-[var(--color-vault-mist-light)] hover:text-[var(--color-vault-indigo)]"
        >
          <IconPlus width={13} height={13} />
        </button>
      </div>

      {folders.map((folder) => (
        <div key={folder.id} className="group relative">
          <SidebarItem
            icon={<span className="h-2.5 w-2.5 rounded-full" style={{ background: folder.color }} />}
            label={folder.name}
            count={counts[folder.id] ?? 0}
            active={activeFilter === folder.id}
            onClick={() => onSelect(folder.id)}
          />
          <button
            type="button"
            aria-label={`Delete folder ${folder.name}`}
            onClick={() => onDeleteFolder(folder)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--color-vault-mist)] opacity-0 hover:bg-[var(--color-vault-clay-light)] hover:text-[var(--color-vault-clay)] group-hover:opacity-100"
          >
            <IconTrash width={12} height={12} />
          </button>
        </div>
      ))}

      {creating && (
        <div className="mt-1 flex items-center gap-1 rounded-lg border border-[var(--color-vault-border)] px-2 py-1">
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCreate();
              if (e.key === 'Escape') setCreating(false);
            }}
            onBlur={handleCreate}
            placeholder="Folder name"
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
      )}
    </nav>
  );
}

function SidebarItem({
  icon,
  label,
  count,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        'flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm font-medium transition-colors',
        active
          ? 'bg-[var(--color-vault-indigo-light)] text-[var(--color-vault-indigo-dark)]'
          : 'text-[var(--color-vault-ink)] hover:bg-[var(--color-vault-mist-light)]',
      )}
    >
      <span className="flex h-4 w-4 items-center justify-center text-[var(--color-vault-mist)]">{icon}</span>
      <span className="flex-1 truncate">{label}</span>
      <span className="text-xs text-[var(--color-vault-mist)]">{count}</span>
    </button>
  );
}
