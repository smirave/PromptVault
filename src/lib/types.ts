/** A single saved prompt. */
export interface Prompt {
  id: string;
  title: string;
  content: string;
  tags: string[];
  folderId: string | null;
  favorite: boolean;
  usageCount: number;
  createdAt: number;
  updatedAt: number;
}

/** A user-defined folder/category used to group prompts. */
export interface Folder {
  id: string;
  name: string;
  color: string;
  createdAt: number;
}

export type SortKey = 'updatedAt' | 'createdAt' | 'title' | 'usageCount';
export type SortDirection = 'asc' | 'desc';

export interface VaultState {
  prompts: Prompt[];
  folders: Folder[];
}

/** Shape of the payload persisted for export/import. */
export interface ExportPayload {
  version: 1;
  exportedAt: number;
  prompts: Prompt[];
  folders: Folder[];
}

/** Messages passed between extension surfaces (popup/library/content/background). */
export type RuntimeMessage =
  | { type: 'INSERT_PROMPT'; content: string }
  | { type: 'PROMPT_INSERTED'; ok: boolean; reason?: string }
  | { type: 'PENDING_QUICKSAVE_TEXT_REQUEST' }
  | { type: 'VAULT_UPDATED' };

export const FOLDER_COLORS = [
  '#5B3AA6', // royal indigo
  '#E8A93A', // vault gold
  '#3FB68B', // mint
  '#D65F5F', // clay red
  '#3B82C4', // steel blue
  '#A855C7', // amethyst
  '#DB8A3E', // amber
  '#5FA8A0', // teal
] as const;
