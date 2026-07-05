import { useState } from 'react';
import type { Folder } from '../lib/types';
import { FOLDER_COLORS } from '../lib/types';
import { cx } from '../lib/utils';
import { IconPlus } from './icons';

export interface PromptFormValues {
  title: string;
  content: string;
  tags: string[];
  folderId: string | null;
}

interface PromptFormProps {
  initial?: Partial<PromptFormValues>;
  folders: Folder[];
  onCreateFolder: (name: string, color: string) => Promise<Folder>;
  submitLabel?: string;
  autoFocusField?: 'title' | 'content';
  onSubmit: (values: PromptFormValues) => void;
  onCancel: () => void;
}

export function PromptForm({
  initial,
  folders,
  onCreateFolder,
  submitLabel = 'Save prompt',
  autoFocusField = 'content',
  onSubmit,
  onCancel,
}: PromptFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [content, setContent] = useState(initial?.content ?? '');
  const [tagsInput, setTagsInput] = useState((initial?.tags ?? []).join(', '));
  const [folderId, setFolderId] = useState<string | null>(initial?.folderId ?? null);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const parsedTags = tagsInput
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  async function handleCreateFolder() {
    const name = newFolderName.trim();
    if (!name) return;
    const color = FOLDER_COLORS[folders.length % FOLDER_COLORS.length];
    const folder = await onCreateFolder(name, color);
    setFolderId(folder.id);
    setNewFolderName('');
    setCreatingFolder(false);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    onSubmit({ title: title.trim() || 'Untitled prompt', content, tags: parsedTags, folderId });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label className="mb-1 block text-xs font-medium text-[var(--color-vault-mist)]">Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="E.g. SEO blog outline generator"
          autoFocus={autoFocusField === 'title'}
          className="w-full rounded-xl border border-[var(--color-vault-border)] bg-white px-3 py-2 text-sm font-medium text-[var(--color-vault-ink)] outline-none placeholder:text-[var(--color-vault-mist)] focus:border-[var(--color-vault-indigo)] focus:ring-2 focus:ring-[var(--color-vault-indigo-light)]"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-[var(--color-vault-mist)]">Prompt content</label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Paste or write your prompt..."
          rows={7}
          required
          autoFocus={autoFocusField === 'content'}
          className="w-full resize-none rounded-xl border border-[var(--color-vault-border)] bg-white px-3 py-2 font-mono text-sm text-[var(--color-vault-ink)] outline-none placeholder:text-[var(--color-vault-mist)] focus:border-[var(--color-vault-indigo)] focus:ring-2 focus:ring-[var(--color-vault-indigo-light)]"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-[var(--color-vault-mist)]">Tags (comma-separated)</label>
        <input
          type="text"
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
          placeholder="writing, seo, outline"
          className="w-full rounded-xl border border-[var(--color-vault-border)] bg-white px-3 py-2 text-sm text-[var(--color-vault-ink)] outline-none placeholder:text-[var(--color-vault-mist)] focus:border-[var(--color-vault-indigo)] focus:ring-2 focus:ring-[var(--color-vault-indigo-light)]"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-[var(--color-vault-mist)]">Folder</label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFolderId(null)}
            className={cx(
              'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
              folderId === null
                ? 'border-[var(--color-vault-indigo)] bg-[var(--color-vault-indigo-light)] text-[var(--color-vault-indigo-dark)]'
                : 'border-[var(--color-vault-border)] text-[var(--color-vault-mist)] hover:border-[var(--color-vault-indigo)]',
            )}
          >
            No folder
          </button>
          {folders.map((folder) => (
            <button
              key={folder.id}
              type="button"
              onClick={() => setFolderId(folder.id)}
              className={cx(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                folderId === folder.id
                  ? 'border-[var(--color-vault-indigo)] bg-[var(--color-vault-indigo-light)] text-[var(--color-vault-indigo-dark)]'
                  : 'border-[var(--color-vault-border)] text-[var(--color-vault-mist)] hover:border-[var(--color-vault-indigo)]',
              )}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: folder.color }} />
              {folder.name}
            </button>
          ))}

          {creatingFolder ? (
            <div className="inline-flex items-center gap-1 rounded-full border border-[var(--color-vault-border)] pl-3 pr-1 py-1">
              <input
                autoFocus
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleCreateFolder();
                  }
                  if (e.key === 'Escape') setCreatingFolder(false);
                }}
                placeholder="New folder"
                className="w-24 bg-transparent text-xs outline-none"
              />
              <button
                type="button"
                onClick={handleCreateFolder}
                className="rounded-full bg-[var(--color-vault-indigo)] p-1 text-white"
                aria-label="Create folder"
              >
                <IconPlus width={11} height={11} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setCreatingFolder(true)}
              className="inline-flex items-center gap-1 rounded-full border border-dashed border-[var(--color-vault-border)] px-3 py-1 text-xs font-medium text-[var(--color-vault-mist)] hover:border-[var(--color-vault-indigo)] hover:text-[var(--color-vault-indigo)]"
            >
              <IconPlus width={11} height={11} />
              New folder
            </button>
          )}
        </div>
      </div>

      <div className="mt-1 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl px-4 py-2 text-sm font-medium text-[var(--color-vault-mist)] hover:bg-[var(--color-vault-mist-light)]"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded-xl bg-[var(--color-vault-indigo)] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[var(--color-vault-indigo-dark)]"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
