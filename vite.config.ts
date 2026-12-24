import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { zipSync } from 'fflate';
import { crx } from '@crxjs/vite-plugin';
import manifest from './src/manifest.json' with { type: 'json' };
import pkg from './package.json' with { type: 'json' };
import {
  EXTENSION_NAME,
  OPEN_POPUP_COMMAND_DESCRIPTION,
} from './src/shared/constants.js';

/**
 * Single source of truth for extension metadata:
 * - version comes from package.json
 * - name and command description come from shared/constants.ts
 * They are injected at build time so they never drift apart.
 */
const manifestWithVersion = {
  ...manifest,
  name: EXTENSION_NAME,
  version: pkg.version,
  commands: {
    ...manifest.commands,
    _execute_action: {
      ...manifest.commands._execute_action,
      description: OPEN_POPUP_COMMAND_DESCRIPTION,
    },
  },
};

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  plugins: [crx({ manifest: manifestWithVersion }), {
    name: 'bundle-obsidian-bridge',
    generateBundle() {
      const source = zipSync({
        'quick-note-bridge/main.js': readFileSync('bridge/main.cjs'),
        'quick-note-bridge/manifest.json': readFileSync('bridge/manifest.json'),
      });
      this.emitFile({ type: 'asset', fileName: 'quick-note-bridge.zip', source });
    },
  }],
  test: {
    globals: true,
    environment: 'jsdom',
  },
});
