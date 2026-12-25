import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const entry = path.join(root, 'ui', 'src', 'main.ts');
const templatePath = path.join(root, 'ui', 'src', 'template.html');
const outHtmlPath = path.join(root, 'ui', 'dist', 'app.html');

const result = await esbuild.build({
  entryPoints: [entry],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2022'],
  write: false,
  platform: 'browser',
});

const jsBundle = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const template = fs.readFileSync(templatePath, 'utf8');
if (!template.includes('<!-- INLINE_BUNDLE_SCRIPT -->')) {
  throw new Error('template.html is missing <!-- INLINE_BUNDLE_SCRIPT --> marker');
}

const finalHtml = template.replace(
  '<!-- INLINE_BUNDLE_SCRIPT -->',
  () => `<script>${jsBundle}</script>`
);

fs.mkdirSync(path.dirname(outHtmlPath), { recursive: true });
fs.writeFileSync(outHtmlPath, finalHtml, 'utf8');

const bytes = Buffer.byteLength(finalHtml, 'utf8');
console.log(`Built ${outHtmlPath} (${(bytes / 1024).toFixed(1)} KB)`);
