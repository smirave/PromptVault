import { setPendingQuicksaveText } from '../lib/storage';

const CONTEXT_MENU_ID = 'promptvault-save-selection';
const QUICKSAVE_WINDOW_WIDTH = 420;
const QUICKSAVE_WINDOW_HEIGHT = 560;

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: CONTEXT_MENU_ID,
    title: 'Save to PromptVault',
    contexts: ['selection'],
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== CONTEXT_MENU_ID || !info.selectionText) return;

  await setPendingQuicksaveText(info.selectionText);
  await openQuicksaveWindow(tab?.id);
});

// Keyboard-driven or programmatic opens (e.g. from the popup's "Quick save" button)
// also route through here so there is a single place that owns window sizing/position.
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'OPEN_QUICKSAVE') {
    openQuicksaveWindow().then(() => sendResponse({ ok: true }));
    return true; // keep the message channel open for the async response
  }
  return false;
});

async function openQuicksaveWindow(parentTabId?: number): Promise<void> {
  const currentWindow = parentTabId ? await chrome.windows.getCurrent() : undefined;

  await chrome.windows.create({
    url: chrome.runtime.getURL('quicksave.html'),
    type: 'popup',
    width: QUICKSAVE_WINDOW_WIDTH,
    height: QUICKSAVE_WINDOW_HEIGHT,
    left: currentWindow?.left ? currentWindow.left + 80 : undefined,
    top: currentWindow?.top ? currentWindow.top + 80 : undefined,
    focused: true,
  });
}
