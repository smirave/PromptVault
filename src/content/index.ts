import type { RuntimeMessage } from '../lib/types';

function isTextInput(el: Element | null): el is HTMLInputElement | HTMLTextAreaElement {
  if (!el) return false;
  if (el instanceof HTMLTextAreaElement) return true;
  if (el instanceof HTMLInputElement) {
    return ['text', 'search', 'url', 'email', ''].includes(el.type);
  }
  return false;
}

function isContentEditable(el: Element | null): el is HTMLElement {
  return el instanceof HTMLElement && el.isContentEditable;
}

/** Inserts text at the current cursor position, replacing any selection. */
function insertIntoStandardField(el: HTMLInputElement | HTMLTextAreaElement, text: string): void {
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? el.value.length;
  const before = el.value.slice(0, start);
  const after = el.value.slice(end);

  el.value = `${before}${text}${after}`;
  const caret = start + text.length;
  el.setSelectionRange(caret, caret);

  // Notify frameworks (React, Vue, etc.) that the value changed.
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

/** Inserts text into a contenteditable element (e.g. rich chat composers) at the caret. */
function insertIntoContentEditable(el: HTMLElement, text: string): void {
  el.focus();
  const selection = window.getSelection();
  if (selection && selection.rangeCount > 0 && el.contains(selection.anchorNode)) {
    const range = selection.getRangeAt(0);
    range.deleteContents();
    range.insertNode(document.createTextNode(text));
    range.collapse(false);
    selection.removeAllRanges();
    selection.addRange(range);
  } else {
    el.textContent = `${el.textContent ?? ''}${text}`;
  }
  el.dispatchEvent(new InputEvent('input', { bubbles: true }));
}

function insertPrompt(text: string): { ok: boolean; reason?: string } {
  const active = document.activeElement;

  if (isTextInput(active)) {
    insertIntoStandardField(active, text);
    return { ok: true };
  }

  if (isContentEditable(active)) {
    insertIntoContentEditable(active, text);
    return { ok: true };
  }

  return { ok: false, reason: 'No active text field on this page. Click into a text box first.' };
}

chrome.runtime.onMessage.addListener((message: RuntimeMessage, _sender, sendResponse) => {
  if (message.type === 'INSERT_PROMPT') {
    const result = insertPrompt(message.content);
    sendResponse({ type: 'PROMPT_INSERTED', ...result });
    return true;
  }
  return false;
});
