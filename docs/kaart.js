/* deelkaarten: tekent een avond op een canvas. Kaart.teken(gegevens) geeft een canvas terug.
   Effen kleuren, grote letters en de drankjes zelf; geen verloop of versiering. */
{
const F='-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",sans-serif';
const KLEUR={
  rood:{naam:'Rood',bg:'#d42a1a',ink:'#ffffff',mut:'#ffffffd9',bon:'#ffffff'},
  geel:{naam:'Geel',bg:'#ffc62e',ink:'#17171a',mut:'#17171abf',bon:'#ffffff'},
  groen:{naam:'Groen',bg:'#0f4d38',ink:'#ffffff',mut:'#ffffffcc',bon:'#ffffff'},
  wit:{naam:'Wit',bg:'#ffffff',ink:'#17171a',mut:'#17171a99',bon:'#f1f1f4'},
  zwart:{naam:'Zwart',bg:'#141416',ink:'#ffffff',mut:'#ffffffb3',bon:'#ffffff'}};
const M=84;
const letter=(c,g,d=700)=>c.font=`${d} ${g}px ${F}`;
function kort(c,t,b){if(c.measureText(t).width<=b)return t;let l=[...t];while(l.length>1&&c.measureText(l.join('')+'…').width>b)l.pop();return l.join('').trim()+'…'}
/* tekst over hoogstens n regels, zo groot als past */
function passend(c,t,b,max,min,n,d=800){
  for(let g=max;;g-=4){letter(c,g,d);const r=[];let z='';for(const w of t.split(/\s+/)){const p=z?z+' '+w:w;if(c.measureText(p).width<=b||!z)z=p;else{r.push(z);z=w}}r.push(z);
    if(r.length<=n&&r.every(x=>c.measureText(x).width<=b)||g<=min)return{g,r:r.slice(0,n).map(x=>kort(c,x,b))}}}
const plaatje=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s});
const zin=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' en '+l.at(-1);
const aantal=d=>d.totaal+(d.totaal==1?' drankje':' drankjes');
/* breed glas lager dan een smalle fles, zodat alles even groot oogt */
const hf=r=>Math.min(1.05,Math.max(.55,Math.sqrt(.28/r)));
/* elk drankje zo vaak als het gedronken is */
function alles(T,max){const n=T.reduce((s,t)=>s+(t.V?1:t.k),0),f=Math.min(1,max/n),r=t=>t.b.width/t.b.height;return T.flatMap(t=>t.V?Array.from({length:Math.ceil(t.ml/t.V-1e-6)},(_,i,k=Math.ceil(t.ml/t.V-1e-6))=>({b:t.b,r:r(t),v:i<k-1?1:Math.max(.1,t.ml/t.V-i),p:i==k-1?t.k:0,wijn:t.wijn})):Array(Math.max(1,Math.round(t.k*f))).fill({b:t.b,r:t.b.width/t.b.height})).slice(0,max)}
/* vaste willekeur: dezelfde avond geeft steeds dezelfde kaart */
function schud(l,z=7){l=[...l];for(let i=l.length-1;i>0;i--){z=(z*48271)%2147483647;const j=z%(i+1);[l[i],l[j]]=[l[j],l[i]]}return l}
function kop(c,d,k,y,b,max,regels=2){
  c.textAlign='left';c.fillStyle=k.ink;const t=passend(c,d.naam,b,max,56,regels);y+=t.g*.76;for(const r of t.r){c.fillText(r,M-t.g*.04,y);y+=t.g}
  y+=76-t.g;c.fillStyle=k.mut;letter(c,42,500);c.fillText(kort(c,d.datum+(d.tijd?', '+d.tijd:''),b),M,y);
  if(d.namen?.length)for(const r of passend(c,'Met '+zin(d.namen),b,42,42,2,500).r){y+=56;c.fillText(r,M,y)}
  return y}
function voet(c,d,k,y,W){c.fillStyle=k.ink;c.textAlign='left';letter(c,64,800);c.fillText(aantal(d),M,y);c.textAlign='right';letter(c,46,800);c.fillText('Borrl',W-M,y)}
function zet(c,i,mx,y,h){const w=h*i.r;c.save();c.translate(mx,y-h*.006);c.scale(1,.1);const g=c.createRadialGradient(0,0,0,0,0,w*.56);g.addColorStop(0,'#00000059');g.addColorStop(.7,'#0000002e');g.addColorStop(1,'#00000000');c.fillStyle=g;c.beginPath();c.arc(0,0,w*.56,0,7);c.fill();c.restore();
  if(i.v==null)return c.drawImage(i.b,mx-w/2,y-h,w,h);
  // een fles waar een deel uit gedronken is: alleen dat deel in kleur, met het aantal glaasjes erbij
  c.save();c.globalAlpha=.5;c.drawImage(wit(i.b),mx-w/2,y-h,w,h);c.globalAlpha=.32;c.drawImage(i.b,mx-w/2,y-h,w,h);c.restore();c.save();c.beginPath();c.rect(mx-w/2,y-h*i.v,w,h*i.v+2);c.clip();c.drawImage(i.b,mx-w/2,y-h,w,h);c.restore();if(i.p)PIL.push([mx,y,h,i])}
const WIT=new Map(),wit=b=>{let d=WIT.get(b);if(!d){d=document.createElement('canvas');d.width=b.width;d.height=b.height;const x=d.getContext('2d');x.drawImage(b,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,d.width,d.height);WIT.clear();WIT.set(b,d)}return d};
let PIL=[];
function pillen(c){for(const[mx,y,h,i]of PIL){const g=Math.min(64,Math.max(38,h*.13)),t=String(i.p);letter(c,g*.72,800);const tw=c.measureText(t).width,b=g*1.05+tw+g*.55,x=mx-b/2,z=y-h*.44-g*.55;c.save();c.shadowColor='#0005';c.shadowBlur=12;c.shadowOffsetY=3;c.fillStyle='#fff';c.beginPath();c.roundRect(x,z,b,g*1.1,g*.36);c.fill();c.restore();
  c.save();c.translate(x+g*.26,z+g*.17);c.scale(g*.76/24,g*.76/24);c.fillStyle=i.wijn?'#e0a92e':'#c8641a';c.strokeStyle='#17171a';c.lineWidth=2.4;c.lineJoin='round';c.fill(new Path2D(i.wijn?'M7.6 8h8.8q0 5-4.4 5.800Q7.6 13 7.6 8z':'M6.8 11h10.4l-1 8.500H7.8z'));c.stroke(new Path2D(i.wijn?'M7 3h10q2 11-5 12-7-1-5-12zM12 15v6M8 21h8':'M5 4h14l-2 17H7z'));c.restore();
  c.fillStyle='#17171a';c.textAlign='left';c.fillText(t,x+g*1.12,z+g*.81)}PIL=[]}
/* groepsfoto: rijen achter elkaar, de hoogste achteraan */
function groep(c,L,x,y,b,h){
  const dicht=.84,trap=.42;let H=Math.min(h/1.05,1050),R,tot;
  for(;H>40;H*=.97){const br=L.map(i=>hf(i.r)*i.r*H);tot=br.reduce((s,w)=>s+w*dicht,0);const mx=Math.max(...br);if(mx>b)continue;R=Math.max(1,Math.ceil(tot/(b-mx*(1-dicht))));if(1.05*H+(R-1)*trap*H<=h)break}
  const S=[...schud(L)].sort((p,q)=>(p.v!=null)-(q.v!=null)||Math.round(hf(q.r)*8)-Math.round(hf(p.r)*8)),rijen=Array.from({length:R},()=>[]);
  let a=0,j=0;for(const i of S){const w=hf(i.r)*i.r*H*dicht;if(j<R-1&&a+w/2>tot/R*(j+1))j++;rijen[j].push(i);a+=w}
  rijen.forEach((r,n)=>{r=schud(r,n+11);const br=r.map(i=>hf(i.r)*i.r*H*dicht),t=br.reduce((s,w)=>s+w,0),v=y-(R-1-n)*trap*H,rek=R>1&&r.length>2?Math.min(1.12,(b-br[0]*.2)/t):1;let px=x+(b-t*rek)/2;r.forEach((i,q)=>{zet(c,i,px+br[q]*rek/2,v,hf(i.r)*H);px+=br[q]*rek})})}
/* netjes naast elkaar in een raster */
function raster(c,L,x,y,b,h){let best={s:0};for(let k=1;k<=Math.min(10,L.length);k++){const n=Math.ceil(L.length/k),cw=b/k,ch=h/n,s=Math.min(...L.map(i=>Math.min(ch*.9/hf(i.r),cw*.84/(i.r*hf(i.r)))));if(s>best.s*1.02)best={s,k,n}}
  const{s,k,n}=best,cw=Math.min(b/k,s*.62),ch=Math.min(h/n,s*1.17),x0=x+(b-cw*k)/2,y0=y+(h-ch*n)/2;L.forEach((i,j)=>{const r=j/k|0,rest=r==n-1?(k*n-L.length)*cw/2:0;zet(c,i,x0+rest+(j%k+.5)*cw,y0+(r+1)*ch-ch*.03,hf(i.r)*s)})}
/* één rij, dichter op elkaar als er veel zijn */
function rij(c,L,x,y,b,h){const br=L.map(i=>hf(i.r)*i.r*h),t=br.reduce((s,w)=>s+w,0),f=Math.min(.94,(b-br.at(-1)*.3)/t);let px=x;L.forEach((i,q)=>{zet(c,i,px+br[q]/2,y,hf(i.r)*h);px+=br[q]*f})}
const SOORT={
  groep(c,W,H,d,k){const st=H>1500,o=st?240:96,u=st?H-260:H-92,y=kop(c,d,k,o,W-2*M,st?136:112);if(d.top.length)groep(c,alles(d.top,60),M*.6,u-(st?130:112),W-M*1.2,u-y-(st?210:170));voet(c,d,k,u,W)},
  raster(c,W,H,d,k){const st=H>1500,o=st?240:96,u=st?H-260:H-92,y=kop(c,d,k,o,W-2*M,st?104:88,1);if(d.top.length)raster(c,alles(d.top,60),M*.7,y+60,W-M*1.4,u-y-(st?190:160));voet(c,d,k,u,W)},
  foto(c,W,H,d,k){const st=H>1500,p=st?660:480,v=H-p,f=d.fb;
    if(f){const s=Math.max(W/f.width,v/f.height),w=f.width*s,h=f.height*s;c.save();c.beginPath();c.rect(0,0,W,v);c.clip();c.drawImage(f,(W-w)/2,(v-h)*.4,w,h);c.restore()}else{c.fillStyle='#00000026';c.fillRect(0,0,W,v)}
    if(d.top.length)rij(c,alles(d.top,22),M,v+130,W-2*M,320);
    let y=v+(st?235:228);c.textAlign='left';c.fillStyle=k.ink;letter(c,46,800);const t=passend(c,d.naam,W-2*M,st?92:80,48,1);c.fillText(t.r[0],M-3,y+t.g*.5);y+=t.g*.5+58;letter(c,38,500);c.fillStyle=k.mut;c.fillText(kort(c,d.namen?.length?'Met '+zin(d.namen):d.datum,W-2*M),M,y);
    y=st?y+98:H-56;letter(c,46,800);c.fillStyle=k.ink;c.fillText(aantal(d),M,y);c.textAlign='right';c.fillText('Borrl',W-M,y)},
  bon(c,W,H,d,k){const st=H>1500,B=820,P=70,T=d.top.slice(0,st?8:5),rest=d.top.slice(T.length).reduce((s,t)=>s+t.k,0),ink='#17171a',mut='#6c6c74';
    const nm=passend(c,d.naam,B-2*P,84,52,2),met=d.namen?.length?passend(c,'Met '+zin(d.namen),B-2*P,34,34,2,500):null,rh=st?112:88;
    const h=100+nm.r.length*nm.g+44+(met?met.r.length*46:0)+56+T.length*rh+(rest?rh*.8:0)+190,s=Math.min(1,(H-(st?500:120))/h);
    c.save();c.translate(W/2,H/2);c.scale(s,s);c.translate(-B/2,-h/2);c.fillStyle=k.bon;c.beginPath();const z=20.5,n=B/(2*z);c.moveTo(0,0);c.lineTo(B,0);c.lineTo(B,h);for(let i=0;i<n;i++){c.lineTo(B-i*2*z-z,h+z);c.lineTo(B-(i+1)*2*z,h)}c.closePath();c.fill();
    let y=70+nm.g*.8;c.fillStyle=ink;c.textAlign='left';letter(c,nm.g,800);for(const r of nm.r){c.fillText(r,P-3,y);y+=nm.g}
    y+=58-nm.g;letter(c,34,500);c.fillStyle=mut;c.fillText(kort(c,d.datum+(d.tijd?', '+d.tijd:''),B-2*P),P,y);if(met)for(const r of met.r){y+=46;c.fillText(r,P,y)}
    y+=52;for(const t of T){const r=t.b.width/t.b.height,hh=Math.min(rh-14,70/r);c.drawImage(t.b,P+34-hh*r/2,y+(rh-hh)/2,hh*r,hh);letter(c,42,600);c.fillStyle=ink;c.textAlign='left';c.fillText(kort(c,t.n,B-2*P-210),P+100,y+rh/2+15);letter(c,42,700);c.textAlign='right';c.fillText(t.k,B-P,y+rh/2+15);y+=rh}
    if(rest){letter(c,36,500);c.fillStyle=mut;c.textAlign='left';c.fillText('Overig',P+100,y+rh*.4+12);c.textAlign='right';c.fillText(rest,B-P,y+rh*.4+12);y+=rh*.8}
    y+=100;letter(c,72,800);c.fillStyle=ink;c.textAlign='left';c.fillText('Totaal',P-2,y);c.textAlign='right';c.fillText(d.totaal,B-P,y);c.restore();
    c.fillStyle=k.ink;letter(c,46,800);if(st){c.textAlign='center';c.fillText('Borrl',W/2,H-150)}}};
const opslag=new Map(),haal=s=>{if(!opslag.has(s))opslag.set(s,plaatje(s).then(i=>{if(!i)opslag.delete(s);return i}));return opslag.get(s)};
window.Kaart={KLEUR,hf,schud,async teken(d){
  const W=1080,H=d.maat=='story'?1920:1350,k=KLEUR[d.kleur],top=(await Promise.all(d.top.map(async t=>({...t,b:await haal(t.src)||await haal(t.alt)})))).filter(t=>t.b),fb=d.soort=='foto'&&d.foto?await plaatje(d.foto):null;
  const v=document.createElement('canvas');v.width=W;v.height=H;const c=v.getContext('2d');c.imageSmoothingQuality='high';c.fillStyle=k.bg;c.fillRect(0,0,W,H);PIL=[];SOORT[d.soort](c,W,H,{...d,top,fb},k);pillen(c);return v}};
}
