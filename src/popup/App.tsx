import { useMemo, useState } from 'react';
import { Logo } from '../components/Logo';
import { SearchBar } from '../components/SearchBar';
import { PromptCard } from '../components/PromptCard';
import { Modal } from '../components/Modal';
import { PromptForm, type PromptFormValues } from '../components/PromptForm';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Toast, useToast } from '../components/Toast';
import { IconExternal, IconPlus, IconStar } from '../components/icons';
import { cx, copyToClipboard } from '../lib/utils';
import { useVault } from '../lib/useVault';
import {
  createFolder,
  createPrompt,
  deletePrompt,
  recordPromptUsage,
  toggleFavorite,
  updatePrompt,
} from '../lib/storage';
import type { Prompt, RuntimeMessage } from '../lib/types';

type FilterMode = 'all' | 'favorites' | string; // string = folderId

export function App() {
  const { prompts, folders, loading, refresh } = useVault();
  const { toast, showToast } = useToast();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null);
  const [deletingPrompt, setDeletingPrompt] = useState<Prompt | null>(null);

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
    return [...list].sort((a, b) => b.updatedAt - a.updatedAt);
  }, [prompts, filter, query]);

  function folderFor(prompt: Prompt) {
    return folders.find((f) => f.id === prompt.folderId);
  }

  async function handleCopy(prompt: Prompt) {
    const ok = await copyToClipboard(prompt.content);
    if (ok) await recordPromptUsage(prompt.id);
    showToast({ message: ok ? 'Copied to clipboard' : 'Could not copy', tone: ok ? 'success' : 'error' });
  }

  async function handleInsert(prompt: Prompt) {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) throw new Error('No active tab');

      const message: RuntimeMessage = { type: 'INSERT_PROMPT', content: prompt.content };
      const response = await chrome.tabs.sendMessage(tab.id, message);

      if (response?.ok) {
        await recordPromptUsage(prompt.id);
        showToast({ message: 'Inserted into page', tone: 'success' });
      } else {
        showToast({ message: response?.reason ?? 'Could not insert here', tone: 'error' });
      }
    } catch {
      showToast({ message: 'This page does not support insertion', tone: 'error' });
    }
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

  function openLibrary() {
    chrome.tabs.create({ url: chrome.runtime.getURL('library.html') });
  }

  return (
    <div className="flex h-full flex-col bg-[var(--color-vault-parchment)]">
      <header className="flex items-center justify-between border-b border-[var(--color-vault-border)] bg-[var(--color-vault-surface)] px-4 py-3">
        <Logo size={26} />
        <button
          type="button"
          onClick={openLibrary}
          title="Open full library"
          className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-[var(--color-vault-mist)] hover:bg-[var(--color-vault-mist-light)] hover:text-[var(--color-vault-indigo)]"
        >
          Library
          <IconExternal width={13} height={13} />
        </button>
      </header>

      <div className="flex flex-col gap-2 px-4 pt-3">
        <SearchBar value={query} onChange={setQuery} />

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <FilterChip active={filter === 'all'} onClick={() => setFilter('all')}>
            All
          </FilterChip>
          <FilterChip active={filter === 'favorites'} onClick={() => setFilter('favorites')}>
            <IconStar filled width={11} height={11} />
            Favorites
          </FilterChip>
          {folders.map((folder) => (
            <FilterChip key={folder.id} active={filter === folder.id} onClick={() => setFilter(folder.id)}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: folder.color }} />
              {folder.name}
            </FilterChip>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2">
        {loading ? (
          <div className="flex h-full items-center justify-center text-sm text-[var(--color-vault-mist)]">
            Loading vault...
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState hasPrompts={prompts.length > 0} onCreate={openCreate} />
        ) : (
          <div className="flex flex-col gap-2 pb-2">
            {filtered.map((prompt) => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                folder={folderFor(prompt)}
                dense
                showInsert
                onCopy={handleCopy}
                onInsert={handleInsert}
                onEdit={openEdit}
                onDelete={setDeletingPrompt}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-[var(--color-vault-border)] bg-[var(--color-vault-surface)] px-4 py-3">
        <button
          type="button"
          onClick={openCreate}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--color-vault-indigo)] py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[var(--color-vault-indigo-dark)]"
        >
          <IconPlus width={16} height={16} />
          New prompt
        </button>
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

      <Toast toast={toast} />
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        'inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors',
        active
          ? 'border-[var(--color-vault-indigo)] bg-[var(--color-vault-indigo-light)] text-[var(--color-vault-indigo-dark)]'
          : 'border-[var(--color-vault-border)] text-[var(--color-vault-mist)] hover:border-[var(--color-vault-indigo)]',
      )}
    >
      {children}
    </button>
  );
}

function EmptyState({ hasPrompts, onCreate }: { hasPrompts: boolean; onCreate: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
      <p className="font-display text-sm font-semibold text-[var(--color-vault-ink)]">
        {hasPrompts ? 'No prompts match' : 'Your vault is empty'}
      </p>
      <p className="max-w-[220px] text-xs text-[var(--color-vault-mist)]">
        {hasPrompts
          ? 'Try a different search term or filter.'
          : 'Select text on any page and right-click "Save to PromptVault", or add one manually.'}
      </p>
      {!hasPrompts && (
        <button
          type="button"
          onClick={onCreate}
          className="mt-1 rounded-lg bg-[var(--color-vault-indigo)] px-3 py-1.5 text-xs font-semibold text-white"
        >
          Add your first prompt
        </button>
      )}
    </div>
  );
}
