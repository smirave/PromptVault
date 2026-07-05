import { useMemo, useRef, useState } from 'react';
import { Logo } from '../components/Logo';
import { SearchBar } from '../components/SearchBar';
import { FolderSidebar } from '../components/FolderSidebar';
import { PromptCard } from '../components/PromptCard';
import { Modal } from '../components/Modal';
import { PromptForm, type PromptFormValues } from '../components/PromptForm';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Toast, useToast } from '../components/Toast';
import { IconDownload, IconGrid, IconList, IconPlus, IconUpload } from '../components/icons';
import { cx, copyToClipboard } from '../lib/utils';
import { useVault } from '../lib/useVault';
import {
  createFolder,
  createPrompt,
  deleteFolder,
  deletePrompt,
  exportVault,
  importVault,
  recordPromptUsage,
  toggleFavorite,
  updatePrompt,
} from '../lib/storage';
import type { ExportPayload, Folder, Prompt, SortDirection, SortKey } from '../lib/types';

type FilterMode = 'all' | 'favorites' | string;

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'updatedAt', label: 'Last updated' },
  { key: 'createdAt', label: 'Date created' },
  { key: 'title', label: 'Title' },
  { key: 'usageCount', label: 'Usage count' },
];

export function App() {
  const { prompts, folders, loading } = useVault();
  const { toast, showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [sortKey, setSortKey] = useState<SortKey>('updatedAt');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [view, setView] = useState<'grid' | 'list'>('grid');

  const [showForm, setShowForm] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null);
  const [deletingPrompt, setDeletingPrompt] = useState<Prompt | null>(null);
  const [deletingFolder, setDeletingFolder] = useState<Folder | null>(null);

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of prompts) {
      if (p.folderId) map[p.folderId] = (map[p.folderId] ?? 0) + 1;
    }
    return map;
  }, [prompts]);

  const favoritesCount = useMemo(() => prompts.filter((p) => p.favorite).length, [prompts]);

  const filtered = useMemo(() => {
    let list = prompts;
    if (filter === 'favorites') list = list.filter((p) => p.favorite);
    else if (filter !== 'all') list = list.filter((p) => p.folderId === filter);

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }

    const sorted = [...list].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'title') cmp = a.title.localeCompare(b.title);
      else cmp = (a[sortKey] as number) - (b[sortKey] as number);
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return sorted;
  }, [prompts, filter, query, sortKey, sortDir]);

  function folderFor(prompt: Prompt) {
    return folders.find((f) => f.id === prompt.folderId);
  }

  async function handleCopy(prompt: Prompt) {
    const ok = await copyToClipboard(prompt.content);
    if (ok) await recordPromptUsage(prompt.id);
    showToast({ message: ok ? 'Copied to clipboard' : 'Could not copy', tone: ok ? 'success' : 'error' });
  }

  async function handleToggleFavorite(prompt: Prompt) {
    await toggleFavorite(prompt.id);
  }

  function openEdit(prompt: Prompt) {
    setEditingPrompt(prompt);
    setShowForm(true);
  }

  function openCreate() {
    setEditingPrompt(null);
    setShowForm(true);
  }

  async function handleSubmit(values: PromptFormValues) {
    if (editingPrompt) {
      await updatePrompt(editingPrompt.id, values);
      showToast({ message: 'Prompt updated', tone: 'success' });
    } else {
      await createPrompt(values);
      showToast({ message: 'Prompt saved', tone: 'success' });
    }
    setShowForm(false);
    setEditingPrompt(null);
  }

  async function handleDeleteConfirmed() {
    if (!deletingPrompt) return;
    await deletePrompt(deletingPrompt.id);
    setDeletingPrompt(null);
    showToast({ message: 'Prompt deleted', tone: 'success' });
  }

  async function handleDeleteFolderConfirmed() {
    if (!deletingFolder) return;
    await deleteFolder(deletingFolder.id);
    if (filter === deletingFolder.id) setFilter('all');
    setDeletingFolder(null);
    showToast({ message: 'Folder deleted', tone: 'success' });
  }

  async function handleExport() {
    const payload = await exportVault();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `promptvault-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast({ message: 'Vault exported', tone: 'success' });
  }

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const payload = JSON.parse(text) as ExportPayload;
      if (!Array.isArray(payload.prompts)) throw new Error('Invalid file');
      await importVault(payload);
      showToast({ message: `Imported ${payload.prompts.length} prompt(s)`, tone: 'success' });
    } catch {
      showToast({ message: 'Could not import — invalid file', tone: 'error' });
    }
  }

  return (
    <div className="flex h-screen bg-[var(--color-vault-parchment)]">
      <FolderSidebar
        folders={folders}
        activeFilter={filter}
        counts={counts}
        favoritesCount={favoritesCount}
        totalCount={prompts.length}
        onSelect={setFilter}
        onCreateFolder={createFolder}
        onDeleteFolder={setDeletingFolder}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex items-center justify-between gap-4 border-b border-[var(--color-vault-border)] bg-[var(--color-vault-surface)] px-6 py-4">
          <Logo size={30} />
          <div className="flex flex-1 items-center gap-3">
            <div className="w-full max-w-md">
              <SearchBar value={query} onChange={setQuery} />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input ref={fileInputRef} type="file" accept="application/json" hidden onChange={handleImportFile} />
            <IconButton label="Import" onClick={handleImportClick}>
              <IconUpload width={15} height={15} />
            </IconButton>
            <IconButton label="Export" onClick={handleExport}>
              <IconDownload width={15} height={15} />
            </IconButton>
            <button
              type="button"
              onClick={openCreate}
              className="flex items-center gap-1.5 rounded-xl bg-[var(--color-vault-indigo)] px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[var(--color-vault-indigo-dark)]"
            >
              <IconPlus width={15} height={15} />
              New prompt
            </button>
          </div>
        </header>

        <div className="flex items-center justify-between border-b border-[var(--color-vault-border)] bg-[var(--color-vault-surface)]/60 px-6 py-2.5">
          <p className="text-sm text-[var(--color-vault-mist)]">
            {filtered.length} prompt{filtered.length === 1 ? '' : 's'}
          </p>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-sm">
              <label className="text-[var(--color-vault-mist)]">Sort by</label>
              <select
                value={sortKey}
                onChange={(e) => setSortKey(e.target.value as SortKey)}
                className="rounded-lg border border-[var(--color-vault-border)] bg-white px-2 py-1 text-sm outline-none focus:border-[var(--color-vault-indigo)]"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                className="rounded-lg border border-[var(--color-vault-border)] px-2 py-1 text-xs text-[var(--color-vault-mist)] hover:border-[var(--color-vault-indigo)]"
                title="Toggle sort direction"
              >
                {sortDir === 'asc' ? '↑ Asc' : '↓ Desc'}
              </button>
            </div>
            <div className="flex items-center overflow-hidden rounded-lg border border-[var(--color-vault-border)]">
              <button
                type="button"
                onClick={() => setView('grid')}
                className={cx('p-1.5', view === 'grid' ? 'bg-[var(--color-vault-indigo-light)] text-[var(--color-vault-indigo)]' : 'text-[var(--color-vault-mist)]')}
                aria-label="Grid view"
              >
                <IconGrid width={15} height={15} />
              </button>
              <button
                type="button"
                onClick={() => setView('list')}
                className={cx('p-1.5', view === 'list' ? 'bg-[var(--color-vault-indigo-light)] text-[var(--color-vault-indigo)]' : 'text-[var(--color-vault-mist)]')}
                aria-label="List view"
              >
                <IconList width={15} height={15} />
              </button>
            </div>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex h-full items-center justify-center text-sm text-[var(--color-vault-mist)]">
              Loading vault...
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState hasPrompts={prompts.length > 0} onCreate={openCreate} />
          ) : (
            <div className={view === 'grid' ? 'grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3' : 'flex flex-col gap-2.5'}>
              {filtered.map((prompt) => (
                <PromptCard
                  key={prompt.id}
                  prompt={prompt}
                  folder={folderFor(prompt)}
                  onCopy={handleCopy}
                  onEdit={openEdit}
                  onDelete={setDeletingPrompt}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {showForm && (
        <Modal
          title={editingPrompt ? 'Edit prompt' : 'New prompt'}
          onClose={() => {
            setShowForm(false);
            setEditingPrompt(null);
          }}
        >
          <PromptForm
            initial={editingPrompt ?? undefined}
            folders={folders}
            onCreateFolder={createFolder}
            submitLabel={editingPrompt ? 'Save changes' : 'Save prompt'}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingPrompt(null);
            }}
          />
        </Modal>
      )}

      {deletingPrompt && (
        <ConfirmDialog
          title="Delete prompt?"
          message={`"${deletingPrompt.title}" will be permanently removed from your vault.`}
          onConfirm={handleDeleteConfirmed}
          onCancel={() => setDeletingPrompt(null)}
        />
      )}

      {deletingFolder && (
        <ConfirmDialog
          title="Delete folder?"
          message={`"${deletingFolder.name}" will be deleted. Prompts inside it will move to "No folder" — they won't be deleted.`}
          onConfirm={handleDeleteFolderConfirmed}
          onCancel={() => setDeletingFolder(null)}
        />
      )}

      <Toast toast={toast} />
    </div>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className="flex items-center gap-1.5 rounded-xl border border-[var(--color-vault-border)] px-3 py-2 text-sm font-medium text-[var(--color-vault-mist)] hover:border-[var(--color-vault-indigo)] hover:text-[var(--color-vault-indigo)]"
    >
      {children}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function EmptyState({ hasPrompts, onCreate }: { hasPrompts: boolean; onCreate: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
      <p className="font-display text-lg font-semibold text-[var(--color-vault-ink)]">
        {hasPrompts ? 'No prompts match your filters' : 'Your vault is empty'}
      </p>
      <p className="max-w-xs text-sm text-[var(--color-vault-mist)]">
        {hasPrompts
          ? 'Try clearing the search or choosing a different folder.'
          : 'Save your first prompt by selecting text on any page and choosing "Save to PromptVault", or add one manually.'}
      </p>
      {!hasPrompts && (
        <button
          type="button"
          onClick={onCreate}
          className="mt-2 rounded-xl bg-[var(--color-vault-indigo)] px-4 py-2 text-sm font-semibold text-white"
        >
          Add your first prompt
        </button>
      )}
    </div>
  );
}
