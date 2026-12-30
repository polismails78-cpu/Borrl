/* deelkaarten: tekent een avond op een canvas. Kaart.teken(canvas, gegevens) */
{
const F='-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",sans-serif';
const KLEUR={
  rood:{naam:'Rood',bg:'#d42a1a',ink:'#ffffff',mut:'#ffffffcc',licht:[['#ff8a4d',.85,.95,.05,.75],['#8f1030',.9,.05,.75,.8],['#ffb347',.45,.9,.95,.5]],bok:'#ffffff'},
  nacht:{naam:'Zwart',bg:'#0d0d10',ink:'#ffffff',mut:'#ffffffb3',licht:[['#d42a1a',.75,1,.1,.7],['#f2a516',.4,.05,.5,.5],['#7a1420',.8,.6,1,.7]],bok:'#ffc46b'},
  licht:{naam:'Wit',bg:'#f6f5f3',ink:'#17171a',mut:'#17171aa6',licht:[['#ffc98a',.8,.95,.08,.65],['#ff9f8f',.55,.02,.62,.6],['#ffe3b8',.9,.85,.95,.6]],bok:'#ffffff'},
  groen:{naam:'Groen',bg:'#123d2a',ink:'#ffffff',mut:'#ffffffc4',licht:[['#3f9a62',.75,.95,.1,.7],['#f2c75a',.38,.02,.55,.5],['#07241a',.9,.5,1,.7]],bok:'#ffe9a8'},
  blauw:{naam:'Blauw',bg:'#142a63',ink:'#ffffff',mut:'#ffffffc4',licht:[['#3d7be8',.8,.95,.08,.7],['#ff8a5c',.42,.02,.6,.48],['#0a1534',.9,.5,1,.7]],bok:'#bcd5ff'}};
const a2=x=>Math.round(x*255).toString(16).padStart(2,'0');
const letter=(c,g,d=700)=>c.font=`${d} ${g}px ${F}`;
/* tekst over hoogstens n regels, zo groot als past */
function passend(c,t,b,max,min,n,d=800){
  for(let g=max;;g-=4){letter(c,g,d);const r=[];let z='';for(const w of t.split(/\s+/)){const p=z?z+' '+w:w;if(c.measureText(p).width<=b||!z)z=p;else{r.push(z);z=w}}r.push(z);
    if(r.length<=n&&r.every(x=>c.measureText(x).width<=b)||g<=min)return{g,r:r.slice(0,n).map(x=>kort(c,x,b))}}}
function kort(c,t,b){if(c.measureText(t).width<=b)return t;let l=[...t];while(l.length>1&&c.measureText(l.join('')+'…').width>b)l.pop();return l.join('').trim()+'…'}
const plaatje=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s});
const drank=n=>n==1?'drankje':'drankjes';
const zin=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' en '+l.at(-1);
function grond(c,W,H,k){
  c.fillStyle=k.bg;c.fillRect(0,0,W,H);
  for(const[kl,al,x,y,r]of k.licht){const R=r*H*.8,g=c.createRadialGradient(x*W,y*H,0,x*W,y*H,R);for(let i=0;i<=8;i++){const t=i/8;g.addColorStop(t,kl+a2(al*(1-t)*(1-t)*(1+2*t)))}c.fillStyle=g;c.fillRect(0,0,W,H)}
  /* onscherpe lampjes */
  for(const[x,y,r,al]of[[.86,.2,95,.1],[.7,.12,54,.09],[.95,.36,60,.08],[.1,.5,74,.06],[.55,.3,40,.07],[.3,.93,110,.05]]){const g=c.createRadialGradient(x*W,y*H,0,x*W,y*H,r);g.addColorStop(0,k.bok+a2(al*.8));g.addColorStop(.86,k.bok+a2(al*1.3));g.addColorStop(1,k.bok+'00');c.fillStyle=g;c.beginPath();c.arc(x*W,y*H,r,0,7);c.fill()}}
function merk(c,x,y,k,al='left'){letter(c,46,800);c.fillStyle=k.ink;c.textAlign=al;c.fillText('Borrl',x,y)}
function kop(c,d,k,x,y,b,max){
  c.textAlign='left';c.fillStyle=k.ink;const t=passend(c,d.naam,b,max,56,2);y+=t.g*.8;for(const r of t.r){c.fillText(r,x,y);y+=t.g*1.04}
  y-=t.g*1.04;y+=80;letter(c,38,500);c.fillStyle=k.mut;c.fillText(kort(c,d.datum+(d.tijd?', '+d.tijd:''),b),x,y);
  if(d.namen?.length){const m=passend(c,'Met '+zin(d.namen),b,38,38,2,500);for(const r of m.r){y+=52;c.fillText(r,x,y)}}
  return y}
/* flessen en glazen naast elkaar op één lijn */
function rij(c,T,x,y,b,h,k,tel){
  const gat=26,m=T.map(t=>{const r=t.b.width/t.b.height;return{t,r,s:r>.62?.68:r>.45?.86:1}});
  const f=Math.min(1,(b-gat*(T.length-1))/m.reduce((s,i)=>s+Math.max(i.r*h*i.s,tel?96:0),0));
  const br=m.map(i=>Math.max(i.r*h*i.s*f,tel?96*f:0)),tot=br.reduce((s,z)=>s+z,0)+gat*(T.length-1);let px=x+(b-tot)/2;
  m.forEach((i,j)=>{const hh=h*i.s*f,ww=hh*i.r,mx=px+br[j]/2;
    c.save();c.translate(mx,y);c.scale(1,.12);const g=c.createRadialGradient(0,0,0,0,0,ww*.62);g.addColorStop(0,'#00000066');g.addColorStop(1,'#00000000');c.fillStyle=g;c.beginPath();c.arc(0,0,ww*.62,0,7);c.fill();c.restore();
    c.drawImage(i.t.b,mx-ww/2,y-hh,ww,hh);
    if(tel){letter(c,44,700);c.fillStyle=k.ink;c.textAlign='center';c.fillText(i.t.k+'×',mx,y+74)}px+=br[j]+gat})}
function cijfers(c,L,x,y,b,k){const w=b/L.length;L.forEach(([n,t],i)=>{c.textAlign='left';c.fillStyle=k.ink;letter(c,92,800);c.fillText(n,x+i*w,y);letter(c,36,500);c.fillStyle=k.mut;c.fillText(t,x+i*w,y+52)})}
const getal=d=>[[d.totaal,drank(d.totaal)],...(d.water?[[d.water,'water']]:[]),...(d.mensen>1?[[d.mensen,'mensen']]:[])];
const SOORT={
  lijn(c,W,H,d,k){const st=H>1500,M=84,o=st?230:96,u=st?H-250:H-92;
    const y=kop(c,d,k,M,o,W-2*M,st?132:112);
    cijfers(c,getal(d),M,u-150,W-2*M,k);merk(c,M,u,k);
    const vloer=u-(st?400:372),ruim=vloer-y-70;if(d.top.length)rij(c,d.top.slice(0,5),M,vloer,W-2*M,Math.min(ruim,st?760:470),k,true)},
  cijfer(c,W,H,d,k){const st=H>1500,M=84,o=st?230:96,u=st?H-250:H-92;
    const y=kop(c,d,k,M,o,W-2*M,st?96:84),T=d.top.slice(0,3),boven=u-110-Math.max(0,T.length-1)*130-120,g=st?Math.min(560,T.length?(boven-60-164-90-y)/.74:560):Math.min(400,(u-40-144-70-y)/.74);letter(c,g,800);let f=g;while(c.measureText(d.totaal).width>(W-2*M)*.98&&f>120)letter(c,f-=20,800);
    const by=y+(st?90:70)+f*.74;c.fillStyle=k.ink;c.textAlign='left';c.fillText(d.totaal,M-f*.045,by);
    letter(c,64,700);c.fillText(drank(d.totaal),M,by+(st?104:88));letter(c,38,500);c.fillStyle=k.mut;c.fillText([d.water?d.water+' water':'',d.mensen>1?'met '+d.mensen+' mensen':''].filter(Boolean).join(', '),M,by+(st?164:144));
    merk(c,M,u,k);if(!T.length)return;
    if(st){T.forEach((t,i)=>{const ry=u-110-(T.length-1-i)*130,r=t.b.width/t.b.height,hh=Math.min(112,96/r);c.drawImage(t.b,M+52-hh*r/2,ry-hh+16,hh*r,hh);letter(c,46,600);c.fillStyle=k.ink;c.textAlign='left';c.fillText(kort(c,t.n,W-2*M-270),M+140,ry-30);letter(c,46,700);c.textAlign='right';c.fillText(t.k+'×',W-M,ry-30)})}
    else rij(c,T,W*.52,u,W*.48-M,400,k,false)},
  bon(c,W,H,d,k){const st=H>1500,B=800,P=66,T=d.top.slice(0,st?7:5),rest=d.top.slice(T.length).reduce((s,t)=>s+t.k,0);
    letter(c,72,800);const nm=passend(c,d.naam,B-2*P,76,48,2),met=d.namen?.length?passend(c,'Met '+zin(d.namen),B-2*P,34,34,2,500):null;
    const rh=st?104:82,h=110+nm.r.length*nm.g*1.06+70+(met?met.r.length*46:0)+56+T.length*rh+(rest?rh*.8:0)+(st?200:175);
    const s=Math.min(1,(H-(st?500:150))/h);c.save();c.translate(W/2,H/2);c.rotate(-.035);c.scale(s,s);c.translate(-B/2,-h/2);
    c.shadowColor='#00000059';c.shadowBlur=80;c.shadowOffsetY=36;c.fillStyle='#ffffff';c.beginPath();const z=20,n=B/(2*z);c.moveTo(0,0);for(let i=0;i<n;i++){c.lineTo(i*2*z+z,-z);c.lineTo((i+1)*2*z,0)}c.lineTo(B,h);for(let i=0;i<n;i++){c.lineTo(B-i*2*z-z,h+z);c.lineTo(B-(i+1)*2*z,h)}c.closePath();c.fill();c.shadowColor='transparent';
    const ink='#17171a',mut='#6c6c74';let y=76+nm.g*.5;c.fillStyle=ink;c.textAlign='left';letter(c,nm.g,800);for(const r of nm.r){c.fillText(r,P,y);y+=nm.g*1.06}
    y+=70-nm.g*1.06;letter(c,34,500);c.fillStyle=mut;c.fillText(kort(c,d.datum+(d.tijd?', '+d.tijd:''),B-2*P),P,y);if(met)for(const r of met.r){y+=46;c.fillText(r,P,y)}
    y+=56;for(const t of T){const r=t.b.width/t.b.height,hh=Math.min(rh-14,66/r);c.drawImage(t.b,P+36-hh*r/2,y+(rh-hh)/2,hh*r,hh);letter(c,40,600);c.fillStyle=ink;c.textAlign='left';c.fillText(kort(c,t.n,B-2*P-200),P+100,y+rh/2+14);letter(c,40,700);c.textAlign='right';c.fillText(t.k+'×',B-P,y+rh/2+14);y+=rh}
    if(rest){letter(c,34,500);c.fillStyle=mut;c.textAlign='left';c.fillText('Overig',P+100,y+rh*.4+10);c.textAlign='right';c.fillText(rest+'×',B-P,y+rh*.4+10);y+=rh*.8}
    y+=st?96:80;letter(c,64,800);c.fillStyle=ink;c.textAlign='left';c.fillText('Totaal',P,y);c.textAlign='right';c.fillText(d.totaal,B-P,y);
    letter(c,34,500);c.fillStyle=mut;c.fillText([d.water?d.water+' water':'',d.mensen>1?d.mensen+' mensen':''].filter(Boolean).join(', '),B-P,y+58);letter(c,40,800);c.fillStyle='#d42a1a';c.textAlign='left';c.fillText('Borrl',P,y+58);c.restore()}};
const opslag=new Map(),haal=s=>{if(!opslag.has(s))opslag.set(s,plaatje(s).then(i=>{if(!i)opslag.delete(s);return i}));return opslag.get(s)};
window.Kaart={KLEUR,async teken(d){
  const W=1080,H=d.maat=='story'?1920:1350,k=KLEUR[d.kleur],top=(await Promise.all(d.top.slice(0,7).map(async t=>({...t,b:await haal(t.src)||await haal(t.alt)})))).filter(t=>t.b).concat(d.top.slice(7));
  const v=document.createElement('canvas');v.width=W;v.height=H;const c=v.getContext('2d');grond(c,W,H,k);SOORT[d.soort](c,W,H,{...d,top},k);return v}};
}
