import { useCallback, useEffect, useState } from 'react';
import type { Folder, Prompt } from './types';
import { getFolders, getPrompts, onVaultChanged } from './storage';

interface UseVaultResult {
  prompts: Prompt[];
  folders: Folder[];
  loading: boolean;
  refresh: () => Promise<void>;
}

/**
 * Loads prompts + folders from chrome.storage and keeps them fresh by
 * listening for storage change events (so the popup and library page never
 * show stale data relative to each other).
 */
export function useVault(): UseVaultResult {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [p, f] = await Promise.all([getPrompts(), getFolders()]);
    setPrompts(p);
    setFolders(f);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    const unsubscribe = onVaultChanged(refresh);
    return unsubscribe;
  }, [refresh]);

  return { prompts, folders, loading, refresh };
}
