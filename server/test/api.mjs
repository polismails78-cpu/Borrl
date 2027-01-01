// Test de server lokaal: start eerst `wrangler dev`, daarna `node test/api.mjs`
import { pbkdf2Sync, randomBytes } from 'node:crypto';
const API = process.env.API || 'http://localhost:8787', O = process.env.ORIGIN || 'http://localhost:8123';
let goed = 0, fout = 0; const ok = (n, x, extra = '') => { x ? goed++ : (fout++, console.log('FOUT', n, extra)) };
let ip = 1; const nieuwIp = () => ip = Math.floor(Math.random() * 1e9);
const R = async (p, b, tok, h = {}) => { const r = await fetch(API + p, { method: b === undefined ? 'GET' : 'POST', headers: { Origin: O, ...(tok ? { Authorization: 'Bearer ' + tok } : {}), ...h }, body: b === undefined ? undefined : typeof b == 'string' ? b : JSON.stringify(b) }); const t = await r.text(); let j; try { j = JSON.parse(t) } catch { j = { ruw: t } } return { s: r.status, h: r.headers, ...j } };
const key = (u, w) => pbkdf2Sync(w, 'borrl|' + u, 1000, 32, 'sha256').toString('hex'); // de server ziet alleen 64 hextekens
const x = randomBytes(3).toString('hex'), A = 'anna_' + x, B = 'bram_' + x, C = 'cas_' + x, nu = Date.now(), dag = nu - 36e5;
const reg = u => R('/register', { user: u, key: key(u, 'geheim123'), oud: true });
const a = await reg(A), b = await reg(B), c = await reg(C);
ok('registreren', a.tok && a.me.user == A && /^\w{4}(-\w{4}){3}$/.test(a.code), JSON.stringify(a));
ok('geen hash in antwoord', !/hash|salt/.test(JSON.stringify(a)));
ok('dubbele naam', (await reg(A.toUpperCase())).s == 409);
ok('18+', (await R('/register', { user: 'jong' + x, key: key('q', 'q') })).s == 400);
ok('rare naam', (await R('/register', { user: "a'; DROP", key: key('q', 'q'), oud: true })).s == 400);
ok('inloggen', (await R('/login', { user: A, key: key(A, 'geheim123') })).tok);
ok('fout wachtwoord', (await R('/login', { user: A, key: key(A, 'fout') })).s == 401);
ok('onbekende naam zelfde melding', (await R('/login', { user: 'niemand' + x, key: key(A, 'fout') })).fout == (await R('/login', { user: A, key: key(A, 'fout') })).fout);
ok('zonder token', (await R('/state')).s == 401); ok('nep token', (await R('/state', undefined, 'a'.repeat(64))).s == 401);
ok('andere website', (await R('/state', undefined, a.tok, { Origin: 'https://kwaad.example' })).s == 403);
ok('cors', (await R('/')).h.get('access-control-allow-origin') == O);
ok('kapotte json', (await R('/login', '{')).s == 400); ok('lijst als body', (await R('/login', '[1]')).s == 400); ok('prototype pad', (await R('/constructor', {}, a.tok)).s == 404);
// logboek
const e = (id, m, extra = {}) => ({ id, c: 'heineken', n: 'Heineken', ic: 'bier', ml: 300, abv: 5, p: 2.5, t: nu - m * 6e4, u: nu, ...extra });
let s = await R('/sync', { since: 0, up: [e('e1', 30), e('e2', 20, { n: '<b>x</b>\u0000' }), e('oud', 3000), { id: '../x' }, null, 5], prefs: { fav: ['corona'] } }, a.tok);
ok('opslaan', s.entries?.length == 3 && s.rev == 1, JSON.stringify(s).slice(0, 300));
ok('ander toestel', (s = await R('/sync', { since: 0 }, a.tok)).entries.length == 3 && s.prefs.fav[0] == 'corona');
ok('niets nieuws', (s = await R('/sync', { since: 1 }, a.tok)).entries.length == 0 && s.prefs === null);
ok('oudere wijziging verliest', (await R('/sync', { since: 0, up: [e('e1', 30, { ml: 999, u: nu - 1e5 })] }, a.tok)).entries.find(y => y.id == 'e1').ml == 300);
s = await R('/sync', { since: 1, up: [{ id: 'e2', gone: 1, u: nu + 1, t: 0 }] }, a.tok); ok('verwijderen', s.entries.find(y => y.id == 'e2')?.gone == 1);
ok('verwijderd blijft weg', (await R('/sync', { since: 0, up: [e('e2', 1, { u: nu + 5 })] }, a.tok)).entries.find(y => y.id == 'e2').gone == 1);
ok('ander account ziet niets', (await R('/sync', { since: 0 }, b.tok)).entries.length == 0);
s = await R('/sync', { since: 0, up: [e('g', 1, { ml: 'NaN', abv: 1e9, t: 9e15, p: -4 })] }, c.tok); ok('getallen begrensd', s.entries[0].ml == 0 && s.entries[0].abv == 100 && s.entries[0].p == 0 && s.entries[0].t < nu + 2 * 864e5);
const veel = await R('/sync', { since: 0, up: Array.from({ length: 300 }, (_, i) => e('v' + i, i)) }, c.tok); ok('300 tegelijk', veel.entries?.length == 301);
ok('te groot', (await R('/sync', { up: 'x'.repeat(6e5) }, c.tok)).s == 413);
// vrienden
ok('onbekende vriend', (await R('/friend', { user: 'zz' + x }, a.tok)).s == 404); ok('jezelf', (await R('/friend', { user: A }, a.tok)).s == 400);
ok('verzoek', (await R('/friend', { user: '@' + B }, a.tok)).vriend === false);
let sb = await R('/state', undefined, b.tok), sa = await R('/state', undefined, a.tok); ok('verzoek zichtbaar', sb.F.van[0]?.user == A && sa.F.naar[0]?.user == B && !sa.F.ja.length);
ok('eigen verzoek niet zelf goedkeuren', (await R('/friend/yes', { id: b.me.id }, a.tok)).s == 404);
// avond, nog geen vrienden
const n = await R('/night', { name: 'Borrel', day: dag }, a.tok); ok('avond', /^[A-Z]{6}$/.test(n.code), JSON.stringify(n));
sb = await R('/state', undefined, b.tok); ok('niet-vriend ziet avond niet', !sb.open.length);
ok('niet-deelnemer kan niet kijken', (await R('/night/see', { code: n.code }, b.tok)).s == 404);
await R('/friend/yes', { id: a.me.id }, b.tok); sb = await R('/state', undefined, b.tok); ok('vriend ziet avond', sb.F.ja[0]?.user == A && sb.open[0]?.code == n.code && sb.open[0].k == 1);
ok('zoeken', (await R('/night/find', { code: n.code.toLowerCase() }, c.tok)).n?.name == 'Borrel'); ok('foute code', (await R('/night/find', { code: 'ZZZZZZ' }, c.tok)).s == 404);
await R('/night/join', { code: n.code }, b.tok); await R('/sync', { since: 0, up: [e('b1', 5, { p: 99 })] }, b.tok);
sa = await R('/state', undefined, a.tok); ok('stats', sa.nu == n.code && sa.P.length == 2 && sa.P.find(p => p.id == b.me.id).l.length == 1 && sa.P.find(p => p.id == a.me.id).l.length == 1, JSON.stringify(sa.P));
ok('prijs en oude drankjes niet gedeeld', sa.P.every(p => p.l.every(y => y.length == 6 && !y.includes(99))) && !JSON.stringify(sa.P).includes(String(nu - 3000 * 6e4)));
ok('niet-host kan niet stoppen', (await R('/night/end', { code: n.code }, b.tok)).s == 403);
await R('/night/leave', {}, b.tok); await R('/sync', { since: 0, up: [e('b2', -1)] }, b.tok);
sa = await R('/state', undefined, a.tok); ok('na verlaten niet meer gedeeld', sa.P.find(p => p.id == b.me.id).l.length == 1 && (await R('/state', undefined, b.tok)).nu === null);
await R('/night/end', { code: n.code }, a.tok); const see = await R('/night/see', { code: n.code }, b.tok); ok('terugkijken', see.n?.end && see.P.length == 2); ok('afgelopen avond dicht', (await R('/night/join', { code: n.code }, c.tok)).s == 404);
// foto's
const jpg = '/9j/' + 'A'.repeat(400), P = (id, t) => R('/photo?id=' + id, undefined, t);
const fa = await R('/photo', { d: jpg }, a.tok); ok('profielfoto', /^[0-9a-f]{32}$/.test(fa.id) && (await R('/state', undefined, a.tok)).me.f == fa.id);
ok('vriend ziet profielfoto', (await P(fa.id, b.tok)).d == jpg && (await R('/state', undefined, b.tok)).F.ja[0].f == fa.id); ok('vreemde ziet foto niet', (await P(fa.id, c.tok)).s == 404); ok('foto zonder login', (await P(fa.id)).s == 401);
ok('geen jpeg', (await R('/photo', { d: 'PHN2Zz48L3N2Zz4=' }, a.tok)).s == 400 && (await R('/photo', { d: '/9j/"><script>A=' }, a.tok)).s == 400); ok('profielfoto te groot', (await R('/photo', { d: '/9j/' + 'A'.repeat(1e5) }, a.tok)).s == 413);
const fn = await R('/photo', { d: jpg, code: n.code }, b.tok); ok('avondfoto', fn.id && (await P(fn.id, a.tok)).d == jpg && (await R('/night/see', { code: n.code }, a.tok)).n.f == fn.id);
ok('buitenstaander avondfoto', (await P(fn.id, c.tok)).s == 404 && (await R('/photo', { d: jpg, code: n.code }, c.tok)).s == 404 && (await R('/photo/no', { code: n.code }, c.tok)).s == 404);
const f2 = await R('/photo', { d: jpg, code: n.code }, a.tok); ok('host vervangt', f2.id && (await P(fn.id, a.tok)).s == 404); ok('ander mag niet vervangen', (await R('/photo', { d: jpg, code: n.code }, b.tok)).s == 403);
const fd = await R('/photo', { d: jpg, dag }, c.tok); ok('foto van eigen avond', (await R('/nights', undefined, c.tok)).D[dag] == fd.id && (await P(fd.id, a.tok)).s == 404);
const oz = await R('/nights', undefined, b.tok); ok('overzicht avonden', oz.S[n.code]?.m.length == 2 && oz.S[n.code].d.reduce((q, y) => q + y[4], 0) == 2 && oz.S[n.code].d.reduce((q, y) => q + y[5], 0) == 1, JSON.stringify(oz)); ok('overzicht leeg voor ander', !Object.keys((await R('/nights', undefined, c.tok)).S).length);
await R('/photo/no', {}, a.tok); ok('profielfoto weg', (await P(fa.id, a.tok)).s == 404 && (await R('/state', undefined, a.tok)).me.f === null);
// plannen en voorraad
const st = nu + 30 * 36e5, pl = { name: 'Huisfeest', day: st - 36e5, start: st, v: [{ c: 'heineken', n: 'Heineken', ic: 'bier', ml: 300, abv: 5, k: 1, e: 'krat' }, { c: 'cola', n: '<b>Cola</b>', ic: 'x"y', ml: 1e9, abv: -3, k: 0, e: 'emmer' }, null, 7] };
const live = await R('/night', { name: 'Nu', day: dag }, a.tok), g = await R('/night', pl, a.tok); sa = await R('/state', undefined, a.tok); let gn = sa.nights.find(y => y.code == g.code);
ok('plannen laat huidige avond staan', sa.nu == live.code && gn.st == st && !gn.end); ok('voorraad schoon', gn.v.length == 2 && gn.v[0].k == 1 && gn.v[0].e == 'krat' && gn.v[1].ic == 'mix' && gn.v[1].ml == 5000 && gn.v[1].abv == 0 && gn.v[1].e == 'stuk', JSON.stringify(gn));
ok('te ver vooruit', (await R('/night', { ...pl, start: nu + 400 * 864e5, day: nu + 400 * 864e5 }, a.tok)).s == 400); ok('dag past niet', (await R('/night', { ...pl, day: st - 3 * 864e5 }, a.tok)).s == 400);
sb = await R('/state', undefined, b.tok); ok('vriend ziet plan', sb.open.some(y => y.code == g.code && y.v.length == 2)); await R('/night/join', { code: g.code }, b.tok); sb = await R('/state', undefined, b.tok);
ok('aangemeld, nog niet bezig', sb.nu === null && sb.nights.some(y => y.code == g.code) && !sb.open.some(y => y.code == g.code)); ok('nog geen drankjes te zien', (await R('/night/see', { code: g.code }, b.tok)).P.every(p => !p.l.length));
ok('alleen host past aan', (await R('/night/edit', { code: g.code, v: [] }, b.tok)).s == 403); await R('/night/leave', { code: g.code }, b.tok); ok('afmelden', !(await R('/state', undefined, b.tok)).nights.some(y => y.code == g.code)); await R('/night/join', { code: g.code }, b.tok);
await R('/night/edit', { code: g.code, name: 'Feest', v: pl.v.slice(0, 1) }, a.tok); sa = await R('/state', undefined, a.tok); gn = sa.nights.find(y => y.code == g.code); ok('aangepast', gn.name == 'Feest' && gn.v.length == 1 && gn.st == st);
await R('/night/edit', { code: g.code, day: dag, start: null }, a.tok); sa = await R('/state', undefined, a.tok); ok('nu starten', sa.nu == g.code && sa.P.length == 2 && (await R('/state', undefined, b.tok)).nu == g.code && sa.nights.find(y => y.code == g.code).v.length == 1, JSON.stringify(sa).slice(0, 300));
await R('/night/end', { code: g.code }, a.tok); await R('/night/end', { code: live.code }, a.tok); const g2 = await R('/night', pl, a.tok); await R('/night/join', { code: g2.code }, b.tok); ok('annuleren wist de avond', (await R('/night/end', { code: g2.code }, a.tok)).weg && !(await R('/state', undefined, b.tok)).nights.some(y => y.code == g2.code));
// ranglijsten
const RK = (w, t, p = 'maand') => R(`/ranks?w=${w}&p=${p}`, undefined, t), van = (r, k, m) => r.L[k].find(y => y.id == m.me.id)?.n;
let rk = await RK('vrienden', a.tok); ok('niet meedoen is onzichtbaar', van(rk, 'dr', a) > 0 && van(rk, 'dr', b) === undefined && !(await RK('alle', a.tok)).L.dr.some(y => y.id == a.me.id));
await R('/ranks/join', { lb: 1 }, b.tok); rk = await RK('vrienden', a.tok); ok('vriend doet mee', van(rk, 'dr', b) > 0 && van(rk, 'av', b) >= 1); ok('alleen vrienden, niet publiek', !(await RK('alle', c.tok)).L.dr.some(y => y.id == b.me.id)); ok('niet-vriend ziet niets', van(await RK('vrienden', c.tok), 'dr', b) === undefined);
await R('/ranks/join', { lb: 2 }, c.tok); rk = await RK('alle', a.tok); const cn = van(rk, 'dr', c); ok('grens per avond en uur', cn > 5 && cn <= 30, cn); ok('geen gebruikersnaam of foto publiek', rk.L.dr.every(y => !('f' in y) && !('user' in y)));
await R('/sync', { since: 0, up: Array.from({ length: 40 }, (_, i) => e('n' + i, 6 * 1440 + i, { c: 'tequila', ic: 'shot', ml: 35, abv: 38 })) }, b.tok); ok('achteraf verzonnen telt niet', van(await RK('vrienden', b.tok), 'sh', b) === undefined);
await R('/sync', { since: 0, up: Array.from({ length: 9 }, (_, i) => e('s' + i, 0, { c: 'tequila', ic: 'shot', ml: 35, abv: 38, t: nu - 100 - i })) }, b.tok); const sh = van(await RK('vrienden', b.tok), 'sh', b); ok('shotjes begrensd', sh >= 3 && sh <= 6, sh);
await R('/ranks/join', { lb: 0 }, c.tok); ok('stoppen werkt direct', van(await RK('alle', a.tok), 'dr', c) === undefined);
// shotjeslijst van de server gelijk aan het assortiment
if (!process.env.API) { const fs = await import('node:fs'), w = {}; new Function('window', fs.readFileSync(new URL('../../docs/assortiment.js', import.meta.url), 'utf8').replace(/GROEPEN\[i\]/g, 'window.GROEPEN[i]'))(w); const l = fs.readFileSync(new URL('../src/index.js', import.meta.url), 'utf8').match(/SHOTS = '([^']+)'/)[1]; ok('shotjeslijst', l == w.ASSORTIMENT.filter(c => c.g == 'Shotjes').map(c => c.id).join(' ')) }
// bekenden van een avond
await R('/friend/no', { id: b.me.id }, a.tok); sa = await R('/state', undefined, a.tok); ok('bekende voorgesteld', sa.ken.some(y => y.id == b.me.id && y.van) && sa.ken.every(y => !('user' in y))); ok('vreemde niet op id', (await R('/friend', { id: c.me.id }, a.tok)).s == 404);
ok('bekende toevoegen', (await R('/friend', { id: b.me.id }, a.tok)).vriend === false && !(await R('/state', undefined, a.tok)).ken.some(y => y.id == b.me.id)); await R('/friend/yes', { id: a.me.id }, b.tok);
// hernoemen, plekken op de kaart, profielen en verwijderen (a en b zijn hier vrienden, c kent niemand)
{
  const gr = { lat: 52.35719, lon: 4.86412, naam: 'Park' }, g = await R('/night', { name: 'Kaart', day: dag }, a.tok), S = t => R('/state', undefined, t), K = t => R('/places', undefined, t), P = (id, t) => R('/person?id=' + id, undefined, t);
  ok('plek alleen host', (await R('/place', { code: g.code, ...gr }, b.tok)).s == 403); ok('plek onzin', (await R('/place', { code: g.code, lat: 'x', lon: 1 }, a.tok)).s == 400); await R('/place', { code: g.code, ...gr }, a.tok);
  ok('eigen plek', (await S(a.tok)).nights.find(y => y.code == g.code).p?.join() == '52.35719,4.86412,Park'); let o = (await S(b.tok)).open.find(y => y.code == g.code); ok('plek standaard verborgen', o && !o.p && !(await K(b.tok)).V.some(y => y.id == g.code));
  await R('/visible', { kz: 1 }, a.tok); o = (await S(b.tok)).open.find(y => y.code == g.code); ok('vriend ziet plek', o.p?.[2] == 'Park' && (await K(b.tok)).V.find(y => y.id == g.code)?.live === true); let kc = await K(c.tok); ok('vreemde niet', !kc.V.length && !kc.A.some(y => y.h.id == a.me.id));
  await R('/visible', { kz: 2 }, a.tok); ok('live niet openbaar', !(await K(c.tok)).A.some(y => y.h.id == a.me.id)); await R('/night/join', { code: g.code }, b.tok); await R('/night/end', { code: g.code }, a.tok);
  const pu = (await K(c.tok)).A.find(y => y.h.id == a.me.id); ok('openbaar afgerond', pu && pu.p.join() == '52.36,4.86,' && !JSON.stringify(pu).includes(g.code) && !('f' in pu.h), JSON.stringify(pu));
  ok('naam na afloop', (await R('/night/edit', { code: g.code, name: 'Nieuw' }, a.tok)).s == 200 && (await S(b.tok)).nights.find(y => y.code == g.code).name == 'Nieuw'); ok('naam alleen host', (await R('/night/edit', { code: g.code, name: 'Nee' }, b.tok)).s == 403);
  await R('/visible', { kz: 0, lb: 0, pz: 0 }, a.tok); ok('profiel vreemde', (await P(a.me.id, c.tok)).s == 404); let v = await P(a.me.id, b.tok); ok('profiel vriend zonder cijfers', v.vriend && v.user == A && !v.mag && !Object.keys(v.C).length && v.samen > 0, JSON.stringify(v));
  await R('/visible', { pz: 1, pw: 10 }, a.tok); v = await P(a.me.id, b.tok); ok('gekozen cijfers', v.mag && 'av' in v.C && v.C.vr == 1 && !('dr' in v.C) && !('top' in v.C), JSON.stringify(v)); ok('vreemde nog niet', (await P(a.me.id, c.tok)).s == 404);
  await R('/visible', { pz: 2, pw: 15 }, a.tok); v = await P(a.me.id, c.tok); ok('openbaar profiel', v.mag && 'dr' in v.C && v.user === null && v.f === null && v.sinds === null, JSON.stringify(v)); await R('/visible', { pz: 0 }, a.tok);
  await R('/place', { dag, lat: 51, lon: 4 }, c.tok); ok('eigen dag', (await R('/nights', undefined, c.tok)).L[dag]?.join() == '51,4,'); await R('/visible', { kz: 2 }, c.tok); ok('eigen dag op kaart, vandaag nog niet openbaar', !(await K(a.tok)).A.some(y => y.h.id == c.me.id)); await R('/place', { dag: dag - 3 * 864e5, lat: 51.123, lon: 4 }, c.tok); ok('eigen dag openbaar', (await K(a.tok)).A.find(y => y.h.id == c.me.id)?.p[0] == 51.12); await R('/place', { dag: dag - 3 * 864e5 }, c.tok); await R('/visible', { kz: 0 }, c.tok);
  await R('/place', { dag }, c.tok); ok('plek weg', !Object.keys((await R('/nights', undefined, c.tok)).L).length);
  ok('verwijderen alleen host', (await R('/night/delete', { code: g.code }, b.tok)).s == 403); await R('/night/delete', { code: g.code }, a.tok); ok('avond weg', !(await S(b.tok)).nights.some(y => y.code == g.code) && (await R('/night/see', { code: g.code }, a.tok)).s == 404);
}
// weigeren
await R('/friend', { user: A }, c.tok); await R('/friend/no', { id: c.me.id }, a.tok); await R('/friend/no', { id: a.me.id }, c.tok); await R('/friend', { user: A }, c.tok);
ok('geweigerd blijft geweigerd', !(await R('/state', undefined, a.tok)).F.van.length && (await R('/state', undefined, c.tok)).F.naar.length == 1);
await R('/friend/no', { id: b.me.id }, a.tok); ok('vriend verwijderd', !(await R('/state', undefined, b.tok)).F.ja.length);
// profiel, wachtwoord, herstel, verwijderen
ok('profiel', (await R('/profile', { nick: ' <i>An\u202ena</i> verylongnamehere', kl: 99 }, a.tok)).me.kl == 7);
ok('oud wachtwoord nodig', (await R('/password', { old: key(A, 'nee'), key: key(A, 'nieuw1234') }, a.tok)).s == 403);
const a2 = await R('/login', { user: A, key: key(A, 'geheim123') }), pw = await R('/password', { old: key(A, 'geheim123'), key: key(A, 'nieuw1234') }, a.tok);
ok('wachtwoord gewijzigd', pw.code && (await R('/state', undefined, a.tok)).s == 200 && (await R('/state', undefined, a2.tok)).s == 401);
ok('oude herstelcode vervalt', (await R('/reset', { user: A, code: a.code, key: key(A, 'x') })).s == 401);
const rs = await R('/reset', { user: A, code: pw.code.toLowerCase(), key: key(A, 'weer12345') }); ok('herstel', rs.tok && (await R('/state', undefined, a.tok)).s == 401 && (await R('/login', { user: A, key: key(A, 'weer12345') })).tok);
await R('/logout', {}, rs.tok); ok('uitloggen', (await R('/state', undefined, rs.tok)).s == 401);
let l; for (let i = 0; i < 10; i++) l = await R('/login', { user: B, key: key(B, 'raad' + i) }); ok('raden geblokkeerd', l.s == 429);
ok('verwijderen vraagt wachtwoord', (await R('/delete', { key: key(B, 'x') }, b.tok)).s == 403);
await R('/delete', { key: key(B, 'geheim123') }, b.tok); ok('account weg', (await R('/state', undefined, b.tok)).s == 401 && (await R('/friend', { user: B }, c.tok)).s == 404);
// testaccounts opruimen
for (const [u, w] of [[A, 'weer12345'], [C, 'geheim123']]) { const t = (await R('/login', { user: u, key: key(u, w) })).tok; ok('opruimen ' + u, (await R('/delete', { key: key(u, w) }, t)).s == 200) }
console.log(`${goed} goed, ${fout} fout`); process.exit(fout ? 1 : 0);
