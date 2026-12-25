import { cp, mkdir, readdir, rm, copyFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../', import.meta.url)));
const output = resolve(root, 'dist');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const file of ['index.html', 'app.js', 'practice.js', 'styles.css', 'refresh.css', 'mathjax-config.js', 'studio.js', 'studio.css', 'admin.html', 'admin.js', 'editor-ui.js', 'account.html', 'account.js', 'cloud.js', 'cloud-config.js', 'Logo.png']) {
  await copyFile(resolve(root, file), resolve(output, file));
}
await cp(resolve(root, 'data'), resolve(output, 'data'), { recursive: true });
await cp(resolve(root, 'public/assets'), resolve(output, 'assets'), { recursive: true });
await cp(resolve(root, 'public/pdfs'), resolve(output, 'pdfs'), { recursive: true });
for (const file of await readdir(root)) {
  if (extname(file).toLowerCase() === '.pdf') await copyFile(resolve(root, file), resolve(output, file));
}
console.log('Static site built into dist/.');
