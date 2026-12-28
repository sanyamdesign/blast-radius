import { build } from 'esbuild'; import fs from 'fs';
const maps = [['buttonTokens.js','buttonBorderRadius','brButton'],['baseInputTokens.js','baseInputBorderRadius','brInput'],['chipTokens.js','chipBorderRadiusTokens','brChip']];
const done = new Set();
const r = await build({
  entryPoints: ['preview.jsx'], bundle: true, minify: true, format: 'iife', outfile: '../blade-preview.js',
  conditions: ['production'], jsx: 'automatic', metafile: true, define: { 'process.env.NODE_ENV': '"production"', global: 'window', __DEV__: 'false' },
  loader: { '.svg': 'dataurl', '.png': 'dataurl' }, legalComments: 'none',
  plugins: [{ name: 'corner-keys', setup(b) {
    b.onLoad({ filter: /(buttonTokens|baseInputTokens|chipTokens)\.js$/ }, (a) => {
      let s = fs.readFileSync(a.path, 'utf8');
      for (const [f, map, key] of maps) if (a.path.endsWith('/' + f)) {
        s = s.replace(new RegExp(`(var ${map} = \\{)([^}]*)\\}`), (_, h, body) => { done.add(map); return h + body.replace(/: 'small'/g, `: '${key}'`) + '}'; });
      }
      return { contents: s, loader: 'js' };
    });
  } }],
});
if (done.size !== 3) throw new Error('Blade moved a corner map. Found only: ' + [...done]);
console.log((fs.statSync('../blade-preview.js').size / 1e6).toFixed(2) + ' MB');
