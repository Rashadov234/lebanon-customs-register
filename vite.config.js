import { copyFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const LOCALES = ['en', 'ar'];

/**
 * Puts a copy of index.html in dist/en and dist/ar, so /en/ and /ar/ are real folders that any
 * static host serves. The page reads its language from the address.
 */
const localeFolders = () => {
  let outDir;
  return {
    name: 'locale-folders',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      for (const locale of LOCALES) {
        mkdirSync(resolve(outDir, locale), { recursive: true });
        copyFileSync(resolve(outDir, 'index.html'), resolve(outDir, locale, 'index.html'));
      }
    },
  };
};

export default defineConfig({
  plugins: [react(), localeFolders()],
});
