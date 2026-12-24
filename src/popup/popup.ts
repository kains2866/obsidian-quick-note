import { getSettings, getDraft, setDraft, clearDraft, getLastHandoff, setLastHandoff } from '../shared/storage.js';
import { DEFAULT_DRAFT, EXTENSION_NAME } from '../shared/constants.js';
import agents from '../../bridge/agents.json';
import { mergeSelectedText, normalizeParagraphSpacing } from '../shared/draft-utils.js';
import { applyTheme } from '../shared/theme-utils.js';
import {
  renderTemplate,
  generateFilename,
  buildNoteContent,
  resolveNotePath,
  formatFrontmatterDate,
  sanitizeFileName,
} from '../shared/templates.js';
import { getLanguage, t, localizePage, localizePlaceholders } from '../shared/i18n.js';
import type { PageInfo, Draft, ExtensionSettings, FrontmatterKey, VideoProgress, MarkdownNote } from '../shared/types.js';

document.documentElement.lang = getLanguage();
document.title = EXTENSION_NAME;

function parseTimeToSeconds(time: string): number {
  const parts = time.split(':').map((p) => parseInt(p, 10));
  if (parts.length !== 3 || parts.some(isNaN)) return 0;
  return parts[0] * 3600 + parts[1] * 60 + parts[2];
}

function formatVideoProgressLink(progress: VideoProgress): string {
  return `[(${progress.currentTime}/${progress.duration})${progress.title}](${progress.link})`;
}

function appendVideoProgressToDraft(draft: Draft, progress: VideoProgress, pageUrl: string): Draft {
  const currentSeconds = parseTimeToSeconds(progress.currentTime);
  const isSameProgress =
    draft.lastVideoProgress?.currentTime === currentSeconds &&
    draft.lastVideoProgress?.url === pageUrl;

  if (isSameProgress) return draft;

  const link = formatVideoProgressLink(progress);
  const newContent = draft.content ? `${draft.content}\n\n${link}` : link;

  return {
    ...draft,
    content: newContent,
    lastVideoProgress: { currentTime: currentSeconds, url: pageUrl },
  };
}

const editor = document.getElementById('editor') as HTMLTextAreaElement;
const toggleUrl = document.getElementById('toggle-url') as HTMLInputElement;
const toggleTitle = document.getElementById('toggle-title') as HTMLInputElement;
const targetPathEl = document.getElementById('target-path') as HTMLDivElement;
const targetEditEl = document.getElementById('target-edit') as HTMLDivElement;
const targetFolderInput = document.getElementById('target-folder-input') as HTMLInputElement;
const targetFilenameInput = document.getElementById('target-filename-input') as HTMLInputElement;
const charCountEl = document.getElementById('char-count') as HTMLSpanElement;
const saveBtn = document.getElementById('save-btn') as HTMLButtonElement;
const sendToAgent = document.querySelector<HTMLInputElement>('#send-to-agent')!;
const downloadBtn = document.getElementById('download-btn') as HTMLButtonElement;
const downloadBackupBtn = document.getElementById('download-backup-btn') as HTMLButtonElement;
const statusEl = document.getElementById('status') as HTMLDivElement;
const tagBar = document.getElementById('tag-bar') as HTMLDivElement;
const tagList = document.getElementById('tag-list') as HTMLDivElement;

// Scroll the tag list horizontally with a vertical mouse wheel so users don't
// have to discover shift+scroll.
tagList.addEventListener('wheel', (event) => {
  if (event.deltaY === 0) return;
  event.preventDefault();
  tagList.scrollLeft += event.deltaY;
}, { passive: false });

const frontmatterHeader = document.getElementById('frontmatter-header') as HTMLDivElement;
const frontmatterBody = document.getElementById('frontmatter-body') as HTMLDivElement;
const frontmatterSummary = document.getElementById('frontmatter-summary') as HTMLSpanElement;

const FM_IDS: FrontmatterKey[] = ['title', 'date', 'url', 'author', 'description', 'site', 'tags'];
const DEFAULT_FM_MAP: Record<FrontmatterKey, keyof ExtensionSettings> = {
  title: 'includeFrontmatterTitle',
  date: 'includeFrontmatterDate',
  url: 'includeFrontmatterUrl',
  author: 'includeFrontmatterAuthor',
  description: 'includeFrontmatterDescription',
  site: 'includeFrontmatterSite',
  tags: 'includeFrontmatterTags',
};
const fmCheckboxes: Record<FrontmatterKey, HTMLInputElement> = {
  title: document.getElementById('fm-title') as HTMLInputElement,
  date: document.getElementById('fm-date') as HTMLInputElement,
  url: document.getElementById('fm-url') as HTMLInputElement,
  author: document.getElementById('fm-author') as HTMLInputElement,
  description: document.getElementById('fm-description') as HTMLInputElement,
  site: document.getElementById('fm-site') as HTMLInputElement,
  tags: document.getElementById('fm-tags') as HTMLInputElement,
};
const fmValues: Record<FrontmatterKey, HTMLSpanElement> = {
  title: document.getElementById('fm-title-value') as HTMLSpanElement,
  date: document.getElementById('fm-date-value') as HTMLSpanElement,
  url: document.getElementById('fm-url-value') as HTMLSpanElement,
  author: document.getElementById('fm-author-value') as HTMLSpanElement,
  description: document.getElementById('fm-description-value') as HTMLSpanElement,
  site: document.getElementById('fm-site-value') as HTMLSpanElement,
  tags: document.getElementById('fm-tags-value') as HTMLSpanElement,
};

let settings: ExtensionSettings;
let pageInfo: PageInfo = {
  url: '',
  title: '',
  selectedText: '',
  author: '',
  description: '',
  site: '',
};
let draft: Draft = { content: '', includeUrl: false, includeTitle: false, targetFolder: '', targetFilename: '' };
let currentTabId: number | undefined;

export async function init(): Promise<void> {
  const [storedSettings, [tab], lastHandoff] = await Promise.all([
    getSettings(),
    chrome.tabs.query({ active: true, currentWindow: true }),
    getLastHandoff().catch(() => undefined),
  ]);
  settings = storedSettings;
  const enabled = Object.hasOwn(agents, settings.aiPlugin);
  document.getElementById('ai-handoff')!.hidden = !enabled;
  if (enabled && settings.aiPlugin !== 'off') {
    document.getElementById('agent-label')!.textContent = t('aiSave', { agent: agents[settings.aiPlugin] });
  }
  sendToAgent.checked = false;
  applyTheme(settings.theme);
  localizePage();
  localizePlaceholders();
  downloadBackupBtn.hidden = !lastHandoff;

  currentTabId = tab?.id;

  if (!currentTabId) {
    statusEl.textContent = t('cannotGetCurrentTab');
    statusEl.className = 'error';
    return;
  }

  draft = await getDraft(currentTabId);

  if (currentTabId) {
    try {
      pageInfo = await chrome.tabs.sendMessage(currentTabId, { type: 'GET_PAGE_INFO' });
    } catch {
      pageInfo = {
        url: tab.url || '',
        title: tab.title || '',
        selectedText: '',
        author: '',
        description: '',
        site: '',
      };
    }
  }

  if (settings.captureVideoProgress && pageInfo.videoProgress) {
    draft = appendVideoProgressToDraft(draft, pageInfo.videoProgress, pageInfo.url);
  }

  let selectedText = '';
  if (settings.includeSelectedText) {
    selectedText = settings.preserveImagesInSelection && pageInfo.selectedContent?.trim()
      ? pageInfo.selectedContent
      : normalizeParagraphSpacing(pageInfo.selectedText);
  }
  editor.value = mergeSelectedText(draft.content, selectedText);
  toggleTitle.checked = draft.includeTitle;
  toggleUrl.checked = draft.includeTitle ? false : draft.includeUrl;

  editor.focus();

  updateTargetPath();
  updateCharCount();
  autoResizeTextarea();
  initializeSelectedTags();
  renderFrontmatter();
  renderTagBar();
  saveBtn.disabled = false;
  downloadBtn.disabled = false;

  saveDraft();
}

export function getComputedFolder(date = new Date()): string {
  const dateSubfolder = renderTemplate(settings.dateSubfolderTemplate, date);
  return [settings.baseFolder, dateSubfolder].filter(Boolean).join('/');
}

export function getComputedFilename(date = new Date()): string {
  return generateFilename(
    editor.value,
    pageInfo,
    toggleTitle.checked,
    toggleUrl.checked,
    date,
  );
}

export function getCurrentDraft(): Draft {
  return {
    content: editor.value,
    includeUrl: toggleUrl.checked,
    includeTitle: toggleTitle.checked,
    targetFolder: draft.targetFolder,
    targetFilename: draft.targetFilename,
    frontmatterOverrides: draft.frontmatterOverrides,
    selectedTags: draft.selectedTags,
    excludedDomainTags: draft.excludedDomainTags,
    tempTags: draft.tempTags,
    lastVideoProgress: draft.lastVideoProgress,
  };
}

export function getFrontmatterConfig(): Record<FrontmatterKey, boolean> {
  return {
    title: draft.frontmatterOverrides?.title ?? settings.includeFrontmatterTitle,
    date: draft.frontmatterOverrides?.date ?? settings.includeFrontmatterDate,
    url: draft.frontmatterOverrides?.url ?? settings.includeFrontmatterUrl,
    author: draft.frontmatterOverrides?.author ?? settings.includeFrontmatterAuthor,
    description: draft.frontmatterOverrides?.description ?? settings.includeFrontmatterDescription,
    site: draft.frontmatterOverrides?.site ?? settings.includeFrontmatterSite,
    tags: draft.frontmatterOverrides?.tags ?? settings.includeFrontmatterTags,
  };
}

export function getFrontmatterValue(key: FrontmatterKey, date = new Date(), draft?: Draft): string {
  switch (key) {
    case 'title':
      return pageInfo.title || '';
    case 'date':
      return formatFrontmatterDate(date, settings.dateFormat).value;
    case 'url':
      return pageInfo.url || '';
    case 'author':
      return pageInfo.author || '';
    case 'description':
      return pageInfo.description || '';
    case 'site':
      return pageInfo.site || '';
    case 'tags':
      return draft?.selectedTags?.join(', ') ?? settings.defaultTags.join(', ');
    default:
      return '';
  }
}

function parseRuleDomain(ruleDomain: string): { host: string; path: string } | null {
  let value = ruleDomain.trim().toLowerCase();
  if (!value) return null;

  if (value.includes('://')) {
    try {
      const parsed = new URL(value);
      value = parsed.hostname + parsed.pathname;
    } catch {
      // Fall through and use the raw value.
    }
  }

  const [host, ...pathParts] = value.split('/');
  const path = pathParts.length > 0 ? '/' + pathParts.join('/') : '';
  return { host, path };
}

function ruleMatchesUrl(ruleDomain: string, url: string): boolean {
  let pageHost = '';
  let pagePath = '';
  try {
    const parsed = new URL(url);
    pageHost = parsed.hostname.toLowerCase();
    pagePath = parsed.pathname.toLowerCase();
  } catch {
    return false;
  }

  const parsedRule = parseRuleDomain(ruleDomain);
  if (!parsedRule) return false;

  const hostMatches =
    pageHost === parsedRule.host || pageHost.endsWith('.' + parsedRule.host);
  if (!hostMatches) return false;
  if (!parsedRule.path) return true;
  return pagePath.startsWith(parsedRule.path);
}

function getMatchingDomainTags(): string[] {
  if (!pageInfo.url || settings.domainTagRules.length === 0) return [];

  const tags: string[] = [];
  settings.domainTagRules.forEach((rule) => {
    if (!rule.domain) return;
    if (ruleMatchesUrl(rule.domain, pageInfo.url)) {
      tags.push(...rule.tags);
    }
  });
  return [...new Set(tags)];
}

function getAllAvailableTags(): string[] {
  const globalTags = settings.defaultTags;
  const tempTags = draft.tempTags ?? [];
  const domainTags = getMatchingDomainTags();
  return [...new Set([...globalTags, ...tempTags, ...domainTags])];
}

function initializeSelectedTags(): void {
  const selected = new Set(draft.selectedTags ?? []);

  // Apply new rules without undoing explicit choices in this draft.
  for (const tag of getMatchingDomainTags()) {
    if (!draft.excludedDomainTags?.includes(tag)) selected.add(tag);
  }

  // The first global tag is only used as an initial default when no prior selection exists.
  if (draft.selectedTags === undefined && settings.autoSelectFirstTag) {
    const firstTag = settings.defaultTags[0];
    if (firstTag) selected.add(firstTag);
  }

  draft = { ...draft, selectedTags: Array.from(selected) };
}

export function renderTagBar(): void {
  const config = getFrontmatterConfig();
  if (!config.tags) {
    tagBar.style.display = 'none';
    return;
  }
  tagBar.style.display = 'flex';

  const allTags = getAllAvailableTags();
  const selected = new Set(draft.selectedTags ?? []);
  const tempTagSet = new Set(draft.tempTags ?? []);

  tagList.innerHTML = '';
  allTags.forEach((tag) => {
    if (!tag) return;
    const pill = document.createElement('span');
    const classes = ['tag-pill'];
    if (selected.has(tag)) classes.push('selected');
    if (tempTagSet.has(tag)) classes.push('temp');
    pill.className = classes.join(' ');
    pill.textContent = tag;
    pill.addEventListener('click', () => toggleTag(tag));
    tagList.appendChild(pill);
  });

  const addBtn = document.createElement('span');
  addBtn.className = 'tag-pill add-tag';
  addBtn.textContent = t('tagAddButton');
  addBtn.addEventListener('click', startAddingTag);
  tagList.appendChild(addBtn);
}

function updateSelectedTags(selectedTags: string[]): void {
  const excludedDomainTags = getMatchingDomainTags().filter(tag => !selectedTags.includes(tag));
  draft = { ...draft, selectedTags, excludedDomainTags };
  saveDraft();
  renderFrontmatter();
}

function toggleTag(tag: string): void {
  const selected = new Set(draft.selectedTags ?? []);
  if (selected.has(tag)) {
    selected.delete(tag);
  } else {
    selected.add(tag);
  }
  updateSelectedTags(Array.from(selected));
  renderTagBar();
}

function startAddingTag(): void {
  const addBtn = tagList.querySelector('.add-tag') as HTMLSpanElement;
  if (!addBtn) return;

  addBtn.className = 'tag-pill add-tag';
  addBtn.innerHTML = '';
  const input = document.createElement('input');
  input.type = 'text';
  input.placeholder = t('tagInputPlaceholder');
  addBtn.appendChild(input);
  input.focus();

  let isCommitted = false;
  let isCancelled = false;

  const commit = () => {
    if (isCommitted || isCancelled) return;
    isCommitted = true;
    const raw = input.value.trim();
    if (raw) {
      const tag = raw.replace(/\s+/g, '-');
      const tempTags = [...new Set([...(draft.tempTags ?? []), tag])];
      const selected = [...new Set([...(draft.selectedTags ?? []), tag])];
      draft = { ...draft, tempTags };
      updateSelectedTags(selected);
    }
    renderTagBar();
  };

  const cancel = () => {
    if (isCommitted || isCancelled) return;
    isCancelled = true;
    input.blur();
    renderTagBar();
  };

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commit();
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      cancel();
    }
  });
  input.addEventListener('blur', () => {
    if (!isCancelled) {
      commit();
    }
  });
  input.addEventListener('click', (e) => {
    e.stopPropagation();
  });
}

export function renderFrontmatter(): void {
  const config = getFrontmatterConfig();
  const enabledKeys = FM_IDS.filter((key) => config[key]);
  frontmatterSummary.textContent = enabledKeys.length > 0 ? enabledKeys.join(', ') : t('none');

  const date = new Date();
  FM_IDS.forEach((key) => {
    fmCheckboxes[key].checked = config[key];
    const value = getFrontmatterValue(key, date, draft);
    fmValues[key].textContent = value || '—';
  });
}

export function toggleFrontmatterBody(): void {
  frontmatterBody.classList.toggle('visible');
}

function saveFrontmatterOverride(key: FrontmatterKey, value: boolean): void {
  const defaultValue = settings[DEFAULT_FM_MAP[key]] as boolean;
  const currentOverrides = { ...draft.frontmatterOverrides };
  if (value === defaultValue) {
    delete currentOverrides[key];
  } else {
    currentOverrides[key] = value;
  }
  draft = { ...draft, frontmatterOverrides: currentOverrides };
  saveDraft();
  if (key === 'tags') {
    renderTagBar();
  }
}

export function updateTargetPath(): void {
  const currentDraft = getCurrentDraft();
  const date = new Date();
  const folder = currentDraft.targetFolder || getComputedFolder(date);
  const filename = currentDraft.targetFilename || getComputedFilename(date);
  const path = resolveNotePath(folder, filename);
  targetPathEl.textContent = t('saveToPrefix') + path;
}

export function updateCharCount(): void {
  charCountEl.textContent = `${editor.value.length} ${t('charCount')}`;
}

const DEFAULT_TEXTAREA_HEIGHT = 160;
const MAX_TEXTAREA_HEIGHT = 340;

export function autoResizeTextarea(): void {
  editor.style.height = 'auto';
  const newHeight = Math.max(
    DEFAULT_TEXTAREA_HEIGHT,
    Math.min(editor.scrollHeight, MAX_TEXTAREA_HEIGHT),
  );
  editor.style.height = `${newHeight}px`;
}

export function saveDraft(): void {
  if (!currentTabId || typeof chrome === 'undefined') return;
  draft = getCurrentDraft();
  void setDraft(currentTabId, draft).catch(() => setStatus(t('draftWriteFailed'), 'error'));
}

function setStatus(message: string, state = ''): void {
  statusEl.textContent = message;
  statusEl.className = state;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : t('unknownError');
}

function getCurrentNote(): MarkdownNote & { path: string } {
  const currentDraft = getCurrentDraft();
  const date = new Date();
  const folder = currentDraft.targetFolder || getComputedFolder(date);
  const filename = currentDraft.targetFilename || getComputedFilename(date);
  return {
    path: resolveNotePath(folder, filename),
    filename: `${sanitizeFileName(filename)}.md`,
    content: buildNoteContent(editor.value, pageInfo, currentDraft, settings, date),
  };
}

async function downloadNote({ filename, content }: MarkdownNote): Promise<void> {
  const result = await chrome.runtime.sendMessage({ type: 'DOWNLOAD_NOTE', filename, content });
  if (!result?.ok) throw new Error(result?.error ?? t('unknownError'));
}

async function handleDownload(useBackup: boolean): Promise<void> {
  try {
    const note = useBackup ? await getLastHandoff() : getCurrentNote();
    if (!note) {
      downloadBackupBtn.hidden = true;
      return;
    }
    await downloadNote(note);
    setStatus(t('downloadStarted'), 'success');
  } catch (error) {
    setStatus(t('downloadFailed', { error: getErrorMessage(error) }), 'error');
  }
}

async function triggerFallback(note: MarkdownNote, error: string): Promise<void> {
  setStatus(t('saveFailedDownloading', { error }), 'error');
  try {
    await downloadNote(note);
    setStatus(t('saveFailedDownloaded', { error }), 'error');
  } catch (downloadError) {
    setStatus(t('saveFailedDownloadFailed', { error, downloadError: getErrorMessage(downloadError) }), 'error');
  }
}

async function buildAgentHandoff(vault: string, path: string, content: string, action: 'organize' | 'preview', agent: keyof typeof agents) {
  const note = path.replace(/^\//, '');
  const issued = Date.now();
  const bytes = new TextEncoder().encode(JSON.stringify([note, agent, action, issued, content.replace(/\r\n/g, '\n')]));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
  const params = new URLSearchParams({ vault, note, hash, task: action, agent });
  return {
    callback: `obsidian://quick-note-organize?${params.toString().replace(/\+/g, '%20')}`,
    content: `${content}\n\n<!-- quick-note-bridge:v2:${agent}:${action}:${issued}:${hash} -->`,
  };
}

export function buildObsidianUrl(
  vault: string,
  file: string,
  useClipboard: boolean,
  content: string,
  callback?: string,
): string {
  let url = `obsidian://new?file=${encodeURIComponent(file)}`;
  if (vault) {
    url += `&vault=${encodeURIComponent(vault)}`;
  }
  if (useClipboard) {
    url += '&clipboard';
  } else {
    url += `&content=${encodeURIComponent(content)}`;
  }
  if (callback) url += `&x-success=${encodeURIComponent(callback)}`;
  return url;
}

async function copyToClipboard(tabId: number, text: string): Promise<boolean> {
  try {
    const result = await chrome.tabs.sendMessage(tabId, { type: 'COPY_TO_CLIPBOARD', text });
    return result?.success ?? false;
  } catch {
    return false;
  }
}

export async function handleSave(): Promise<void> {
  if (!currentTabId) {
    statusEl.textContent = t('cannotGetCurrentTab');
    statusEl.className = 'error';
    return;
  }

  if (!settings.vaultName) {
    statusEl.textContent = t('pleaseSetVaultName');
    statusEl.className = 'error';
    return;
  }

  if (!editor.value.trim()) {
    if (!window.confirm(t('confirmSaveEmptyNote'))) {
      statusEl.textContent = t('saveCancelled');
      statusEl.className = '';
      return;
    }
  }

  if (saveBtn.disabled) return;
  saveBtn.disabled = true;
  setStatus(t('saving'));

  const tabId = currentTabId;
  const submittedDraft = draft;
  const { path, ...note } = getCurrentNote();

  try {
    try {
      await setLastHandoff(note);
      downloadBackupBtn.hidden = false;
      const handoff = settings.aiPlugin !== 'off' && Object.hasOwn(agents, settings.aiPlugin) && sendToAgent.checked
        ? await buildAgentHandoff(settings.vaultName, path, note.content, settings.aiAction, settings.aiPlugin)
        : undefined;
      const content = handoff?.content ?? note.content;
      const clipboardSuccess = await copyToClipboard(tabId, content);
      const obsidianUrl = buildObsidianUrl(settings.vaultName, path.replace(/\.md$/, ''), clipboardSuccess, content, handoff?.callback);
      const result = await chrome.runtime.sendMessage({ type: 'OPEN_OBSIDIAN_URL', tabId, url: obsidianUrl });
      if (!result?.ok) throw new Error(result?.error ?? t('unknownError'));
    } catch (error) {
      await triggerFallback(note, getErrorMessage(error));
      return;
    }

    setStatus(t('sentToObsidian'));
    sendToAgent.checked = false;
    if (draft !== submittedDraft) return;

    const cleared = await clearDraft(tabId).then(() => true, () => false);
    if (draft !== submittedDraft) {
      // A newer edit may have happened while clearing the submitted draft.
      saveDraft();
    } else if (cleared) {
      editor.value = '';
      draft = { ...DEFAULT_DRAFT };
      initializeSelectedTags();
      toggleTitle.checked = draft.includeTitle;
      toggleUrl.checked = draft.includeUrl;
      updateTargetPath();
      updateCharCount();
      autoResizeTextarea();
      renderTagBar();
      renderFrontmatter();
    }
  } finally {
    saveBtn.disabled = false;
  }
}

export function openTargetEdit(): void {
  const currentDraft = getCurrentDraft();
  const date = new Date();
  targetFolderInput.value = currentDraft.targetFolder || getComputedFolder(date);
  // Only show the override value if the user has actually set one.
  // Leave the input empty (with placeholder) when falling back to auto-generation,
  // so clearing the field naturally restores automatic filenames.
  targetFilenameInput.value = currentDraft.targetFilename;
  targetFilenameInput.placeholder = getComputedFilename(date);
  targetEditEl.classList.add('visible');
}

export function closeTargetEdit(): void {
  targetEditEl.classList.remove('visible');
}

export function toggleTargetEdit(): void {
  if (targetEditEl.classList.contains('visible')) {
    closeTargetEdit();
  } else {
    openTargetEdit();
  }
}

function handleTargetFolderInput(): void {
  draft = { ...getCurrentDraft(), targetFolder: targetFolderInput.value.trim() };
  saveDraft();
  updateTargetPath();
}

function handleTargetFilenameInput(): void {
  draft = { ...getCurrentDraft(), targetFilename: targetFilenameInput.value.trim() };
  saveDraft();
  updateTargetPath();
}

editor.addEventListener('paste', (event) => {
  const clipboard = event.clipboardData;
  const text = clipboard?.getData('text/plain');
  if (!text || !text.includes('\n') || /<pre\b/i.test(clipboard?.getData('text/html') ?? '')) return;
  const cleaned = normalizeParagraphSpacing(text);
  if (cleaned === text.replace(/\r\n?/g, '\n')) return;
  event.preventDefault();
  // Chromium keeps insertText in the textarea's native undo history.
  if (!document.execCommand?.('insertText', false, cleaned)) {
    editor.setRangeText(cleaned, editor.selectionStart, editor.selectionEnd, 'end');
    editor.dispatchEvent(new Event('input', { bubbles: true }));
  }
});

editor.addEventListener('input', () => {
  updateCharCount();
  updateTargetPath();
  autoResizeTextarea();
  saveDraft();
});
toggleTitle.addEventListener('change', () => {
  if (toggleTitle.checked) {
    toggleUrl.checked = false;
  }
  // Clear any manual filename override so the toggle takes effect immediately.
  draft = { ...getCurrentDraft(), targetFilename: '' };
  // If the user is currently editing the target filename, sync it back to the auto-generated one.
  if (targetEditEl.classList.contains('visible')) {
    targetFilenameInput.value = getComputedFilename();
  }
  updateTargetPath();
  saveDraft();
});

toggleUrl.addEventListener('change', () => {
  if (toggleUrl.checked) {
    toggleTitle.checked = false;
  }
  // Clear any manual filename override so the toggle takes effect immediately.
  draft = { ...getCurrentDraft(), targetFilename: '' };
  // If the user is currently editing the target filename, sync it back to the auto-generated one.
  if (targetEditEl.classList.contains('visible')) {
    targetFilenameInput.value = getComputedFilename();
  }
  updateTargetPath();
  saveDraft();
});
saveBtn.addEventListener('click', handleSave);
downloadBtn.addEventListener('click', () => void handleDownload(false));
downloadBackupBtn.addEventListener('click', () => void handleDownload(true));
targetPathEl.addEventListener('click', toggleTargetEdit);
targetFolderInput.addEventListener('input', handleTargetFolderInput);
targetFilenameInput.addEventListener('input', handleTargetFilenameInput);

frontmatterHeader.addEventListener('click', toggleFrontmatterBody);

FM_IDS.forEach((key) => {
  fmCheckboxes[key].addEventListener('change', () => {
    saveFrontmatterOverride(key, fmCheckboxes[key].checked);
    renderFrontmatter();
  });
});

init();
