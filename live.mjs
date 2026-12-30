/* Zet de server op Cloudflare en vult het adres in de app in.
   1. node live.mjs                              laat zien welk Cloudflare-account is ingelogd
   2. node live.mjs <github-naam> <account-id>   zet alles klaar op dat account (mag vaker) */
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
const S = new URL('server/', import.meta.url), toml = new URL('wrangler.toml', S), conf = new URL('docs/config.js', import.meta.url), html = new URL('docs/index.html', import.meta.url);
const [, , gh, acc] = process.argv;
const w = (args, input) => {
  const r = spawnSync('wrangler ' + args, { cwd: S, shell: true, encoding: 'utf8', input, env: { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false', ...(acc ? { CLOUDFLARE_ACCOUNT_ID: acc } : {}) } });
  if (r.status) { console.error(r.stdout, r.stderr); throw new Error('Mislukt: wrangler ' + args) } return r.stdout };
if (!gh) { console.log(w('whoami')); process.exit() }
if (!/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(gh) || !/^[0-9a-f]{32}$/.test(acc || '')) throw new Error('Gebruik: node live.mjs <github-naam> <account-id>');
if (!w('whoami').includes(acc)) throw new Error('Dit account hoort niet bij de huidige Cloudflare-login');
const zoek = () => JSON.parse(w('d1 list --json')).find(d => d.name == 'borrl');
let db = zoek(); if (!db) { w('d1 create borrl --location weur'); db = zoek() }
fs.writeFileSync(toml, fs.readFileSync(toml, 'utf8').replace(/database_id = ".*"/, `database_id = "${db.uuid}"`).replace(/ORIGINS = ".*"/, `ORIGINS = "https://${gh.toLowerCase()}.github.io"`));
w('d1 migrations apply borrl --remote');
const uit = w('deploy'), url = uit.match(/https:\/\/borrl-api\.[\w-]+\.workers\.dev/)?.[0];
if (!url) throw new Error('Geen adres gevonden:\n' + uit);
// het geheim één keer zetten: verandert het, dan kan niemand meer inloggen
if (!w('secret list').includes('PEPPER')) w('secret put PEPPER', randomBytes(32).toString('hex'));
fs.writeFileSync(conf, fs.readFileSync(conf, 'utf8').replace(/'https:\/\/borrl-api\.[^']*'/, `'${url}'`));
fs.writeFileSync(html, fs.readFileSync(html, 'utf8').replace(/connect-src [^;]*;/, `connect-src 'self' ${url} http://localhost:8787;`));
console.log('Server staat op', url, '\nDe app komt op', `https://${gh.toLowerCase()}.github.io/borrl/`);
