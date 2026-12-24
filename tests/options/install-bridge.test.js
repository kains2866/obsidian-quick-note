import { describe, expect, it, vi, afterEach } from 'vitest';
import { webcrypto } from 'node:crypto';
import { installBridge } from '../../src/options/install-bridge';
import agents from '../../bridge/agents.json';

function directory(files = {}) {
  const folder = {
    name: 'Notes',
    getDirectoryHandle: vi.fn(async () => folder),
    async getFileHandle(name, options) {
      if (!(name in files) && !options?.create) throw new DOMException('', 'NotFoundError');
      return {
        getFile: async () => ({ text: async () => files[name] }),
        createWritable: async () => ({ write: async source => { files[name] = source; }, close: async () => {} }),
      };
    },
  };
  return folder;
}

afterEach(() => vi.unstubAllGlobals());

describe('bundled vault installer', () => {
  it('writes only the two plugin files, includes all adapters, and is idempotent', async () => {
    const files = {};
    const folder = directory(files);
    expect(await installBridge(folder, 'Notes')).toBe(true);
    expect(folder.getDirectoryHandle.mock.calls.map(([name]) => name)).toEqual(['.obsidian', 'plugins', 'quick-note-bridge']);
    expect(Object.keys(files)).toEqual(['main.js', 'manifest.json']);
    expect(files['main.js']).toContain(JSON.stringify(agents));
    expect(JSON.parse(files['manifest.json']).id).toBe('quick-note-bridge');
    expect(await installBridge(folder, 'Notes')).toBe(false);
  });

  it('never writes to a mismatched vault or creates missing Obsidian configuration', async () => {
    const folder = directory();
    await expect(installBridge(folder, 'Other')).rejects.toThrow();
    expect(folder.getDirectoryHandle).not.toHaveBeenCalled();
    folder.getDirectoryHandle.mockRejectedValueOnce(new DOMException('', 'NotFoundError'));
    await expect(installBridge(folder, 'Notes')).rejects.toThrow();
    expect(folder.getDirectoryHandle).toHaveBeenCalledWith('.obsidian');
  });

  it('checks both files before replacing any existing local edits', async () => {
    vi.stubGlobal('crypto', webcrypto);
    const files = { 'manifest.json': 'modified' };
    await expect(installBridge(directory(files), 'Notes')).rejects.toThrow();
    expect(files).toEqual({ 'manifest.json': 'modified' });
  });
});
