import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';
import source from '../../bridge/main.cjs?raw';

function fixture() {
  const file = { path: '速记/A & B.md', extension: 'md', stat: { ctime: Date.now() } };
  const original = '---\ntags: [demo]\n---\n\nOriginal\n';
  const task = 'preview';
  const issued = Date.now();
  const hash = createHash('sha256').update(JSON.stringify([file.path, task, issued, original])).digest('hex');
  const params = { note: file.path, task, agent: 'realclaudian', hash,
    url: `obsidian://open?vault=Demo&file=${encodeURIComponent(file.path.slice(0, -3))}` };
  const listeners = {};
  const api = { version: 1, send: vi.fn().mockResolvedValue('started'), openSession: vi.fn(),
    listSessions: vi.fn().mockResolvedValue({ sessions: [{ sessionId: 'chosen', status: 'idle' }] }) };
  const vault = {
    raw: `${original}\n\n<!-- quick-note-bridge:v1:${task}:${issued}:${hash} -->`,
    getName: () => 'Demo', getFileByPath: path => path === file.path ? file : null,
    read: async () => vault.raw,
    process: vi.fn(async (_, transform) => { vault.raw = transform(vault.raw); }),
  };
  const app = { vault, plugins: { getPlugin: () => ({ api }) }, workspace: {
    onLayoutReady: cb => cb(), on: (name, cb) => { listeners[name] = cb; }, getActiveFile: () => file,
  } };
  const obsidian = {
    getLanguage: () => 'en', Notice: vi.fn(),
    Plugin: class {
      app = app;
      registerObsidianProtocolHandler(name, cb) { listeners[name] = cb; }
      registerEvent() {}
      addCommand(command) { listeners.command = command.callback; }
    },
    Modal: class {
      constructor(app) { this.app = app; }
      open() {}
      close() { this.plugin.review = null; }
    },
  };
  const module = {};
  runInNewContext(source, { module, URL, require: id => id === 'obsidian' ? obsidian : { createHash } });
  const plugin = new module.exports();
  plugin.onload();
  return { plugin, listeners, vault, file, params, api, original };
}

describe('Quick Note Bridge', () => {
  it('handles a callback without the consumed vault routing key and deduplicates file-open', async () => {
    const { plugin, listeners, vault, params, file, api, original } = fixture();
    listeners['quick-note-organize'](params);
    expect(plugin.pending.has(file)).toBe(true);
    listeners['file-open'](file);
    await vi.waitFor(() => expect(plugin.review).toBeTruthy());
    expect(vault.raw).toBe(original);
    expect(vault.process).toHaveBeenCalledTimes(1);
    expect(api.send).not.toHaveBeenCalled();
    await plugin.review.deliver(api, 'chosen');
    expect(api.send).toHaveBeenCalledWith('chosen', { mode: 'queue', text: expect.stringContaining(file.path) });
    expect(api.send.mock.calls[0][1].text).not.toContain('Original');
    expect(api.openSession).toHaveBeenCalledWith('chosen', { focus: true });
    await plugin.consume(file);
    expect(plugin.review).toBeNull();
  });

  it('rejects mismatched vaults, paths, arbitrary actions and modified content', async () => {
    const { plugin, listeners, vault, params, file } = fixture();
    for (const invalid of [{ url: 'obsidian://open?vault=Other&file=A' }, { note: '../secret.md' }, { task: 'exec' }]) {
      listeners['quick-note-organize']({ ...params, ...invalid });
      expect(plugin.pending.size).toBe(0);
    }
    vault.raw = vault.raw.replace('Original', 'Edited');
    await plugin.consume(file);
    expect(vault.process).not.toHaveBeenCalled();
    expect(plugin.review).toBeFalsy();
  });

  it('uses the file-open fallback and blocks sending after edits or session changes', async () => {
    const { plugin, listeners, vault, file, api } = fixture();
    listeners['file-open'](file);
    await vi.waitFor(() => expect(plugin.review).toBeTruthy());
    api.listSessions.mockResolvedValueOnce({ sessions: [{ sessionId: 'chosen', status: 'running' }] });
    await expect(plugin.review.deliver(api, 'chosen')).rejects.toThrow('busy');
    vault.raw += 'edit';
    await expect(plugin.review.deliver(api, 'chosen')).rejects.toThrow('mismatch');
    expect(api.send).not.toHaveBeenCalled();
  });

  it('opens an unsent draft on newer versions for a manually selected note', async () => {
    const { plugin, listeners, api, vault, original, file } = fixture();
    vault.raw = original;
    api.openDraft = vi.fn();
    await listeners.command();
    await plugin.review.deliver(api, 'draft');
    expect(api.openDraft).toHaveBeenCalledWith({ text: expect.stringContaining('Do not modify'), linkedContentPath: file.path });
    expect(api.send).not.toHaveBeenCalled();
  });
});
