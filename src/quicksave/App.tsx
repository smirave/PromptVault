import { useEffect, useState } from 'react';
import { Logo } from '../components/Logo';
import { PromptForm, type PromptFormValues } from '../components/PromptForm';
import { createFolder, createPrompt, getFolders, consumePendingQuicksaveText } from '../lib/storage';
import type { Folder } from '../lib/types';

export function App() {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [selectedText, setSelectedText] = useState('');
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      const [text, existingFolders] = await Promise.all([consumePendingQuicksaveText(), getFolders()]);
      setSelectedText(text);
      setFolders(existingFolders);
      setReady(true);
    })();
  }, []);

  async function handleSubmit(values: PromptFormValues) {
    await createPrompt(values);
    setSaved(true);
    setTimeout(() => window.close(), 700);
  }

  if (!ready) {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--color-vault-parchment)] text-sm text-[var(--color-vault-mist)]">
        Loading...
      </div>
    );
  }

  if (saved) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-2 bg-[var(--color-vault-parchment)]">
        <Logo size={30} withWordmark={false} />
        <p className="font-display text-sm font-semibold text-[var(--color-vault-ink)]">Saved to your vault!</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-[var(--color-vault-parchment)]">
      <header className="flex items-center gap-2 border-b border-[var(--color-vault-border)] bg-[var(--color-vault-surface)] px-4 py-3">
        <Logo size={24} />
      </header>
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <PromptForm
          initial={{ content: selectedText }}
          folders={folders}
          onCreateFolder={createFolder}
          submitLabel="Save to vault"
          autoFocusField="title"
          onSubmit={handleSubmit}
          onCancel={() => window.close()}
        />
      </div>
    </div>
  );
}
