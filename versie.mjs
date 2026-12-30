// Geeft de bestanden in docs/ een nieuw versienummer. Draai dit na elke wijziging, vóór het online zetten.
import fs from 'node:fs'; import { createHash } from 'node:crypto';
const D = new URL('./docs/', import.meta.url), lees = f => fs.readFileSync(new URL(f, D)), kort = l => { const h = createHash('sha256'); for (const x of l) h.update(x); return h.digest('hex').slice(0, 10) };
// breedte gedeeld door hoogte van elke foto, zodat de app de plek kent voordat de foto binnen is
const maat = b => { const t = b.toString('latin1', 12, 16), v = t == 'VP8L' ? b.readUInt32LE(21) : 0; return t == 'VP8X' ? [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)] : t == 'VP8 ' ? [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383] : [1 + (v & 16383), 1 + (v >> 14 & 16383)] };
fs.writeFileSync(new URL('fotos/maten.js', D), 'window.MATEN = ' + JSON.stringify(Object.fromEntries(fs.readdirSync(new URL('fotos/', D)).filter(f => f.endsWith('.webp')).sort().map(f => { const [w, h] = maat(lees('fotos/' + f)); return [f.slice(0, -5), +(w / h).toFixed(3)] }))) + ';\n');
const html = lees('index.html').toString().replace(/(\.js)\?v=\w+/g, '$1'), sw = lees('sw.js').toString().replace(/const V = '\w+'/, "const V = '0'").replace(/borrl-fotos-\w+/, 'borrl-fotos-0');
const V = kort([html, sw, ...['start.js', 'fotos/bronnen.js', 'fotos/maten.js', 'assortiment.js', 'config.js', 'kaart.js', 'app.js', 'qr.svg', 'app.webmanifest', 'icoon-192.png'].map(lees)]);
const F = kort(fs.readdirSync(new URL('fotos/', D)).filter(f => f.endsWith('.webp')).sort().flatMap(f => [f, lees('fotos/' + f)]));
fs.writeFileSync(new URL('index.html', D), html.replace(/(<script src="[^"]+\.js)"/g, `$1?v=${V}"`));
fs.writeFileSync(new URL('sw.js', D), sw.replace("const V = '0'", `const V = '${V}'`).replace('borrl-fotos-0', 'borrl-fotos-' + F));
console.log('versie', V, 'foto\'s', F);
