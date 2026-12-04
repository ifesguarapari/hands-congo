import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

const publicFiles = ['icon.svg', 'manifest.webmanifest', 'creditos.html'];

export default defineConfig({
  plugins: [
    tailwindcss(),
    {
      name: 'pwa-precache',
      enforce: 'post',
      generateBundle(_, bundle) {
        const buildAssets = Object.keys(bundle).filter(file => file.startsWith('assets/')).sort();
        const assets = ['/', ...publicFiles.map(file => '/' + file), ...buildAssets.map(file => '/' + file)];
        const hash = createHash('sha256')
          .update(JSON.stringify(assets))
          .update(bundle['index.html']?.source ?? '');
        for (const file of publicFiles) hash.update(readFileSync(new URL('public/' + file, import.meta.url)));
        const revision = hash.digest('hex').slice(0, 16);
        const worker = readFileSync(new URL('src/sw.js', import.meta.url), 'utf8');
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: 'const precache = ' + JSON.stringify({ revision, assets }) + ';\n' + worker,
        });
      },
    },
  ],
});
