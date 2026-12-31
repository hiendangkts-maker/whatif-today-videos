import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path'; import fs from 'node:fs';
const out = process.argv[2]; const frames = process.argv[3].split(',').map(Number);
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const co = {gl: 'swangle'}; const be = '/usr/bin/google-chrome';
const composition = await selectComposition({serveUrl, id: 'whatif', chromiumOptions: co, browserExecutable: be});
for (const f of frames) {
  await renderStill({serveUrl, composition, frame: f, scale: 0.3, chromiumOptions: co, browserExecutable: be,
    output: path.join(out, `p${String(f).padStart(4,'0')}.png`)});
  process.stdout.write(`${f} `);
}
console.log(''); process.exit(0);
