// node scripts/some.mjs <outDir> <idx,idx,...>
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
const out = process.argv[2];
const idx = process.argv[3].split(',').map(Number);
fs.mkdirSync(out, {recursive: true});
const tl = JSON.parse(fs.readFileSync('src/timeline.json', 'utf8'));
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const chromiumOptions = {gl: 'swangle'};
const browserExecutable = '/usr/bin/google-chrome';
const composition = await selectComposition({serveUrl, id: 'whatif', chromiumOptions, browserExecutable});
for (const i of idx) {
  const s = tl.shots[i];
  await renderStill({serveUrl, composition, frame: s.from + Math.floor(s.dur * 0.6), scale: 0.3,
    chromiumOptions, browserExecutable, output: path.join(out, `p${String(i).padStart(2, '0')}.png`)});
  process.stdout.write(`${i} `);
}
console.log('');
process.exit(0);
