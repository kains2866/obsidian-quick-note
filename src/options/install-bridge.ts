/// <reference types="wicg-file-system-access" />
import main from '../../bridge/main.cjs?raw';
import agents from '../../bridge/agents.json';
import manifest from '../../bridge/manifest.json?raw';
import { t } from '../shared/i18n.js';

// Write the manifest last. Only upgrade known, unmodified files from the first preview.
const bundle = [
  ['main.js', main.replace('/*AGENTS*/{}', JSON.stringify(agents)), '3b9166bac23eb985c6f82e3826dc9d1701e6c627122ffddeecaf3a87bf719ca1'],
  ['manifest.json', manifest, '3e6b37a85d7d7c1137ae0decfe67fe017576f056dfc9877183b90e04d544e671'],
] as const;

async function readFile(dir: FileSystemDirectoryHandle, name: string) {
  try {
    return await (await (await dir.getFileHandle(name)).getFile()).text();
  } catch (error) {
    if (error instanceof DOMException && error.name === 'NotFoundError') return null;
    throw error;
  }
}

export async function installBridge(root: FileSystemDirectoryHandle, vault: string) {
  if (!vault || root.name.normalize() !== vault.normalize()) throw new Error(t('bridgeWrongVault'));
  const config = await root.getDirectoryHandle('.obsidian');
  const plugins = await config.getDirectoryHandle('plugins', { create: true });
  const dir = await plugins.getDirectoryHandle('quick-note-bridge', { create: true });
  const changes = [];
  for (const [name, source, previous] of bundle) {
    const current = await readFile(dir, name);
    if (current === source) continue;
    if (current !== null) {
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(current));
      const hash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
      if (hash !== previous) throw new Error(t('bridgeConflict'));
    }
    changes.push({ name, source, current });
  }
  for (const { name, source, current } of changes) {
    if (await readFile(dir, name) !== current) throw new Error(t('bridgeConflict'));
    const handle = await dir.getFileHandle(name, { create: true });
    const stream = await handle.createWritable();
    try {
      await stream.write(source);
      await stream.close();
    } catch (error) {
      await stream.abort().catch(() => {});
      throw error;
    }
    if (await readFile(dir, name) !== source) throw new Error(t('bridgeFailed'));
  }
  return changes.length > 0;
}
