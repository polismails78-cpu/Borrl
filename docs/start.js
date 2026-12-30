/* eerst scherm in de browser: op een telefoon de uitleg voor het beginscherm, op een laptop een melding.
   Vanaf het beginscherm geopend gebeurt hier niets. */
{
const n=navigator,ua=n.userAgent;
const app=n.standalone===true||['standalone','fullscreen','minimal-ui'].some(m=>matchMedia(`(display-mode:${m})`).matches);
const ios=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&n.maxTouchPoints>1,android=/Android/.test(ua);
/* browsers binnen andere apps (en Chrome of Firefox op iPhone) tonen de juiste knoppen niet */
const safari=ios&&/Version\/[\d.]+.*Safari\//.test(ua)&&!/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA|DuckDuckGo|Ddg|YaBrowser|Brave|Instagram|FBA[NV]|Snapchat|TikTok|musical_ly|Line\//i.test(ua);
const chrome=android&&/Chrome\//.test(ua)&&!/; wv\)|EdgA|OPR\/|SamsungBrowser|DuckDuckGo|Ddg|YaBrowser|Instagram|FBA[NV]|Snapchat|TikTok|musical_ly|Line\//i.test(ua);
const gezien=()=>{try{return sessionStorage.getItem('borrl-laptop')}catch{return null}};
if(!app&&(ios||android||!gezien())){
  window.BORRL_UITLEG=!!(ios||android);
  const adres=location.href,code=(location.hash.match(/^#avond-([a-z]{6})$/i)||[])[1]?.toUpperCase(),vr=(location.hash.match(/^#vriend-([a-z0-9_.]{3,20})$/i)||[])[1]?.toLowerCase();
  const I=b=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
  const ic={deel:I('<path d="M12 15V3M8 6.500L12 3l4 3.500M8 10H6v11h12V10h-2"/>'),plus:I('<rect x="3.500" y="3.500" width="17" height="17" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>'),
    menu:I('<path d="M12 5v.1M12 12v.1M12 19v.1" stroke-width="3.500"/>'),open:'<img src="icoon-192.png" alt="">'};
  const stap=(i,t,s,k)=>`<li><b>${i}</b><span>${t}${s?`<small>${s}</small>`:''}</span>${k?`<i>${ic[k]}</i>`:''}</li>`;
  const kop=(h,p)=>`<img class="ico" src="icoon-192.png" alt=""><h1>${h}</h1><p class="mu">${p}</p>`;
  const kopie='<button class="btn" id="skop">Link kopiëren</button>';
  const uitn=code?`<p class="uitn">Je bent uitgenodigd voor een avond. Vul straks in de app bij Samen deze code in:<strong>${code}</strong></p>`:vr?`<p class="uitn">Voeg straks in de app bij Samen, Vrienden deze gebruikersnaam toe:<strong style="letter-spacing:0;overflow-wrap:anywhere">${vr}</strong></p>`:'';
  const al=`<p class="mu s">Staat Borrl al op je ${ios?'beginscherm':'startscherm'}? Open de app dan daar.</p>`;
  const d=document.createElement('div');d.id='start';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Borrl openen');
  const zet=h=>{d.innerHTML=`<div>${h}</div>`};
  let vraag=null,even=chrome;
  const teken=()=>zet(
    ios&&!safari?kop('Open Borrl in Safari','Met Safari zet je de app op je beginscherm.')+`<ol>${stap(1,'Kopieer de link')}${stap(2,'Open Safari en plak de link')}</ol>${kopie}${uitn}`
    :ios?kop('Zet Borrl op je beginscherm','Daarna open je Borrl als een gewone app.')+`<ol>${stap(1,'Tik op Deel','Niet te zien? Tik eerst op de knop met de drie puntjes.','deel')}${stap(2,'Kies ‘Zet op beginscherm’','Scrol zo nodig naar beneden.','plus')}${stap(3,'Tik op ‘Voeg toe’ en open Borrl vanaf je beginscherm','','open')}</ol>${uitn}${al}`
    :android&&vraag?kop('Zet Borrl op je startscherm','Daarna open je Borrl als een gewone app.')+`<button class="btn" id="sinst">App installeren</button>${uitn}${al}`
    :even?kop('Zet Borrl op je startscherm','Daarna open je Borrl als een gewone app.')+'<div class="sk" style="width:100%;height:54px;margin-top:8px"></div>'
    :android&&!chrome?kop('Open Borrl in Chrome','Met Chrome zet je de app op je startscherm.')+`<ol>${stap(1,'Kopieer de link')}${stap(2,'Open Chrome en plak de link')}</ol>${kopie}${uitn}`
    :android?kop('Zet Borrl op je startscherm','Daarna open je Borrl als een gewone app.')+`<ol>${stap(1,'Tik rechtsboven op de drie puntjes','','menu')}${stap(2,'Kies ‘Toevoegen aan startscherm’','Dit kan ook ‘App installeren’ heten.','plus')}${stap(3,'Bevestig en open Borrl vanaf je startscherm','','open')}</ol>${uitn}${al}`
    :kop('Borrl is gemaakt voor je telefoon','Scan de code met de camera van je telefoon om de app daar te openen.')+'<img class="qr" src="qr.svg" alt="QR-code naar Borrl"><button class="btn" id="sdoor">Toch doorgaan op deze computer</button>');
  teken();document.body.append(d);if(even)setTimeout(()=>{if(even){even=false;if(!vraag)teken()}},1500);document.getElementById('app').inert=true;
  addEventListener('beforeinstallprompt',e=>{if(!android)return;e.preventDefault();vraag=e;even=false;teken()});
  addEventListener('appinstalled',()=>{if(android)zet(kop('Borrl is geïnstalleerd','Open de app vanaf je startscherm. Deze pagina kun je sluiten.')+uitn)});
  d.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id=='sdoor'){try{sessionStorage.setItem('borrl-laptop','1')}catch{}document.getElementById('app').inert=false;d.inert=true;d.animate([{opacity:1},{opacity:0,transform:'scale(1.03)'}],{duration:260,easing:'ease-in'}).onfinish=()=>d.remove()}
    if(b.id=='sinst'&&vraag){const v=vraag;vraag=null;v.prompt();const r=await v.userChoice.catch(()=>null);if(r?.outcome=='accepted')b.textContent='Bezig met installeren…',b.disabled=true;else teken()}
    if(b.id=='skop'){let ok=false;try{await n.clipboard.writeText(adres);ok=true}catch{
        const t=document.createElement('textarea');t.value=adres;d.append(t);t.select();try{ok=document.execCommand('copy')}catch{}t.remove()}
      if(ok)b.textContent='Link gekopieerd';else{const p=document.createElement('p');p.className='link';p.textContent=adres;b.replaceWith(p)}}
  });
}
}
