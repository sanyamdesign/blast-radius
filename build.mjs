// Puts the scan results and fonts into the screen, so index.html stands on its own.
import fs from 'fs';
const font = (f) => 'data:font/woff2;base64,' + fs.readFileSync('fonts/' + f).toString('base64');
fs.writeFileSync('index.html', fs.readFileSync('template.html', 'utf8')
  .replace('/*GEIST*/', () => font('geist-latin-wght.woff2')).replace('/*GLYPHIC*/', () => font('faculty-glyphic-400.woff2'))
  .replace('/*DATA*/', () => fs.readFileSync('data.json', 'utf8')));
