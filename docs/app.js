{
const $=i=>document.getElementById(i), H=36e5;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const nf=(n,d=1)=>n.toLocaleString('nl-NL',{maximumFractionDigits:d});
const eur=n=>n.toLocaleString('nl-NL',{style:'currency',currency:'EUR'});
const pad=n=>String(n).padStart(2,'0');
const hm=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cap=s=>s[0].toUpperCase()+s.slice(1);
const dr=n=>n==1?'1 drankje':n+' drankjes';

/* ---------- tekeningen (voor drankjes zonder foto) ---------- */
const V=(b,x='0 0 48 48')=>`<svg class="ph" viewBox="${x}" aria-hidden="true">${b}</svg>`;
const ICO={
bier:'<path d="M13 6h22l-3 37H16z" fill="#fff"/><path d="M14 15h20l-2 26H16z" fill="#f2a516"/><path d="M27 15h7l-2 26h-6z" fill="#d98406"/><path d="M12 8q2-5 7-3 5-4 9 0 7-2 8 4 0 6-4 6-3 4-7 1-5 3-8-1-6 1-5-7z" fill="#fff" stroke="#f0c4a0"/>',
fles:'<path d="M20 3h8v11q6 4 6 11v18q0 3-3 3H17q-3 0-3-3V25q0-7 6-11z" fill="#7a3b12"/><path d="M27 14q7 4 7 11v18q0 3-3 3h-3z" fill="#5a2809"/><path d="M14 27h20v11H14z" fill="#fff"/><path d="M18 30h12v5H18z" fill="#d42a1a"/><path d="M19 2h10v5H19z" fill="#f4c23c"/>',
rood:'<path d="M12 4h24q3 20-10 23v13h8v4H14v-4h8V27Q9 24 12 4z" fill="#fff"/><path d="M13 13h22q-1 12-11 12T13 13z" fill="#9b1130"/><path d="M27 13h8q-1 10-9 12 3-5 1-12z" fill="#6f0a20"/>',
wit:'<path d="M14 4h20q4 20-8 23v13h8v4H14v-4h8V27Q10 24 14 4z" fill="#fff"/><path d="M14 13h20q0 12-10 12T14 13z" fill="#f3dc7a"/><path d="M27 13h7q0 10-8 12 3-5 1-12z" fill="#dfbf4c"/>',
rose:'<path d="M14 4h20q4 20-8 23v13h8v4H14v-4h8V27Q10 24 14 4z" fill="#fff"/><path d="M14 13h20q0 12-10 12T14 13z" fill="#ff8f9f"/><path d="M27 13h7q0 10-8 12 3-5 1-12z" fill="#ec6a80"/>',
bub:'<path d="M18 3h12q3 24-4 27v11h6v3H16v-3h6V30q-7-3-4-27z" fill="#fff"/><path d="M18 11h12q1 17-6 17t-6-17z" fill="#f5cf66"/><g fill="#fff"><circle cx="23" cy="22" r="1.4"/><circle cx="26" cy="17" r="1.4"/><circle cx="22" cy="14" r="1.2"/></g>',
shot:'<path d="M12 13h24l-4 31H16z" fill="#fff"/><path d="M14 20h20l-2 18H16z" fill="#c8641a"/><path d="M27 20h7l-2 18h-6z" fill="#a04807"/>',
mix:'<path d="M12 9h24l-2 36H14z" fill="#fff"/><path d="M13 16h22l-2 27H15z" fill="#ff7a5c"/><path d="M27 16h8l-2 27h-6z" fill="#e25839"/><path d="M17 20l8-2 2 8-8 2zM23 30l8-1 1 8-8 1z" fill="#ffd9cf"/><path d="M27 24L33 1" stroke="#1d35d6" stroke-width="3"/><circle cx="13" cy="11" r="7" fill="#9ed14b" stroke="#fff" stroke-width="2"/>',
cock:'<path d="M5 7h38L26 27v13h9v4H13v-4h9V27z" fill="#fff"/><path d="M11 12h26L24 26z" fill="#ff5f7a"/><path d="M28 12h9L24 26z" fill="#dd3b5a"/><path d="M20 20L35 2" stroke="#1d35d6" stroke-width="2.5"/><circle cx="21" cy="17" r="4" fill="#8f1410"/>',
nul:'<path d="M13 6h22l-3 37H16z" fill="#fff"/><path d="M14 15h20l-2 26H16z" fill="#7fb8ff"/><path d="M27 15h7l-2 26h-6z" fill="#5a98ea"/><path d="M12 8q2-5 7-3 5-4 9 0 7-2 8 4 0 6-4 6-3 4-7 1-5 3-8-1-6 1-5-7z" fill="#fff" stroke="#bcd8ff"/><text x="24" y="33" text-anchor="middle" font-size="12" font-weight="700" fill="#fff" font-family="system-ui,sans-serif">0.0</text>',
water:'<path d="M12 7h24l-3 37H15z" fill="#fff"/><path d="M13 15h22l-2 27H15z" fill="#69b4ff"/><path d="M27 15h8l-2 27h-7z" fill="#3f8fe6"/>'};

const L=(b,w=2)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
const UI={plus:L('<path d="M12 5v14M5 12h14"/>',2.2),back:L('<path d="M15 5l-7 7 7 7"/>',2.2),next:L('<path d="M9 5l7 7-7 7"/>',2.2),x:L('<path d="M6 6l12 12M18 6L6 18"/>'),q:L('<path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.500q-1 .5-1 2M12 17v.1"/><circle cx="12" cy="12" r="10"/>'),
star:L('<path d="M12 3l2.800 5.900 6.400.8-4.700 4.500 1.200 6.400L12 17.500l-5.700 3.100 1.200-6.400L2.800 9.700l6.400-.8z"/>',1.8),
home:L('<path class="fi" d="M4 11l8-7 8 7v8q0 1.500-1.500 1.500h-4V15h-5v5.500h-4Q4 20.500 4 19z"/>',1.8),dr:L('<path class="fi" d="M10 3h4v5q3 2 3 5v8H7v-8q0-3 3-5z"/>',1.8),sam:L('<circle class="fi" cx="9" cy="8" r="3.500"/><path class="fi" d="M2.500 20q.5-6.500 6.500-6.500t6.500 6.500z"/><path d="M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14q3.200 1.200 3.500 6"/>',1.8),game:L('<rect class="fi" x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9v.01M15 15v.01M15 9v.01M9 15v.01" stroke-width="2.600"/>',1.8),stat:L('<path d="M5 20v-7M12 20V4M19 20v-11"/>',2.600)};
UI.deel=L('<path d="M12 15V3M8 6.500L12 3l4 3.500M8 10H6v11h12V10h-2"/>');UI.foto=L('<path d="M4 8.500q0-1.500 1.500-1.500H8l1.500-2.500h5L16 7h2.500Q20 7 20 8.500v9q0 1.500-1.500 1.500h-13Q4 19 4 17.500z"/><circle cx="12" cy="13" r="3.500"/>');UI.beker=L('<path d="M7.500 4h9v6a4.500 4.500 0 0 1-9 0zM7.500 5.500h-3q0 5 3.500 5M16.500 5.500h3q0 5-3.500 5M12 14.500V18M8.500 20h7"/>',1.8);UI.kal=L('<rect x="4" y="5.500" width="16" height="15" rx="3"/><path d="M4 10.500h16M8.500 3v4M15.500 3v4"/>',1.8);UI.ok=L('<path d="M5 12.500l4.500 4.500L19 7.500"/>',3);UI.pen=L('<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z"/>');UI.pin=L('<path d="M12 21s7-6.500 7-11.500a7 7 0 0 0-14 0C5 14.500 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>');UI.oog=L('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',1.8);UI.hier=L('<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>');UI.klok=L('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>');
const chev='<span class="chev">'+UI.next+'</span>';

/* ---------- gegevens op dit toestel ---------- */
const PH=window.FOTOS||{},CAT=window.ASSORTIMENT,GR=window.GROEPEN;
const DEF={log:[],players:['Speler 1','Speler 2'],pts:false,snd:true,best:0,wheel:['Vertel een geheim','Zing een refrein','Jij kiest de muziek','Haal de hapjes'],fav:['heineken','corona','jager','wit','spritz'],own:[],pr:{},del:[],nm:{},nick:'',kl:0,nu:null};
const leeg=()=>JSON.parse(JSON.stringify(DEF));
let S=leeg();
try{S={...leeg(),...JSON.parse(localStorage.getItem('borrl1')||'{}')}}catch(e){}
const keep=()=>{try{localStorage.setItem('borrl1',JSON.stringify(S))}catch(e){}};
const save=()=>{keep();Cloud.push()};
const uid=()=>Date.now().toString(36)+rnd(1e6).toString(36);
const all=()=>[...S.own,...CAT];
const cat=i=>S.own.find(c=>c.id==i)||CAT.find(c=>c.id==i)||huis().map(alsC).find(c=>c.id==i);
/* getekende fles, klein flesje of blik in merkkleuren */
const VORM={b:['M9 3h6v15q5 4 5 11v30q0 3-3 3H7q-3 0-3-3V29q0-7 5-11z','M8.500 1h7v4h-7z',4,16,30,26],l:['M9 5h6v11q7 2 7 8v35q0 3-3 3H5q-3 0-3-3V24q0-6 7-8z','M8.500 1h7v6h-7z',2,20,27,28],s:['M9.500 18h5v7q4 2 4 6v28q0 3-3 3h-7q-3 0-3-3V31q0-4 4-6z','M8.500 12h7v7h-7z',5.500,13,34,24],c:['M6 6h12l3 4v45l-3 4H6l-3-4V10z','M6 4h12v3H6z',3,18,15,36]};
const fles=([v,g,l,t,n])=>{const[p,d,x,w,y,h]=VORM[v],f=Math.min(8,(h-3)/n.length/.56);return `<svg class="ph" viewBox="0 0 24 64" aria-hidden="true"><path d="${p}" fill="${g}"/><path d="${d}" fill="${v=='c'?'#b8b8bf':l}"/><path d="M${x} ${y}h${w}v${h}h-${w}z" fill="${l}"/><text transform="translate(12 ${y+h/2}) rotate(-90)" text-anchor="middle" dy=".35em" font-family="system-ui,sans-serif" font-weight="800" font-size="${f.toFixed(1)}" fill="${t}">${n}</text><path d="M${x+w-4} ${y-3}h4v${h+8}h-4z" fill="#0002"/><path d="M${x+1.500} ${y-3}h1.500v${h+6}h-1.500z" fill="#fff5"/></svg>`};
/* foto's zijn losse bestanden; lukt laden niet, dan komt er een tekening voor in de plaats */
const mis=new Set(),src=k=>`fotos/${k}.webp`,img=k=>mis.has(k)?V(ICO[cat(k)?.ic]||ICO.mix):`<img class="ph" data-f="${k}" src="${src(k)}" alt="" draggable="false">`;
/* foto van een drankje of turfje; zonder foto een getekend glas */
const binn=x=>{const c=cat(x.c||x.id),k=c?.ph||c?.id,f=PH[k];return f?img(k):window.ETIKET[k]?fles(window.ETIKET[k]):V(ICO[c?.ic||x.ic]||ICO.mix)},pic=x=>`<span class="pc">${binn(x)}</span>`;
/* Op de foto staat soms een hele fles terwijl je er een shotje of glas uit drinkt. Dan is alleen het deel
   dat gedronken is in kleur, en staat erbij hoeveel glaasjes het waren. */
const ENKEL=new Set(['flugel','b52','kamikaze','shotje','whisky']),WIJNF=new Set(['prosecco','moet','freixenet','sherry']);
const flesV=c=>!c||ENKEL.has(c.id)?0:c.g=='Shotjes'||c.g=='Sterke drank'?700:WIJNF.has(c.id)?750:0;
function flessen(l){const U=[],F=new Map();for(const x of l){const c=cat(x.c),V=flesV(c),ml=x.ml||(c?.ml||0)*x.k;if(!V||ml/x.k>V*.6){U.push(x);continue}let o=F.get(x.c);if(!o){o={...x,k:0,ml:0,V,wijn:V==750};F.set(x.c,o);U.push(o)}o.k+=x.k;o.ml+=ml}return U}
const vulP=f=>(f>=1?100:Math.max(10,Math.round(f*100)))+'%';
const picM=x=>{const V=flesV(cat(x.c));return V&&x.ml<=V*.6?`<span class="pc mg">${binn(x)}<i class="gl">${V==750?WIJNG:SHOTG}</i></span>`:pic(x)};
const SHOTG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14l-2 17H7z" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linejoin="round"/><path d="M6.800 11h10.400l-1 8.500H7.800z" fill="#c8641a"/></svg>',WIJNG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10q2 11-5 12-7-1-5-12zM12 15v6M8 21h8" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/><path d="M7.600 8h8.800q0 5-4.400 5.800Q7.600 13 7.600 8z" fill="#e0a92e"/></svg>';
/* hoe je het dronk: shotje, flesje, tapglas */
const MN={klein:'klein glas',standaard:'glas',groot:'groot glas',enkel:'shotje','flesje of blik':'flesje',anders:''};
function maatN(x){const c=cat(x.c||x.id),g=c?.g;if(!x.ml||x.c=='water')return'';if(x.ml<=70&&c?.id!='whisky'&&(g=='Shotjes'||g=='Sterke drank'||(c?.ic||x.ic)=='shot'))return{20:'mini shotje',50:'ruim shotje',70:'dubbele shot'}[x.ml]||'shotje';
  const s=c?.sz?.find(s=>s[1]==x.ml)?.[0]?.toLowerCase();if(!s||c.los||g=='Eigen drankjes')return x.ml+' ml';if(s=='groot'&&/ier$/.test(g))return'halve liter';if(s=='groot'&&g=='Blikjes en mix')return'groot blik';if(c.id=='whisky')return'glas';return MN[s]??s}
const maatT=x=>{const m=maatN(x);return!m?x.ml+' ml':/ ml$/.test(m)?m:cap(m)+', '+x.ml+' ml'};
/* een avond loopt door tot 06:00 */
const day0=t=>{const d=new Date(t);if(d.getHours()<6)d.setDate(d.getDate()-1);d.setHours(6,0,0,0);return +d};
const today=()=>day0(Date.now());
const shift=(t,n)=>{const d=new Date(t);d.setDate(d.getDate()+n);return +d};
const on=d=>S.log.filter(e=>day0(e.t)==d).sort((a,b)=>b.t-a.t);
const gl=e=>e.ml*e.abv/100*.789/10;             // standaardglas = 10 gram alcohol
const alc=e=>e.abv>.5;
const cnt=d=>on(d).filter(alc).length;
function clear(){ // ruim gerekend: 1,5 uur per standaardglas
  let left=0,last=0;
  for(const e of S.log.filter(e=>alc(e)&&e.t>Date.now()-48*H).sort((a,b)=>a.t-b.t)){left=Math.max(0,left-(e.t-last)/(1.5*H))+gl(e);last=e.t}
  return last+left*1.5*H}
const mk=(c,t,x={})=>({id:uid(),c:c.id,n:c.n,ic:c.ic,ml:c.ml,abv:c.abv,p:S.pr[c.id]||0,t,...x});
const dd=d=>d==today()?'Vandaag':d==shift(today(),1)?'Morgen':d==shift(today(),-1)?'Gisteren':dn(d);
/* korte datum voor in een label */
const dk=d=>d==today()||d==shift(today(),1)||d==shift(today(),-1)?dd(d):dn(d,{weekday:'short',day:'numeric',month:'short',...(Math.abs(d-today())>300*24*H?{year:'numeric'}:{})});
/* gekleurd label. Vaste betekenis: blauw datum, geel host, groen live, rood drankjes, paars mensen */
const tag=(t,k='',x='')=>`<span class="tag ${k}">${x}${t}</span>`,tags=(...l)=>l.some(Boolean)?`<span class="tags">${l.filter(Boolean).join('')}</span>`:'';
const dn=(d,o={weekday:'long',day:'numeric',month:'long'})=>cap(new Date(d).toLocaleDateString('nl-NL',o));

/* ---------- server: account, vrienden, avonden en opslag ----------
   Alles staat eerst op dit toestel en gaat daarna naar de server; zonder internet werkt het logboek gewoon door. */
const KL=['#c42414','#1f5fbf','#1d7a45','#8a3fa6','#b35400','#0b7580','#a8286b','#4a4a52'];
const LS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const som=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))|0;return h};
const sig=e=>som([e.c,e.n,e.ic||'mix',e.ml,e.abv,e.p||0,e.t].join('|'));
const LEEG={ja:[],van:[],naar:[]};
/* het wachtwoord verlaat dit toestel nooit: alleen deze afgeleide sleutel gaat naar de server */
async function sleutel(user,ww){const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(ww.normalize('NFKC')),'PBKDF2',false,['deriveBits']);
  return[...new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('borrl|'+user.trim().toLowerCase()),iterations:600000},k,256))].map(x=>x.toString(16).padStart(2,'0')).join('')}
const Cloud={st:'wacht',N:{},open:[],P:[],F:LEEG,ken:[],lb:0,kz:0,pz:0,pw:15,R:{},oud:{},S:{},D:{},L:{},...{tok:null,me:null,sy:null},
  begin(){const a=LS('borrl-account');if(a){this.tok=a.tok;this.me=a.me}this.sy=LS('borrl-sync')||{rev:0,ok:{},prefs:0};const c=LS('borrl-samen');if(c)this.zet(c);this.vers=!c;const v=LS('borrl-avonden');if(v){this.S=v.S;this.D=v.D;this.L=v.L||{}}},
  get id(){return this.me?.id},
  async api(p,b){const tok=this.tok;let r;
    try{r=await fetch(window.BORRL_API+p,{method:b?'POST':'GET',headers:{...(tok?{Authorization:'Bearer '+tok}:{}),...(b?{'Content-Type':'application/json'}:{})},body:b?JSON.stringify(b):undefined,signal:AbortSignal.timeout(20000)})}
    catch(e){throw Object.assign(new Error('Geen verbinding. Controleer je internet en probeer het opnieuw.'),{net:1})}
    const j=await r.json().catch(()=>({}));if(tok!=this.tok)throw Object.assign(new Error(''),{oud:1});
    if(r.status==401&&tok){this.tok=null;LS('borrl-account',{tok:null,me:this.me});shut();closeGame();gate('in');throw Object.assign(new Error('Log opnieuw in om verder te gaan'),{uit:1})}
    if(!r.ok)throw Object.assign(new Error(j.fout||'Er ging iets mis. Probeer het opnieuw.'),{status:r.status});return j},
  /* ingelogd: gegevens van een ander account op dit toestel eerst weg */
  erin(r){if(this.me&&this.me.id!=r.me.id||!this.me)this.schoon();this.tok=r.tok;this.me=r.me;S.nick=r.me.nick;S.kl=r.me.kl;LS('borrl-account',{tok:r.tok,me:r.me});keep();this.vers=!LS('borrl-samen');this.nu()},
  schoon(){Beeld.leeg();for(const k of['borrl-account','borrl-sync','borrl-samen','borrl-avonden','borrl-gezien','borrl-grens','borrl1'])LS(k,null);this.tok=this.me=null;this.sy={rev:0,ok:{},prefs:0};Object.assign(this,{N:{},open:[],P:[],F:LEEG,ken:[],lb:0,kz:0,pz:0,pw:15,R:{},oud:{},S:{},D:{},L:{},avs:'',vorig:null,st:'wacht'});KV.leeg();S=leeg()},
  zet(s){const M=Object.fromEntries(s.nights.map(n=>[n.code,n]));this.N={...Object.fromEntries(s.open.map(n=>[n.code,n])),...M};this.mijn=s.nights.map(n=>n.code);this.open=s.open;this.P=s.P;this.F=s.F;this.ken=s.ken||[];this.lb=s.me.lb||0;this.kz=s.me.kz||0;this.pz=s.me.pz||0;this.pw=s.me.pw??15;S.nu=s.nu},
  prefs:()=>({fav:S.fav,own:S.own,pr:S.pr,wheel:S.wheel,players:S.players,...(Object.keys(S.nm).length?{nm:S.nm}:{})}),
  wacht(){const up=[];for(const e of S.log)if(this.sy.ok[e.id]!==sig(e))up.push(e);return up},
  klaar(){return!this.wacht().length&&!S.del.length&&this.sy.prefs==som(JSON.stringify(this.prefs()))},
  push(){if(!this.tok)return;clearTimeout(this.tm);this.tm=setTimeout(()=>this.nu(),500)},
  nu(){clearTimeout(this.tm);if(!this.tok)return Promise.resolve();if(this.bezig){this.weer=true;return this.bezig}
    return this.bezig=this.rond().catch(e=>{if(e.net)this.st='weg';else if(!e.uit&&!e.oud&&e.message)toast(e.message)}).then(()=>{this.bezig=null;this.vers=false;this.draw();if(this.weer){this.weer=false;return this.nu()}})},
  async rond(){
    if(S.nick&&(S.nick!=this.me.nick||S.kl!=this.me.kl)){const{me}=await this.api('/profile',{nick:S.nick,kl:S.kl});if(S.nick.trim()==me.nick||SV!='prof')S.nick=me.nick;this.me=me;LS('borrl-account',{tok:this.tok,me})}
    for(let i=0;i<60;i++){
      const del=S.del.slice(0,100),up=this.wacht().slice(0,300-del.length),sg=up.map(e=>[e.id,sig(e)]),pj=JSON.stringify(this.prefs()),ps=som(pj),nieuw=this.sy.rev>0||this.sy.prefs?this.sy.prefs!=ps:false;
      const r=await this.api('/sync',{since:this.sy.rev,up:[...del.map(id=>({id,gone:1,t:0,u:Date.now()})),...up.map(e=>({...e,u:e.u||e.t}))],...(nieuw?{prefs:JSON.parse(pj)}:{})});
      const ok=this.sy.ok;for(const[id,s]of sg)ok[id]=s;S.del=S.del.filter(x=>!del.includes(x));for(const x of del)delete ok[x];
      const m=new Map(S.log.map(e=>[e.id,e])),weg=new Set(S.del);
      for(const{gone,...e}of r.entries){const l=m.get(e.id);if(gone){m.delete(e.id);delete ok[e.id];continue}if(weg.has(e.id)||l&&sig(l)!==ok[e.id])continue;m.set(e.id,e);ok[e.id]=sig(e)}
      S.log=[...m.values()];this.sy.rev=r.rev;
      if(nieuw)this.sy.prefs=ps;
      else if(r.prefs&&som(JSON.stringify(this.prefs()))==ps){for(const k of['fav','own','pr','wheel','players','nm'])if(r.prefs[k])S[k]=r.prefs[k];this.sy.prefs=som(JSON.stringify(this.prefs()))}
      else if(!this.sy.prefs)this.sy.prefs=1; // eerste keer: volgende ronde sturen
      keep();LS('borrl-sync',this.sy);
      if(!r.meer&&this.klaar())break}
    await this.samen()},
  async samen(){const s=await this.api('/state');if(this.me&&s.me.f!=this.me.f){this.me={...this.me,f:s.me.f};LS('borrl-account',{tok:this.tok,me:this.me})}this.zet(s);const k=s.nights.filter(n=>n.end).map(n=>n.code).join();if(k!=this.avs||!k&&!this.avs0)this.avonden().then(()=>{this.avs=k;this.avs0=1;this.draw()},()=>{});LS('borrl-samen',s);keep();this.st='aan'},
  /* samenvatting van alle afgelopen avonden */
  async avonden(){const v=await this.api('/nights');this.S=v.S;this.D=v.D;this.L=v.L||{};LS('borrl-avonden',v)},
  /* ranglijst ophalen, hooguit eens per minuut */
  async rang(w,p,nu){const k=w+p,o=this.R[k];if(!nu&&o&&Date.now()-o.t<6e4)return;const v=await this.api(`/ranks?w=${w}&p=${p}`);this.R={...this.R,[k]:{L:v.L,t:Date.now()}}},
  /* iets doen op de server en daarna alles verversen */
  async doe(p,b){const r=await this.api(p,b);await this.samen().catch(()=>{});this.draw();return r},
  draw(){if(!this.tok||G)return;const j=JSON.stringify([this.vers,this.st,this.F,this.P,this.open,S.nu,S.log,S.fav,this.me.f,this.S,this.D,this.L,this.ken,this.lb,this.kz,this.pz,this.pw,this.R,Object.values(this.N)]);if(j==this.vorig)return;this.vorig=j;
    if(tab!='dr')render();else navi();if(SV=='mens')mens(MV)}
};
const ini=n=>(n||'?').trim().split(/\s+/).map(w=>[...w][0]).slice(0,2).join('').toUpperCase();
/* foto's van mensen en avonden: één keer ophalen, daarna uit de opslag van dit toestel */
const naarBlob=d=>new Blob([Uint8Array.from(atob(d),c=>c.charCodeAt(0))],{type:'image/jpeg'});
const Beeld={m:new Map(),bezig:new Map(),later:new Map(),
  async la(){try{return await caches.open('beeld-borrl')}catch(e){return null}},
  zet(id,b){if(this.m.has(id))return;const u=URL.createObjectURL(b);this.m.set(id,u);document.querySelectorAll(`img[data-b="${id}"]`).forEach(i=>i.src=u)},
  async bewaar(id,b){this.zet(id,b);await(await this.la())?.put('beeld/'+id,new Response(b)).catch(()=>{})},
  haal(id){if(this.m.has(id))return Promise.resolve(this.m.get(id));if(this.bezig.has(id))return this.bezig.get(id);if((this.later.get(id)||0)>Date.now())return Promise.resolve('');
    const p=(async()=>{const me=Cloud.id,r=await(await this.la())?.match('beeld/'+id);if(r)this.zet(id,await r.blob());else{const{d}=await Cloud.api('/photo?id='+id);if(me==Cloud.id)await this.bewaar(id,naarBlob(d))}return this.m.get(id)||''})().catch(()=>{this.later.set(id,Date.now()+6e4);return''}).finally(()=>this.bezig.delete(id));this.bezig.set(id,p);return p},
  leeg(){for(const u of this.m.values())URL.revokeObjectURL(u);this.m.clear();this.later.clear();try{caches.delete('beeld-borrl').catch(()=>{})}catch(e){}}};
const foto=id=>{const u=Beeld.m.get(id);if(!u)Beeld.haal(id);return `<img data-b="${esc(id)}" ${u?`src="${u}"`:''} alt="" draggable="false">`};
const ava=(m,x='')=>`<span class="av ${x}" style="background:${KL[(m.kl|0)%KL.length]}" aria-hidden="true">${esc(ini(m.nick))}${m.f?foto(m.f):''}</span>`;
/* wie de avond startte */
function hostVan(n){const id=n?.host;if(!id||n.solo)return null;if(id==Cloud.id)return{...ikke(),nick:'Jij'};const p=[...Cloud.F.ja,...Cloud.ken,...(Cloud.oud[n.code]||[]),...(n.code==S.nu?Cloud.P:[])].find(p=>p.id==id);if(p)return p;const m=Cloud.S[n.code]?.m.find(m=>m[0]==id);return m?{id,nick:m[1],kl:m[2],f:m[3]}:null}
const hostT=n=>{const p=hostVan(n);return p?`<span class="tag geel hst">${ava(p)}<span>Host: ${p.nick=='Jij'&&n.host==Cloud.id?'jij':esc(p.nick)}</span></span>`:''},datT=(d,t='')=>tag(dk(d)+t,'blauw'),liveT='<span class="tag groen"><i class="lv"></i>Live</span>';
/* titel van een pagina, met je profielfoto ernaast */
const pfK=()=>`<button data-a="prof" aria-label="Profiel en instellingen" class="pfk">${ava(ikke())}</button>`,kopP=(t,x='')=>`<div class="bar kopb"><h1>${t}</h1>${x}${pfK()}</div>`;
const kopT=t=>`<div class="bar kopt"><button class="ib" data-a="weg" aria-label="Terug">${UI.back}</button><h1>${esc(t)}</h1></div>`;
/* knoppen naast elkaar: [actie, waarde, icoon, tekst] */
const plekT=p=>p?tag(esc(p[2]||'Op de kaart'),'plk',UI.pin):'';
const rijA=l=>(l=l.filter(Boolean)).length?`<div class="ra">${l.map(([a,v,i,t],n)=>`<button data-a="${a}" ${v?`data-v="${esc(v)}"`:''} class="${a=='inv'?'v':''}">${i}<span>${t}</span></button>`).join('')}</div>`:'';
/* keuzes staan in een blad, met alleen de gekozen waarde op de pagina */
const kiesB=(a,t,l)=>`<button data-a="kiesl" data-v="${a}" aria-label="${t}: ${l}. Wijzigen"><span>${l}</span><span class="chev">${UI.next}</span></button>`;
/* uitleg en extra's staan achter een tik */
const inf=k=>`<button class="ib inf" data-a="uitleg" data-v="${k}" aria-label="Uitleg">${UI.q}</button>`,OP=new Set();
const vouw=(k,t,l,h)=>`<button class="vh" data-a="vouw" data-v="${k}" aria-expanded="${OP.has(k)}"><h2>${t}</h2>${l}<span class="chev">${UI.next}</span></button>${OP.has(k)?`<div class="vi" data-k="vi${k}">${h}</div>`:''}`;
const ikke=()=>({nick:S.nick||Cloud.me?.nick||'',kl:S.kl,f:Cloud.me?.f});
/* alles van één avond op een rij; je eigen drankjes komen direct van dit toestel */
const rijL=l=>l.map(e=>[e.c,e.n,e.ic||'mix',e.ml,e.abv,e.t]),solo=c=>/^d\d+$/.test(c||'');
const soloN=d=>S.nm[d]||dn(d,{weekday:'long'})+'avond';
function avond(c){if(solo(c)){const d=+c.slice(1);return{c,n:{code:c,name:soloN(d),day:d,end:true,solo:1,p:Cloud.L[d]||null,f:Cloud.D[d]||null,fv:Cloud.id},P:[{id:Cloud.id,...ikke(),l:rijL(on(d))}]}}
  const n=Cloud.N[c];if(!n)return null;const nu=c==S.nu,P=(nu?Cloud.P:Cloud.oud[c]||[]).map(p=>nu&&p.id==Cloud.id?{...p,nick:ikke().nick,kl:S.kl,l:rijL(on(n.day))}:p);return{c,n,P}}
const las=l=>l.reduce((a,b)=>!a||b[5]>a[5]?b:a,null),telA=l=>l.filter(x=>x[4]>.5).length,telW=l=>l.filter(x=>x[0]=='water').length;
const obj=x=>({c:String(x[0]),n:String(x[1]),ic:String(x[2]),ml:+x[3]||0,abv:+x[4]||0,t:+x[5]||0});
const actief=()=>S.nu&&Cloud.N[S.nu]&&!Cloud.N[S.nu].end&&Cloud.N[S.nu].day+24*H>Date.now()?S.nu:null;
/* geplande avonden, en wat er in huis is op de avond die nu bezig is: [{c,n,ic,ml,abv,k,e}] */
const plan=n=>!!n&&!n.end&&n.st>Date.now(),gepland=()=>(Cloud.mijn||[]).map(c=>Cloud.N[c]).filter(plan).sort((a,b)=>a.st-b.st);
function huis(){const c=S.nu;return c&&actief()?Cloud.N[c]?.v||[]:[]}
const alsC=x=>({id:x.c,n:x.n,ic:x.ic,ml:x.ml,abv:x.abv,los:1,sz:[['Standaard',x.ml]]});
/* staat er een lijst, dan is al het andere (behalve water) er waarschijnlijk niet */
const weg=c=>{const h=huis();return h.length>0&&c!='water'&&!h.some(x=>x.c==c)};
const MV2={krat:['krat','kratten'],sixpack:['sixpack','sixpacks'],fles:['fles','flessen'],blik:['blikje','blikjes'],fust:['fust','fusten'],stuk:['stuk','stuks']};
const hoev=x=>x.k?x.k+' '+(MV2[x.e]||MV2.stuk)[x.k==1?0:1]:'Onbeperkt';
const kort=t=>dk(day0(t))+' '+hm(t),wanneer=t=>dd(day0(t))+' om '+hm(t);
const linkCode=()=>(location.hash.match(/^#avond-([a-z]{6})$/i)||[])[1]?.toUpperCase(),linkVr=()=>(location.hash.match(/^#vriend-([a-z0-9_.]{3,20})$/i)||[])[1]?.toLowerCase();
function openLink(){const u=linkVr();if(u&&Cloud.tok){history.replaceState(history.state,'',location.pathname);if(u==Cloud.me.user)return;const f=Cloud.F.ja.find(p=>p.user==u);tab='sam';ssam='vriend';render(false);return f?vriend(f.id):ask('Vriend toevoegen',`Wil je <b>${esc(u)}</b> een vriendschapsverzoek sturen?`,'Verzoek sturen','vlink',u)}
  const c=linkCode();if(!c||!Cloud.tok)return;history.replaceState(history.state,'',location.pathname);if(c==actief()){tab='sam';render(false)}else zoek(c)}

/* ---------- schermen ---------- */
let tab='home',sel=today(),mon=0,flt='Alles',find='',D=null,G=null,undo=null,alt=null,SV=null,addDay=null,K=null,wk='week',sseg='wie',ssam='avond',PC=null,MV=null,vanaf='sam',vy=0,avn=12,rs='dr',rw='vrienden',rp='maand',AV=null;
const NAV=[['home','Home'],['dr','Drankjes'],['sam','Samen'],['game','Spellen'],['stat','Overzicht']];
const item=e=>`<button data-a="edit" data-v="${esc(e.id)}">${picM(e)}<span class="gr"><b>${esc(e.n)}</b><small>${maatT(e)}</small></span><time>${hm(e.t)}</time></button>`;
const groep=l=>{const g=new Map();for(const e of l){const k=e.c+'|'+e.n;g.has(k)?g.get(k).push(e):g.set(k,[e])}return[...g.values()]},groepM=l=>{const g=new Map();for(const e of l){const k=e.c+'|'+e.n+'|'+e.ml;g.has(k)?g.get(k).push(e):g.set(k,[e])}return[...g.values()]};
const laden=h=>`<div aria-busy="true" aria-label="Laden">${h}</div>`,vlak=(h,x='')=>`<div class="sk" style="height:${h}px;${x}"></div>`;
const regels=n=>`<div class="list">${'<div><span class="sk rond"></span><span class="gr"><span class="sk rg"></span><span class="sk rg k"></span></span></div>'.repeat(n)}</div>`;
function strook(){const c=actief();if(!c)return '';const a=avond(c),t=a.P.reduce((s,p)=>s+telA(p.l),0);
  return `<button class="live" data-a="tab" data-v="sam"><span><b>${esc(a.n.name)}</b><span class="tags"><span class="tag"><i class="lv"></i>Live</span><span class="tag">${dr(t)}</span></span></span><span class="avs">${a.P.slice(0,4).map(p=>ava(p)).join('')}</span>${UI.next}</button>`}
const kaartNu=()=>{const c=actief()||(Cloud.mijn||[]).find(k=>Cloud.N[k]?.end);return c||(S.log.length?'d'+day0(Math.max(...S.log.map(e=>e.t))):'')};
/* de drankjes naast elkaar, elk zo vaak als het gedronken is; bij veel schuiven ze over elkaar */
function stoet(l,max=18){l=flessen(l.filter(x=>x.c!='water'));const A=x=>x.V?Math.ceil(x.ml/x.V-1e-6):x.k,n=l.reduce((a,x)=>a+A(x),0),f=Math.min(1,max/n);
  const R=l.flatMap(x=>{const k=A(x);if(!x.V)return Array(Math.max(1,Math.round(k*f))).fill({x});return Array.from({length:k},(_,i)=>({x,v:i<k-1?1:x.ml/x.V-i,p:i==k-1}))}).sort((a,b)=>!!b.p-!!a.p).slice(0,max);
  return Kaart.schud(R,n+3).map(({x,v,p})=>{const c=cat(x.c),k=c?.ph||c?.id,e=!PH[k]&&window.ETIKET[k],q=PH[k]&&!mis.has(k)?window.MATEN?.[k]||.3:e?.375:1;
    return `<span class="ci ${v!=null?'vul':''}" style="--h:${Kaart.hf(q).toFixed(2)};--r:${q}${v!=null?';--v:'+vulP(v):''}">${binn(x)}${v!=null?binn(x):''}${p?`<b class="pil">${x.wijn?WIJNG:SHOTG}${x.k}</b>`:''}</span>`}).join('')}
const tel=l=>groepM(l).map(g=>({c:g[0].c,n:g[0].n,ic:g[0].ic,abv:g[0].abv,k:g.length,ml:g.reduce((s,e)=>s+e.ml,0)}));
/* alle afgelopen avonden, samen en alleen, nieuwste eerst */
function historie(){const G=(Cloud.mijn||[]).map(c=>Cloud.N[c]).filter(n=>n?.end).map(n=>{const s=Cloud.S[n.code]||{d:[],m:[]};return{c:n.code,naam:n.name,dag:n.day,f:n.f,p:n.p,host:n,l:s.d.map(([c,n,ic,abv,k,,ml])=>({c,n,ic,abv,k,ml:(ml||0)*k})),ik:s.d.reduce((a,x)=>a+(x[3]>.5?x[5]:0),0),m:s.m}}),had=new Set(G.map(x=>x.dag)),D=new Map();
  if(actief())had.add(Cloud.N[S.nu].day);for(const e of S.log){const d=day0(e.t);if(d!=today()&&!had.has(d))D.has(d)?D.get(d).push(e):D.set(d,[e])}
  return[...G,...[...D].map(([d,l])=>({c:'d'+d,naam:soloN(d),dag:d,f:Cloud.D[d],p:Cloud.L[d],l:tel(l),m:[]}))].map(x=>({...x,n:x.l.reduce((a,y)=>a+(y.abv>.5?y.k:0),0)})).sort((a,b)=>b.dag-a.dag)}
const avk=x=>{const T=`<span class="akt">${x.host?hostT(x.host):''}<span class="rs">${datT(x.dag)}</span></span>`,M=x.m.filter(m=>m[0]!=Cloud.id);
  return `<button class="ak" data-a="oud" data-v="${esc(x.c)}">${x.f?`<span class="af">${foto(x.f)}${T}</span>`:T}${x.l.some(y=>y.c!='water')?`<span class="cr ${x.f?'':'gr0'}">${stoet(x.l)}</span>`:''}<span class="an"><span class="gr"><b>${esc(x.naam)}</b>${tags(tag(dr(x.n),'rood'),plekT(x.p))}</span>${M.length?`<span class="avs wi">${M.slice(0,3).map(m=>ava({nick:m[1],kl:m[2],f:m[3]})).join('')}${M.length>3?`<span class="av nog">+${M.length-3}</span>`:''}</span>`:''}</span></button>`};
/* wat er speelt: vrienden, avonden, je week en wat er nieuw is in de app */
function nieuws(){
  const t0=today(),R=[],g=LS('borrl-gezien')||[],F=Cloud.F,rij=(k,a,v,ic,t,s2,x)=>R.push(`<div data-k="${k}"><button class="gr nw" data-a="${a}" data-v="${esc(v)}">${ic}<span class="gr"><b>${t}</b>${tags(s2)}</span></button>${x?`<button class="ib" data-a="wegn" data-v="${k}" aria-label="Verbergen">${UI.x}</button>`:chev}</div>`);
  const ic=x=>`<span class="ni">${x}</span>`;
  if(F.van.length)rij('vz','vrn','',ava(F.van[0]),F.van.length==1?esc(F.van[0].nick)+' wil vrienden worden':F.van.length+' vriendschapsverzoeken',tag('Nieuw','rood'));
  const pl=gepland()[0];if(pl)rij('g'+pl.code,'oud',pl.code,ic(UI.kal),esc(pl.name),tag(kort(pl.st),'blauw'));
  for(const n of Cloud.open.filter(plan).slice(0,1)){const f=F.ja.find(f=>f.id==n.host);rij('p'+n.code,'mee',n.code,f?ava(f):ic(UI.kal),esc(n.name),tag(kort(n.st),'blauw')+(f?tag('Host: '+esc(f.nick),'geel'):''))}
  for(const n of Cloud.open.filter(n=>!plan(n)).slice(0,2)){const f=F.ja.find(f=>f.id==n.host);rij('o'+n.code,'mee',n.code,f?ava(f):ic(UI.sam),esc(n.name),liveT+(f?tag('Host: '+esc(f.nick),'geel'):''))}
  if(!F.ja.length&&!F.van.length&&!F.naar.length)rij('vr','vrn','',ic(UI.sam),'Voeg vrienden toe','');
  if(kaartNu()&&!g.includes('foto1'))rij('foto1','laatst','',ic(UI.foto),'Zet een foto bij je avond',tag('Nieuw','rood'),1);
  const sp=GM[Math.floor(t0/864e5)%GM.length];rij('sp','spel',sp[0],`<span class="gi">${gpic(sp)}</span>`,'Speel '+sp[1],'');
  return `<div class="list">${R.slice(0,4).join('')}</div>`}
const groet=()=>{const h=new Date().getHours();return h<6?'Goedenacht':h<12?'Goedemorgen':h<18?'Goedemiddag':'Goedenavond'};
function home(){
  const t0=today(),l=on(t0),n=l.filter(alc).length,N={};l.forEach(e=>N[e.c]=(N[e.c]||0)+1);
  const kop=kopP(groet()+(ikke().nick?', '+esc(ikke().nick):''));
  if(Cloud.vers)return `<div class="pg">${kop}${laden(vlak(172,'margin:14px 16px 0;border-radius:24px')+'<div class="sec"><span class="sk rg"></span></div><div class="row snel">'+'<span class="sk tg"></span>'.repeat(4)+'</div><div class="sec"><span class="sk rg"></span></div>'+regels(3))}</div>`;
  const vo=historie()[0],H1=huis().map(x=>cat(x.c)).filter(Boolean),F=[...new Set([...H1,...S.fav.map(cat).filter(Boolean).sort((a,b)=>weg(a.id)-weg(b.id)),cat('water')])].filter((c,i,l)=>l.findIndex(x=>x.id==c.id)==i);
  const W=Array.from({length:7},(_,i)=>shift(t0,i-6)),v=W.map(cnt),tot=v.reduce((a,b)=>a+b,0),mx=Math.max(...v,4);
  return `<div class="pg">${kop}${strook()}
  <button class="nu" data-a="${l.length?'vandaag':'tab'}" data-v="${l.length?'':'dr'}"><span class="gr"><span class="tel" id="tel" data-pop>${n}</span><b>${n==1?'drankje':'drankjes'} vandaag</b>${tags(drukT())}</span><span class="nr">${datT(t0).replace(dk(t0),dn(t0,{weekday:'short',day:'numeric',month:'short'}))}<span class="mini">${l.length?'Bekijken':'Toevoegen'}</span></span></button>
  <div class="sec"><h2>Snel toevoegen${H1.length?inf('huis'):''}</h2><button data-a="tab" data-v="dr">Alle drankjes</button></div>
  <div class="row snel">${F.map(c=>`<button class="bot ${weg(c.id)?'nt':''}" data-a="quick" data-v="${esc(c.id)}" aria-label="${esc(c.n)} toevoegen">${pic(c)}<span class="nm">${esc(c.n)}${flesV(c)?tag(cap(maatN(c))):''}</span>${N[c.id]?`<i data-pop>${N[c.id]}</i>`:''}</button>`).join('')}</div>
  <button class="wk rk" data-a="rang"><span class="ni">${UI.beker}</span><span class="gr"><b>Ranglijst</b></span>${plek()}${chev}</button>
  <div class="sec"><h2>Nieuws</h2></div>${nieuws()}
  ${vo&&vo.dag>=shift(t0,-14)?`<div class="sec"><h2>Vorige avond</h2><button data-a="alleav">Alle avonden</button></div>${avk(vo)}`:''}
  <button class="wk" data-a="tab" data-v="stat"><span class="gr"><b>Deze week</b>${tags(tag(dr(tot),'rood'))}</span><span class="wb" aria-hidden="true">${v.map(x=>`<i class="${x?'':'z'}" style="height:${Math.max(12,x/mx*100)}%"></i>`).join('')}</span>${chev}</button></div>`}
/* je eigen plek bij je vrienden, als die bekend is */
function plek(){const l=Cloud.R.vriendenmaand?.L.dr,i=l?.findIndex(x=>x.id==Cloud.id);return Cloud.lb&&l?.length>1&&i>=0?tag(`Je staat ${1+l.findIndex(x=>x.n==l[i].n)}e`,'geel'):''}
/* alles van vandaag, met plus en min */
function vandaag(){const l=on(today()),spend=l.reduce((s,e)=>s+(e.p||0),0),c=clear();if(!l.length)return shut();SV='van';
  sheet(`${title('Vandaag')}${tags(tag(dr(l.filter(alc).length),'rood'),l.some(e=>!alc(e))&&tag(l.filter(e=>!alc(e)).length+' zonder alcohol','blauw'),spend&&tag(eur(spend)),drukT())}<div class="list">${groepM(l).map(g=>`<div data-k="${esc(g[0].c+g[0].n+g[0].ml)}"><button data-a="grp" data-v="${esc(g[0].id)}" class="gr nw">${picM(g[0])}<span class="gr"><b>${esc(g[0].n)}</b><small>${maatT(g[0])}</small></span></button><span class="stp"><button data-a="min" data-v="${esc(g[0].id)}" aria-label="Eén ${esc(g[0].n)} minder">−</button><output data-pop>${g.length}</output><button data-a="meer" data-v="${esc(g[0].id)}" aria-label="Nog een ${esc(g[0].n)}">+</button></span></div>`).join('')}</div>${c>Date.now()?`<p class="s">Alcohol uit je bloed rond ${hm(c)}. Dit is een schatting: rijd niet als je gedronken hebt.</p>`:''}<button class="btn l" data-a="kaart" data-v="d${today()}">Kaart maken</button>`,'Vandaag')}

const starB=c=>`<button class="ib star" data-a="star" data-v="${esc(c.id)}" aria-pressed="${S.fav.includes(c.id)}" aria-label="${esc(c.n)} als favoriet">${UI.star}</button>`;
const prod=(c,x)=>`<div class="bot ${weg(c.id)?'nt':''}"><button data-a="pick" data-v="${esc(c.id)}">${pic(c)}<span class="nm">${esc(c.n)}${typeof x=='string'?tag(x,'geel'):flesV(c)?tag(cap(maatN(c))):''}</span></button>${c.los?'':starB(c)}</div>`;
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function rows(){const q=plain(find.trim()),l=all().filter(c=>q?plain(c.n+' '+c.g).includes(q):flt=='Alles'||(flt=='fav'?S.fav.includes(c.id):c.g==flt));
  if(!l.length)return q?`<p class="emp">Geen drankje gevonden met "${esc(find.trim())}".</p><div class="pad16"><button class="btn full" data-a="own">Zelf toevoegen</button></div>`:'<p class="emp">Tik op de ster bij een drankje om het hier te bewaren.</p>';
  const hs=!addDay&&flt=='Alles'&&!q?huis():[],hh=hs.length?`<div class="sec"><h2>Vanavond in huis${inf('huis')}</h2></div><div class="shelf">${hs.map(x=>prod(cat(x.c)||alsC(x),hoev(x))).join('')}</div>`:'';
  const by=flt=='fav'&&!q?[['',l]]:['Eigen drankjes',...GR].map(g=>[g,l.filter(c=>c.g==g)]).filter(x=>x[1].length);
  return hh+by.map(([g,l])=>`${g&&(flt=='Alles'||q)?`<div class="sec"><h2>${g}</h2></div>`:'<div style="height:10px"></div>'}<div class="shelf">${l.map(c=>prod(c)).join('')}</div>`).join('')+(flt=='fav'?'':'<div class="pad16" style="padding-top:24px"><button class="btn l full" data-a="own">Drankje ontbreekt? Voeg het toe</button></div>')}
const chipsF=()=>[['Alles','Alles'],['fav','Favorieten'],...(S.own.length?['Eigen drankjes']:[]).concat(GR).map(g=>[g,g])].map(([v,t])=>`<button class="tb" data-a="flt" data-v="${v}" aria-pressed="${v==flt&&!find}">${t}</button>`).join('');
const dranken=()=>`<div class="stick">${kopP('Drankjes',addDay?`<button class="tag blauw tk" data-a="nu" aria-label="Terug naar vandaag">${dn(addDay,{day:'numeric',month:'short'})} ×</button>`:'')}<input id="find" type="search" placeholder="Zoeken" aria-label="Zoek een drankje" autocomplete="off" value="${esc(find)}"><div class="row" id="fl">${chipsF()}</div></div><div id="rows" style="padding-bottom:28px">${rows()}</div>`;

const segm=(a,l,cur)=>`<div class="segm">${l.map(([v,t])=>`<button data-a="${a}" data-v="${v}" aria-pressed="${v==cur}">${t}</button>`).join('')}</div>`;
const vrij=(p,k='')=>`<div>${ava(p)}<span class="gr"><b>${esc(p.nick)}</b><small>${esc(p.user)}</small></span>${k}</div>`;
function vrienden(){const F=Cloud.F;
  return `${F.van.length?`<div class="sec" style="margin-top:14px"><h2>${F.van.length==1?'Nieuw verzoek':'Nieuwe verzoeken'}</h2></div><div class="list">${F.van.map(p=>vrij(p,`<button class="mini" data-a="fja" data-v="${esc(p.id)}">Accepteren</button><button class="ib" data-a="fnee" data-v="${esc(p.id)}" aria-label="Verzoek van ${esc(p.nick)} weigeren">${UI.x}</button>`)).join('')}</div><div class="sec"><h2>Vriend toevoegen</h2></div>`:''}
  <form id="ff" class="code pad16"><input id="fu" maxlength="21" placeholder="Gebruikersnaam" aria-label="Gebruikersnaam van je vriend" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="send"><button class="btn">Toevoegen</button></form>
  <div class="vk"><span class="gr"><small>Jouw gebruikersnaam</small><b>${esc(Cloud.me.user)}</b></span><button class="mini" data-a="vdeel">${UI.deel}Deel je link</button></div>
  ${Cloud.ken.length?vouw('ken','Misschien ken je',tag(Cloud.ken.length,'paars'),`<div class="list">${Cloud.ken.map(p=>`<div data-k="k${esc(p.id)}">${ava(p)}<span class="gr"><b>${esc(p.nick)}</b><small>Was bij ${esc(p.van)}</small></span><button class="mini z" data-a="vid" data-v="${esc(p.id)}" aria-label="${esc(p.nick)} toevoegen">Toevoegen</button></div>`).join('')}</div>`):''}
  ${F.ja.length?`<div class="sec"><h2>Vrienden</h2>${tag(F.ja.length,'paars')}</div><div class="list">${F.ja.map(p=>`<button data-a="vriend" data-v="${esc(p.id)}">${ava(p)}<span class="gr"><b>${esc(p.nick)}</b></span>${Cloud.open.some(n=>n.host==p.id&&!plan(n))?liveT:''}${chev}</button>`).join('')}</div>`:F.van.length?'':'<p class="emp">Je hebt nog geen vrienden toegevoegd. Vul een gebruikersnaam in of deel je link.</p>'}
  ${F.naar.length?vouw('naar','Wacht op antwoord',tag(F.naar.length),`<div class="list">${F.naar.map(p=>vrij(p,`<button class="txt" data-a="fnee" data-v="${esc(p.id)}">Intrekken</button>`)).join('')}</div>`):''}`}
/* ranglijsten: vrienden of iedereen, per soort en periode */
const RS=[['dr','Drankjes','Meeste drankjes'],['sh','Shotjes','Meeste shotjes'],['av','Avonden uit','Meeste avonden uit'],['wa','Water','Meeste water']];
const KZ={kw:['Welke avonden?',[['ik','Van mij'],['vr','Van vrienden'],['alle','Van iedereen']]],rs:['Wat tellen we?',RS],rw:['Wie zie je?',[['vrienden','Vrienden'],['alle','Iedereen']]],rp:['Periode',[['week','Laatste 7 dagen','Week'],['maand','Laatste 30 dagen','Maand'],['alles','Alles','Altijd']]]};
function rang(){const o=Cloud.R[rw+rp],l=o?.L[rs]||[],n=l.map(x=>1+l.findIndex(y=>y.n==x.n)),ikx=l.findIndex(x=>x.id==Cloud.id),mee=Cloud.lb>=(rw=='alle'?2:1);
  const rij=i=>{const x=l[i],m=x.id==Cloud.id;return `<button data-a="pers" data-v="${esc(x.id)}" class="${m?'ik':''}"><span class="pl ${n[i]<4?'p'+n[i]:''}">${n[i]}</span>${ava(m?{...ikke(),nick:x.nick}:x)}<span class="gr"><b>${esc(x.nick)}${m?' (jij)':''}</b></span><em>${x.n}</em></button>`};
  return `<div class="flt">${kiesB('rs','Soort',RS.find(x=>x[0]==rs)[1])}${kiesB('rw','Wie',KZ.rw[1].find(x=>x[0]==rw)[1])}${kiesB('rp','Periode',KZ.rp[1].find(x=>x[0]==rp)[2])}</div>
  ${mee?'':`<div class="mk"><span class="gr"><b>Doe mee</b><small>${rw=='alle'?'Iedereen in Borrl ziet dan je naam en aantallen.':'Je vrienden zien dan alleen je aantallen.'}</small></span><button class="mini" data-a="rmee" data-v="${rw=='alle'?2:1}">Meedoen</button></div>`}
  ${!o?(Cloud.st=='weg'?'<p class="emp">Je bent offline. De ranglijst komt terug zodra je internet hebt.</p>':laden(regels(5))):l.length?`<div class="list rl">${l.slice(0,50).map((x,i)=>rij(i)).join('')}${ikx>=50?rij(ikx):''}</div>`:`<p class="emp">${rw=='alle'?'Hier staat nog niemand in deze periode.':'Nog niets in deze periode.'}</p>`}
  <div class="vt2"><button class="txt" data-a="rhoe">Zo tellen we</button>${mee||Cloud.lb?'<button class="txt" data-a="rwie">Wie ziet mij?</button>':''}</div>`}
const haalR=()=>Cloud.rang(rw,rp).then(()=>{if(tab=='sam'&&ssam=='rang'&&!PC)render()}).catch(e=>{if(e.net){Cloud.st='weg';if(ssam=='rang')render()}else if(e.message&&!e.uit)toast(e.message)});
/* wat er in huis is op een avond */
const huisL=v=>`<div class="list">${v.map(x=>`<div>${pic(x)}<span class="gr"><b>${esc(x.n)}</b></span>${tag(hoev(x),'geel')}</div>`).join('')}</div>`;
const planR=n=>{const mij=(Cloud.mijn||[]).includes(n.code),p=hostVan(n);return `<button data-a="${mij?'oud':'mee'}" data-v="${esc(n.code)}"><span class="ni">${UI.kal}</span><span class="gr"><b>${esc(n.name)}</b>${tags(tag(kort(n.st),'blauw'),p&&n.host!=Cloud.id&&tag('Host: '+esc(p.nick),'geel'))}</span>${mij&&n.host!=Cloud.id?tag('Je gaat','groen'):''}${chev}</button>`};
const planS=()=>{const l=[...gepland(),...Cloud.open.filter(plan)];return l.length?`<div class="sec"><h2>Gepland</h2></div><div class="list">${l.map(planR).join('')}</div>`:''};
function planP(a){const n=a.n,h=n.host==Cloud.id,v=n.v||[],P=Cloud.oud[n.code];
  return `<div class="pg">${kopT(n.name)}<div class="ond">${tags(tag(kort(n.st),'blauw'),hostT(n),plekT(n.p))}</div>
  ${rijA(h?[['inv',n.code,UI.sam,'Uitnodigen'],['plan',n.code,UI.kal,'Aanpassen'],['nust',n.code,UI.klok,'Nu starten']]:[['inv',n.code,UI.sam,'Uitnodigen'],['afm',n.code,UI.x,'Afmelden']])}
  <div class="sec"><h2>In huis</h2>${h&&v.length?`<button data-a="plan" data-v="${esc(n.code)}">Aanpassen</button>`:''}</div>${v.length?huisL(v):`<p class="emp">${h?'Zet erbij wat er is, dan staat dat straks vooraan bij iedereen.':'Er staat nog niet bij wat er is.'}</p>${h?`<button class="more" data-a="plan" data-v="${esc(n.code)}">Drankjes toevoegen</button>`:''}`}
  <div class="sec"><h2>Wie er komen</h2>${P?tag(P.length,'paars'):''}</div>${P?`<div class="list">${P.map(p=>`<div>${ava(p)}<span class="gr"><b>${esc(p.nick)}${p.id==Cloud.id?' (jij)':''}</b></span>${p.id==n.host?tag('Host','geel'):''}</div>`).join('')}</div>`:laden(regels(2))}
  ${h?`<div class="pad16" style="padding-top:20px"><button class="txt" data-a="annu" data-v="${esc(n.code)}">Avond annuleren</button></div>`:''}</div>`}
function samen(){
  const live=!PC&&actief(),c=PC||live,a=c&&avond(c),nv=Cloud.F.van.length;
  const kop=PC?'':`${kopP('Samen')}${segm('ssam',[['avond','Avond'],['vriend','Vrienden'+(nv?` (${nv})`:'')],['rang','Ranglijst']],ssam)}`;
  if(!PC&&ssam=='vriend')return `<div class="pg">${kop}${vrienden()}</div>`;
  if(!PC&&ssam=='rang')return `<div class="pg">${kop}${rang()}</div>`;
  if(PC&&a&&plan(a.n))return planP(a);
  if(Cloud.vers)return `<div class="pg">${kop}${laden('<div class="intro">'+vlak(20,'width:80%')+vlak(54)+vlak(50)+'</div>'+regels(3))}</div>`;
  if(PC&&a&&!a.n.solo&&!Cloud.oud[PC]&&PC!=S.nu)return `<div class="pg">${kopT(a.n.name)}<div class="ond">${tags(datT(a.n.day),hostT(a.n))}</div>${laden('<div class="figs">'+vlak(92).repeat(3)+'</div><div style="height:20px"></div>'+vlak(48,'margin:0 16px 12px')+regels(4))}</div>`;
  if(a){const T=a.P.reduce((s,p)=>s+telA(p.l),0),W=a.P.reduce((s,p)=>s+telW(p.l),0);
    const feed=a.P.flatMap(p=>p.l.map(x=>({p,x:obj(x)}))).sort((x,y)=>y.x.t-x.x.t);
    const pop=Object.values(feed.filter(f=>alc(f.x)).reduce((o,f)=>((o[f.x.c+f.x.n+f.x.ml]??={x:f.x,k:0}).k++,o),{})).sort((x,y)=>y.k-x.k).slice(0,12);
    const zicht=a.n.solo&&sseg=='wie'?'wat':sseg;
    return `<div class="pg">${kop}${live?`<div class="bar kopn"><h2>${esc(a.n.name)}</h2><button class="mini z" data-a="opt">Opties</button></div>`:kopT(a.n.name)}<div class="ond ${live?'l':''}">${tags(live?liveT:datT(a.n.day),hostT(a.n),plekT(a.n.p))}</div>
    ${a.n.f?`<div class="hero"><button class="ah" data-a="fzien" data-v="${esc(c)}" aria-label="Foto van deze avond bekijken">${foto(a.n.f)}</button>${pop.length?`<div class="cr">${stoet(tel(feed.map(f=>f.x)))}</div>`:''}</div>`:pop.length?`<div class="cr cw">${stoet(tel(feed.map(f=>f.x)))}</div>`:''}
    <div class="figs"><div class="rood"><span class="d" data-pop>${T}</span><small>${T==1?'drankje':'drankjes'}</small></div><div class="blauw"><span class="d" data-pop>${W}</span><small>water</small></div>${a.n.solo?'':`<div class="paars"><span class="d" data-pop>${a.P.length}</span><small>${a.P.length==1?'persoon':'mensen'}</small></div>`}</div>${rijA([live&&['inv','',UI.sam,'Uitnodigen'],!a.n.f&&['fkies',c,UI.foto,'Foto'],!live&&(a.n.solo||a.n.host==Cloud.id)&&['pas',c,UI.pen,'Aanpassen'],feed.length&&['kaart',c,UI.deel,'Kaart maken']])}${live&&a.n.v?.length?vouw('huis','In huis',tag(a.n.v.length,'geel'),`<div class="row snel">${a.n.v.map(x=>`<button class="bot" data-a="pick" data-v="${esc(x.c)}">${pic(x)}<span class="nm">${esc(x.n)}${tag(hoev(x),'geel')}</span></button>`).join('')}</div>${a.n.host==Cloud.id?`<div class="pad16"><button class="txt" data-a="plan" data-v="${esc(c)}">Aanpassen</button></div>`:''}`):live&&a.n.host==Cloud.id?`<div class="pad16"><button class="txt" data-a="plan" data-v="${esc(c)}">Aangeven wat er in huis is</button></div>`:''}<div style="height:20px"></div>
    ${segm('sseg',[...(a.n.solo?[]:[['wie','Iedereen']]),['wat','Drankjes'],['tijd','Tijdlijn']],zicht)}
    ${zicht=='wie'?`<div class="list">${a.P.map(p=>({p,x:las(p.l)})).sort((x,y)=>(y.x?.[5]||0)-(x.x?.[5]||0)).map(({p,x})=>`<button data-a="mens" data-v="${esc(p.id)}">${ava(p)}<span class="gr"><b>${esc(p.nick)}${p.id==Cloud.id?' (jij)':''}</b></span>${p.weg?tag('Weg'):''}${p.id==a.n.host?tag('Host','geel'):''}<em data-pop>${telA(p.l)}</em>${chev}</button>`).join('')}</div>`
    :zicht=='wat'?(pop.length?`<div class="shelf">${pop.map(f=>`<div class="bot">${picM(f.x)}<span class="nm">${esc(f.x.n)}${maatN(f.x)?tag(cap(maatN(f.x))):''}</span><i>${f.k}</i></div>`).join('')}</div>`:'<p class="emp">Nog geen drankjes met alcohol.</p>')
    :`<div class="list">${feed.slice(0,60).map(f=>`<div>${picM(f.x)}<span class="gr"><b>${esc(a.n.solo?f.x.n:f.p.nick)}</b><small>${a.n.solo?maatT(f.x):esc(f.x.n)+(maatN(f.x)?', '+maatN(f.x):'')}</small></span><time>${hm(f.x.t)}</time></div>`).join('')||'<p class="emp">Nog niets gebeurd.</p>'}</div>`}${live?planS():''}</div>`}
  if(PC)PC=null;
  const oud=historie().filter(x=>!solo(x.c));
  return `<div class="pg">${kop}<div class="intro" style="padding-top:8px"><p>Start een avond en zie met je vrienden live wat iedereen drinkt.</p>${Cloud.st=='weg'?'<p class="s">Je bent offline. Samen werkt weer zodra je internet hebt.</p>':''}
  <div class="full two"><button class="btn" data-a="start">Nu starten</button><button class="btn l" data-a="plan">Avond plannen</button></div><form id="cf" class="code"><input id="code" maxlength="8" placeholder="Code van een avond" aria-label="Code van een avond" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn l">Meedoen</button></form></div>
  ${Cloud.open.some(n=>!plan(n))?`<div class="sec"><h2>Nu bezig</h2></div><div class="list">${Cloud.open.filter(n=>!plan(n)).map(n=>`<button data-a="mee" data-v="${esc(n.code)}"><span class="gr"><b>${esc(n.name)}</b>${tags(liveT,hostT(n))}</span>${chev}</button>`).join('')}</div>`:''}
  ${planS()}
  ${oud.length?`<div class="sec"><h2>Eerdere avonden</h2><button data-a="alleav">Alles bekijken</button></div><div class="aks">${oud.slice(0,3).map(avk).join('')}</div>`:''}</div>`}

function stat(){
  const t0=today();let h='';
  if(wk=='week'){const W=Array.from({length:7},(_,i)=>shift(t0,i-6)),v=W.map(cnt),sum=a=>a.reduce((x,y)=>x+y,0),tot=sum(v),pt=sum(W.map(d=>cnt(shift(d,-7)))),free=v.filter(x=>!x).length,mx=Math.max(...v,4),we=S.log.filter(e=>day0(e.t)>=W[0]),spend=we.reduce((s,e)=>s+(e.p||0),0),top=groep(we.filter(alc)).sort((a,b)=>b.length-a.length).slice(0,5);
    h=`<div class="weekt"><span class="d">${tot}</span><b>${tot==1?'drankje':'drankjes'} deze week</b></div>
    <div class="bars">${W.map((d,i)=>`<button data-a="day" data-v="${d}" aria-label="${dn(d,{weekday:'long'})}: ${dr(v[i])}"><i class="${v[i]?'':'z'}" style="height:${v[i]/mx*100}%">${v[i]||''}</i>${new Date(d).toLocaleDateString('nl-NL',{weekday:'short'})}</button>`).join('')}</div>
    ${top.length?vouw('top','Meest gedronken','',`<div class="list">${top.map(g=>`<div>${pic(g[0])}<b class="gr">${esc(g[0].n)}</b><em>${g.length}</em></div>`).join('')}</div>`):''}
    ${vouw('meer','Meer cijfers','',`<div class="figs"><div class="rood"><span class="d">${pt}</span><small>week ervoor</small></div><div class="groen"><span class="d">${free}</span><small>droge ${free==1?'dag':'dagen'}</small></div>${spend?`<div class="geel"><span class="d eu">${eur(spend)}</span><small>uitgegeven</small></div>`:''}</div>`)}`}
  else if(wk=='avond'){const l=historie();h=l.length?`<div class="aks">${l.slice(0,avn).map(avk).join('')}</div>${l.length>avn?'<button class="more" data-a="avmeer">Meer avonden</button>':''}`:'<p class="emp">Hier komen je avonden, met foto en alles wat je gedronken hebt.</p>'}
  else if(wk=='kaart')h=KV.html();
  else{const m=new Date(t0);m.setDate(1);m.setMonth(m.getMonth()+mon);const y=m.getFullYear(),mo=m.getMonth(),off=(m.getDay()+6)%7,len=new Date(y,mo+1,0).getDate(),mn=m.toLocaleDateString('nl-NL',{month:'long'}),dl=on(sel);
    h=`<div class="top" style="padding:10px 4px"><button class="ib" data-a="mon" data-v="-1" aria-label="Vorige maand">${UI.back}</button><h2>${cap(mn)} ${y}</h2><button class="ib" data-a="mon" data-v="1" aria-label="Volgende maand" ${mon>=0?'disabled style="opacity:.3"':''}>${UI.next}</button></div>
    <div class="cal">${['ma','di','wo','do','vr','za','zo'].map(x=>`<span class="s">${x}</span>`).join('')}${'<span></span>'.repeat(off)}${Array.from({length:len},(_,i)=>{const d=+new Date(y,mo,i+1,6),g=cnt(d);return `<button data-a="day" data-v="${d}" ${d>t0?'disabled':''} aria-pressed="${d==sel}" aria-label="${i+1} ${mn}, ${dr(g)}" class="${!g?'':g>3?'b':'a'}">${i+1}</button>`}).join('')}</div><div class="ond l" style="margin-top:12px">${tags(tag('1 tot 3 drankjes','rood'),tag('4 of meer','vol'))}</div>
    <div class="sec"><h2>${dn(sel,{weekday:'long',day:'numeric',month:'long'})}</h2><button data-a="openday">Toevoegen</button></div><div class="list">${dl.map(item).join('')||'<p class="emp">Niets toegevoegd op deze dag.</p>'}</div>`}
  return `<div class="pg ${wk=='kaart'?'kp':''}">${kopP('Overzicht')}${segm('seg',[['week','Week'],['maand','Maand'],['avond','Avonden'],['kaart','Kaart']],wk)}${h}</div>`}
const wheelIcon=V('<circle cx="24" cy="25" r="21" fill="#fff"/><path d="M24 25V4a21 21 0 0 1 18 10.500zM24 25l18 10.500A21 21 0 0 1 24 46zM24 25L6 35.500a21 21 0 0 1 0-21z" fill="#d42a1a"/><path d="M24 25l18-10.500a21 21 0 0 1 0 21z" fill="#18181b"/><circle cx="24" cy="25" r="5" fill="#18181b"/><path d="M19 0h10l-5 9z" fill="#18181b"/>');
const bottle='<path d="M20 2h8v13q6 4 6 11v17q0 3-3 3H17q-3 0-3-3V26q0-7 6-11z" fill="#2f6b3a"/><path d="M27 15q7 4 7 11v17q0 3-3 3h-3z" fill="#1f4c28"/><path d="M14 28h20v11H14z" fill="#fff"/><circle cx="24" cy="33.500" r="3.500" fill="#d42a1a"/><path d="M19 1h10v5H19z" fill="#f4c23c"/>';
const PIP={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const die=n=>V(`<rect x="4" y="6" width="42" height="42" rx="10" fill="#0003"/><rect x="2" y="2" width="42" height="42" rx="10" fill="#fff" stroke="#d4d4d8"/>${PIP[n].map(p=>`<circle cx="${12+p%3*11}" cy="${12+Math.floor(p/3)*11}" r="4" fill="${n==1?'#d42a1a':'#18181b'}"/>`).join('')}`);
const bombSvg='<path d="M31 13q3-9 11-6" fill="none" stroke="#9a9aa3" stroke-width="3"/><path d="M42 1l1.500 4 4-1-2.500 3.500L48 11l-4.500-.5L41 14l-1-4-4-1.500 4-2z" fill="#f4c23c"/><circle cx="22" cy="29" r="17" fill="#18181b"/><path d="M27 10l7 5-4 5-7-5z" fill="#18181b"/><path d="M36 20a17 17 0 0 1-23 23q17 0 23-23z" fill="#14030a"/><path d="M11 25q2-7 9-8" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>';
const GM=[
['vinger','Vingerkiezer','Leg een vinger op het scherm, één wordt gekozen','','<circle cx="24" cy="18" r="17" fill="#d42a1a"/><circle cx="24" cy="18" r="11" fill="#fff"/><path d="M20 18q0-4 4-4t4 4v11l8 3q4 2 3 6l-2 10H23l-8-12q2-4 5-1z" fill="#ffc4d0" stroke="#18181b" stroke-width="1.500"/>'],
['rad','Draairad','Opdrachten, namen of eigen lijst','pk',''],['fles','Flesje draaien','De fles wijst iemand aan','bl',bottle],
['mex','Mexen','Dobbelen, laagste verliest','wi',''],['nooit','Ik heb nog nooit','Kaarten met stellingen','pk','<path d="M9 14l22-8 11 30-22 8z" fill="#d42a1a"/><rect x="7" y="8" width="25" height="34" rx="4" fill="#fff" stroke="#d4d4d8"/><path d="M15 20q0-5 5-5t5 5q0 3-5 5v3M20 33v.1" fill="none" stroke="#18181b" stroke-width="3.500" stroke-linecap="round"/>'],
['kings','Kingsen','Elke kaart heeft een regel','bl','<rect x="17" y="5" width="25" height="36" rx="4" fill="#ffc4d0" transform="rotate(12 30 23)"/><rect x="7" y="7" width="25" height="36" rx="4" fill="#fff" stroke="#d4d4d8"/><path d="M11 32l-1-13 5 5 4.500-8 4.500 8 5-5-1 13z" fill="#d42a1a"/>'],
['hoger','Hoger of lager','Raad de volgende kaart','wi','<rect x="4" y="6" width="25" height="36" rx="4" fill="#fff" stroke="#d4d4d8"/><path d="M16.500 32q-9-7-6-12 3-3 6 1 3-4 6-1 3 5-6 12z" fill="#d42a1a"/><path d="M38 20V8M33 13l5-5 5 5M38 28v12M33 35l5 5 5-5" fill="none" stroke="#d42a1a" stroke-width="3.500" stroke-linecap="round"/>'],
['bom','Tikkende bom','Noem iets en geef door','pk',bombSvg]];
const gpic=g=>g[0]=='rad'?wheelIcon:g[0]=='mex'?die(5):V(g[4]);

const games=()=>`<div class="pg">${kopP('Spellen')}<div class="gg">${GM.map((g,i)=>`<button data-a="play" data-v="${g[0]}"><span class="gv ${['geel','blauw','paars','groen'][(i+(i>>2)*2)%4]}"><span class="gi">${gpic(g)}</span></span><b>${g[1]}</b></button>`).join('')}</div>
<div class="sec"><h2>Spelers</h2><button data-a="players">Aanpassen</button></div><div class="ond l">${tags(...S.players.map(p=>tag(esc(p),'paars')))}</div></div>`;
const step=(l,a,v)=>`<div class="step"><span>${l}</span><div><button type="button" data-a="${a}" data-v="-1" aria-label="${l} lager">−</button><output>${v}</output><button type="button" data-a="${a}" data-v="1" aria-label="${l} hoger">+</button></div></div>`;
const sw=(k,l,s)=>`<label class="sw"><span>${l}<small>${s}</small></span><input id="s-${k}" type="checkbox" data-s="${k}" ${S[k]?'checked':''}></label>`;
const PAGES={home,dr:dranken,sam:samen,stat,game:games};
/* bijwerken zonder opnieuw op te bouwen: alleen wat anders is verandert, dus foto's en invoer blijven staan */
const sl=e=>e.nodeType!=1?'#'+e.nodeType:e.nodeName+'|'+(e.id||e.dataset.k||e.dataset.f||e.dataset.b||(e.dataset.a?e.dataset.a+'|'+(e.dataset.v||''):''));
function gelijk(o,n){let c=o.firstChild;
  for(const x of[...n.childNodes]){const k=sl(x);let m=c;while(m&&sl(m)!=k)m=m.nextSibling;
    if(!m){o.insertBefore(x,c);continue}
    if(m==c)c=c.nextSibling;else o.insertBefore(m,c);
    if(m.nodeType!=1){if(m.data!=x.data)m.data=x.data;continue}
    if(m.nodeName=='CANVAS'||'vast'in m.dataset)continue;
    const pop='pop'in m.dataset&&m.textContent!=x.textContent;
    for(const a of[...m.attributes])if(a.name!='data-ok'&&!x.hasAttribute(a.name))m.removeAttribute(a.name);
    for(const a of x.attributes)if(m.getAttribute(a.name)!=a.value){m.setAttribute(a.name,a.value);if(a.name=='value'&&m.value!=a.value)m.value=a.value}
    if(m.dataset.s)m.checked=x.hasAttribute('checked');
    gelijk(m,x);
    if(pop&&!calm)m.animate([{transform:'scale(1)'},{transform:'scale(1.28)'},{transform:'scale(1)'}],{duration:320,easing:'cubic-bezier(.3,1.4,.5,1)'})}
  while(c){const z=c.nextSibling;c.remove();c=z}}
/* foto's die al binnen zijn meteen tonen, de rest vloeit in */
const klaarF=e=>e.querySelectorAll('img[data-f]:not([data-ok]),img[data-b]:not([data-ok])').forEach(i=>{if(i.complete&&i.naturalWidth)i.dataset.ok='0'});
function zet(e,h){const t=document.createElement('template');t.innerHTML=h;gelijk(e,t.content);klaarF(e)}
$('app').addEventListener('load',e=>{if((e.target.dataset?.f||e.target.dataset?.b)&&!e.target.dataset.ok)e.target.dataset.ok='1'},true);
$('app').addEventListener('error',e=>{const k=e.target.dataset?.f;if(k){mis.add(k);e.target.outerHTML=img(k)}},true);
addEventListener('online',()=>mis.clear());
function navi(){const lc=actief(),ln=lc&&Cloud.N[lc],lb=$('lbar');if(lb){lb.hidden=!ln||tab=='home'||tab=='sam';zet(lb,ln?`<i class="lv"></i><span class="gr">Je bent live in <b>${esc(ln.name)}</b></span>${UI.next}`:'')}
  zet($('nav'),NAV.map(([i,l])=>`<button data-a="tab" data-v="${i}" ${i==(PC?vanaf:tab)?'aria-current="page"':''}><span>${UI[i]}</span>${l}${i=='sam'&&(actief()||Cloud.F.van.length)?`<em class="${Cloud.F.van.length?'':'g'}"></em>`:''}</button>`).join(''))}
$('main').innerHTML=NAV.map(([i])=>`<section id="p-${i}" hidden></section>`).join('');
const pg=()=>$('p-'+tab);
let was='';
function render(keep=true){const p=pg(),nu=tab+'|'+(PC||''),vorig=was;was=nu;
  for(const x of $('main').children)x.hidden=x!=p;
  zet(p,PAGES[tab]());navi();if(!keep)p.scrollTop=0;
  if(nu!=vorig&&!calm){const diep=PC?1:vorig.split('|')[1]?-1:0;p.animate([{opacity:0,transform:diep?`translateX(${diep*36}px)`:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:diep?260:200,easing:'cubic-bezier(.2,.8,.2,1)'})}
  if(SV=='van')vandaag();KV.sync();laag()}
/* de terugknop van de telefoon sluit eerst wat er openstaat */
let wacht=false,lt=0;
const diepte=()=>!$('sheet').hidden||!!G||($('gate').hidden?!!PC||tab!='home':!!$('gate').dataset.w);
function laag(){clearTimeout(lt);lt=setTimeout(()=>{if(wacht)return;const b=history.state?.b;if(diepte()&&!b)history.pushState({b:1},'');else if(!diepte()&&b){wacht=true;history.back()}},0)}
addEventListener('popstate',()=>{if(wacht){wacht=false;return laag()}if(history.state?.b||linkCode()||linkVr())return;
  if(!$('sheet').hidden)A.shut();else if(G)closeGame();else if(!$('gate').hidden){if($('gate').dataset.w!='code')gate()}else if(PC)A.weg();else if(tab!='home')A.tab('home');laag()});
/* een venster rustig laten verdwijnen: de inhoud verhuist naar een laag die wegschuift */
function uit(el,naar){if(calm||!el.firstChild)return;const g=document.createElement('div');g.className=el.className+' weg';g.inert=true;g.append(...el.childNodes);g.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));$('app').append(g);
  const klaar=()=>g.remove(),o={duration:240,easing:'cubic-bezier(.4,0,.8,.4)',fill:'forwards'};if(naar=='onder'){g.animate([{backgroundColor:'#0000'}],o);g.firstElementChild.animate([{transform:'translateY(100%)'}],o).onfinish=klaar}else g.animate([{transform:'translateX(100%)'}],o).onfinish=klaar;setTimeout(klaar,600)}
/* het drankje springt naar de teller */
function vlieg(el){const a=el?.querySelector('.ph'),z=$('tel');if(calm||!a||!z)return;const f=a.getBoundingClientRect(),t=z.getBoundingClientRect(),c=a.cloneNode(true),x=t.left+t.width/2-f.left-f.width/2,y=t.top+t.height/2-f.top-f.height/2;if(!f.width)return;
  Object.assign(c.style,{position:'fixed',left:f.left+'px',top:f.top+'px',width:f.width+'px',height:f.height+'px',zIndex:40,pointerEvents:'none'});document.body.append(c);
  c.animate([{transform:'none',opacity:1},{transform:`translate(${x*.4}px,${y*.6-46}px) scale(.8)`,opacity:1,offset:.5},{transform:`translate(${x}px,${y}px) scale(.2)`,opacity:0}],{duration:520,easing:'cubic-bezier(.4,.1,.4,1)'}).onfinish=()=>c.remove();setTimeout(()=>c.remove(),900)}
/* ---------- melding en bladen ---------- */
let tt;
const kopie=(t,m)=>(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast(m,0,0,2500),()=>toast('Kopiëren lukt hier niet'));
function toast(m,b,f,ms=4500,b2,f2){clearTimeout(tt);undo=f||null;alt=f2||null;$('toast').innerHTML=`<span>${esc(m)}</span>${b2?`<button data-a="tbtn2">${esc(b2)}</button>`:''}${b?`<button data-a="tbtn">${esc(b)}</button>`:''}`;$('toast').hidden=false;tt=setTimeout(()=>$('toast').hidden=true,ms)}
let back=null;
function sheet(h,label){$('toast').hidden=true;const s=$('sheet'),open=!s.hidden,o=s.firstElementChild;if(!open)back=document.activeElement;
  if(open&&o?.getAttribute('aria-label')==label)zet(o,h);
  else{s.innerHTML=`<div role="dialog" aria-modal="true" aria-label="${label}" tabindex="-1" ${open?'class="wissel"':''}>${h}</div>`;klaarF(s)}
  s.hidden=false;$('shell').inert=true;$('game').inert=true;if(!open)s.firstElementChild.focus({preventScroll:true});laag()}
function shut(){const s=$('sheet');if(!s.hidden)uit(s,'onder');s.hidden=true;s.innerHTML='';$('game').inert=false;$('shell').inert=!!G||!$('gate').hidden;D=null;SV=null;K=null;if(back?.isConnected)back.focus({preventScroll:true});laag()}
const title=t=>`<div class="top"><h2>${t}</h2><button class="ib" data-a="shut" aria-label="Sluiten">${UI.x}</button></div>`;
const loc=t=>{const d=new Date(t);return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${hm(t)}`};
function detail(){SV='det';const c=cat(D.c),own=D.own,sz=c?.sz||[['Shot',35],['Glas',125],['Glas',250],['Flesje',330],['Groot',500]],known=sz.some(s=>s[1]==D.ml);
  sheet(`<div class="top"><h2>${own?'Eigen drankje':D.id?'Aanpassen':'Toevoegen'}</h2><button class="ib" data-a="shut" aria-label="Sluiten">${UI.x}</button></div>
  ${own?`<label>Naam<input id="dn" maxlength="30" value="${esc(D.n)}" autocomplete="off"></label><div class="chips">${[['bier','Bier'],['wit','Wijn'],['shot','Shot'],['mix','Mix']].map(([k,t])=>`<button class="chip" data-a="kind" data-v="${k}" aria-pressed="${k==D.ic}">${t}</button>`).join('')}</div>`
  :`<div class="prod">${pic(D)}<div><h1 style="font-size:26px;margin-bottom:8px">${esc(D.n)}</h1>${tags(D.abv?tag(nf(D.abv)+'% alcohol','rood'):tag('Alcoholvrij','groen'),!D.id&&weg(D.c)&&tag('Niet in huis'))}${c&&!c.los?`<div style="margin-left:-10px;display:flex;align-items:center">${starB(c)}<span class="s" id="stx">${S.fav.includes(c.id)?'In je favorieten':'Bewaar als favoriet'}</span></div>`:''}</div></div>`}
  <div class="chips">${[...sz,...(known?[]:[['Anders',D.ml]])].map(([t,m])=>`<button class="chip" data-a="ml" data-v="${m}" aria-pressed="${m==D.ml}">${t}<small>${m} ml</small></button>`).join('')}</div>
  ${D.id?'':step('Aantal','qty',D.q)}
  <details id="more" ${D.id||own||D.open?'open':''}><summary>Tijd, prijs en alcohol</summary><label>Tijd<input id="dt" type="datetime-local" max="${loc(Date.now())}" value="${loc(D.t||Date.now())}"></label><label class="step" style="display:flex;margin-top:8px">Prijs per stuk in euro<input id="dp" inputmode="decimal" placeholder="0,00" style="width:110px;text-align:center" value="${D.ps??(D.p?nf(D.p,2):'')}"></label>${step('Alcohol','abv',nf(D.abv)+'%')}</details>
  <button class="btn" data-a="savd">${D.id?'Opslaan':'Toevoegen'}</button>${D.id?'<button class="btn l" data-a="del">Verwijderen</button>':c&&S.own.includes(c)?'<button class="btn l" data-a="rmown">Uit mijn drankjes halen</button>':''}`,'Drankje')}
function players(){SV='pl';const c=actief(),nw=c?avond(c).P.map(p=>p.nick.slice(0,14)).filter(n=>!S.players.includes(n)):[];sheet(`${title('Spelers')}<form id="pf" class="code"><input id="pn" maxlength="14" placeholder="Naam" aria-label="Naam van speler" autocomplete="off"><button class="btn">Toevoegen</button></form>${nw.length?'<button class="btn l" data-a="plall">Iedereen van deze avond toevoegen</button>':''}<div class="list fl">${S.players.map((p,i)=>`<div><b class="gr">${esc(p)}</b><button class="ib" data-a="rmp" data-v="${i}" aria-label="${esc(p)} verwijderen" ${S.players.length<3?'disabled style="opacity:.3"':''}>${UI.x}</button></div>`).join('')}</div>`,'Spelers')}
const naamveld=()=>`<label>Naam die vrienden zien<input id="nk" maxlength="20" autocomplete="off" value="${esc(S.nick)}"></label><div class="pick" role="group" aria-label="Kleur">${KL.map((k,i)=>`<button type="button" data-a="kl" data-v="${i}" aria-pressed="${i==S.kl}" aria-label="Kleur ${i+1}" style="background:${k}"></button>`).join('')}</div>`;
const wwveld=(id,l,nieuw)=>`<label class="ww">${l}<button type="button" class="txt" data-a="toonww" data-v="${id}">Toon</button><input id="${id}" type="password" minlength="${nieuw?8:1}" maxlength="200" required autocomplete="${nieuw?'new':'current'}-password" ${nieuw?'placeholder="Minstens 8 tekens"':''}></label>`;
function prof(){SV='prof';const src=Object.entries(PH),f=Cloud.me.f;sheet(`${title('Profiel')}<div class="pf"><button data-a="pfkies" aria-label="Profielfoto kiezen">${ava(ikke(),'g')}<span class="ni">${UI.foto}</span></button><b>${esc(Cloud.me.user)}</b><span><button class="txt" data-a="pfkies">${f?'Andere foto':'Foto toevoegen'}</button>${f?'<button class="txt" data-a="pfweg">Verwijderen</button>':''}</span></div>${naamveld()}
  <h3>Spellen</h3><div style="margin-top:-12px">${sw('snd','Geluid bij spellen','Voor het rad en de bom')}${sw('pts','Punten in plaats van slokken','Spelen zonder drinken')}</div>
  <h3>Account</h3><p class="s" style="margin-top:-12px">${Cloud.klaar()?'Alles is opgeslagen.':'Nog niet alles is opgeslagen. Dat gebeurt zodra je internet hebt.'}</p><div class="list fl"><button data-a="zicht"><span class="gr">Wie ziet wat</span>${chev}</button><button data-a="pers" data-v="${esc(Cloud.id)}"><span class="gr">Bekijk je profiel</span>${chev}</button><button data-a="ww"><span class="gr">Wachtwoord wijzigen</span>${chev}</button><button data-a="copy"><span class="gr">Logboek kopiëren</span>${chev}</button><button data-a="regels" data-v="regels"><span class="gr">Regels en privacy</span>${chev}</button><button data-a="uitlog"><span class="gr">Uitloggen</span></button><button data-a="wegacc"><span class="gr" style="color:var(--link)">Account verwijderen</span></button></div>
  <p class="s">Is iemand niet wakker te krijgen? Bel 112. Vragen over alcohol: <a style="color:var(--link)" href="https://www.alcoholinfo.nl" target="_blank" rel="noopener">alcoholinfo.nl</a></p>
  <details><summary>Bronnen van de foto's</summary><p class="s">Foto's zijn uitgesneden en verkleind. Merknamen en logo's zijn van hun eigenaren; Borrl is niet aan deze merken verbonden.</p><p class="s" style="margin-top:8px;overflow-wrap:anywhere">${src.filter(x=>x[1][2]).map(([k,f])=>`<a style="color:inherit" href="${esc(f[2])}" target="_blank" rel="noopener">${esc(cat(k)?.n||k)}</a> (${esc(f[1])})`).join(', ')}</p></details>`,'Profiel')}
/* regels en privacy op één blad */
const TEKST={regels:[
['18 jaar of ouder','Borrl is alleen voor mensen van 18 jaar en ouder. Geef ook geen alcohol aan iemand die jonger is.'],
['Jij bent zelf verantwoordelijk','Jij beslist of je drinkt, wat je drinkt en hoeveel. Je bent ook zelf verantwoordelijk voor de gevolgen. Borrl houdt alleen bij wat je invult.'],
['Drink bewust','Het advies van de Gezondheidsraad is: drink geen alcohol, of hooguit één glas per dag. Drink niet als je zwanger bent of als het niet samengaat met je medicijnen.'],
['Rijd nooit met drank op','De tijden in Borrl zijn een schatting. Gebruik ze nooit om te bepalen of je mag rijden.'],
['Niemand hoeft te drinken','De ranglijst is geen wedstrijd en in elk spel mag een slok altijd water zijn. Zet niemand onder druk.'],
['Meldingen bij veel drinken','Je krijgt een melding bij 4, 6 en 10 glazen op een avond, en bij 3 glazen binnen een uur. Tot die grens drinken is niet vanzelf veilig: stop eerder als je je niet goed voelt.'],
['Denk aan anderen','Zet alleen foto\'s en namen in Borrl van mensen die dat goed vinden.'],
['Als het misgaat','Bel 112 als iemand niet wakker te krijgen is, vreemd ademt of blijft overgeven. Laat diegene niet alleen. Vragen over alcohol? Kijk op <a href="https://www.alcoholinfo.nl" target="_blank" rel="noopener">alcoholinfo.nl</a>.']],
privacy:[
['Wat Borrl bewaart','Je gebruikersnaam, naam en kleur, je drankjes met tijd en prijs, je vrienden, je avonden, en de foto\'s en locaties die je toevoegt.'],
['Wat alleen jij ziet','Je hele logboek, je prijzen en de meldingen die je krijgt als je veel drinkt.'],
['Wat deelnemers van een avond zien','Je naam, je profielfoto en alles wat je die dag toevoegt, zonder prijzen. De foto bij een gedeelde avond zien alleen de deelnemers.'],
['Wat vrienden zien','Je naam, gebruikersnaam en profielfoto, en de avonden die je start of plant.'],
['De ranglijst','Daar sta je alleen in als je zelf meedoet. Anderen zien dan je naam en je aantallen. Je kunt altijd stoppen.'],
['De kaart','Een locatie bij een avond zet je er zelf bij. Die is te zien voor wie bij de avond was. Vrienden of iedereen zien hem alleen als jij dat aanzet. Voor iedereen wordt de plek afgerond op ongeveer een kilometer, en pas na afloop.'],
['Je profiel','Je kiest zelf of anderen je cijfers zien en welke. Standaard ziet niemand ze.'],
['Je wachtwoord en foto\'s','Je wachtwoord zelf wordt nooit verstuurd of bewaard. De locatie van een foto wordt weggehaald.'],
['Waar het staat','De gegevens staan bij Cloudflare en de app zelf bij GitHub. De kaart komt van OpenFreeMap: die ziet je IP-adres en welk stuk kaart je opent. Zoek je een plek of gebruik je je locatie, dan ziet Photon je IP-adres en die zoekopdracht of plek, maar niet je naam. Er zijn geen advertenties en er wordt niets verkocht.'],
['Alles wissen','Verwijder je account bij je profiel. Je gegevens worden dan direct gewist.']]};
let RT='regels';
function regelsP(v){RT=v||RT;SV='ask';sheet(`${title('Regels en privacy')}${segm('regels',[['regels','Regels'],['privacy','Privacy']],RT)}<div class="rgl" data-k="${RT}">${TEKST[RT].map(([t,p])=>`<div><h3>${t}</h3><p>${p}</p></div>`).join('')}</div>${Cloud.tok&&!(LS('borrl-regels')||{})[Cloud.id]?'<button class="btn" data-a="akk">Ik ga akkoord</button>':'<button class="btn l" data-a="shut">Sluiten</button>'}`,'Regels en privacy')}
/* iedereen gaat één keer akkoord; nieuwe accounts doen dat bij het aanmaken */
const akk=()=>{const r=LS('borrl-regels')||{};r[Cloud.id]=1;LS('borrl-regels',r)};
function eerst(){if((LS('borrl-regels')||{})[Cloud.id])return openLink();SV='ask';sheet(`<h2>De regels van Borrl</h2><div class="rgl">${[0,1,3,4].map(i=>TEKST.regels[i]).map(([t,p])=>`<div><h3>${t}</h3><p>${p}</p></div>`).join('')}</div><button class="btn" data-a="akk">Ik ga akkoord</button><button class="btn l" data-a="regels" data-v="regels">Alle regels en privacy lezen</button>`,'De regels')}
/* meldingen bij veel drinken, gerekend in standaardglazen */
const glazen=()=>on(today()).filter(alc).reduce((s,e)=>s+gl(e),0),trede=g=>g>=10?3+Math.floor((g-10)/3):g>=6?2:g>=4?1:0;
const drukT=()=>{const t=trede(glazen());return t?tag(['Neem even water','Rustig aan','Stop voor vandaag'][Math.min(t,3)-1],t>2?'vol':'geel'):''};
const M112='<p class="m112"><b>Bel 112</b> als iemand niet wakker te krijgen is, vreemd ademt of blijft overgeven. Laat diegene niet alleen.</p>';
function grens(id){const g=glazen(),t=trede(g),r=LS('borrl-grens'),R=r?.d==today()?r:{d:today(),t:0,s:0},uur=S.log.filter(e=>alc(e)&&e.t>Date.now()-H&&e.t<=Date.now()).reduce((s,e)=>s+gl(e),0),snel=uur>=3&&Date.now()-R.s>H,op=t>R.t;
  R.t=t;if(snel)R.s=Date.now();LS('borrl-grens',R);if(!op&&!snel)return;
  const n=Math.floor(g),z=Math.min(t,3),[k,p]=op?[[`${n} glazen: neem even water`,'Je hebt vandaag 4 of meer glazen alcohol op. Drink nu eerst water en eet iets.'],[`${n} glazen: doe rustig aan`,'Dit is veel voor één dag. Vrouwen die elke week 4 of meer glazen op een dag drinken en mannen die er 6 of meer drinken, gelden als zware drinkers. Neem water en rijd niet meer.'],[`${n} glazen: stop voor vandaag`,'Zoveel alcohol kan gevaarlijk zijn. Drink vandaag geen alcohol meer, neem water en blijf bij anderen. Rijd niet.']][z-1]:['Dit gaat snel',`Je hebt ${Math.floor(uur)} glazen alcohol binnen een uur toegevoegd. Alcohol werkt vertraagd, dus je voelt het pas later. Wacht even en neem water.`];
  after0(()=>{SV='ask';sheet(`<div class="mel ${op&&z>2?'vol':'geel'}"><h1>${k}</h1><p>${p}</p></div>${op&&z>2?M112:''}<button class="btn" data-a="wat">Water toevoegen</button><button class="btn l" data-a="shut">Ik snap het</button><button class="txt" style="text-align:center" data-a="gwis" data-v="${esc(id)}">Laatste drankje klopt niet, verwijder het</button><p class="s">Een glas is een standaardglas met 10 gram alcohol. Een groot of sterk drankje telt voor meer.</p>`,'Let op')})}
const after0=f=>setTimeout(()=>{if(Cloud.tok&&$('gate').hidden)f()},calm?0:550);
/* in de spellen: na veel drankjes of een lang spel */
function spelPauze(lang){const n=Math.floor(glazen());SV='ask';sheet(`<div class="mel geel"><h1>${lang?'Tijd voor water':'Speel zonder drank'}</h1><p>${lang?'Jullie spelen al een tijdje. Neem allemaal een glas water voordat je verdergaat. Niemand hoeft te drinken.':`Je hebt vandaag al ${n} glazen alcohol op. Speel liever verder met punten in plaats van slokken.`}</p></div><button class="btn" data-a="punten">Verder met punten</button><button class="btn l" data-a="shut">${lang?'Verder spelen':'Toch met slokken'}</button>`,'Let op')}
function ask(t,p,b,act,v=''){SV='ask';sheet(`${title(t)}<p>${p}</p><button class="btn" data-a="${act}" data-v="${esc(v)}">${b}</button><button class="btn l" data-a="shut">Annuleren</button>`,esc(t))}
const deel='<p class="s">Deelnemers zien je naam en alles wat je vandaag toevoegt, niet wat het kost.</p>';
/* avond starten, plannen of aanpassen. AV = wat er nu is ingevuld */
const start_=()=>avondB({plan:0}),mid=t=>{const d=new Date(t);d.setHours(20,0,0,0);return +d};
function avondB(x){AV={naam:dn(today(),{weekday:'long'})+'avond',st:mid(shift(today(),1)),v:[],...x};avondT()}
function avondT(){SV='st';const p=AV.plan,c=AV.code,n=c&&Cloud.N[c],live=n&&!plan(n),t=c?'Avond aanpassen':p?'Avond plannen':'Start een avond';
  sheet(`${title(t)}<form id="sf" style="display:grid;gap:16px"><label>Naam van de avond<input id="an" maxlength="30" autocomplete="off" value="${esc(AV.naam)}"></label>
  ${p&&!live?`<label>Wanneer<input id="ast" type="datetime-local" required min="${loc(Date.now())}" max="${loc(Date.now()+182*24*H)}" value="${loc(AV.st)}"></label>`:''}
  <div class="list"><button type="button" data-a="avpl"><span class="ni">${UI.pin}</span><span class="gr"><b>Locatie</b><small>${AV.p?esc(AV.p[2]||'Gekozen op de kaart'):'Mag leeg blijven'}</small></span>${chev}</button></div>
  <div><h3>Wat is er in huis?</h3><p class="s">${AV.v.length?'Dit staat bij iedereen vooraan.':'Mag leeg blijven. Wat je hier kiest staat bij iedereen vooraan.'}</p></div>
  ${AV.v.length?`<div class="list hl">${AV.v.map((x,i)=>`<div data-k="v${esc(x.c)}">${pic(x)}<span class="gr"><b>${esc(x.n)}</b><select data-e="${i}" aria-label="Verpakking van ${esc(x.n)}">${Object.entries(MV2).map(([k,m])=>`<option value="${k}" ${x.k&&k==x.e?'selected':''}>${cap(m[x.k==1?0:1])}</option>`).join('')}<option value="0" ${x.k?'':'selected'}>Onbeperkt</option></select></span>${x.k?`<span class="stp"><button type="button" data-a="vk" data-v="${i}:-1" aria-label="${x.k==1?esc(x.n)+' weghalen':'Minder '+esc(x.n)}">−</button><output>${x.k}</output><button type="button" data-a="vk" data-v="${i}:1" aria-label="Meer ${esc(x.n)}">+</button></span>`:`<button type="button" class="ib" data-a="vk" data-v="${i}:x" aria-label="${esc(x.n)} weghalen">${UI.x}</button>`}</div>`).join('')}</div>`:''}
  <button type="button" class="btn l" data-a="vkies">${AV.v.length?'Meer drankjes kiezen':'Drankjes kiezen'}</button>
  ${c?'':`<p class="s">Je vrienden kunnen meedoen, en iedereen met de code. ${p?'Pas als de avond begint zien deelnemers wat iedereen drinkt.':'Deelnemers zien je naam en alles wat je vandaag toevoegt, niet wat het kost.'}</p>`}
  <button class="btn">${c?'Opslaan':p?'Plannen':'Starten'}</button></form>`,'Avond')}
/* naam, locatie en verwijderen, ook na afloop */
let AP=null;
function pas(c){const a=avond(c);if(!a)return;AP={c,naam:AP?.c==c?AP.naam:a.n.name};SV='pas';
  sheet(`${title('Avond aanpassen')}<form id="af" style="display:grid;gap:16px"><label>Naam van de avond<input id="afn" maxlength="30" autocomplete="off" value="${esc(AP.naam)}"></label>
  <div class="list"><button type="button" data-a="pasp"><span class="ni">${UI.pin}</span><span class="gr"><b>Locatie</b><small>${a.n.p?esc(a.n.p[2]||'Gekozen op de kaart'):'Nog niet gekozen'}</small></span>${chev}</button></div>
  <button class="btn">Opslaan</button><button type="button" class="txt" style="text-align:center" data-a="vweg" data-v="${esc(c)}">Avond verwijderen</button></form>`,'Avond aanpassen')}
async function pasOp(){const{c,naam}=AP,n=naam.trim();if(solo(c)){const d=c.slice(1);if(n&&n!=dn(+d,{weekday:'long'})+'avond')S.nm[d]=n;else if(S.nm[d])S.nm[d]='';save()}else await Cloud.doe('/night/edit',{code:c,name:n});AP=null;shut();render();toast('Opgeslagen',0,0,1500)}
async function avWeg(c){if(solo(c)){const d=+c.slice(1);if(Cloud.D[d])await Cloud.api('/photo/no',{dag:d});if(Cloud.L[d])await Cloud.api('/place',{dag:d});rm(on(d).map(e=>e.id));if(S.nm[d])S.nm[d]='';save();await Cloud.avonden()}else{if(c==S.nu)await Cloud.nu();await Cloud.api('/night/delete',{code:c});delete Cloud.oud[c];await Promise.all([Cloud.samen(),Cloud.avonden()])}
  AP=null;shut();if(PC)A.weg();else render();toast('Avond verwijderd',0,0,2000)}

/* ---------- kaart ---------- */
let LIB;const lib=()=>LIB??=new Promise((ok,nee)=>{const v='?v=5.24.2',l=document.createElement('link'),s=document.createElement('script');l.rel='stylesheet';l.href='lib/maplibre.css'+v;s.src='lib/maplibre.js'+v;s.onload=()=>{maplibregl.setWorkerUrl('lib/maplibre-worker.js'+v);ok(maplibregl)};s.onerror=()=>{LIB=null;s.remove();nee(new Error('De kaart kan niet worden geladen. Controleer je internet.'))};document.head.append(l,s)});
const donker=()=>matchMedia('(prefers-color-scheme:dark)').matches;
async function landkaart(el,o){const M=await lib();if(!el.isConnected)return null;const m=new M.Map({container:el,style:'https://tiles.openfreemap.org/styles/'+(donker()?'dark':'positron'),attributionControl:false,dragRotate:false,pitchWithRotate:false,touchPitch:false,maxZoom:18,center:[5.3,52.2],zoom:6,...o});m.touchZoomRotate.disableRotation();m.on('error',()=>{});return m}
const BRON='<p class="s bron">© OpenStreetMap, OpenMapTiles, OpenFreeMap</p>';
const KV={w:'ik',V:null,A:null,t:0,sel:null,m:null,el:null,M:[],C:[],key:'',
  leeg(){this.V=this.A=this.sel=null;this.t=0;this.w='ik';this.key=this.fw=''},
  lijst(){if(this.w!='ik')return(this.w=='vr'?this.V:this.A)||[];const c=actief(),n=c&&Cloud.N[c];return[...(n?.p?[{c,naam:n.name,dag:n.day,f:n.f,p:n.p,live:1,host:n}]:[]),...historie().filter(x=>x.p)].map(x=>({...x,id:x.c,mij:1}))},
  html(){const l=this.lijst(),s=this.sel?.map(i=>l.find(x=>x.id==i)).filter(Boolean)||[],wacht=this.w!='ik'&&!this.V;
    return `<div class="kb"><div class="kaartv" id="kv" data-vast></div><div class="kt flt">${kiesB('kw','Welke avonden',KZ.kw[1].find(x=>x[0]==this.w)[1])}<button class="kz" data-a="zicht" aria-label="Wie ziet jouw avonden">${UI.oog}</button></div>
    ${s.length?`<div class="kk"><button class="ib" data-a="kdicht" aria-label="Sluiten">${UI.x}</button>${s.map(x=>`<button class="kr2" data-a="kopen" data-v="${esc(x.id)}">${x.f?`<span class="kf">${foto(x.f)}</span>`:x.h?ava(x.h):`<span class="ni">${UI.pin}</span>`}<span class="gr"><b>${esc(x.naam)}</b>${tags(x.live?liveT:datT(x.dag),x.h?tag('Host: '+esc(x.h.nick),'geel'):'')}</span>${chev}</button>`).join('')}</div>`
    :!l.length&&!wacht?`<div class="kk leeg"><p><b>${{ik:'Nog geen avonden op de kaart',vr:'Nog geen avonden van vrienden',alle:'Nog geen openbare avonden'}[this.w]}</b></p><p class="s">${this.w=='ik'?'Open een avond, tik op Aanpassen en kies een locatie.':'Je ziet ze zodra iemand ze zichtbaar maakt.'}</p></div>`:''}</div>${BRON}`},
  async haal(){if(Date.now()-this.t<6e4)return;this.t=Date.now();try{const r=await Cloud.api('/places');for(const x of[...r.V,...r.A])x.naam||=dn(x.dag,{weekday:'long'})+'avond';this.V=r.V;this.A=r.A;if(tab=='stat'&&wk=='kaart'&&!PC)render()}catch(e){this.t=0;if(e.message&&!e.uit)toast(e.message)}},
  async sync(){const el=$('kv');if(this.el&&this.el!=el){this.m?.remove();this.m=this.el=null;this.M=[];this.key=this.fw=''}if(!el||tab!='stat'||PC)return;
    if(!this.el){this.el=el;el.classList.add('sk');try{const m=await landkaart(el);if(!m||this.el!=el){m?.remove();return}this.m=m;m.on('load',()=>el.classList.remove('sk'));m.on('moveend',()=>this.groepeer());m.on('click',()=>{if(this.sel){this.sel=null;render()}})}catch(e){this.el=null;el.classList.remove('sk');toast(e.message);return}}
    if(!this.m)return;this.m.resize();const l=this.lijst(),key=this.w+JSON.stringify(l.map(x=>[x.id,x.p,x.f,x.live]));if(key==this.key)return;const nieuw=this.fw!=this.w;this.key=key;
    if(nieuw&&l.length){this.fw=this.w;const x=l.map(i=>i.p[1]),y=l.map(i=>i.p[0]);this.m.fitBounds([[Math.min(...x),Math.min(...y)],[Math.max(...x),Math.max(...y)]],{padding:{top:130,bottom:50,left:50,right:50},maxZoom:this.w=='alle'?11:14,animate:false})}this.groepeer(1)},
  /* wat op het scherm over elkaar valt wordt één speld met een getal */
  groepeer(moet){const l=this.lijst(),G=[];for(const x of l){const q=this.m.project([x.p[1],x.p[0]]),g=G.find(g=>Math.hypot(g.q.x-q.x,g.q.y-q.y)<46);g?g.l.push(x):G.push({q,l:[x]})}const k=G.map(g=>g.l.map(x=>x.id).join()).join('|');if(k==this.gk&&!moet)return;this.gk=k;this.M.forEach(m=>m.remove());this.C=G;
    this.M=G.map((g,i)=>{const x=g.l.find(x=>x.live)||g.l[0],e=document.createElement('button');e.className='km'+(x.live?' bz':'');e.dataset.a='km';e.dataset.v=i;e.setAttribute('aria-label',g.l.length>1?g.l.length+' avonden':x.naam);e.innerHTML=`<span>${x.f?foto(x.f):x.h?ava(x.h):x.host?.host&&hostVan(x.host)?ava(hostVan(x.host)):ava(ikke())}</span>${g.l.length>1?`<i>${g.l.length}</i>`:''}`;klaarF(e);return new maplibregl.Marker({element:e,anchor:'bottom'}).setLngLat([x.p[1],x.p[0]]).addTo(this.m)})},
  kies(i){const l=this.C[i]?.l;if(!l)return;const x=l.map(i=>i.p[1]),y=l.map(i=>i.p[0]),b=[[Math.min(...x),Math.min(...y)],[Math.max(...x),Math.max(...y)]];if(b[1][0]-b[0][0]>4e-4||b[1][1]-b[0][1]>4e-4){if(this.m.getZoom()<16)return this.m.fitBounds(b,{padding:80,maxZoom:17})}this.sel=l.map(x=>x.id);render();this.m.easeTo({center:b[0],offset:[0,-60]})}};
/* plaats of adres zoeken, of de naam bij een punt */
async function zoekPlek(z,lat,lon){const om=lat!=null,u=z?'api/?limit=6&q='+encodeURIComponent(z)+(om?`&lat=${lat.toFixed(1)}&lon=${lon.toFixed(1)}`:''):`reverse?limit=1&lat=${lat.toFixed(4)}&lon=${lon.toFixed(4)}`;
  const r=await fetch('https://photon.komoot.io/'+u,{signal:AbortSignal.timeout(9000)}).then(r=>r.ok?r.json():null).catch(()=>null);if(!Array.isArray(r?.features))throw new Error('Zoeken lukt nu niet. Schuif de kaart zelf naar de plek.');const gezien=new Set();
  return r.features.filter(f=>Array.isArray(f.geometry?.coordinates)).map(({geometry:{coordinates:[x,y]},properties:p})=>{const st=[p.street,p.housenumber].filter(Boolean).join(' '),n=String(p.name||st||p.city||'Plek').slice(0,60),s=[...new Set([p.name?st:'',p.city||p.county,p.country])].filter(v=>v&&v!=n).join(', ');return{n,s,lat:+y,lon:+x}}).filter(p=>{const k=p.n+'|'+p.s;return!gezien.has(k)&&gezien.add(k)})}
/* locatie kiezen: schuif de kaart onder de speld */
let PL=null;
async function plekS(p,klaar,terug){PL={p,naam:p?.[2]||'',klaar,terug,res:null,m:null};plekT2();const el=$('pkv'),q=PL;try{const l=p||KV.lijst()[0]?.p,m=await landkaart(el,l?{center:[l[1],l[0]],zoom:p?15:11}:{});if(PL!=q){m?.remove();return}q.m=m;m?.on('load',()=>el.classList.remove('sk'))}catch(e){toast(e.message)}}
function plekT2(){SV='plek';sheet(`${title('Locatie')}<form id="zf" class="code"><input id="plz" type="search" maxlength="80" placeholder="Zoek een plaats of adres" aria-label="Zoek een plaats of adres" autocomplete="off" enterkeyhint="search"><button class="btn">Zoek</button></form>
  <div class="pkb"><div class="kaartv sk" id="pkv" data-vast></div><span class="pn">${V('<path d="M24 46s15-15 15-27a15 15 0 0 0-30 0c0 12 15 27 15 27z" fill="#d42a1a" stroke="#fff" stroke-width="2.500"/><circle cx="24" cy="19" r="5.500" fill="#fff"/>')}</span><button class="hr" data-a="hier" aria-label="Mijn locatie gebruiken">${UI.hier}</button>
  ${PL.res?`<div class="zr">${PL.res.length?PL.res.map((r,i)=>`<button data-a="zk" data-v="${i}"><b>${esc(r.n)}</b><small>${esc(r.s)}</small></button>`).join(''):'<p class="emp">Niets gevonden.</p>'}</div>`:''}</div>
  ${BRON}<label>Naam van de plek<input id="pln" maxlength="60" autocomplete="off" placeholder="Mag leeg blijven" value="${esc(PL.naam)}"></label>
  <p class="s">${Cloud.kz?'Je '+(Cloud.kz>1?'avonden staan voor iedereen':'vrienden zien je avonden')+' op de kaart.':'Alleen wie bij de avond is ziet deze plek.'} <button type="button" class="lnk" data-a="zicht">Aanpassen</button></p>
  <button class="btn" data-a="plok">Opslaan</button>${PL.p?'<button class="txt" style="text-align:center" data-a="plweg">Locatie weghalen</button>':''}`,'Locatie')}
const plekKlaar=async p=>{const q=PL;await q.klaar(p);q.m?.remove();PL=null};
/* drankjes aantikken voor de lijst */
let vz='';
const EH={'Bier':['krat',1],'Speciaalbier':['krat',1],'Blikjes en mix':['blik',6],'Shotjes':['fles',1],'Sterke drank':['fles',1],'Wijn en bubbels':['fles',2],'Cocktails en mixdrank':['stuk',0],'Alcoholvrij':['fles',0]};
const vrijen=()=>{const q=plain(vz.trim()),l=all().filter(c=>!q||plain(c.n+' '+c.g).includes(q));return ['Eigen drankjes',...GR].map(g=>[g,l.filter(c=>c.g==g)]).filter(x=>x[1].length).map(([g,l])=>`<h3 style="margin-top:6px">${g}</h3><div class="shelf vs">${l.map(c=>{const o=AV.v.some(x=>x.c==c.id);return `<button type="button" class="bot" data-a="vt" data-v="${esc(c.id)}" aria-pressed="${o}">${pic(c)}<span class="nm">${esc(c.n)}</span>${o?`<i>${UI.ok}</i>`:''}</button>`}).join('')}</div>`).join('')||'<p class="emp">Geen drankje gevonden.</p>'};
function vkies(){SV='vk';sheet(`<div class="top vt"><h2>Wat is er in huis?</h2><button class="mini" data-a="vklaar">Klaar</button></div><input id="vz" type="search" placeholder="Zoeken" aria-label="Zoek een drankje" autocomplete="off" value="${esc(vz)}"><div id="vr" style="display:grid;gap:12px;min-height:50vh;align-content:start">${vrijen()}</div>`,'Drankjes kiezen')}
function meedoen(n){SV='st';const p=plan(n);sheet(`${title(esc(n.name))}${tags(p?tag(kort(n.st),'blauw'):liveT,hostT(n))}${n.v?.length?`<div><h3 style="margin-bottom:8px">In huis</h3>${huisL(n.v)}</div>`:''}${p?'<p class="s">Vanaf dan zien deelnemers je naam en alles wat je die dag toevoegt, niet wat het kost.</p>':deel}${!p&&actief()?'<p class="s">Je verlaat dan de avond waar je nu in zit.</p>':''}<button class="btn" data-a="mee2" data-v="${esc(n.code)}">${p?'Aanmelden':'Meedoen'}</button>`,'Meedoen')}
async function zoek(c){try{const{n}=await Cloud.api('/night/find',{code:c});n.code==actief()?A.tab('sam'):(Cloud.mijn||[]).includes(n.code)&&plan(n)?A.oud(n.code):meedoen(n)}catch(e){toast(e.message)}}
function inv(v){SV='inv';const c=v||actief();sheet(`${title('Uitnodigen')}<div><p class="s" style="text-align:center">Code</p><p class="big">${c}</p></div><button class="btn" data-a="cpl" data-v="${c}">Link delen</button><p class="s">Je vrienden in Borrl zien deze avond vanzelf bij Samen.</p>`,'Uitnodigen')}
function opt(){const c=actief(),n=Cloud.N[c];SV='opt';sheet(`${title(esc(n.name))}<div class="list fl"><button data-a="prof"><span class="gr">Je naam en kleur</span>${chev}</button>${n.host==Cloud.id?`<button data-a="plan" data-v="${c}"><span class="gr">Naam, locatie en wat er in huis is</span>${chev}</button>`:''}<button data-a="plan"><span class="gr">Nieuwe avond plannen</span>${chev}</button><button data-a="leave"><span class="gr">Avond verlaten</span></button>${n.host==Cloud.id?'<button data-a="end"><span class="gr" style="color:var(--link)">Avond beëindigen voor iedereen</span></button><button data-a="vweg" data-v="'+c+'"><span class="gr" style="color:var(--link)">Avond verwijderen</span></button>':''}</div>`,'Opties')}
const vraagV=async q=>{const r=await Cloud.doe('/friend',q);if(SV=='mens')mens(MV);toast(r.vriend?'Je bent nu vrienden met '+r.nick:'Verzoek verstuurd naar '+r.nick,0,0,3000)};
let PE=null;
/* profiel van iemand; cijfers alleen als diegene dat aan heeft gezet */
async function persoon(id){PE={id,d:PE?.id==id?PE.d:null};persT();try{const d=await Cloud.api('/person?id='+encodeURIComponent(id));if(PE?.id!=id||SV!='pers')return;PE.d=d;persT()}catch(e){if(PE?.id!=id||SV!='pers'||e.uit)return;PE.fout=1;persT();if(e.message)toast(e.message)}}
function persT(){const{id,d,fout}=PE,ik=id==Cloud.id,P=[...Cloud.F.ja,...Cloud.F.van,...Cloud.ken,...Cloud.P,...(Cloud.oud[PC]||[]),...(Cloud.R[rw+rp]?.L[rs]||[]),...(KV.V||[]).map(x=>x.h),...(KV.A||[]).map(x=>x.h)],p=ik?ikke():d||P.find(p=>p.id==id)||{nick:''},n=Cloud.open.find(n=>n.host==id&&!plan(n)),C=d?.C||{};SV='pers';
  const t=[C.dr!=null&&['rood',C.dr,C.dr==1?'drankje in 30 dagen':'drankjes in 30 dagen'],C.av!=null&&['blauw',C.av,C.av==1?'avond uit':'avonden uit'],C.vr!=null&&['paars',C.vr,C.vr==1?'vriend':'vrienden'],d?.samen>0&&['groen',d.samen,d.samen==1?'avond samen':'avonden samen']].filter(Boolean);
  sheet(`<div class="top"><span class="ib"></span><button class="ib" data-a="shut" aria-label="Sluiten">${UI.x}</button></div><div class="pf pers">${ava(p,'g')}<h1>${esc(p.nick)}</h1>${tags(d?.user&&tag('@'+esc(d.user)),d?.vriend&&tag('Vriend','groen'),d?.sinds&&tag('Sinds '+new Date(d.sinds).toLocaleDateString('nl-NL',{month:'short',year:'numeric'}),'blauw'))}</div>
  ${!d&&!fout?laden(vlak(92)+'<div style="height:10px"></div>'+vlak(92)):''}${t.length?`<div class="figs pr">${t.map(([k,v,l])=>`<div class="${k}"><span class="d">${v}</span><small>${l}</small></div>`).join('')}</div>`:''}
  ${C.top?`<div class="list"><div>${pic(C.top)}<span class="gr"><small>Drinkt het vaakst</small><b>${esc(C.top.n)}</b></span></div></div>`:''}
  ${d&&!Object.keys(C).length?`<p class="s" style="text-align:center">${ik?'Je laat nog geen cijfers zien.':esc(p.nick)+' laat geen cijfers zien.'}</p>`:''}
  ${ik?`${d&&!Cloud.pz?'<p class="s" style="text-align:center">Alleen jij ziet dit nu.</p>':''}<button class="btn l" data-a="zicht">Wie ziet wat</button>`:`${n?`<button class="btn" data-a="mee" data-v="${esc(n.code)}">Meedoen met ${esc(n.name)}</button>`:''}${d?.gevraagd&&!d.vriend?'<p class="s" style="text-align:center">Je verzoek is verstuurd.</p>':d?.kan&&!d.vriend?`<button class="btn" data-a="vid" data-v="${esc(id)}">Vriend toevoegen</button>`:''}${d?.vriend?`<button class="txt" style="text-align:center" data-a="fweg" data-v="${esc(id)}">Vriend verwijderen</button>`:''}`}`,'Profiel bekijken')}
const vriend=persoon;
/* alles wat je kunt laten zien op één plek */
function zicht(){SV='zicht';const rij=(k,t,s='')=>`<div><h3>${t}</h3>${segm('zv',[[k+':0','Niemand'],[k+':1','Vrienden'],[k+':2','Iedereen']],k+':'+Cloud[k])}${s?`<p class="s">${s}</p>`:''}</div>`;
  sheet(`${title('Wie ziet wat')}<div class="zv">${rij('lb','Je plek in de ranglijst')}${rij('kz','Je avonden op de kaart',Cloud.kz==2?'Vrienden zien de precieze plek. Anderen zien alleen afgelopen avonden, op ongeveer een kilometer nauwkeurig.':Cloud.kz?'Vrienden zien de precieze plek, ook als een avond bezig is.':'Wie bij de avond was ziet de plek altijd.')}${rij('pz','Cijfers op je profiel')}
  ${Cloud.pz?`<div class="chips">${[[1,'Drankjes'],[2,'Avonden uit'],[4,'Meest gedronken'],[8,'Aantal vrienden']].map(([b,t])=>`<button class="chip" data-a="zw" data-v="${b}" aria-pressed="${!!(Cloud.pw&b)}">${t}</button>`).join('')}</div>`:''}</div><button class="btn l" data-a="pers" data-v="${esc(Cloud.id)}">Bekijk je profiel</button>`,'Wie ziet wat')}
const zetZ=(k,v)=>{const o=Cloud[k];if(o==v)return;Cloud[k]=v;zicht();if(k=='lb')Cloud.R={};Cloud.api('/visible',{[k]:v}).then(()=>{if(k=='lb')haalR();return Cloud.samen()}).then(()=>{if(SV=='zicht')zicht();Cloud.draw()}).catch(e=>{if(!e.uit){Cloud[k]=o;if(SV=='zicht')zicht();if(e.message)toast(e.message)}})};
function ww(){SV='ask';sheet(`${title('Wachtwoord wijzigen')}<form id="wf" style="display:grid;gap:16px"><input type="text" value="${esc(Cloud.me.user)}" autocomplete="username" hidden>${wwveld('w0','Huidig wachtwoord')}${wwveld('w1','Nieuw wachtwoord',1)}<p class="s">Je andere toestellen worden uitgelogd en je krijgt een nieuwe herstelcode.</p><button class="btn">Wijzigen</button></form>`,'Wachtwoord wijzigen')}
function wegacc(){SV='ask';sheet(`${title('Account verwijderen')}<form id="xf" style="display:grid;gap:16px"><p>Je logboek, vrienden en avonden worden direct gewist. Dit kun je niet terugdraaien.</p><input type="text" value="${esc(Cloud.me.user)}" autocomplete="username" hidden>${wwveld('w2','Wachtwoord')}<button class="btn">Definitief verwijderen</button></form>`,'Account verwijderen')}
function mens(id){const a=avond(PC||actief()),p=a?.P.find(p=>p.id==id);if(!p)return;MV=id;const l=p.l.map(obj).sort((x,y)=>y.t-x.t);SV='mens';
  sheet(`<div class="top">${ava(p,'g')}<button class="ib" style="align-self:start" data-a="shut" aria-label="Sluiten">${UI.x}</button></div><div><h1>${esc(p.nick)}</h1><div style="margin-top:8px">${tags(tag(dr(telA(p.l)),'rood'),tag(telW(p.l)+' water','blauw'),p.id==a.n.host&&tag('Host','geel'))}</div></div>${Cloud.ken.some(k=>k.id==id)?`<button class="btn" data-a="vid" data-v="${esc(id)}">Vriend toevoegen</button>`:''}<button class="btn l" data-a="pers" data-v="${esc(id)}">Profiel bekijken</button><div class="list">${groepM(l).map(g=>`<div>${picM(g[0])}<span class="gr"><b>${esc(g[0].n)}</b><small>${maatT(g[0])}</small></span><em>${g.length}</em></div>`).join('')||'<p class="emp">Nog niets gedronken.</p>'}</div>`,'Deelnemer')}
function grp(id){const e=S.log.find(e=>e.id==id);if(!e)return;const l=on(day0(e.t)).filter(x=>x.c==e.c&&x.n==e.n&&x.ml==e.ml);if(l.length==1)return A.edit(id);SV='grp';sheet(`${title(esc(e.n))}<div class="list">${l.map(item).join('')}</div>`,'Aanpassen')}

/* ---------- kaart om te delen ---------- */
function bron(v){const a=v&&avond(v);return a&&a.P.some(p=>p.l.length)?{naam:a.n.name,dag:a.n.day,P:a.P,f:a.n.f}:null}
const svgSrc=h=>{const b=h.match(/viewBox="([^"]+)"/)[1].split(' ');return 'data:image/svg+xml,'+encodeURIComponent(h.replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${b[2]*10}" height="${b[3]*10}" `))};
const bronF=x=>{const c=cat(x.c),k=c?.ph||c?.id,t=svgSrc(window.ETIKET[k]?fles(window.ETIKET[k]):V(ICO[c?.ic||x.ic]||ICO.mix));return{src:PH[k]&&!mis.has(k)?src(k):t,alt:t}};
function gegevens(){const{b}=K,P=b.P.length<2?b.P:K.ik?b.P.filter(p=>p.id==Cloud.id):b.P,l=P.flatMap(p=>p.l.map(obj)),t=l.map(x=>x.t).filter(Boolean),a=t.length?hm(Math.min(...t)):'',z=t.length?hm(Math.max(...t)):'';
  return{...K,naam:b.naam,datum:dn(b.dag),tijd:a==z?a:a+' tot '+z,totaal:l.filter(alc).length,water:l.filter(x=>x.c=='water').length,mensen:P.length,namen:K.namen&&!K.ik&&b.P.length>1?b.P.map(p=>p.nick):[],
    top:flessen(tel(l.filter(x=>x.c!='water'))).sort((x,y)=>y.k-x.k).map(t=>({n:t.n+(t.V?t.wijn?', glas':', shotje':''),k:t.k,V:t.V,ml:t.ml,wijn:t.wijn,...bronF(t)}))}}
let kn=0,kb=null;
const kan=()=>{try{return!!navigator.canShare?.({files:[new File([''],'a.png',{type:'image/png'})]})}catch(e){return false}};
function kaart(){SV='kaart';const keus=(k,l)=>`<div class="segm">${l.map(([v,t])=>`<button data-a="ks" data-v="${k}:${v}" aria-pressed="${(k=='wie'?K.ik?'ik':K.namen?'namen':'alle':K[k])==v}">${t}</button>`).join('')}</div>`,meer=K.b.P.length>1,d=kan();
  sheet(`${title('Kaart maken')}<div class="kv"><canvas id="kc" width="1080" height="1920" class="sk" role="img" aria-label="Voorbeeld van je kaart"></canvas></div>
  ${keus('soort',[['groep','Groep'],['raster','Raster'],['foto','Foto'],['bon','Bon']])}
  <div class="kr"><div class="pick" role="group" aria-label="Kleur">${Object.entries(Kaart.KLEUR).map(([k,c])=>`<button data-a="ks" data-v="kleur:${k}" aria-pressed="${k==K.kleur}" aria-label="${c.naam}" style="background:${c.bg}"></button>`).join('')}</div>${keus('maat',[['story','Story'],['post','Bericht']])}</div>
  ${K.soort=='foto'?'<button class="btn l" data-a="kfoto">Andere foto kiezen</button>':''}${meer?keus('wie',[['alle','Iedereen'],['namen','Met namen'],['ik','Alleen ik']]):''}
  <div class="${d?'full two':''}">${d?'<button class="btn l" data-a="kop">Opslaan</button><button class="btn" data-a="kdeel">Delen</button>':'<button class="btn full" data-a="kop">Afbeelding opslaan</button>'}</div>`,'Kaart maken');teken()}
async function teken(){const n=++kn;kb=null;if(K.soort=='foto'&&!K.foto&&K.b.f){const u=await Beeld.haal(K.b.f);if(n!=kn||!K)return;K.foto=u}const v=await Kaart.teken(gegevens()).catch(()=>null),c=$('kc');if(n!=kn||!c||!K)return;if(!v)return toast('De kaart kon niet gemaakt worden');
  c.width=v.width;c.height=v.height;c.getContext('2d').drawImage(v,0,0);c.classList.remove('sk');v.toBlob(b=>{if(n==kn)kb=b},'image/png')}
const naamK=()=>'borrl-'+(plain(K.b.naam).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'avond')+'.png';
async function deelK(){if(!kb)return toast('Nog even, de kaart wordt gemaakt',0,0,1500);try{await navigator.share({files:[new File([kb],naamK(),{type:'image/png'})]})}catch(e){if(e.name!='AbortError')opslaanK()}}
function opslaanK(){if(!kb)return toast('Nog even, de kaart wordt gemaakt',0,0,1500);const a=document.createElement('a'),u=URL.createObjectURL(kb);a.href=u;a.download=naamK();document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)}

/* ---------- foto's kiezen en plaatsen ---------- */
function kies(f){const i=document.createElement('input');i.type='file';i.accept='image/*';i.hidden=true;i.onchange=()=>{const x=i.files[0];i.remove();if(x)f(x)};document.body.append(i);i.click()}
/* opnieuw tekenen maakt de foto kleiner en haalt gegevens zoals de locatie eruit */
async function laadFoto(f,max){const u=URL.createObjectURL(f),i=new Image();try{i.src=u;await i.decode();const s=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*s);c.height=Math.round(i.naturalHeight*s);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);return c}catch(e){throw new Error('Deze foto kan niet worden geopend. Kies een andere.')}finally{URL.revokeObjectURL(u)}}
function jpeg(c,max){for(let q=.84;;q-=.08){const d=c.toDataURL('image/jpeg',q).split(',')[1];if(d.length<=max)return d;if(q<.35){const k=document.createElement('canvas');k.width=c.width*.75|0;k.height=c.height*.75|0;k.getContext('2d').drawImage(c,0,0,k.width,k.height);c=k;q=.84}}}
const waar=v=>solo(v)?{dag:+v.slice(1)}:{code:v};
const avondFoto=v=>kies(async f=>{try{toast('Foto wordt geplaatst',0,0,2e4);const d=jpeg(await laadFoto(f,1280),44e4),{id}=await Cloud.api('/photo',{d,...waar(v)});await Beeld.bewaar(id,naarBlob(d));await Promise.all([Cloud.samen(),Cloud.avonden()]);if(SV=='fz')shut();render();toast('Foto geplaatst',0,0,1800)}catch(e){if(e.message)toast(e.message);else $('toast').hidden=true}});
function fotoZien(v){const a=avond(v);if(!a?.n.f)return;SV='fz';const mag=a.n.solo||a.n.fv==Cloud.id||a.n.host==Cloud.id;
  sheet(`${title(esc(a.n.name))}<div class="fz">${foto(a.n.f)}</div>${mag?`<div class="full two"><button class="btn l" data-a="fweg3" data-v="${esc(v)}">Verwijderen</button><button class="btn" data-a="fkies" data-v="${esc(v)}">Andere foto</button></div>`:''}`,'Foto')}
/* profielfoto: schuiven en vergroten tot hij goed in de cirkel past */
let SN=null;
async function snij(f){try{SN={c:await laadFoto(f,1400),z:1,x:.5,y:.5}}catch(e){return toast(e.message)}SV='snij';
  sheet(`${title('Profielfoto')}<canvas id="sc" class="snij" width="640" height="640" role="img" aria-label="Uitsnede van je foto"></canvas><label>Grootte<input id="sz" type="range" min="1" max="4" step="0.01" value="1"></label><p class="s">Schuif de foto op zijn plek.</p><button class="btn" data-a="snijok">Opslaan</button>`,'Profielfoto');snijT();
  const c=$('sc');let p=null;c.onpointerdown=e=>{p=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!p)return;const s=Math.min(SN.c.width,SN.c.height)/SN.z/c.clientWidth;SN.x-=(e.clientX-p[0])*s/SN.c.width;SN.y-=(e.clientY-p[1])*s/SN.c.height;p=[e.clientX,e.clientY];snijT()};c.onpointerup=c.onpointercancel=()=>p=null}
function snijT(k=$('sc')){const{c,z}=SN,m=Math.min(c.width,c.height)/z,g=(v,l)=>Math.max(m/2/l,Math.min(1-m/2/l,v));SN.x=g(SN.x,c.width);SN.y=g(SN.y,c.height);const x=k.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,SN.x*c.width-m/2,SN.y*c.height-m/2,m,m,0,0,k.width,k.height)}
async function snijKlaar(){const k=document.createElement('canvas');k.width=k.height=360;snijT(k);const d=jpeg(k,85e3),{id}=await Cloud.api('/photo',{d});await Beeld.bewaar(id,naarBlob(d));await Cloud.samen();SN=null;prof();render()}

/* ---------- toevoegen ---------- */
const redo=()=>{if(tab!='dr')render()}; // het assortiment hoeft niet opnieuw getekend te worden
const rm=ids=>{S.log=S.log.filter(e=>!ids.includes(e.id));S.del=[...S.del,...ids]};
function put(es,stil){
  const w=day0(es[0].t)!=today();S.log.push(...es);save();redo();buzz(15);if(!w&&es.some(alc))grens(es[0].id);if(stil)return;
  const ids=es.map(e=>e.id);
  toast(`${es.length>1?es.length+'× ':''}${es[0].n}${maatN(es[0])?' ('+maatN(es[0])+')':''} toegevoegd${w?' op '+dn(day0(es[0].t),{day:'numeric',month:'short'}):''}`,'Ongedaan',()=>{rm(ids);save();redo();$('toast').hidden=true},4500,es.length==1?'Aanpassen':'',()=>{$('toast').hidden=true;A.edit(ids[0])})}
const dayT=()=>addDay&&addDay!=today()?addDay+15*H:null;
const plekAv=c=>async p=>{const b={...(solo(c)?{dag:+c.slice(1)}:{code:c}),...(p?{lat:p[0],lon:p[1],naam:p[2]}:{})};await Cloud.api('/place',b);await(solo(c)?Cloud.avonden():Cloud.samen());render();pas(c);toast(p?'Locatie opgeslagen':'Locatie weggehaald',0,0,1800)};
const A={
pas:v=>{AP=null;pas(v)},pasp:()=>{const c=AP.c;plekS(avond(c).n.p,plekAv(c),()=>pas(c))},vweg:v=>solo(v)?ask('Avond verwijderen?','Alles wat je deze avond hebt toegevoegd wordt gewist, met de foto. Dit kun je niet terugdraaien.','Verwijderen','vweg2',v):ask('Avond verwijderen?','De avond verdwijnt voor iedereen, met de foto en de locatie. Dit kun je niet terugdraaien. Ieders drankjes blijven in het eigen logboek staan.','Verwijderen','vweg2',v),vweg2:(v,b)=>actie(b,()=>avWeg(v)),
avpl:()=>plekS(AV.p,async p=>{AV.p=p;AV.pn=1;avondT()},()=>avondT()),plok:(v,b)=>actie(b,async()=>{const m=PL.m;if(!m)throw new Error('De kaart is nog niet geladen');if(m.getZoom()<10)throw new Error('Zoek een plek of zoom verder in');const c=m.getCenter();await plekKlaar([+c.lat.toFixed(5),+c.wrap().lng.toFixed(5),PL.naam.trim()])}),plweg:(v,b)=>actie(b,()=>plekKlaar(null)),
zk:v=>{const r=PL.res[v];PL.res=null;PL.naam=r.n;PL.m?.jumpTo({center:[r.lon,r.lat],zoom:16});plekT2()},
hier:(v,b)=>{const q=PL;if(!navigator.geolocation)return toast('Je locatie is hier niet beschikbaar');b.disabled=true;navigator.geolocation.getCurrentPosition(async g=>{b.disabled=false;if(PL!=q)return;const{latitude:a,longitude:o}=g.coords;q.m?.jumpTo({center:[o,a],zoom:16});const r=await zoekPlek("",a,o).catch(()=>null);if(PL==q&&SV=='plek'&&r?.[0]&&!q.naam){q.naam=r[0].n;plekT2()}},()=>{b.disabled=false;toast('Geef toegang tot je locatie, of zoek de plek zelf')},{enableHighAccuracy:true,timeout:12000,maximumAge:6e4})},
km:v=>KV.kies(+v),kdicht:()=>{KV.sel=null;render()},kopen:v=>{const x=KV.lijst().find(x=>x.id==v);if(!x)return;if(x.mij)return x.c==actief()?A.tab('sam'):A.oud(x.c);if(x.live&&Cloud.N[x.id])return A.mee(x.id);persoon(x.h.id)},kw:v=>{KV.w=v;KV.sel=null;KV.fw='';shut();render();if(v!='ik')KV.haal()},
tab:v=>{if(v==tab&&!PC&&pg().scrollTop>0){pg().scrollTo({top:0,behavior:'smooth'});return}tab=v;sel=today();mon=0;addDay=null;find='';PC=null;ssam=v=='sam'&&!actief()&&Cloud.F.van.length?'vriend':'avond';if(v=='dr')flt='Alles';render(false)},
openday:()=>{const d=sel;tab='dr';find='';flt='Alles';addDay=d==today()?null:d;render(false)},nu:()=>{addDay=null;render()},shut:()=>{const p=SV;if(p=='vk')return avondT();if(PL){const q=PL;PL=null;q.m?.remove();if(p=='plek')return q.terug()}shut();if(p=='pl')G?.re?.();if(p=='prof'&&!G)render()},prof,
flt:v=>{flt=v;find='';$('find').value='';$('rows').innerHTML=rows();klaarF($('rows'));const x=$('fl').scrollLeft;$('fl').innerHTML=chipsF();$('fl').scrollLeft=x;const c=$('fl').querySelector('[aria-pressed=true]');if(c){c.focus({preventScroll:true});$('fl').scrollLeft=c.offsetLeft-$('fl').offsetLeft-60}pg().scrollTop=0},
star:(v,el)=>{const i=S.fav.indexOf(v),o=i<0;o?S.fav.push(v):S.fav.splice(i,1);save();
  document.querySelectorAll('.star').forEach(b=>{if(b.dataset.v==v)b.setAttribute('aria-pressed',o)});if($('stx'))$('stx').textContent=o?'In je favorieten':'Bewaar als favoriet';if(tab=='home')render();toast(cat(v).n+(o?' staat nu bij je favorieten':' is geen favoriet meer'),0,0,1800)},
quick:(v,b)=>{vlieg(b);put([mk(cat(v),dayT()||Date.now())])},grp,vandaag,vrn:()=>{A.tab('sam');ssam='vriend';render()},spel:v=>{A.tab('game');openGame(v)},wegn:v=>{LS('borrl-gezien',[...(LS('borrl-gezien')||[]).slice(-30),v]);render()},
regels:v=>regelsP(v),akk:()=>{akk();shut();openLink()},wat:()=>{shut();put([mk(cat('water'),Date.now())])},gwis:v=>{shut();A.min(v)},punten:()=>{S.pts=true;save();shut();toast('Jullie spelen nu met punten',0,0,2500)},
kaart:v=>{const b=bron(v||kaartNu());if(!b)return toast('Voeg eerst een drankje toe');K={b,soort:'groep',kleur:'rood',maat:'story',ik:false,namen:false};kaart()},ks:v=>{const[k,w]=v.split(':');if(w=='foto'&&!K.foto&&!K.b.f)return A.kfoto();if(k=='wie'){K.ik=w=='ik';K.namen=w=='namen'}else K[k]=w;kaart();if(w=='namen')toast('Vraag eerst of iedereen het goed vindt',0,0,3000)},kdeel:()=>deelK(),kop:()=>opslaanK(),
min:v=>{const e=S.log.find(e=>e.id==v);if(!e)return;rm([v]);save();render();toast(e.n+' verwijderd','Ongedaan',()=>{const x={...e,id:uid(),u:Date.now()};S.log.push(x);save();render();$('toast').hidden=true})},
meer:v=>{const e=S.log.find(e=>e.id==v);if(!e)return;put([{...e,id:uid(),t:Date.now()}],1)},
pick:v=>{const c=cat(v);D={c:c.id,n:c.n,ic:c.ic,ml:c.ml,abv:c.abv,p:S.pr[c.id]||0,q:1,t:dayT()};detail()},
own:()=>{D={c:'own',own:1,n:cap(find.trim()||' ').trim(),ic:'bier',ml:250,abv:5,p:0,q:1,t:dayT()};detail()},
kind:v=>{D.ic=v;[D.ml,D.abv]={bier:[330,5],wit:[125,12],shot:[35,35],mix:[250,7]}[v];detail()},
edit:v=>{const e=S.log.find(e=>e.id==v);if(e){D={...e};detail()}},
ml:v=>{D.ml=+v;detail()},abv:v=>{D.open=1;D.abv=Math.max(0,Math.min(80,D.abv+v*(D.abv>=20?1:.5)));detail()},qty:v=>{D.q=Math.max(1,Math.min(10,D.q+ +v));detail()},
savd:()=>{const n=(D.n||'').trim()||'Eigen drankje',{q,own,ps,id,open,...e}=D;e.n=n;
  if(id){Object.assign(S.log.find(x=>x.id==id),e,{t:D.t,u:Date.now()});if(cat(e.c)&&ps!=null)S.pr[e.c]=e.p;save();shut();redo();return toast('Opgeslagen',0,0,1500)}
  if(own){const c={id:'e'+uid(),n,g:'Eigen drankjes',ic:e.ic,ml:e.ml,abv:e.abv,sz:[['Standaard',e.ml]]};S.own.unshift(c);S.fav.push(c.id);e.c=c.id;find=''}
  if(ps!=null)S.pr[e.c]=e.p;const t=D.t||Date.now();shut();put(Array.from({length:q},(_,i)=>({...e,id:uid()+i,t:t-i})));if(own)render(false)},
rmown:()=>{const i=D.c;S.own=S.own.filter(c=>c.id!=i);S.fav=S.fav.filter(x=>x!=i);save();shut();render()},
del:()=>{const i=D.id;shut();A.min(i)},
tbtn:()=>undo?.(),tbtn2:()=>alt?.(),
seg:v=>{wk=v;KV.sel=null;render(false);if(v=='kaart'&&KV.w!='ik')KV.haal()},sseg:v=>{sseg=v;render()},
day:v=>{sel=+v;wk='maand';const m=new Date(sel),n=new Date(today());mon=(m.getFullYear()-n.getFullYear())*12+m.getMonth()-n.getMonth();render()},
mon:v=>{mon=Math.min(0,mon+ +v);render()},
start:start_,plan:v=>{const n=v&&Cloud.N[v];avondB(n?{code:v,plan:1,naam:n.name,st:n.st||Date.now(),v:(n.v||[]).map(x=>({...x})),p:n.p||null}:{plan:1,naam:''})},
vkies:()=>{vz='';vkies()},vklaar:()=>avondT(),vt:v=>{const i=AV.v.findIndex(x=>x.c==v);if(i>=0)AV.v.splice(i,1);else if(AV.v.length<40){const c=cat(v),[e,k]=EH[c.g]||['fles',1];AV.v.push({c:c.id,n:c.n,ic:c.ic,ml:c.ml,abv:c.abv,k,e})}zet($('vr'),vrijen())},
vk:v=>{const[i,d]=v.split(':'),x=AV.v[i];if(d!='x')x.k=Math.min(99,x.k+ +d);if(d=='x'||x.k<1)AV.v.splice(i,1);avondT()},
nust:v=>ask('Nu starten?','De avond begint dan meteen voor iedereen die zich heeft aangemeld.','Starten','nust2',v),nust2:(v,b)=>actie(b,async()=>{await Cloud.nu();const n=Cloud.N[v];await Cloud.doe('/night/edit',{code:v,name:n.name,day:today(),start:null});shut();PC=null;tab='sam';ssam='avond';sseg='wie';render(false)}),
afm:v=>ask('Afmelden?','Je staat dan niet meer op de lijst van deze avond.','Afmelden','afm2',v),afm2:(v,b)=>actie(b,async()=>{await Cloud.doe('/night/leave',{code:v});shut();if(PC)A.weg()}),
annu:v=>ask('Avond annuleren?','De avond verdwijnt voor iedereen die zich heeft aangemeld.','Avond annuleren','annu2',v),annu2:(v,b)=>actie(b,async()=>{await Cloud.doe('/night/end',{code:v});shut();if(PC)A.weg()}),
rang:()=>{A.tab('sam');A.ssam('rang')},rs:v=>{rs=v;shut();render()},rw:v=>{rw=v;shut();render();haalR()},rp:v=>{rp=v;shut();render();haalR()},kiesl:v=>{SV='ask';const[t,l]=KZ[v],nu={rs,rw,rp,kw:KV.w}[v];sheet(`${title(t)}<div class="list">${l.map(([k,n])=>`<button data-a="${v}" data-v="${k}" aria-pressed="${k==nu}"><span class="gr"><b>${n}</b></span>${k==nu?`<span class="chev" style="color:var(--link)">${UI.ok}</span>`:''}</button>`).join('')}</div>`,t)},
vouw:v=>{OP.has(v)?OP.delete(v):OP.add(v);render()},uitleg:v=>{SV='ask';sheet(`${title('Wat er in huis is')}<p>Wat er vanavond is staat vooraan. Doorzichtige drankjes staan niet op de lijst van deze avond, maar je kunt ze wel toevoegen.</p>`,'Uitleg')},
rmee:(v,b)=>actie(b,async()=>{await Cloud.api('/ranks/join',{lb:+v});Cloud.lb=+v;if(SV)shut();Cloud.R={};render();await Cloud.samen();await Cloud.rang(rw,rp,1);render()}),
rhoe:()=>{SV='ask';sheet(`${title('Zo tellen we')}<div style="display:grid;gap:12px"><p>Per avond tellen hooguit 15 drankjes, 6 shotjes en 8 keer water mee. Per uur zijn dat er 5, 3 en 3. In je eigen logboek blijft gewoon alles staan.</p><p>Een drankje telt als je het binnen twee dagen toevoegt.</p><p>Een avond uit telt als je samen met minstens één ander op een avond was en iets hebt toegevoegd. Water telt ook.</p><p>Week is de laatste 7 dagen en Maand de laatste 30. De lijst van iedereen wordt elke 10 minuten bijgewerkt.</p></div>`,'Zo tellen we')},
rwie:()=>zicht(),zicht,pers:v=>persoon(v),zv:v=>{const[k,n]=v.split(':');zetZ(k,+n)},zw:v=>zetZ('pw',Cloud.pw^+v),
vdeel:()=>{const u=Cloud.me.user,url=location.origin+location.pathname+'#vriend-'+u,text='Voeg me toe op Borrl. Mijn gebruikersnaam is '+u+'.';navigator.share?navigator.share({title:'Borrl',text,url}).catch(()=>{}):kopie(text+' '+url,'Link gekopieerd')},
vid:(v,b)=>actie(b,()=>vraagV({id:v})),vlink:(v,b)=>actie(b,async()=>{await vraagV({user:v});shut()}),mee:v=>{const n=Cloud.N[v];n&&!n.end?meedoen(n):toast('Deze avond is al afgelopen')},weg:()=>{PC=null;tab=vanaf;render(false);pg().scrollTop=vy},alleav:()=>{A.tab('stat');wk='avond';avn=12;render(false)},avmeer:()=>{avn+=12;render()},laatst:()=>actief()?A.tab('sam'):A.oud(kaartNu()),fkies:v=>avondFoto(v),fzien:v=>fotoZien(v),fweg3:(v,b)=>actie(b,async()=>{await Cloud.api('/photo/no',waar(v));await Promise.all([Cloud.samen(),Cloud.avonden()]);shut();render()}),pfkies:()=>kies(snij),pfweg:(v,b)=>actie(b,async()=>{await Cloud.doe('/photo/no',{});prof()}),snijok:(v,b)=>actie(b,snijKlaar),
toonww:(v,b)=>{const i=$(v),o=i.type=='password';i.type=o?'text':'password';b.textContent=o?'Verberg':'Toon'},kfoto:()=>kies(async f=>{try{const c=await laadFoto(f,1600);if(!K)return;K.foto=c.toDataURL('image/jpeg',.88);K.soort='foto';kaart()}catch(e){toast(e.message)}}),mens:v=>mens(v),inv,opt,ww,wegacc,vriend,
mee2:(v,b)=>actie(b,async()=>{await Cloud.nu();await Cloud.doe('/night/join',{code:v});if(plan(Cloud.N[v])){shut();delete Cloud.oud[v];A.oud(v);return toast('Je bent aangemeld',0,0,2500)}PC=null;tab='sam';ssam='avond';sseg='wie';shut();render(false)}),
oud:async v=>{if(!PC){vanaf=tab;vy=pg().scrollTop}tab='sam';PC=v;sseg='wie';render(false);if(Cloud.oud[v]&&!plan(Cloud.N[v])||solo(v))return;try{Cloud.oud[v]=(await Cloud.api('/night/see',{code:v})).P;if(PC==v)render()}catch(e){if(PC==v){PC=null;tab=vanaf;render()}if(e.message&&!e.uit)toast(e.message)}},
ssam:v=>{ssam=v;render(false);if(v=='rang')haalR()},
fja:(v,b)=>actie(b,async()=>{await Cloud.doe('/friend/yes',{id:v});toast('Jullie zijn nu vrienden',0,0,2500)}),fnee:(v,b)=>actie(b,()=>Cloud.doe('/friend/no',{id:v})),
fweg:v=>{const p=Cloud.F.ja.find(p=>p.id==v);ask('Vriend verwijderen?',esc(p.nick)+' verdwijnt uit je vriendenlijst, en jij uit die van '+esc(p.nick)+'.','Verwijderen','fweg2',v)},fweg2:(v,b)=>actie(b,async()=>{await Cloud.doe('/friend/no',{id:v});shut()}),
gate:v=>{if(v=='regels')return regelsP('regels');gate(v||'')},klaar:()=>{GC='';binnen()},cpc:()=>kopie(GC,'Herstelcode gekopieerd'),
privacy:()=>regelsP('privacy'),uitlog:()=>Cloud.klaar()?ask('Uitloggen?','Je gegevens blijven bewaard in je account.','Uitloggen','uit2'):ask('Toch uitloggen?','Niet alles is opgeslagen. Log je nu uit, dan raak je de laatste drankjes kwijt.','Toch uitloggen','uit2'),
uit2:async()=>{await Promise.race([Cloud.api('/logout',{}).catch(()=>{}),new Promise(r=>setTimeout(r,3000))]);Cloud.schoon();shut();gate()},
kl:v=>{S.kl=+v;save();document.querySelectorAll('.pick button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==v))},
cpl:v=>{const c=v||actief(),n=Cloud.N[c],url=location.origin+location.pathname+'#avond-'+c,text='Doe mee met '+n.name+(plan(n)?' ('+wanneer(n.st).toLowerCase()+')':'')+' op Borrl. De code is '+c+'.';navigator.share?navigator.share({title:'Borrl',text,url}).catch(()=>{}):kopie(text+' '+url,'Link gekopieerd')},
leave:()=>ask('Avond verlaten?','Wat je tot nu toe hebt toegevoegd blijft zichtbaar. Nieuwe drankjes deel je niet meer.','Verlaten','leave2'),
leave2:(v,b)=>actie(b,async()=>{await Cloud.nu();await Cloud.doe('/night/leave',{});shut();render(false)}),
end:()=>ask('Avond beëindigen?','De avond stopt voor iedereen. Je kunt hem terugzien bij Eerdere avonden.','Beëindigen','end2'),
end2:(v,b)=>actie(b,async()=>{await Cloud.nu();const c=S.nu;await Cloud.doe('/night/end',{code:c});shut();A.oud(c)}),
copy:()=>{const t='datum;tijd;drankje;ml;alcohol %;standaardglazen;prijs\n'+[...S.log].sort((a,b)=>a.t-b.t).map(e=>[loc(e.t).slice(0,10),hm(e.t),e.n.replace(/;/g,','),e.ml,nf(e.abv),nf(gl(e),2),nf(e.p||0,2)].join(';')).join('\n');
  (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Logboek gekopieerd, plak het in een spreadsheet'),()=>toast('Kopiëren lukt hier niet'))},
players,plall:()=>{for(const p of avond(actief()).P){const n=p.nick.slice(0,14);if(!S.players.includes(n)&&S.players.length<12)S.players.push(n)}S.players=S.players.filter(n=>!/^Speler [12]$/.test(n)||S.players.length<4);save();players();if(!G)render()},rmp:v=>{if(S.players.length>2){S.players.splice(+v,1);save();players();if(!G)render()}},
play:v=>openGame(v),gx:()=>closeGame(),rules:()=>{SV='ru';sheet(title(GM.find(g=>g[0]==G.id)[1])+`<p>${RULES[G.id]}</p><p class="s">Een slok mag altijd water of alcoholvrij zijn. Niemand hoeft te drinken.</p><button class="btn" data-a="shut">Verder spelen</button>`,'Spelregels')},
g:(v,el)=>{if(G&&!S.pts&&/^(go|n|new|h|l)$/.test(v)&&++G.k>20){G.k=0;return spelPauze(1)}G?.on?.(v,el)},
wsave:()=>{const l=$('wt').value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,16);if(l.length<2)return toast('Vul minstens twee regels in');S.wheel=l.map(x=>x.slice(0,40));save();shut();G?.on?.('eigen')}
};
$('app').addEventListener('click',e=>{if(e.target==$('sheet'))return A.shut();const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a]?.(b.dataset.v,b)});
$('app').addEventListener('input',e=>{const t=e.target,v=t.value;
  if(t.id=='gu')$('gm').textContent='';
  if(t.dataset.s){S[t.dataset.s]=t.checked;save()}
  else if(t.id=='an')AV.naam=v;
  else if(t.id=='afn')AP.naam=v;
  else if(t.id=='pln')PL.naam=v;
  else if(t.id=='ast'){const x=+new Date(v);if(x)AV.st=x}
  else if(t.dataset.e){const x=AV.v[t.dataset.e];if(v=='0')x.k=0;else{x.e=v;x.k=x.k||1}avondT()}
  else if(t.id=='vz'){vz=v;zet($('vr'),vrijen())}
  else if(t.id=='sz'){SN.z=+v;snijT()}
  else if(t.id=='find'){find=v;$('rows').innerHTML=rows();$('fl').innerHTML=chipsF();klaarF($('rows'));pg().scrollTop=0}
  else if(t.id=='nk'&&SV=='prof'){if(v.trim()){S.nick=v.trim();save()}}
  else if(t.id=='dn')D.n=v;
  else if(t.id=='dp'){D.ps=v;D.p=Math.max(0,parseFloat(v.replace(',','.'))||0)}
  else if(t.id=='dt'){const x=+new Date(v);if(x)D.t=Math.min(x,Date.now())}});
$('app').addEventListener('toggle',e=>{if(e.target.id=='more'&&D)D.open=e.target.open?1:0},true);
$('app').addEventListener('submit',async e=>{e.preventDefault();const f=e.target.id;
  if(f=='pf'){const n=$('pn').value.trim();if(n&&S.players.length<12){S.players.push(n);$('pn').value='';save();players();if(!G)render();$('pn').focus()}}
  if(f=='gf')return gateForm(e.target);
  if(f=='zf'){const v=$('plz').value.trim(),q=PL;$('plz').blur();if(v)actie(e.target.querySelector('.btn'),async()=>{const c=q.m?.getCenter(),z=q.m?.getZoom()>8,L=z?await zoekPlek(v,c.lat,c.wrap().lng):await zoekPlek(v);if(PL!=q)return;q.res=L;plekT2()});return}
  if(f=='af')return actie(e.target.querySelector('.btn'),pasOp);
  const b=e.target.querySelector('.btn');
  if(f=='cf'){const c=$('code').value.trim();if(c)actie(b,()=>zoek(c))}
  if(f=='ff'){const u=$('fu').value.trim();if(u)actie(b,async()=>{await vraagV({user:u});if($('fu')){$('fu').value='';$('fu').blur()}render()})}
  if(f=='wf')actie(b,async()=>{const u=Cloud.me.user,r=await Cloud.api('/password',{old:await sleutel(u,$('w0').value),key:await sleutel(u,$('w1').value)});shut();GC=r.code;gate('code')});
  if(f=='xf')actie(b,async()=>{await Cloud.api('/delete',{key:await sleutel(Cloud.me.user,$('w2').value)});Cloud.schoon();shut();gate();toast('Je account is verwijderd')});
  if(f=='sf')actie(b,async()=>{const x=AV,t=x.plan&&$('ast')?+new Date($('ast').value):null,q={name:x.naam.trim()||(t?dn(day0(t),{weekday:'long'})+'avond':''),v:x.v,day:t?day0(t):today(),start:t};
    if(x.plan&&$('ast')&&!(t>Date.now()))throw new Error('Kies een tijd die nog moet komen');
    const zp=c=>x.pn?Cloud.api('/place',x.p?{code:c,lat:x.p[0],lon:x.p[1],naam:x.p[2]}:{code:c}).catch(e=>toast(e.message)):0;
    if(x.code){await zp(x.code);await Cloud.doe('/night/edit',{code:x.code,name:q.name,v:q.v,...(t?{day:q.day,start:t}:{})});shut();render();return toast('Opgeslagen',0,0,1500)}
    if(!t)await Cloud.nu();const{code}=await Cloud.api('/night',q);await zp(code);await Cloud.samen().catch(()=>{});tab='sam';ssam='avond';sseg='wie';if(t){shut();A.oud(code)}else render(false);inv(code)});
});
addEventListener('keydown',e=>{if(e.key=='Escape'){if(!$('sheet').hidden)A.shut();else if(G)closeGame()}});
/* blad naar beneden vegen om te sluiten */
{let y0=null,p;$('sheet').addEventListener('touchstart',e=>{p=$('sheet').firstElementChild;y0=p&&p.contains(e.target)&&p.scrollTop<=0&&!e.target.closest('input,textarea,.snij,.kaartv')?e.touches[0].clientY:null},{passive:true});
$('sheet').addEventListener('touchmove',e=>{if(y0==null)return;const d=e.touches[0].clientY-y0;if(d>0){e.preventDefault();p.style.transform=`translateY(${d}px)`}else if(d<-4)y0=null},{passive:false});
$('sheet').addEventListener('touchend',e=>{if(y0==null)return;const d=e.changedTouches[0].clientY-y0;y0=null;if(d>90)A.shut();else{p.animate([{transform:`translateY(${Math.max(0,d)}px)`},{transform:'none'}],{duration:200,easing:'ease-out'});p.style.transform=''}})}

/* ---------- beginscherm, inloggen en account maken ---------- */
let GC='';
/* de drankjes op het beginscherm, per rij gesorteerd: sterk, bier, wijn en mix */
const MUUR=['bacardi captain smirnoff jager tequila malibu absolut ketel limoncello','grolsch hertogjan heineken corona amstel jupiler leffeb desperados brand','rood wit rose spritz mojito stelz flugel gt cuba'];
function gate(w=''){const g=$('gate'),was=!g.hidden;g.getAnimations().forEach(a=>a.cancel());g.hidden=false;g.dataset.w=w;$('shell').inert=true;$('toast').hidden=true;$('splash')?.remove();
  const form=(t,b,h,o='')=>`<div class="bar"><button class="ib" style="margin-left:-12px" data-a="gate" aria-label="Terug">${UI.back}</button></div><form id="gf" data-w="${w}" class="gf"><h1>${t}</h1>${h}<p id="gm" class="gm" role="alert"></p><button class="btn">${b}</button>${o}</form>`;
  const un=(v='')=>`<label>Gebruikersnaam<input id="gu" required minlength="3" maxlength="20" pattern="[A-Za-z0-9_.]+" title="Letters, cijfers, punten en _" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(v)}"></label>`;
  $('gin').className='gin'+(w?' f':'');if(was&&!calm)$('gin').animate([{opacity:0,transform:`translateX(${w?24:-24}px)`},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});laag();
  $('gin').innerHTML=w=='in'?form('Inloggen','Inloggen',un(Cloud.me?.user)+wwveld('gp','Wachtwoord'),'<button type="button" class="txt" style="text-align:center" data-a="gate" data-v="reset">Wachtwoord vergeten?</button>')
  :w=='nieuw'?form('Account maken','Account maken',un()+wwveld('gp','Wachtwoord',1)+'<label class="sw"><span>Ik ben 18 jaar of ouder</span><input type="checkbox" id="go" role="switch" required></label><label class="sw"><span>Ik ga akkoord met de regels en privacy<small>Je bent zelf verantwoordelijk voor wat je drinkt</small></span><input type="checkbox" id="gk" role="switch" required></label>','<button type="button" class="txt" style="text-align:center" data-a="gate" data-v="regels">Regels en privacy lezen</button>')
  :w=='reset'?form('Nieuw wachtwoord','Opslaan',un(Cloud.me?.user)+'<label>Herstelcode<input id="gc" required maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX"></label>'+wwveld('gp','Nieuw wachtwoord',1),'<p class="s">De herstelcode kreeg je toen je je account maakte.</p>')
  :w=='code'?`<div class="gf" style="grid-row:1/-1;align-self:center"><h1>Bewaar je herstelcode</h1><p>Hiermee kun je een nieuw wachtwoord kiezen als je het vergeet. Er is geen andere manier.</p><p class="rc">${esc(GC)}</p><button class="btn l" data-a="cpc">Code kopiëren</button><button class="btn" data-a="klaar">Ik heb de code bewaard</button></div>`
  :`<span class="logo">Borrl</span><div class="mt" aria-hidden="true">${MUUR.map(l=>`<div>${l.split(' ').filter(k=>PH[k]).map(k=>{const q=window.MATEN?.[k]||.3;return `<span style="--h:${Kaart.hf(q).toFixed(2)};--r:${q}">${img(k)}</span>`}).join('')}</div>`).join('')}</div><section><h1>Drink met mate(n)</h1><p>Houd bij wat je drinkt, samen met je vrienden.</p><button class="btn" data-a="gate" data-v="nieuw">Account maken</button><button class="btn l" data-a="gate" data-v="in">Inloggen</button></section>`;g.classList.toggle('begin',!w);klaarF($('gin'))}
const binnen=()=>{const g=$('gate'),dicht=()=>{g.hidden=true;$('gin').innerHTML='';laag()};$('shell').inert=false;tab='home';render(false);if(calm)dicht();else g.animate([{opacity:1},{opacity:0,transform:'scale(1.04)'}],{duration:320,easing:'ease-in'}).onfinish=dicht;eerst()};
async function gateForm(f){const w=f.dataset.w,b=f.querySelector('.btn'),u=$('gu').value.trim().toLowerCase(),t=b.textContent;$('gm').textContent='';b.disabled=true;b.textContent='Even wachten…';
  try{const key=await sleutel(u,$('gp').value),r=await Cloud.api(w=='in'?'/login':w=='nieuw'?'/register':'/reset',{user:u,key,oud:$('go')?.checked,code:$('gc')?.value});
    Cloud.erin(r);if(w=='nieuw')akk();if(r.code){GC=r.code;gate('code')}else binnen()}
  catch(e){if($('gm'))$('gm').textContent=e.message||'Er ging iets mis';b.disabled=false;b.textContent=t}}
/* knop vastzetten tijdens een actie op de server */
async function actie(b,f){if(b)b.disabled=true;try{return await f()}catch(e){if(e.message&&!e.uit)toast(e.message)}finally{if(b)b.disabled=false}}


/* ---------- spellen ---------- */
let ac;const buzz=p=>{try{navigator.vibrate?.(p)}catch(e){}};
function beep(f=700,d=.04,ty='square',v=.05){if(!S.snd)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume?.();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=ty;o.frequency.setValueAtTime(f,t);if(ty=='sawtooth')o.frequency.exponentialRampToValueAtTime(30,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start();o.stop(t+d)}catch(e){}}
const pen=n=>S.pts?`${n} strafpunt${n>1?'en':''}`:`${n} slok${n>1?'ken':''}`;
const RULES={vinger:'Leg allemaal één vinger op het scherm en blijf stil liggen. Na een paar tellen kiest Borrl wie er gekozen wordt, of verdeelt de groep in twee teams. De meeste telefoons herkennen vijf vingers tegelijk. Met een muis klik je om vingers neer te zetten.',
rad:'Veeg over het rad of tik op Draaien. Kies opdrachten, de namen aan tafel of een lijst die je zelf schrijft.',fles:'Leg de telefoon plat in het midden en ga zitten in de volgorde op het scherm. De hals wijst iemand aan: waarheid, doen of een slok.',
mex:'Gooi met twee stenen. De hoogste steen is het tiental, dus 5 en 3 is 53. Dubbel is een honderdtal: twee vieren is 400. 21 is Mex en verslaat alles. De eerste speler bepaalt met hoeveel worpen de rest het moet doen, maximaal drie. Bij 31 deel je iets uit en gooi je opnieuw. De laagste verliest, en elke Mex maakt de straf één hoger.',
nooit:'Lees de kaart hardop voor. Wie het wel eens gedaan heeft, neemt een slok of punt.',kings:'Pak om de beurt een kaart en doe wat er staat. Bij de vierde koning is het spel uit.',
hoger:'Is de volgende kaart hoger of lager? Fout is een slok en de beurt gaat door. Gelijk is goed. De aas is de hoogste kaart.',bom:'Noem iets uit de categorie en geef de telefoon door. Wie hem vastheeft als de bom afgaat, verliest.'};
const NEVER=['een berichtje naar de verkeerde persoon gestuurd','gedaan alsof ik iemand niet zag op straat','een cadeau doorgegeven','in slaap gevallen in de trein en mijn halte gemist','gelogen over mijn leeftijd','een ex opgezocht op Instagram','karaoke gezongen voor onbekenden','me ziek gemeld terwijl ik niet ziek was','een date halverwege verlaten','op de fiets in een sloot beland','iemands naam vergeten tijdens een gesprek','stiekem iemands eten opgegeten','gehuild om een reclame','een nacht doorgehaald en toch gewerkt','mezelf gegoogeld','een festival gemist waar ik een kaartje voor had','iets gekocht en het daarna verstopt','gezwaaid naar iemand die niet naar mij zwaaide','een tattoo overwogen en op tijd bedacht','gezoend met iemand hier aan tafel','een appgroep stilletjes gedempt','frikandellen als ontbijt gegeten','een serie vooruitgekeken zonder het te zeggen','gedanst op een tafel','mijn telefoon in het toilet laten vallen','gedaan alsof ik een film had gezien','een boete gekregen op de fiets','verliefd geweest op een vriend van een vriend','een speech verpest','een vlucht of trein net gemist','in zee gezwommen in de winter','stiekem een scooter of fiets geleend','een spelletje verloren en boos weggelopen','geappt vanaf het toilet op een feestje','een kapsel gehad waar ik geen foto\'s van wil zien','een huisdier de schuld gegeven'];
const CATS=['Biermerken','Hapjes bij de borrel','Nederlandse artiesten','Provincies en hoofdsteden','Smoesjes om te laat te komen','Dingen in een koelkast','Cocktails','Landen met een A','Films met een vervolg','Kaassoorten','Sporten met een bal','Dingen op een festival','Automerken','Jongensnamen met een J','Dieren met vier poten','Dingen die je op Koningsdag ziet','Pizza\'s','Nederlandse steden','Winkels in de winkelstraat','Dingen in een handtas','Songfestivallanden','Kleuren behalve rood','Eilanden','Dingen die ruiken'];
const KR={2:['Jij','Wijs iemand aan. Die neemt %1.'],3:['Ik','Jij neemt zelf %1.'],4:['Vloer','Tik de vloer aan. De laatste neemt %1.'],5:['Duimen','Leg je duim op tafel wanneer jij wilt. De laatste neemt %1.'],6:['Categorie','Noem een categorie. Wie niets meer weet, neemt %1.'],7:['Hemel','Wijs omhoog. De laatste neemt %1.'],8:['Maatje','Kies een maatje. Die doet deze ronde met je mee.'],9:['Rijmen','Zeg een woord. Wie niet kan rijmen, neemt %1.'],10:['Waterronde','Iedereen neemt een paar slokken water.'],11:['Regel','Verzin een regel die blijft gelden. Wie hem breekt, neemt %1.'],12:['Vragen','Jij bent de vragenbaas. Wie jouw vraag beantwoordt, neemt %1.'],13:['Koning','Deel %2 uit aan wie je wilt.'],14:['Waterval','Begin samen met een slok. Stop wanneer je wilt.']};
const deck=()=>shuffle(['♥','♠','♦','♣'].flatMap(s=>Array.from({length:13},(_,i)=>({s,v:i+2}))));
const face=v=>({11:'B',12:'V',13:'K',14:'A'}[v]||v);
const cardH=c=>`<div class="play ${'♥♦'.includes(c.s)?'h':''}" role="img" aria-label="${c.s} ${face(c.v)}"><i>${face(c.v)}</i><i>${face(c.v)}</i><span>${face(c.v)}<small>${c.s}\uFE0E</small></span></div>`;
const seg=(l,cur)=>`<div class="chips">${l.map(([k,t])=>`<button class="chip" data-a="g" data-v="${k}" aria-pressed="${k==cur}">${t}</button>`).join('')}</div>`;
const res=(a,b='')=>`<div class="res" role="status"><span class="d">${a}</span><p>${b}</p></div>`;
const gbtn=(v,t,c='',x='')=>`<button class="btn full ${c}" data-a="g" data-v="${v}" ${x}>${t}</button>`;
const after=(f,ms)=>{const g=G;g.t.push(setTimeout(()=>{if(G==g)f()},ms))};
let opener=null;
function openGame(id){const g=GM.find(x=>x[0]==id);if(!g)return;opener=id;G={id,t:[],k:0};const el=$('game');el.className='game';el.hidden=false;$('shell').inert=true;$('toast').hidden=true;
  el.innerHTML=`<header><button class="ib" data-a="gx" aria-label="Terug naar spellen">${UI.back}</button><h2>${g[1]}</h2><button class="ib" data-a="rules" aria-label="Spelregels">${UI.q}</button></header><div id="gb" class="gb"></div>`;
  PLAY[id]($('gb'));el.querySelector('button').focus({preventScroll:true});laag();if(!S.pts&&trede(glazen())>1)spelPauze()}
function closeGame(){G?.t.forEach(clearTimeout);G=null;uit($('game'),'zij');$('game').hidden=true;$('game').innerHTML='';$('shell').inert=false;render();document.querySelector(`[data-a=play][data-v=${opener}]`)?.focus({preventScroll:true})}
/* laat iets draaien en tikken; geeft f() aan het eind */
function whirl(el,from,to,ticks,f){const ms=calm?50:4200;el.style.transition=`transform ${ms}ms cubic-bezier(.12,.7,.12,1)`;void el.getBoundingClientRect();el.style.transform=`rotate(${to}deg)`;
  if(!calm)for(let i=0;i<ticks;i++)after(()=>beep(520,.025),ms*.86*Math.pow(i/ticks,2.6));after(()=>{buzz([30,40,60]);beep(880,.25,'triangle',.12);f()},ms+60)}
function flick(el,f){let p;el.addEventListener('pointerdown',e=>p=[e.clientX,e.clientY]);el.addEventListener('pointerup',e=>{if(p&&Math.hypot(e.clientX-p[0],e.clientY-p[1])>30)f();p=null});el.addEventListener('pointercancel',()=>p=null)}
const PLAY={
vinger(b){
  let mode='1',pts=new Map(),done=false,lock=0,tm,n=0;
  b.innerHTML=`<div id="fm"></div><div class="pad" id="pad"><p id="fp" role="status"></p></div>`;
  const pd=$('pad'),fp=$('fp'),COL=['#1d35d6','#ffc4d0','#18181b','#f4c23c','#ff8a3c','#7fd0ff','#ff5f9e','#fff'];
  const say=(a,s='')=>fp.innerHTML=`<span class="d" style="font-size:30px">${a}</span><span>${s}</span>`;
  const idle=()=>{const touch=matchMedia('(pointer:coarse)').matches;say(touch?'Leg je vingers op het scherm':'Klik om vingers neer te zetten',mode=='2'?'Minstens drie, en blijf liggen':'Minstens twee, en blijf liggen')};
  const reset=()=>{clearTimeout(tm);pts.forEach(p=>p.el.remove());pts.clear();pd.classList.remove('cnt');pd.style.background='';done=false;idle()};
  const chk=()=>{clearTimeout(tm);pd.classList.remove('cnt');const need=mode=='2'?3:2;if(pts.size<need){idle();return}
    fp.innerHTML='';pd.classList.add('cnt');buzz(15);const g=G;tm=setTimeout(()=>{if(G==g)pick()},2600);G.t.push(tm)};
  const pick=()=>{done=true;lock=Date.now()+1300;pd.classList.remove('cnt');const l=shuffle([...pts.values()]);buzz([60,50,120]);beep(880,.3,'triangle',.14);
    if(mode=='t'){l.forEach((p,i)=>{p.el.style.background=i%2?'#18181b':'#fff';p.el.classList.add('win')});say('Wit tegen zwart','Tik om opnieuw te kiezen')}
    else{l.forEach((p,i)=>p.el.classList.add(i<+mode?'win':'no'));say(mode=='1'?'Gekozen':'Gekozen','Tik om opnieuw te kiezen')}
    const mid=pd.clientHeight/2,near=l.some(p=>p.el.classList.contains('win')&&Math.abs(p.y-mid)<120);fp.style.alignContent=near?'end':'center';fp.style.paddingBottom=near?'36px':0};
  const at=e=>{const r=pd.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  const mv=(p,x,y)=>{p.x=x;p.y=y;p.el.style.left=x+'px';p.el.style.top=y+'px'};
  pd.addEventListener('pointerdown',e=>{e.preventDefault();if(done){if(Date.now()<lock)return;reset();fp.style.alignContent='center';fp.style.paddingBottom=0}
    const[x,y]=at(e);let id=e.pointerId;if(e.pointerType=='mouse'){for(const[k,p]of pts)if(Math.hypot(p.x-x,p.y-y)<56){p.el.remove();pts.delete(k);return chk()}id='m'+n}
    if(pts.has(id)||pts.size>=10)return;const el=document.createElement('div');el.className='dot';el.style.background=COL[n++%8];pd.append(el);const p={el};mv(p,x,y);pts.set(id,p);beep(300+pts.size*80,.06,'triangle',.08);chk()});
  pd.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(p&&!done)mv(p,...at(e))});
  const up=e=>{const p=pts.get(e.pointerId);if(p&&!done){p.el.remove();pts.delete(e.pointerId);chk()}};
  pd.addEventListener('pointerup',up);pd.addEventListener('pointercancel',up);
  pd.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});pd.addEventListener('contextmenu',e=>e.preventDefault());
  G.on=v=>{mode=v;$('fm').innerHTML=seg([['1','Kies 1'],['2','Kies 2'],['t','Twee teams']],mode);reset()};G.on('1')},
rad(b){
  let mode='opdr',rot=0,busy=false,it=[];
  const T=()=>[['Slokje',`Neem ${pen(1)}.`],['Deel uit',`Deel ${pen(2)} uit.`],['Waterronde','Iedereen neemt water.'],['Waarheid','De tafel stelt je één vraag.'],['Vrij','Niks aan de hand. Volgende.'],['Maatje','Kies iemand die de volgende straf deelt.'],['Doen','De tafel bedenkt iets kleins.'],['Allemaal',`Iedereen neemt ${pen(1)}.`],['Wissel','Ruil van plek met iemand.'],['Regel','Verzin een regel voor dit rondje.']].map(([l,d])=>({l,d}));
  const draw=(r=res('Draai aan het rad'))=>{it=mode=='opdr'?T():(mode=='namen'?S.players:S.wheel).map(l=>({l,d:mode=='namen'?'Jij bent aan de beurt.':''}));
    const n=it.length,w=360/n,xy=a=>{const r=a*Math.PI/180;return `${(150+146*Math.sin(r)).toFixed(2)} ${(150-146*Math.cos(r)).toFixed(2)}`},C=['#d42a1a','#fff','#27272a','#8f1410'];
    b.innerHTML=seg([['opdr','Opdrachten'],['namen','Namen'],['eigen','Eigen lijst']],mode)+`<div class="spin" id="wh"><svg class="ptr" viewBox="0 0 34 42"><path d="M2 2h30L17 40z" fill="#18181b" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg><svg class="rot" id="wr" viewBox="0 0 300 300" style="transform:rotate(${rot}deg)" role="img" aria-label="Draairad met ${n} vakken"><circle cx="150" cy="150" r="149" fill="#18181b"/>${it.map((x,i)=>{const k=i==n-1&&n%3==1?3:i%3,m=(i+.5)*w,t=x.l.length>15?x.l.slice(0,14)+'…':x.l;return `<path d="M150 150L${xy(i*w)}A146 146 0 0 1 ${xy((i+1)*w-.01)}z" fill="${C[k]}"/><text transform="rotate(${m-90} 150 150)" x="284" y="150" dy=".35em" text-anchor="end" font-family="system-ui,sans-serif" font-weight="700" font-size="${n>12?13:15}" fill="${k==1?'#18181b':'#fff'}">${esc(t)}</text>`}).join('')}<circle cx="150" cy="150" r="24" fill="#18181b"/><circle cx="150" cy="150" r="11" fill="#fff"/></svg></div>${r}<div class="full" style="display:grid;gap:8px">${gbtn('go','Draaien','')}${mode!='opdr'?gbtn('ed',mode=='namen'?'Spelers aanpassen':'Lijst aanpassen','l'):''}</div>`;
    flick($('wh'),go)};
  const go=()=>{if(busy)return;busy=true;const i=rnd(it.length),w=360/it.length,want=360-((i+.5)*w+(Math.random()-.5)*w*.8),to=rot+360*5+(((want-rot)%360)+360)%360;b.querySelectorAll('button').forEach(x=>x.disabled=true);b.querySelector('.res').innerHTML='<span class="d">…</span>';
    whirl($('wr'),rot,to,46,()=>{rot=to%360;busy=false;draw(res(esc(it[i].l),it[i].d))})};
  G.on=v=>{if(v=='go')return go();if(v=='ed'){if(mode=='namen')return players();SV='wl';return sheet(title('Jouw rad')+`<label>Eén vak per regel, maximaal 16<textarea id="wt" rows="8">${esc(S.wheel.join('\n'))}</textarea></label><button class="btn" data-a="wsave">Opslaan</button>`,'Eigen lijst')}
    mode=v;rot=0;draw()};G.re=()=>{if(mode=='namen'&&!busy)draw()};draw()},
fles(b){
  let rot=20,busy=false,hit=-1;
  const draw=()=>{const P=S.players,n=P.length;b.innerHTML=`<p>Leg de telefoon in het midden</p><div class="spin" id="wh"><svg viewBox="0 0 300 300"><circle cx="150" cy="150" r="146" fill="var(--tile)"/><circle cx="150" cy="150" r="98" fill="var(--line)"/>${P.map((p,i)=>{const a=i/n*2*Math.PI,x=150+120*Math.sin(a),y=150-120*Math.cos(a),w=Math.min(96,p.length*8.5+22);return `<g transform="translate(${Math.max(w/2+2,Math.min(298-w/2,x))} ${y})"><rect x="${-w/2}" y="-16" width="${w}" height="32" rx="16" fill="${i==hit?'#d42a1a':'var(--ink)'}"/><text text-anchor="middle" dy=".35em" font-family="system-ui,sans-serif" font-size="15" font-weight="700" fill="${i==hit?'#fff':'var(--bg)'}">${esc(p.length>10?p.slice(0,9)+'…':p)}</text></g>`}).join('')}</svg><svg class="rot" id="wr" viewBox="0 0 48 48" style="position:absolute;inset:21%;width:58%;height:58%;transform:rotate(${rot}deg)">${bottle}</svg></div>${hit<0?res('Wie wordt het?'):res(esc(P[hit]),`Kies: waarheid, doen of ${pen(1)}.`)}<div class="full" style="display:grid;gap:8px">${gbtn('go','Draai de fles')}${gbtn('ed','Spelers aanpassen','l')}</div>`;flick($('wh'),go)};
  const go=()=>{if(busy)return;hit=-1;draw();busy=true;const n=S.players.length,i=rnd(n),want=(i+(Math.random()-.5)*.6)/n*360,to=rot+1800+(((want-rot)%360)+360)%360;b.querySelectorAll('button').forEach(x=>x.disabled=true);
    whirl($('wr'),rot,to,26,()=>{rot=to%360;hit=i;busy=false;draw()})};
  G.on=v=>v=='go'?go():players();G.re=()=>{if(!busy){hit=-1;draw()}};draw()},
mex(b){
  let P,sc,i,th,mx,d=[2,1],cur,mexs,end,note,busy=false,start=0;
  const val=([x,y])=>{const h=Math.max(x,y),l=Math.min(x,y);return h==2&&l==1?1000:h==l?h*100:h*10+l},lab=v=>v==1000?'Mex':v;
  const init=()=>{P=[...S.players];if(start>=P.length)start=0;sc=P.map(()=>0);i=0;th=0;mx=3;cur=0;mexs=0;end=null;note=''};
  const who=k=>(start+k)%P.length;
  const draw=()=>{const me=who(i),can=th<mx;b.innerHTML=`<div class="dice ${busy?'roll':''}" role="img" aria-label="${d.join(' en ')}">${d.map(die).join('')}</div>${end?res(end.map(k=>esc(P[k])).join(' en '),`Laagste worp. Neem ${pen(1+mexs)}.`):res(busy?'…':cur?lab(cur):esc(P[me])+' begint',busy?'':note||(cur?`${esc(P[me])}, worp ${th} van ${mx}`:i==0?'Jij bepaalt het aantal worpen':`Hooguit ${mx} ${mx==1?'worp':'worpen'}`))}
    <div class="sc">${P.map((p,k)=>`<div ${!end&&k==me?'data-on':''}><span>${esc(p)}</span><span>${sc[k]?lab(sc[k]):!end&&k==me?'gooit':''}</span></div>`).join('')}</div><div class="full" style="display:grid;gap:8px">${end?gbtn('new','Nieuwe ronde'):(can?gbtn('go',th?'Nog een keer gooien':'Gooien','',busy?'disabled':''):'')+(cur?gbtn('ok','Laten staan en doorgeven',can?'l':'',busy?'disabled':''):'')}</div>`};
  G.on=v=>{if(busy)return;if(v=='new'){init();return draw()}
    if(v=='ok'){sc[who(i)]=cur;if(cur==1000)mexs++;if(i==0)mx=th;i++;th=0;cur=0;note='';if(i==P.length){const lo=Math.min(...sc);end=sc.map((x,k)=>x==lo?k:-1).filter(k=>k>=0);start=end[0];buzz([60,60,60])}return draw()}
    busy=true;note='';let k=0;const spin=()=>{d=[1+rnd(6),1+rnd(6)];beep(200+rnd(200),.03);if(++k<(calm?1:7)){draw();return after(spin,95)}busy=false;const x=val(d);if(x==31){note=`31! Deel ${pen(1)} uit en gooi opnieuw.`;cur=0}else{cur=x;th++}buzz(x==1000?[80,40,80]:25);draw()};spin()};
  init();draw()},
nooit(b){let l=shuffle(NEVER),i=0;G.on=()=>{i++;if(i>=l.length){l=shuffle(NEVER);i=0}buzz(12);draw()};
  const draw=()=>b.innerHTML=`<p>Kaart ${i+1} van ${l.length}</p><div class="card" id="wh" role="status"><span class="d">Ik heb nog nooit</span><p>${l[i]}.</p></div><p>Wel gedaan? Neem ${pen(1)}.</p>${gbtn('n','Volgende kaart','')}`;draw();flick(b,()=>G?.on())},
kings(b){let dk=deck(),c=null,k=0;const draw=()=>{const r=c&&KR[c.v],end=k==4;b.innerHTML=`<p>${dk.length} kaarten over, ${k} van de 4 koningen gepakt</p>${c?cardH(c):`<div class="play" style="background:var(--red);color:#fff;font-size:44px">Borrl</div>`}${end?res('De vierde koning','Spel uit. Jij haalt voor iedereen een glas water en kiest het volgende spel.'):c?res(r[0],r[1].replace('%1',pen(1)).replace('%2',pen(2))):res('Pak de eerste kaart','Elke kaart heeft een eigen regel.')}${gbtn(end?'new':'n',end?'Opnieuw schudden':'Pak een kaart')}`};
  G.on=v=>{if(v=='new'){dk=deck();c=null;k=0}else{c=dk.pop();if(c.v==13)k++;buzz(15);beep(420,.04,'triangle',.08)}draw()};draw()},
hoger(b){let dk=deck(),c=dk.pop(),n=0,p=0,m='Hoger of lager?',s='';const draw=()=>b.innerHTML=`<p>${esc(S.players[p%S.players.length])} is aan de beurt. ${n} op rij, record ${S.best}</p>${cardH(c)}${res(m,s)}<div class="two full">${gbtn('h','Hoger')}${gbtn('l','Lager')}</div>`;
  G.on=v=>{if(!dk.length)dk=deck();const x=dk.pop(),ok=x.v==c.v||(x.v>c.v)==(v=='h');c=x;if(ok){n++;if(n>S.best){S.best=n;save()}m='Goed';s='Nog een keer?';beep(500+n*60,.1,'triangle',.1)}else{m='Fout';s=`${esc(S.players[p%S.players.length])} neemt ${pen(1)}. Geef de telefoon door.`;n=0;p++;buzz(120);beep(160,.25,'square',.06)}draw()};draw()},
bom(b){let l=shuffle(CATS),i=0,st=0;const draw=()=>{$('game').className=st==2?'game boom':'game';b.className=st==1?'gb tikt':'gb';b.innerHTML=`<p>${st==1?'Noem er één en geef door':st==2?'':'Zet het geluid aan'}</p><svg class="bomb" viewBox="0 0 48 48" aria-hidden="true">${st==2?'<path d="M24 0l5 12L41 4l-4 13 11 3-10 7 8 11-13-3-3 13-7-11-10 10 0-14L0 32l9-9L0 13l14 1L16 2l6 9z" fill="#d42a1a"/><path d="M24 13l3 7 7-3-3 7 6 4-8 1 0 7-5-5-6 5 0-8-7-2 6-4-2-7 6 4z" fill="#f4c23c"/>':bombSvg}</svg>${st==2?res('Boem!',`Wie hem vastheeft, neemt ${pen(2)}.`):res(esc(l[i]),st?'':'Dit is de categorie')}<div class="full" style="display:grid;gap:8px">${st==1?gbtn('stop','Stoppen','l'):st==2?gbtn('n','Volgende ronde',''):gbtn('go','Start','')+gbtn('n','Andere categorie','l')}</div>`};
  let run=0;G.on=v=>{if(v=='n'){i=(i+1)%l.length;st=0}else if(v=='stop'){st=0;run++}else{st=1;const r=++run,end=Date.now()+15e3+rnd(30e3);const tick=()=>{if(r!=run||st!=1)return;const left=end-Date.now();if(left<=0){st=2;buzz([200,60,400]);beep(320,.9,'sawtooth',.25);return draw()}beep(left<6e3?980:760,.03);after(tick,left<6e3?240:left<14e3?480:800)};tick()}draw()};draw()}
};
/* ---------- start ---------- */
Cloud.begin();
if(Cloud.tok){render(false);Cloud.nu().then(()=>Cloud.tok&&Cloud.rang('vrienden','maand')).then(()=>Cloud.draw()).catch(()=>{});eerst()}else{gate(Cloud.me?'in':linkCode()||linkVr()?'nieuw':'')}
addEventListener('hashchange',openLink);
addEventListener('online',()=>Cloud.nu());
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'){tik=0;Cloud.nu();if(Cloud.tok&&!G&&$('sheet').hidden&&tab=='home')render()}else if(!Cloud.klaar())Cloud.nu()});
/* tijdens een avond elke 10 seconden verversen, anders elke minuut */
let tik=0;setInterval(()=>{if(!Cloud.tok||document.visibilityState!='visible'||G)return;if(++tik%6==0)return Cloud.nu();if(actief()&&(tab=='sam'||tab=='home'))Cloud.samen().then(()=>Cloud.draw()).catch(()=>{})},1e4);
$('splash')?.animate([{opacity:1},{opacity:0}],{duration:calm?1:220,fill:'forwards'}).finished.then(()=>$('splash')?.remove(),()=>{});
/* voelt als een app: niet inzoomen met twee vingers en geen menu bij lang indrukken */
for(const t of['gesturestart','gesturechange'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
document.addEventListener('contextmenu',e=>{if(matchMedia('(pointer:coarse)').matches&&!e.target.closest('input,textarea,.rc,strong,a'))e.preventDefault()});
/* openen uit de opslag, en een nieuwe versie nemen zodra de app even niet in beeld is */
if('serviceWorker'in navigator&&location.protocol=='https:'){const w=navigator.serviceWorker,had=!!w.controller;let nieuw=false,reg,laatst=Date.now();
  w.addEventListener('controllerchange',()=>{if(had)nieuw=true});
  w.register('sw.js').then(r=>{reg=r;return w.ready}).then(r=>{if(!window.BORRL_UITLEG&&!navigator.connection?.saveData)setTimeout(()=>r.active?.postMessage({fotos:Object.keys(PH).map(src)}),2500)}).catch(()=>{});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'){if(reg&&Date.now()-laatst>H){laatst=Date.now();reg.update().catch(()=>{})}}
    else if(nieuw&&!G&&$('sheet').hidden&&$('gate').hidden&&Cloud.klaar())location.reload()})}
}
