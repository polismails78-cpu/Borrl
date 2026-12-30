// Geeft de bestanden in docs/ een nieuw versienummer. Draai dit na elke wijziging, vóór het online zetten.
import fs from 'node:fs'; import { createHash } from 'node:crypto';
const D = new URL('./docs/', import.meta.url), lees = f => fs.readFileSync(new URL(f, D)), kort = l => { const h = createHash('sha256'); for (const x of l) h.update(x); return h.digest('hex').slice(0, 10) };
const html = lees('index.html').toString().replace(/(\.js)\?v=\w+/g, '$1'), sw = lees('sw.js').toString().replace(/const V = '\w+'/, "const V = '0'").replace(/borrl-fotos-\w+/, 'borrl-fotos-0');
const V = kort([html, sw, ...['start.js', 'fotos/bronnen.js', 'assortiment.js', 'config.js', 'kaart.js', 'app.js', 'qr.svg', 'app.webmanifest', 'icoon-192.png'].map(lees)]);
const F = kort(fs.readdirSync(new URL('fotos/', D)).filter(f => f.endsWith('.webp')).sort().flatMap(f => [f, lees('fotos/' + f)]));
fs.writeFileSync(new URL('index.html', D), html.replace(/(<script src="[^"]+\.js)"/g, `$1?v=${V}"`));
fs.writeFileSync(new URL('sw.js', D), sw.replace("const V = '0'", `const V = '${V}'`).replace('borrl-fotos-0', 'borrl-fotos-' + F));
console.log('versie', V, 'foto\'s', F);
