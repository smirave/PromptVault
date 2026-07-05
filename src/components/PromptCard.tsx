import type { Folder, Prompt } from '../lib/types';
import { formatDate, truncate } from '../lib/utils';
import { TagBadge } from './TagBadge';
import { IconCopy, IconEdit, IconInsert, IconStar, IconTrash } from './icons';

interface PromptCardProps {
  prompt: Prompt;
  folder?: Folder;
  dense?: boolean;
  showInsert?: boolean;
  onCopy: (prompt: Prompt) => void;
  onInsert?: (prompt: Prompt) => void;
  onEdit: (prompt: Prompt) => void;
  onDelete: (prompt: Prompt) => void;
  onToggleFavorite: (prompt: Prompt) => void;
}

export function PromptCard({
  prompt,
  folder,
  dense = false,
  showInsert = false,
  onCopy,
  onInsert,
  onEdit,
  onDelete,
  onToggleFavorite,
}: PromptCardProps) {
  const folderColor = folder?.color ?? 'var(--color-vault-mist)';

  return (
    <div
      className="group relative flex overflow-hidden rounded-2xl border border-[var(--color-vault-border)] bg-[var(--color-vault-surface)] shadow-sm transition-shadow hover:shadow-md"
      style={{ borderLeftWidth: 4, borderLeftColor: folderColor }}
    >
      <div className={dense ? 'flex-1 p-3' : 'flex-1 p-4'}>
        <div className="flex items-start justify-between gap-2">
          <h3 className={dense ? 'font-display text-sm font-semibold text-[var(--color-vault-ink)]' : 'font-display text-base font-semibold text-[var(--color-vault-ink)]'}>
            {prompt.title}
          </h3>
          <button
            type="button"
            aria-label={prompt.favorite ? 'Unmark favorite' : 'Mark as favorite'}
            onClick={() => onToggleFavorite(prompt)}
            className="shrink-0 rounded-full p-1 text-[var(--color-vault-mist)] transition-colors hover:bg-[var(--color-vault-gold-light)] hover:text-[var(--color-vault-gold)]"
          >
            <IconStar filled={prompt.favorite} width={16} height={16} />
          </button>
        </div>

        <p className={dense ? 'mt-1 line-clamp-2 font-mono text-xs text-[var(--color-vault-mist)]' : 'mt-1.5 line-clamp-3 font-mono text-sm text-[var(--color-vault-mist)]'}>
          {truncate(prompt.content, dense ? 140 : 220)}
        </p>

        {prompt.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {prompt.tags.map((tag) => (
              <TagBadge key={tag} label={tag} />
            ))}
          </div>
        )}

        <div className="mt-3 flex items-center justify-between text-xs text-[var(--color-vault-mist)]">
          <div className="flex items-center gap-3">
            {folder && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: folder.color }} />
                {folder.name}
              </span>
            )}
            <span>{formatDate(prompt.updatedAt)}</span>
            <span>{prompt.usageCount} use{prompt.usageCount === 1 ? '' : 's'}</span>
          </div>

          <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
            {showInsert && onInsert && (
              <button
                type="button"
                aria-label="Insert into page"
                title="Insert into current field"
                onClick={() => onInsert(prompt)}
                className="rounded-lg p-1.5 text-[var(--color-vault-mist)] hover:bg-[var(--color-vault-mint-light)] hover:text-[var(--color-vault-mint)]"
              >
                <IconInsert width={15} height={15} />
              </button>
            )}
            <button
              type="button"
              aria-label="Copy prompt"
              title="Copy to clipboard"
              onClick={() => onCopy(prompt)}
              className="rounded-lg p-1.5 text-[var(--color-vault-mist)] hover:bg-[var(--color-vault-indigo-light)] hover:text-[var(--color-vault-indigo)]"
            >
              <IconCopy width={15} height={15} />
            </button>
            <button
              type="button"
              aria-label="Edit prompt"
              title="Edit"
              onClick={() => onEdit(prompt)}
              className="rounded-lg p-1.5 text-[var(--color-vault-mist)] hover:bg-[var(--color-vault-gold-light)] hover:text-[var(--color-vault-gold)]"
            >
              <IconEdit width={15} height={15} />
            </button>
            <button
              type="button"
              aria-label="Delete prompt"
              title="Delete"
              onClick={() => onDelete(prompt)}
              className="rounded-lg p-1.5 text-[var(--color-vault-mist)] hover:bg-[var(--color-vault-clay-light)] hover:text-[var(--color-vault-clay)]"
            >
              <IconTrash width={15} height={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
