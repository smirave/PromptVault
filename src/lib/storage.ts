import type { ExportPayload, Folder, Prompt } from './types';

const PROMPTS_KEY = 'promptvault_prompts';
const FOLDERS_KEY = 'promptvault_folders';
const PENDING_QUICKSAVE_KEY = 'promptvault_pending_quicksave';

function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Reads every saved prompt. Returns an empty array if none exist yet. */
export async function getPrompts(): Promise<Prompt[]> {
  const data = await chrome.storage.local.get(PROMPTS_KEY);
  return (data[PROMPTS_KEY] as Prompt[]) ?? [];
}

/** Reads every saved folder. Returns an empty array if none exist yet. */
export async function getFolders(): Promise<Folder[]> {
  const data = await chrome.storage.local.get(FOLDERS_KEY);
  return (data[FOLDERS_KEY] as Folder[]) ?? [];
}

async function setPrompts(prompts: Prompt[]): Promise<void> {
  await chrome.storage.local.set({ [PROMPTS_KEY]: prompts });
}

async function setFolders(folders: Folder[]): Promise<void> {
  await chrome.storage.local.set({ [FOLDERS_KEY]: folders });
}

/** Creates a new prompt and persists it. Returns the created record. */
export async function createPrompt(input: {
  title: string;
  content: string;
  tags: string[];
  folderId: string | null;
  favorite?: boolean;
}): Promise<Prompt> {
  const prompts = await getPrompts();
  const now = Date.now();
  const prompt: Prompt = {
    id: uid(),
    title: input.title.trim() || 'Untitled prompt',
    content: input.content,
    tags: input.tags,
    folderId: input.folderId,
    favorite: input.favorite ?? false,
    usageCount: 0,
    createdAt: now,
    updatedAt: now,
  };
  await setPrompts([prompt, ...prompts]);
  return prompt;
}

/** Applies a partial update to an existing prompt. */
export async function updatePrompt(id: string, patch: Partial<Omit<Prompt, 'id' | 'createdAt'>>): Promise<void> {
  const prompts = await getPrompts();
  const next = prompts.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: Date.now() } : p));
  await setPrompts(next);
}

/** Deletes a prompt by id. */
export async function deletePrompt(id: string): Promise<void> {
  const prompts = await getPrompts();
  await setPrompts(prompts.filter((p) => p.id !== id));
}

/** Increments usage count and bumps updatedAt — call whenever a prompt is copied or inserted. */
export async function recordPromptUsage(id: string): Promise<void> {
  const prompts = await getPrompts();
  const next = prompts.map((p) => (p.id === id ? { ...p, usageCount: p.usageCount + 1 } : p));
  await setPrompts(next);
}

/** Toggles the favorite flag on a prompt. */
export async function toggleFavorite(id: string): Promise<void> {
  const prompts = await getPrompts();
  const next = prompts.map((p) => (p.id === id ? { ...p, favorite: !p.favorite } : p));
  await setPrompts(next);
}

/** Creates a new folder/category. */
export async function createFolder(name: string, color: string): Promise<Folder> {
  const folders = await getFolders();
  const folder: Folder = { id: uid(), name: name.trim(), color, createdAt: Date.now() };
  await setFolders([...folders, folder]);
  return folder;
}

/** Renames or recolors a folder. */
export async function updateFolder(id: string, patch: Partial<Omit<Folder, 'id' | 'createdAt'>>): Promise<void> {
  const folders = await getFolders();
  await setFolders(folders.map((f) => (f.id === id ? { ...f, ...patch } : f)));
}

/** Deletes a folder. Prompts inside it are moved to "no folder" rather than deleted. */
export async function deleteFolder(id: string): Promise<void> {
  const [folders, prompts] = await Promise.all([getFolders(), getPrompts()]);
  await Promise.all([
    setFolders(folders.filter((f) => f.id !== id)),
    setPrompts(prompts.map((p) => (p.folderId === id ? { ...p, folderId: null } : p))),
  ]);
}

/** Builds a JSON-serializable export payload of the whole vault. */
export async function exportVault(): Promise<ExportPayload> {
  const [prompts, folders] = await Promise.all([getPrompts(), getFolders()]);
  return { version: 1, exportedAt: Date.now(), prompts, folders };
}

/**
 * Imports a previously exported vault. By default new records are merged in
 * alongside existing ones (ids are regenerated to avoid collisions).
 */
export async function importVault(payload: ExportPayload): Promise<void> {
  const [existingPrompts, existingFolders] = await Promise.all([getPrompts(), getFolders()]);

  const folderIdMap = new Map<string, string>();
  const importedFolders: Folder[] = payload.folders.map((f) => {
    const newId = uid();
    folderIdMap.set(f.id, newId);
    return { ...f, id: newId };
  });

  const importedPrompts: Prompt[] = payload.prompts.map((p) => ({
    ...p,
    id: uid(),
    folderId: p.folderId ? folderIdMap.get(p.folderId) ?? null : null,
  }));

  await Promise.all([
    setFolders([...existingFolders, ...importedFolders]),
    setPrompts([...importedPrompts, ...existingPrompts]),
  ]);
}

/** Temporarily stashes selected page text so the quick-save window can read it on open. */
export async function setPendingQuicksaveText(text: string): Promise<void> {
  await chrome.storage.session.set({ [PENDING_QUICKSAVE_KEY]: text });
}

/** Reads and clears the pending quick-save text (one-shot). */
export async function consumePendingQuicksaveText(): Promise<string> {
  const data = await chrome.storage.session.get(PENDING_QUICKSAVE_KEY);
  const text = (data[PENDING_QUICKSAVE_KEY] as string) ?? '';
  await chrome.storage.session.remove(PENDING_QUICKSAVE_KEY);
  return text;
}

/** Subscribes to any change in vault data. Returns an unsubscribe function. */
export function onVaultChanged(callback: () => void): () => void {
  const listener = (changes: { [key: string]: chrome.storage.StorageChange }, areaName: string) => {
    if (areaName !== 'local') return;
    if (PROMPTS_KEY in changes || FOLDERS_KEY in changes) callback();
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}
