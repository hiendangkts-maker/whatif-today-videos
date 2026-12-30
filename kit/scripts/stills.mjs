// Contact-sheet stills: bundle once, render one still per shot at 60% of its length.
// node scripts/stills.mjs <outDir> [gl=swangle] [browserExecutable]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
const out = process.argv[2]; const gl = process.argv[3] || 'swangle'; const browserExecutable = process.argv[4] || null;
fs.mkdirSync(out, {recursive: true});
const tl = JSON.parse(fs.readFileSync('src/timeline.json', 'utf8'));
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const chromiumOptions = {gl};
const composition = await selectComposition({serveUrl, id: 'whatif', chromiumOptions, browserExecutable});
for (const [i, s] of tl.shots.entries()) {
  const frame = s.from + Math.floor(s.dur * 0.6);
  await renderStill({serveUrl, composition, frame, scale: 0.25, chromiumOptions, browserExecutable,
    output: path.join(out, `s${String(i).padStart(2, '0')}.png`)});
  process.stdout.write(`${i} `);
}
console.log('');
