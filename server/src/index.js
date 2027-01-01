/* Borrl server: accounts, vrienden, avonden en opslag (Cloudflare Worker met D1).
   Het wachtwoord zelf komt hier nooit binnen. De app rekent het eerst om (PBKDF2, 600.000 rondes);
   de server bewaart daar een HMAC van met een eigen zout per account en het geheim PEPPER. */
const DAG = 864e5, MIN = 6e4, SESSIE = 90 * DAG;
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const rand = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
async function mac(env, s) {
  if (!env.PEPPER || env.PEPPER.length < 32) throw new Error('PEPPER ontbreekt');
  const k = await crypto.subtle.importKey('raw', enc.encode(env.PEPPER), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(s)));
}
const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1)); return d === 0 };
const pick = (abc, n) => { let s = ''; while (s.length < n) for (const x of crypto.getRandomValues(new Uint8Array(n * 2))) if (x < 256 - 256 % abc.length && s.length < n) s += abc[x % abc.length]; return s };

class Fout extends Error { constructor(status, msg) { super(msg); this.status = status } }
const nee = (status, msg) => { throw new Fout(status, msg) };

/* ---------- invoer controleren ---------- */
const naam = v => { v = String(v ?? '').trim().toLowerCase(); return /^[a-z0-9_.]{3,20}$/.test(v) ? v : nee(400, 'Een gebruikersnaam heeft 3 tot 20 letters, cijfers, punten of streepjes (_)') };
const sleutel = v => typeof v == 'string' && /^[0-9a-f]{64}$/.test(v) ? v : nee(400, 'Ongeldig wachtwoord');
const tekst = (v, max, leeg) => { v = String(v ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim(); return [...v].slice(0, max).join('') || leeg };
const getal = (v, min, max) => Number.isFinite(+v) ? Math.min(max, Math.max(min, +v)) : min;
const schoon = c => String(c ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

/* ---------- limieten ---------- */
async function limiet(env, k, max, duur, msg = 'Te veel pogingen. Probeer het later opnieuw.') {
  const nu = Date.now();
  const r = await env.DB.prepare(`INSERT INTO limits(k,n,until) VALUES(?1,1,?2) ON CONFLICT(k) DO UPDATE SET
    n=CASE WHEN until<?3 THEN 1 ELSE n+1 END, until=CASE WHEN until<?3 THEN ?2 ELSE until END RETURNING n`).bind(k, nu + duur, nu).first();
  if (r.n > max) nee(429, msg);
}
async function wie(env, req) { // herleid een IP-adres niet: alleen een code ervan bewaren, IPv6 per netwerk
  const ip = req.headers.get('CF-Connecting-IP') || 'lokaal';
  return (await mac(env, 'ip:' + (ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip))).slice(0, 24);
}

/* ---------- accounts ---------- */
const ik = u => ({ id: u.id, user: u.name, nick: u.nick, kl: u.kl, f: u.foto || null });
async function sessie(env, user) {
  const tok = rand(32);
  await env.DB.prepare('INSERT INTO sessions(hash,user,exp) VALUES(?,?,?)').bind(await sha(tok), user, Date.now() + SESSIE).run();
  return tok;
}
async function herstel(env) { const c = pick('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 16); return { toon: c.match(/.{4}/g).join('-'), hash: await mac(env, 'code:' + c) } }
const klopt = async (env, u, key) => same(await mac(env, (u?.salt || 'geen') + ':' + key), u?.hash || '0'.repeat(64)) && !!u;

const open = {
  async 'POST /register'(env, b, req) {
    const name = naam(b.user), key = sleutel(b.key);
    if (b.oud !== true) nee(400, 'Borrl is voor 18 jaar en ouder');
    await limiet(env, 'r:' + await wie(env, req), 20, 60 * MIN);
    const id = rand(9), salt = rand(16), c = await herstel(env);
    const r = await env.DB.prepare('INSERT INTO users(id,name,nick,kl,salt,hash,code,made) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(name) DO NOTHING')
      .bind(id, name, tekst(b.user, 20, name), Math.floor(Math.random() * 7), salt, await mac(env, salt + ':' + key), c.hash, Date.now()).run();
    if (!r.meta.changes) nee(409, 'Deze gebruikersnaam is al bezet');
    const u = await env.DB.prepare('SELECT * FROM users WHERE id=?').bind(id).first();
    return { tok: await sessie(env, id), me: ik(u), code: c.toon };
  },
  async 'POST /login'(env, b, req) {
    const name = naam(b.user), key = sleutel(b.key), ip = await wie(env, req), k = 'l:' + ip + ':' + name;
    await limiet(env, 'l:' + ip, 60, 15 * MIN); await limiet(env, k, 8, 15 * MIN); await limiet(env, 'lu:' + name, 60, 15 * MIN);
    const u = await env.DB.prepare('SELECT * FROM users WHERE name=?').bind(name).first();
    if (!await klopt(env, u, key)) nee(401, 'Gebruikersnaam of wachtwoord klopt niet');
    await env.DB.prepare('DELETE FROM limits WHERE k=?').bind(k).run();
    return { tok: await sessie(env, u.id), me: ik(u) };
  },
  async 'POST /reset'(env, b, req) {
    const name = naam(b.user), key = sleutel(b.key);
    await limiet(env, 'h:' + await wie(env, req), 10, 60 * MIN); await limiet(env, 'hu:' + name, 20, 60 * MIN);
    const u = await env.DB.prepare('SELECT * FROM users WHERE name=?').bind(name).first();
    if (!same(await mac(env, 'code:' + schoon(b.code)), u?.code || '0'.repeat(64))) nee(401, 'Gebruikersnaam of herstelcode klopt niet');
    const salt = rand(16), c = await herstel(env);
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET salt=?,hash=?,code=? WHERE id=?').bind(salt, await mac(env, salt + ':' + key), c.hash, u.id),
      env.DB.prepare('DELETE FROM sessions WHERE user=?').bind(u.id)]);
    return { tok: await sessie(env, u.id), me: ik(u), code: c.toon };
  },
};

/* ---------- avonden ---------- */
const VELD = 'c,n,ic,ml,abv,t';
async function mensen(env, n) {
  const einde = Math.min(n.day + DAG, n.ended || Infinity);
  const [m, e] = await env.DB.batch([
    env.DB.prepare('SELECT u.id,u.nick,u.kl,u.foto,m.gone FROM members m JOIN users u ON u.id=m.user WHERE m.code=? ORDER BY m.joined LIMIT 100').bind(n.code),
    env.DB.prepare(`SELECT e.user,${VELD.split(',').map(x => 'e.' + x)} FROM members m JOIN entries e ON e.user=m.user AND e.t>=?2 AND e.t<=min(?3,ifnull(m.gone,?3))
      WHERE m.code=?1 AND e.gone=0 ORDER BY e.t LIMIT 3000`).bind(n.code, n.day, einde)]);
  const P = m.results.map(x => ({ id: x.id, nick: x.nick, kl: x.kl, f: x.foto, weg: !!x.gone, l: [] })), o = Object.fromEntries(P.map(p => [p.id, p]));
  if (!gepland(n)) for (const x of e.results) o[x.user]?.l.push([x.c, x.n, x.ic, x.ml, x.abv, x.t]);
  return P;
}
const voorbij = n => !!n.ended || n.day + DAG < Date.now(), gepland = n => !n.ended && n.start > Date.now();
const toon = n => ({ code: n.code, name: n.name, host: n.host, day: n.day, t: n.made, end: voorbij(n), k: n.k, st: n.start || null, v: n.voorraad && !voorbij(n) ? JSON.parse(n.voorraad) : null });
/* wat er in huis is: drankje, aantal (0 = onbeperkt) en waarin */
const EENHEID = ['krat', 'sixpack', 'fles', 'blik', 'fust', 'stuk'];
const voorraad = l => { l = (Array.isArray(l) ? l : []).slice(0, 40).filter(x => x && typeof x == 'object').map(x => ({ c: tekst(x.c, 40, 'x'), n: tekst(x.n, 60, 'Drankje'), ic: typeof x.ic == 'string' && /^[a-z0-9]{1,12}$/.test(x.ic) ? x.ic : 'mix',
  ml: getal(x.ml, 0, 5000), abv: getal(x.abv, 0, 100), k: Math.floor(getal(x.k, 0, 999)), e: EENHEID.includes(x.e) ? x.e : 'stuk' })); return l.length ? JSON.stringify(l) : null };
/* begin van een geplande avond: hooguit een half jaar vooruit en binnen de dag van de avond */
function moment(b) {
  const nu = Date.now(), day = Math.floor(getal(b.day, 0, 1e15)), start = b.start ? Math.floor(getal(b.start, 0, 1e15)) : null;
  if (start && start > nu) { if (start > nu + 183 * DAG || day > start || day <= start - DAG) nee(400, 'Kies een datum binnen een half jaar'); return { day, start } }
  if (day > nu + 2 * 60 * MIN || day < nu - DAG) nee(400, 'De klok van je toestel klopt niet');
  return { day, start: null };
}
const plek = n => n.lat == null ? null : [n.lat, n.lon, n.plek || ''];
const lid = n => ({ ...toon(n), p: plek(n), f: n.foto || null, fv: n.foto_van || null }); // de foto is alleen voor deelnemers
const loopt = n => n && !n.ended && n.day + DAG > Date.now();
const vriend = (env, a, b) => env.DB.prepare("SELECT 1 FROM friends WHERE st='j' AND ((a=?1 AND b=?2) OR (a=?2 AND b=?1))").bind(a, b).first();
const verlaat = (env, me) => env.DB.prepare(`UPDATE members SET gone=?1 WHERE user=?2 AND gone IS NULL AND code IN
  (SELECT code FROM nights WHERE ended IS NULL AND day>?3 AND ifnull(start,0)<=?1)`).bind(Date.now(), me, Date.now() - DAG);

/* Ranglijsten. Om het eerlijk te houden telt niet alles mee: per uur en per avond zit er een grens op,
   en alleen wat binnen twee dagen is toegevoegd telt. Een avond loopt van ongeveer 6 tot 6 uur. */
const GRENS = { dr: [5, 15], sh: [3, 6], wa: [3, 8] }, PERIODE = { week: 7 * DAG, maand: 30 * DAG, alles: 1e13 };
const SHOTS = 'jager flugel tequila licor43 sambuca fireball dropshot apfelkorn limoncello baileys berenburg schrob tiamaria disaronno passoa safari pisang kahlua cointreau stroh b52 kamikaze shotje'.split(' ');
async function scores(env, per, id) {
  const nu = Date.now(), van = Math.max(0, nu - PERIODE[per]), D = '(t-18000000)/86400000';
  const wie = id ? `(SELECT id FROM users WHERE id=?3 OR lb>0 AND id IN (SELECT b FROM friends WHERE a=?3 AND st='j' UNION SELECT a FROM friends WHERE b=?3 AND st='j'))` : '(SELECT id FROM users WHERE lb=2)';
  const bind = q => env.DB.prepare(q).bind(...(id ? [van, nu, id] : [van, nu]));
  const [e, a, u] = await env.DB.batch([
    bind(`WITH x AS (SELECT user,${D} d,t/3600000 h,sum(abv>0.5) dr,sum(c IN (${SHOTS.map(x => `'${x}'`)}) OR ic='shot' AND abv>0.5 AND c GLOB 'e*[0-9]*' AND ml<=70) sh,sum(c='water') wa FROM entries
        WHERE user IN ${wie} AND gone=0 AND t>=?1 AND t<=?2 AND (made IS NULL OR t>made-172800000 AND t<=made+600000) GROUP BY user,d,h),
      y AS (SELECT user,d,${Object.entries(GRENS).map(([k, [h, d]]) => `min(${d},sum(min(${h},${k}))) ${k}`)} FROM x GROUP BY user,d)
      SELECT user,sum(dr) dr,sum(sh) sh,sum(wa) wa FROM y GROUP BY user`),
    // avond uit: samen met minstens één ander, en je hebt die avond iets toegevoegd
    bind(`SELECT m.user,count(DISTINCT (n.day-10800000)/86400000) av FROM members m JOIN nights n ON n.code=m.code WHERE m.user IN ${wie} AND n.day>=?1-86400000 AND ifnull(n.start,n.made)<=?2
      AND EXISTS(SELECT 1 FROM members z WHERE z.code=n.code AND z.user<>m.user) AND EXISTS(SELECT 1 FROM entries e WHERE e.user=m.user AND e.gone=0 AND e.t>=max(n.day,?1) AND e.t<=min(n.day+86400000,ifnull(n.ended,?2),ifnull(m.gone,?2))) GROUP BY m.user`),
    bind(`SELECT id,nick,kl,foto,?1+?2 z FROM users WHERE id IN ${wie}`)]);
  const N = Object.fromEntries(u.results.map(x => [x.id, x])), A = a.results, L = {};
  for (const [k, l] of [['dr', e.results], ['sh', e.results], ['av', A], ['wa', e.results]])
    L[k] = l.filter(x => x[k] > 0 && N[x.user]).map(x => ({ id: x.user, nick: N[x.user].nick, kl: N[x.user].kl, ...(id ? { f: N[x.user].foto } : {}), n: x[k] })).sort((p, q) => q.n - p.n || (p.nick < q.nick ? -1 : 1));
  return L;
}

/* een deelnemer mag een foto plaatsen; vervangen of weghalen kan wie hem plaatste of wie de avond startte */
async function magFoto(env, me, code) {
  const n = await env.DB.prepare('SELECT n.* FROM nights n JOIN members m ON m.code=n.code AND m.user=? WHERE n.code=?').bind(me.id, code).first();
  if (!n) nee(404, 'Deze avond is niet gevonden');
  if (n.foto && n.foto_van != me.id && n.host != me.id) nee(403, 'Alleen wie de foto plaatste of de avond startte kan hem veranderen');
  return n;
}

/* bij welke avond hoort iets: een gedeelde avond die jij startte, of je eigen avond op een dag */
async function vanMij(env, me, b) {
  if (b.code == null) return { code: null, dag: Math.floor(getal(b.dag, 0, 1e15)) };
  const n = await env.DB.prepare('SELECT * FROM nights WHERE code=? AND host=?').bind(schoon(b.code), me.id).first();
  if (!n) nee(403, 'Alleen wie de avond startte kan dit aanpassen');
  return { code: n.code, dag: null, n };
}
const weg = (env, c) => env.DB.batch(['fotos', 'plekken', 'members', 'nights'].map(t => env.DB.prepare(`DELETE FROM ${t} WHERE code=?`).bind(c)));
const ZICHT = { lb: 2, kz: 2, pz: 2, pw: 15 };

const mijn = {
  async 'POST /logout'(env, me, b, req, h) { await env.DB.prepare('DELETE FROM sessions WHERE hash=?').bind(h).run(); return {} },
  async 'POST /password'(env, me, b, req, h) {
    await limiet(env, 'p:' + me.id, 8, 15 * MIN);
    if (!await klopt(env, me, sleutel(b.old))) nee(403, 'Je huidige wachtwoord klopt niet');
    const salt = rand(16), c = await herstel(env);
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET salt=?,hash=?,code=? WHERE id=?').bind(salt, await mac(env, salt + ':' + sleutel(b.key)), c.hash, me.id),
      env.DB.prepare('DELETE FROM sessions WHERE user=? AND hash<>?').bind(me.id, h)]);
    return { code: c.toon };
  },
  async 'POST /delete'(env, me, b) {
    await limiet(env, 'p:' + me.id, 8, 15 * MIN);
    if (!await klopt(env, me, sleutel(b.key))) nee(403, 'Je wachtwoord klopt niet');
    const q = s => env.DB.prepare(s).bind(me.id);
    await env.DB.batch([env.DB.prepare('DELETE FROM members WHERE code IN (SELECT code FROM nights WHERE host=? AND ended IS NULL AND start>?)').bind(me.id, Date.now()), env.DB.prepare('DELETE FROM cache'), q('DELETE FROM plekken WHERE user=?'), q('DELETE FROM entries WHERE user=?'), q('UPDATE nights SET foto=NULL,foto_van=NULL WHERE foto_van=?'), q('DELETE FROM fotos WHERE user=?'), q('DELETE FROM friends WHERE a=?1 OR b=?1'),
      env.DB.prepare('UPDATE nights SET ended=? WHERE host=? AND ended IS NULL').bind(Date.now(), me.id),
      q('DELETE FROM members WHERE user=?'), env.DB.prepare('DELETE FROM nights WHERE code NOT IN (SELECT code FROM members)'), env.DB.prepare('DELETE FROM fotos WHERE code IS NOT NULL AND code NOT IN (SELECT code FROM nights)'), q('DELETE FROM sessions WHERE user=?'), q('DELETE FROM users WHERE id=?')]);
    return {};
  },
  async 'POST /profile'(env, me, b) {
    const nick = tekst(b.nick, 20, me.name), kl = Math.floor(getal(b.kl, 0, 7));
    await env.DB.prepare('UPDATE users SET nick=?,kl=? WHERE id=?').bind(nick, kl, me.id).run();
    return { me: { ...ik(me), nick, kl } };
  },

  /* logboek: stuur wat veranderd is, krijg terug wat andere toestellen veranderden */
  async 'POST /sync'(env, me, b) {
    const nu = Date.now(), since = Math.floor(getal(b.since, 0, 1e15)), up = Array.isArray(b.up) ? b.up.slice(0, 300) : [];
    const rij = up.filter(e => typeof e?.id == 'string' && /^[\w-]{1,40}$/.test(e.id)).map(e => ({
      id: e.id, c: tekst(e.c, 40, 'x'), n: tekst(e.n, 60, 'Drankje'), ic: typeof e.ic == 'string' && /^[a-z0-9]{1,12}$/.test(e.ic) ? e.ic : 'mix', ml: getal(e.ml, 0, 5000), abv: getal(e.abv, 0, 100),
      p: getal(e.p, 0, 1e4), t: Math.floor(getal(e.t, 0, nu + DAG)), u: Math.floor(getal(e.u, 0, nu + 5 * MIN)), gone: e.gone ? 1 : 0 }));
    let prefs = b.prefs && typeof b.prefs == 'object' ? JSON.stringify(b.prefs) : null;
    if (prefs?.length > 6e4) nee(413, 'Te veel eigen drankjes of spelers');
    if (rij.length) {
      const k = await env.DB.prepare('SELECT count(*) k FROM entries WHERE user=?').bind(me.id).first();
      if (k.k > 3e4) nee(413, 'Je logboek zit vol');
    }
    const q = [];
    if (rij.length || prefs) q.push(env.DB.prepare('UPDATE users SET rev=rev+1 WHERE id=?').bind(me.id));
    if (prefs) q.push(env.DB.prepare('UPDATE users SET prefs=?,prefs_rev=rev WHERE id=?').bind(prefs, me.id));
    const J = x => `json_extract(value,'$.${x}')`, K = 'id,c,n,ic,ml,abv,p,t,u,gone'.split(',');
    if (rij.length) q.push(env.DB.prepare(`INSERT INTO entries(user,${K},rev,made) SELECT ?1,${K.map(J)},(SELECT rev FROM users WHERE id=?1),CAST(?3 AS INTEGER) FROM json_each(?2) WHERE true
      ON CONFLICT(user,id) DO UPDATE SET ${K.slice(1).map(k => `${k}=excluded.${k}`)},rev=excluded.rev WHERE excluded.u>=entries.u AND entries.gone=0`).bind(me.id, JSON.stringify(rij), nu));
    q.push(env.DB.prepare('SELECT rev,prefs,prefs_rev FROM users WHERE id=?').bind(me.id),
      env.DB.prepare(`SELECT ${K},rev FROM entries WHERE user=? AND rev>? ORDER BY rev LIMIT 3000`).bind(me.id, since));
    const r = await env.DB.batch(q), l = r.at(-1).results, u = r.at(-2).results[0], meer = l.length == 3000;
    return { rev: meer ? l.at(-1).rev - 1 : u.rev, meer, entries: l.map(({ rev, ...e }) => e), prefs: u.prefs && u.prefs_rev > since ? JSON.parse(u.prefs) : null };
  },

  /* vrienden en avonden in één keer */
  async 'GET /state'(env, me) {
    const nu = Date.now(), [f, n, o, w] = await env.DB.batch([
      env.DB.prepare(`SELECT f.a,f.st,u.id,u.name,u.nick,u.kl,u.foto FROM friends f JOIN users u ON u.id=CASE WHEN f.a=?1 THEN f.b ELSE f.a END WHERE f.a=?1 OR f.b=?1 ORDER BY u.nick COLLATE NOCASE LIMIT 1000`).bind(me.id),
      env.DB.prepare('SELECT n.*,m.gone g,p.lat,p.lon,p.naam plek FROM members m JOIN nights n ON n.code=m.code LEFT JOIN plekken p ON p.code=n.code WHERE m.user=? ORDER BY ifnull(n.start,n.made) DESC LIMIT 60').bind(me.id),
      env.DB.prepare(`SELECT n.*,p.lat,p.lon,p.naam plek,(SELECT count(*) FROM members WHERE code=n.code AND gone IS NULL) k FROM nights n LEFT JOIN plekken p ON p.code=n.code AND EXISTS(SELECT 1 FROM users WHERE id=n.host AND kz>0)
        WHERE n.ended IS NULL AND n.day>?2 AND n.host IN (SELECT b FROM friends WHERE a=?1 AND st='j' UNION SELECT a FROM friends WHERE b=?1 AND st='j') ORDER BY ifnull(n.start,n.made) DESC LIMIT 50`).bind(me.id, nu - DAG),
      // mensen met wie je op een avond was en die nog geen vriend zijn
      env.DB.prepare(`SELECT u.id,u.nick,u.kl,u.foto f,n.name van,max(n.day) FROM members m JOIN members x ON x.code=m.code AND x.user<>m.user JOIN nights n ON n.code=m.code JOIN users u ON u.id=x.user
        WHERE m.user=?1 AND n.day>?2 AND ifnull(n.start,0)<=?3 AND NOT EXISTS(SELECT 1 FROM friends WHERE a=?1 AND b=x.user) AND NOT EXISTS(SELECT 1 FROM friends WHERE b=?1 AND a=x.user) GROUP BY u.id ORDER BY max(n.day) DESC LIMIT 8`).bind(me.id, nu - 60 * DAG, nu)]);
    const F = { ja: [], van: [], naar: [] };
    for (const x of f.results) if (x.st == 'j') F.ja.push(ik(x)); else if (x.a == me.id) { if (x.st != 'x') F.naar.push({ ...ik(x), f: null }) } else if (x.st == 'w') F.van.push(ik(x));
    const a = n.results.find(x => !x.g && loopt(x) && !gepland(x)), mijne = new Set(n.results.filter(x => !x.g).map(x => x.code));
    return { me: { ...ik(me), lb: me.lb, kz: me.kz, pz: me.pz, pw: me.pw }, F, ken: w.results.map(({ id, nick, kl, f, van }) => ({ id, nick, kl, f, van })), nu: a?.code || null, nights: n.results.filter(x => !(x.g && gepland(x))).map(lid), open: o.results.filter(x => x.code != a?.code && !(gepland(x) && mijne.has(x.code))).map(x => ({ ...toon(x), p: plek(x) })), P: a ? await mensen(env, a) : [] };
  },
  async 'POST /friend'(env, me, b) {
    await limiet(env, 'f:' + me.id, 40, 60 * MIN);
    const u = b.id != null // iemand van een avond waar jullie allebei bij waren
      ? await env.DB.prepare('SELECT u.* FROM users u WHERE u.id=?1 AND EXISTS(SELECT 1 FROM members x JOIN members y ON y.code=x.code WHERE x.user=?2 AND y.user=?1)').bind(String(b.id), me.id).first()
      : await env.DB.prepare('SELECT * FROM users WHERE name=?').bind(naam(String(b.user ?? '').trim().replace(/^@/, ''))).first();
    if (!u) nee(404, 'Er is niemand met deze gebruikersnaam');
    if (u.id == me.id) nee(400, 'Dit is je eigen gebruikersnaam');
    const terug = await env.DB.prepare('UPDATE friends SET st=\'j\' WHERE a=? AND b=?').bind(u.id, me.id).run();
    if (terug.meta.changes) return { vriend: true, nick: u.nick };
    await env.DB.prepare(`INSERT INTO friends(a,b,st,made) VALUES(?,?,'w',?) ON CONFLICT(a,b) DO UPDATE SET st=CASE st WHEN 'x' THEN 'n' ELSE st END`).bind(me.id, u.id, Date.now()).run();
    return { vriend: !!await vriend(env, me.id, u.id), nick: u.nick };
  },
  async 'POST /friend/yes'(env, me, b) {
    const r = await env.DB.prepare("UPDATE friends SET st='j' WHERE a=? AND b=? AND st='w'").bind(String(b.id), me.id).run();
    if (!r.meta.changes) nee(404, 'Dit verzoek bestaat niet meer'); return {};
  },
  async 'POST /friend/no'(env, me, b) { // verzoek weigeren, eigen verzoek intrekken of vriend verwijderen
    const x = String(b.id);
    await env.DB.batch([
      env.DB.prepare("UPDATE friends SET st='n' WHERE a=? AND b=? AND st='w'").bind(x, me.id),
      env.DB.prepare("UPDATE friends SET st='x' WHERE a=? AND b=? AND st='n'").bind(me.id, x),
      env.DB.prepare("DELETE FROM friends WHERE a=? AND b=? AND st='w'").bind(me.id, x),
      env.DB.prepare("DELETE FROM friends WHERE st='j' AND ((a=?1 AND b=?2) OR (a=?2 AND b=?1))").bind(me.id, x)]);
    return {};
  },
  async 'POST /night'(env, me, b) {
    await limiet(env, 'n:' + me.id, 20, DAG);
    const nu = Date.now(), { day, start } = moment(b), code = pick('ABCDEFGHJKLMNPRSTUVWXYZ', 6);
    if (start && (await env.DB.prepare('SELECT count(*) k FROM nights WHERE host=? AND ended IS NULL AND start>?').bind(me.id, nu).first()).k >= 10) nee(409, 'Je kunt hooguit 10 avonden tegelijk plannen');
    await env.DB.batch([...(start ? [] : [verlaat(env, me.id)]),
      env.DB.prepare('INSERT INTO nights(code,name,host,day,made,start,voorraad) VALUES(?,?,?,?,?,?,?)').bind(code, tekst(b.name, 30, 'Onze avond'), me.id, day, nu, start, voorraad(b.v)),
      env.DB.prepare('INSERT INTO members(code,user,joined) VALUES(?,?,?)').bind(code, me.id, nu)]);
    return { code };
  },
  async 'POST /night/edit'(env, me, b) { // naam, tijd en wat er in huis is; alleen wie de avond maakte
    await limiet(env, 'ne:' + me.id, 120, 60 * MIN);
    const n = await env.DB.prepare('SELECT * FROM nights WHERE code=? AND host=?').bind(schoon(b.code), me.id).first();
    if (!n) nee(403, 'Alleen wie de avond startte kan dit aanpassen');
    if (!loopt(n)) { await env.DB.prepare('UPDATE nights SET name=? WHERE code=?').bind(tekst(b.name, 30, n.name), n.code).run(); return {} } // na afloop alleen de naam
    const plan = gepland(n), m = plan && b.day != null ? moment(b) : { day: n.day, start: n.start }, nu = Date.now();
    // eerder begonnen dan gepland: dan is dit vanaf nu je avond
    await env.DB.batch([...(plan && !m.start ? [verlaat(env, me.id)] : []),
      env.DB.prepare('UPDATE nights SET name=?,day=?,start=?,voorraad=? WHERE code=?').bind(tekst(b.name, 30, n.name), m.day, plan && !m.start ? nu : m.start, b.v === undefined ? n.voorraad : voorraad(b.v), n.code)]);
    return {};
  },
  async 'POST /night/find'(env, me, b) { // eerst laten zien welke avond het is
    await limiet(env, 'j:' + me.id, 30, 15 * MIN);
    const n = await env.DB.prepare('SELECT * FROM nights WHERE code=?').bind(schoon(b.code)).first();
    if (!loopt(n)) nee(404, 'Er is geen lopende avond met deze code');
    return { n: toon(n) };
  },
  async 'POST /night/join'(env, me, b) {
    await limiet(env, 'j:' + me.id, 30, 15 * MIN);
    const code = schoon(b.code), n = await env.DB.prepare('SELECT n.*,(SELECT count(*) FROM members WHERE code=n.code) k FROM nights n WHERE code=?').bind(code).first();
    if (!loopt(n)) nee(404, 'Deze avond is al afgelopen');
    if (n.k >= 100) nee(409, 'Deze avond zit vol');
    await env.DB.batch([...(gepland(n) ? [] : [verlaat(env, me.id)]),
      env.DB.prepare('INSERT INTO members(code,user,joined) VALUES(?,?,?) ON CONFLICT(code,user) DO UPDATE SET gone=NULL').bind(code, me.id, Date.now())]);
    return {};
  },
  async 'POST /night/leave'(env, me, b) {
    if (b.code == null) await verlaat(env, me.id).run(); // de avond die nu bezig is
    else await env.DB.prepare('DELETE FROM members WHERE user=?1 AND code=?2 AND code IN (SELECT code FROM nights WHERE host<>?1 AND ended IS NULL AND start>?3)').bind(me.id, schoon(b.code), Date.now()).run();
    return {};
  },
  async 'POST /night/end'(env, me, b) {
    const c = schoon(b.code), n = await env.DB.prepare('SELECT * FROM nights WHERE code=? AND host=?').bind(c, me.id).first();
    if (n && gepland(n)) { // nog niet begonnen: de hele avond gaat weg
await weg(env, c); return { weg: true };
    }
    const r = await env.DB.prepare('UPDATE nights SET ended=? WHERE code=? AND host=? AND ended IS NULL').bind(Date.now(), schoon(b.code), me.id).run();
    if (!r.meta.changes) nee(403, 'Alleen wie de avond startte kan hem beëindigen'); return {};
  },
  async 'POST /night/delete'(env, me, b) { // weg voor iedereen; ieders drankjes blijven in het eigen logboek
    const { n } = await vanMij(env, me, { code: String(b.code ?? '') });
    await weg(env, n.code); return {};
  },
  async 'POST /place'(env, me, b) { // zonder lat gaat de plek weg
    await limiet(env, 'pl:' + me.id, 120, 60 * MIN);
    const { code, dag } = await vanMij(env, me, b), q = [code ? env.DB.prepare('DELETE FROM plekken WHERE code=?').bind(code) : env.DB.prepare('DELETE FROM plekken WHERE user=? AND dag=?').bind(me.id, dag)];
    if (b.lat != null) {
      if (!Number.isFinite(b.lat) || !Number.isFinite(b.lon) || Math.abs(b.lat) > 85 || Math.abs(b.lon) > 180) nee(400, 'Deze plek klopt niet');
      if (!code && (await env.DB.prepare('SELECT count(*) k FROM plekken WHERE user=?').bind(me.id).first()).k >= 2000) nee(413, 'Je hebt het maximum aantal plekken bereikt');
      q.push(env.DB.prepare('INSERT INTO plekken(user,code,dag,lat,lon,naam) VALUES(?,?,?,?,?,?)').bind(me.id, code, dag, +b.lat.toFixed(5), +b.lon.toFixed(5), tekst(b.naam, 60, null)));
    }
    await env.DB.batch(q); return {};
  },
  /* avonden op de kaart. Vrienden zien de echte plek. Iedereen ziet alleen afgelopen avonden,
     afgerond op ongeveer een kilometer en zonder naam van de plek. */
  async 'GET /places'(env, me) {
    const nu = Date.now(), V = "(SELECT b FROM friends WHERE a=?1 AND st='j' UNION SELECT a FROM friends WHERE b=?1 AND st='j')",
      q = (w, d) => env.DB.prepare(`SELECT p.rowid r,n.code,n.name,ifnull(n.day,p.dag) day,n.ended,p.lat,p.lon,p.naam,u.id,u.nick,u.kl,u.foto FROM plekken p LEFT JOIN nights n ON n.code=p.code JOIN users u ON u.id=p.user
        WHERE ${w} AND ifnull(n.day,p.dag)>?2 AND ifnull(n.start,0)<=?3 AND NOT EXISTS(SELECT 1 FROM members WHERE code=n.code AND user=?1) ORDER BY ifnull(n.day,p.dag) DESC LIMIT 300`).bind(me.id, nu - d * DAG, nu);
    await limiet(env, 'ka:' + me.id, 200, 60 * MIN);
    const [v, a] = await env.DB.batch([q(`u.kz>0 AND u.id IN ${V}`, 366), q(`u.kz=2 AND u.id<>?1 AND u.id NOT IN ${V} AND (n.ended IS NOT NULL OR ifnull(n.day,p.dag)<?3-${DAG})`, 90)]);
    return { V: v.results.map(x => ({ id: x.code || 'd' + x.r, naam: x.name, dag: x.day, live: !!x.code && !voorbij(x), p: [x.lat, x.lon, x.naam || ''], h: { id: x.id, nick: x.nick, kl: x.kl, f: x.foto } })),
      A: a.results.map((x, i) => ({ id: 'a' + i, naam: x.name, dag: x.day, p: [+x.lat.toFixed(2), +x.lon.toFixed(2), ''], h: { id: x.id, nick: x.nick, kl: x.kl } })) };
  },
  async 'POST /visible'(env, me, b) {
    const k = Object.keys(ZICHT).filter(x => b[x] != null); if (!k.length) nee(400, 'Niets om op te slaan');
    await env.DB.batch([env.DB.prepare(`UPDATE users SET ${k.map(x => x + '=?').join()} WHERE id=?`).bind(...k.map(x => Math.floor(getal(b[x], 0, ZICHT[x]))), me.id), ...(k.includes('lb') ? [env.DB.prepare('DELETE FROM cache')] : [])]);
    return {};
  },
  /* profiel van iemand. Cijfers alleen als diegene dat aan heeft gezet */
  async 'GET /person'(env, me, b, req) {
    await limiet(env, 'pe:' + me.id, 300, 60 * MIN);
    const nu = Date.now(), id = new URL(req.url).searchParams.get('id') || '', zelf = id == me.id, [u, v, w, s] = (await env.DB.batch([
      env.DB.prepare('SELECT * FROM users WHERE id=?').bind(id),
      env.DB.prepare("SELECT a,st FROM friends WHERE a=?1 AND b=?2 OR a=?2 AND b=?1").bind(me.id, id),
      env.DB.prepare("SELECT count(*) k FROM friends WHERE st='j' AND (a=?1 OR b=?1)").bind(id),
      env.DB.prepare('SELECT count(DISTINCT n.code) k FROM members x JOIN members y ON y.code=x.code JOIN nights n ON n.code=x.code WHERE x.user=?1 AND y.user=?2 AND ifnull(n.start,0)<=?3').bind(me.id, id, nu)])).map(r => r.results);
    const p = u[0], vr = v.some(x => x.st == 'j'), ken = zelf || vr || s[0].k > 0 || v.some(x => x.a == id && x.st == 'w');
    if (!p || !ken && p.pz != 2 && p.lb != 2 && p.kz != 2) nee(404, 'Dit profiel is niet te zien');
    const mag = zelf || p.pz == 2 || p.pz == 1 && vr, C = {};
    if (mag) {
      const [d, a, f] = (await env.DB.batch([
        env.DB.prepare('SELECT count(*) k FROM entries WHERE user=? AND gone=0 AND abv>0.5 AND t>? AND t<=?').bind(id, nu - 30 * DAG, nu),
        env.DB.prepare(`SELECT count(DISTINCT (n.day-10800000)/86400000) k FROM members m JOIN nights n ON n.code=m.code WHERE m.user=? AND ifnull(n.start,0)<=? AND EXISTS(SELECT 1 FROM members z WHERE z.code=n.code AND z.user<>m.user)`).bind(id, nu),
        env.DB.prepare("SELECT c,n,ic,ml,abv,count(*) k FROM entries WHERE user=? AND gone=0 AND c<>'water' AND t>? GROUP BY c,n ORDER BY k DESC,n LIMIT 1").bind(id, nu - 90 * DAG)])).map(r => r.results);
      if (p.pw & 1) C.dr = d[0].k; if (p.pw & 2) C.av = a[0].k; if (p.pw & 4 && f[0]) { const { k, ...x } = f[0]; C.top = x } if (p.pw & 8) C.vr = w[0].k;
    }
    return { id: p.id, nick: p.nick, kl: p.kl, f: ken ? p.foto : null, user: zelf || vr || v.some(x => x.a == id && x.st == 'w') ? p.name : null, sinds: ken ? p.made : null, vriend: vr, gevraagd: v.some(x => x.a == me.id && x.st != 'j'), kan: s[0].k > 0, samen: zelf ? 0 : s[0].k, mag, C };
  },
  async 'POST /night/see'(env, me, b) { // een eerdere avond terugkijken
    const n = await env.DB.prepare('SELECT n.*,p.lat,p.lon,p.naam plek FROM nights n JOIN members m ON m.code=n.code AND m.user=? LEFT JOIN plekken p ON p.code=n.code WHERE n.code=?').bind(me.id, schoon(b.code)).first();
    if (!n) nee(404, 'Deze avond is niet gevonden');
    return { n: lid(n), P: await mensen(env, n) };
  },
  /* per afgelopen avond wat er gedronken is, plus de foto's van je eigen avonden */
  async 'GET /nights'(env, me) {
    const nu = Date.now(), W = `WITH a AS (SELECT n.code,n.day,min(n.day+${DAG},ifnull(n.ended,n.day+${DAG})) z FROM members m JOIN nights n ON n.code=m.code
      WHERE m.user=?1 AND (n.ended IS NOT NULL OR n.day<?2) ORDER BY n.made DESC LIMIT 60)`;
    const [d, m, f, l] = await env.DB.batch([
      env.DB.prepare(`${W} SELECT a.code,e.c,e.n,e.ic,max(e.abv) abv,count(*) k,sum(e.user=?1) ik,e.ml FROM a JOIN members m ON m.code=a.code JOIN entries e ON e.user=m.user AND e.t>=a.day AND e.t<=min(a.z,ifnull(m.gone,a.z))
        WHERE e.gone=0 GROUP BY a.code,e.c,e.n,e.ic,e.ml ORDER BY k DESC LIMIT 2000`).bind(me.id, nu - DAG),
      env.DB.prepare(`${W} SELECT a.code,u.id,u.nick,u.kl,u.foto f FROM a JOIN members m ON m.code=a.code JOIN users u ON u.id=m.user ORDER BY m.joined LIMIT 2000`).bind(me.id, nu - DAG),
      env.DB.prepare('SELECT dag,id FROM fotos WHERE user=? AND dag IS NOT NULL').bind(me.id),
      env.DB.prepare('SELECT dag,lat,lon,naam plek FROM plekken WHERE user=? AND dag IS NOT NULL').bind(me.id)]);
    const S = {}, van = c => S[c] ??= { d: [], m: [] };
    for (const x of m.results) van(x.code).m.push([x.id, x.nick, x.kl, x.f]);
    for (const x of d.results) van(x.code).d.push([x.c, x.n, x.ic, x.abv, x.k, x.ik, x.ml]);
    return { S, D: Object.fromEntries(f.results.map(x => [x.dag, x.id])), L: Object.fromEntries(l.results.map(x => [x.dag, plek(x)])) };
  },

  /* ranglijsten */
  async 'POST /ranks/join'(env, me, b) {
    const lb = Math.floor(getal(b.lb, 0, 2));
    await env.DB.batch([env.DB.prepare('UPDATE users SET lb=? WHERE id=?').bind(lb, me.id), env.DB.prepare('DELETE FROM cache')]);
    return { lb };
  },
  async 'GET /ranks'(env, me, b, req) {
    const q = new URL(req.url).searchParams, per = PERIODE[q.get('p')] ? q.get('p') : 'maand', nu = Date.now();
    await limiet(env, 'rk:' + me.id, 200, 60 * MIN);
    if (q.get('w') != 'alle') return { L: await scores(env, per, me.id), lb: me.lb };
    // de lijst van iedereen wordt hooguit eens per 10 minuten opnieuw geteld
    let c = await env.DB.prepare('SELECT v,t FROM cache WHERE k=?').bind('r:' + per).first(), L = c && c.t > nu - 10 * MIN ? JSON.parse(c.v) : null;
    if (!L) { L = await scores(env, per); await env.DB.prepare('INSERT INTO cache(k,v,t) VALUES(?1,?2,?3) ON CONFLICT(k) DO UPDATE SET v=?2,t=?3').bind('r:' + per, JSON.stringify(L), nu).run() }
    const uit = {};
    for (const k in L) uit[k] = L[k].filter((x, i) => i < 50 || x.id == me.id);
    return { L: uit, lb: me.lb };
  },

  /* foto's: de app verkleint ze en haalt locatiegegevens eruit; hier komen alleen JPEG's binnen */
  async 'POST /photo'(env, me, b) {
    await limiet(env, 'fo:' + me.id, 40, 60 * MIN, 'Je hebt veel foto\'s geplaatst. Probeer het later opnieuw.');
    const d = b.d, avond = b.code != null, dag = b.dag != null ? Math.floor(getal(b.dag, 0, 1e15)) : null;
    if (typeof d != 'string' || !d.startsWith('/9j/') || d.length % 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(d)) nee(400, 'Deze foto kan niet gebruikt worden');
    if (d.length > (avond || dag != null ? 46e4 : 9e4)) nee(413, 'Deze foto is te groot');
    const id = rand(16), nu = Date.now(), code = avond ? schoon(b.code) : null, zet = env.DB.prepare('INSERT INTO fotos(id,user,code,dag,d,made) VALUES(?,?,?,?,?,?)').bind(id, me.id, code, avond ? null : dag, d, nu);
    if (avond) {
      const n = await magFoto(env, me, code);
      await env.DB.batch([env.DB.prepare('DELETE FROM fotos WHERE code=?').bind(n.code), zet, env.DB.prepare('UPDATE nights SET foto=?,foto_van=? WHERE code=?').bind(id, me.id, n.code)]);
    } else if (dag != null) {
      const k = await env.DB.prepare('SELECT count(*) k FROM fotos WHERE user=? AND dag IS NOT NULL').bind(me.id).first();
      if (k.k >= 200) nee(413, 'Je hebt het maximum van 200 foto\'s bereikt');
      await env.DB.batch([env.DB.prepare('DELETE FROM fotos WHERE user=? AND dag=?').bind(me.id, dag), zet]);
    } else await env.DB.batch([env.DB.prepare('DELETE FROM fotos WHERE user=? AND code IS NULL AND dag IS NULL').bind(me.id), zet, env.DB.prepare('UPDATE users SET foto=? WHERE id=?').bind(id, me.id)]);
    return { id };
  },
  async 'POST /photo/no'(env, me, b) {
    if (b.code != null) { const n = await magFoto(env, me, schoon(b.code)); await env.DB.batch([env.DB.prepare('DELETE FROM fotos WHERE code=?').bind(n.code), env.DB.prepare('UPDATE nights SET foto=NULL,foto_van=NULL WHERE code=?').bind(n.code)]) }
    else if (b.dag != null) await env.DB.prepare('DELETE FROM fotos WHERE user=? AND dag=?').bind(me.id, Math.floor(getal(b.dag, 0, 1e15))).run();
    else await env.DB.batch([env.DB.prepare('DELETE FROM fotos WHERE user=? AND code IS NULL AND dag IS NULL').bind(me.id), env.DB.prepare('UPDATE users SET foto=NULL WHERE id=?').bind(me.id)]);
    return {};
  },
  async 'GET /photo'(env, me, b, req) { // alleen voor jezelf, vrienden en mensen van dezelfde avond
    const id = new URL(req.url).searchParams.get('id') || '';
    const f = await env.DB.prepare(`SELECT d FROM fotos f WHERE id=?1 AND (user=?2
      OR code IS NOT NULL AND EXISTS(SELECT 1 FROM members WHERE code=f.code AND user=?2)
      OR code IS NULL AND dag IS NULL AND (EXISTS(SELECT 1 FROM friends WHERE a=f.user AND b=?2 AND st IN ('w','j')) OR EXISTS(SELECT 1 FROM friends WHERE a=?2 AND b=f.user AND st='j')
        OR EXISTS(SELECT 1 FROM members x JOIN members y ON y.code=x.code WHERE x.user=?2 AND y.user=f.user)))`).bind(id, me.id).first();
    if (!f) nee(404, 'Deze foto is er niet meer');
    return { d: f.d };
  },
};

async function lees(req) {
  if (req.method != 'POST') return {};
  if (+req.headers.get('Content-Length') > 5e5) nee(413, 'Te groot');
  const s = await req.text(); if (s.length > 5e5) nee(413, 'Te groot');
  try { const b = JSON.parse(s || '{}'); return b && typeof b == 'object' && !Array.isArray(b) ? b : {} } catch { nee(400, 'Ongeldige aanvraag') }
}

export default {
  async fetch(req, env) {
    const o = req.headers.get('Origin'), ok = o && env.ORIGINS.split(',').map(x => x.trim()).includes(o);
    const H = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin', ...(ok ? { 'Access-Control-Allow-Origin': o } : {}) };
    if (req.method == 'OPTIONS') return new Response(null, { status: 204, headers: { ...H, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400' } });
    const uit = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: H });
    try {
      if (o && !ok) nee(403, 'Niet toegestaan');
      const r = req.method + ' ' + new URL(req.url).pathname;
      if (r == 'GET /') return uit({ borrl: 'ok' });
      if (Object.hasOwn(open, r)) return uit(await open[r](env, await lees(req), req));
      if (!Object.hasOwn(mijn, r)) nee(404, 'Bestaat niet');
      const tok = (req.headers.get('Authorization') || '').match(/^Bearer ([0-9a-f]{64})$/)?.[1];
      if (!tok) nee(401, 'Log opnieuw in');
      const h = await sha(tok), nu = Date.now();
      const me = await env.DB.prepare('SELECT u.*,s.exp FROM sessions s JOIN users u ON u.id=s.user WHERE s.hash=? AND s.exp>?').bind(h, nu).first();
      if (!me) nee(401, 'Log opnieuw in');
      if (me.exp < nu + SESSIE - 7 * DAG) await env.DB.prepare('UPDATE sessions SET exp=? WHERE hash=?').bind(nu + SESSIE, h).run();
      return uit(await mijn[r](env, me, await lees(req), req, h));
    } catch (e) {
      if (e instanceof Fout) return uit({ fout: e.message }, e.status);
      console.error(e); return uit({ fout: 'Er ging iets mis op de server' }, 500);
    }
  },
  async scheduled(ev, env) { // dagelijks opruimen
    const nu = Date.now();
    await env.DB.batch([env.DB.prepare('DELETE FROM limits WHERE until<?').bind(nu), env.DB.prepare('DELETE FROM sessions WHERE exp<?').bind(nu), env.DB.prepare('DELETE FROM cache WHERE t<?').bind(nu - DAG)]);
  },
};
