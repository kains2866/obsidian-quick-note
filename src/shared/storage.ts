import type { ExtensionSettings, Draft, MarkdownNote } from './types.js';
import { DEFAULT_SETTINGS, DEFAULT_DRAFT, STORAGE_KEYS } from './constants.js';

export async function getSettings(): Promise<ExtensionSettings> {
  const result = await chrome.storage.local.get([STORAGE_KEYS.settings]);
  return { ...DEFAULT_SETTINGS, ...(result[STORAGE_KEYS.settings] ?? {}) };
}

export async function setSettings(settings: ExtensionSettings): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.settings]: settings });
}

function draftKey(tabId: number): string {
  return `${STORAGE_KEYS.draftPrefix}${tabId}`;
}

export async function getDraft(tabId: number): Promise<Draft> {
  const key = draftKey(tabId);
  const result = await chrome.storage.local.get([key, STORAGE_KEYS.drafts]);
  const storedDraft = result[key] === undefined ? result[STORAGE_KEYS.drafts]?.[tabId] : result[key];
  return { ...DEFAULT_DRAFT, ...storedDraft };
}

export async function setDraft(tabId: number, draft: Draft): Promise<void> {
  await chrome.storage.local.set({ [draftKey(tabId)]: draft });
}

export async function clearDraft(tabId: number): Promise<void> {
  const result = await chrome.storage.local.get([STORAGE_KEYS.drafts]);
  const key = draftKey(tabId);
  if (result[STORAGE_KEYS.drafts]?.[tabId]) {
    // A cleared per-tab draft must take precedence over the old shared entry.
    await chrome.storage.local.set({ [key]: null });
  } else {
    await chrome.storage.local.remove(key);
  }
}

export async function getLastHandoff(): Promise<MarkdownNote | undefined> {
  const result = await chrome.storage.local.get([STORAGE_KEYS.lastHandoff]);
  return result[STORAGE_KEYS.lastHandoff];
}

export async function setLastHandoff(note: MarkdownNote): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.lastHandoff]: note });
}
