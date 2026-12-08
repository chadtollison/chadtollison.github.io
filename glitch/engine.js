/* Find Glitch engine: state, timer, hints, answer checks, decoys, rollback, share card.
   Everything runs in the browser (static GitHub Pages). Progress lives in localStorage. */
(function(){
'use strict';
const SITE='https://chadtollison.github.io/glitch/';
const KEY='glitch.v1';
const DATA=(function(){const b=atob(window.GLITCH_DATA),k='glitch-was-here',u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i)^k.charCodeAt(i%k.length);return JSON.parse(new TextDecoder().decode(u))})();
const ROOT=location.pathname.replace(/(\/glitch\/).*$/,'$1');
const TOTAL=20,PENALTY=10,MAX_HINTS=3;

/* ---------- state ---------- */
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
let S=load();if(!S.levels)S.levels={};if(!S.story)S.story=1;
function fresh(mode){return {mode:mode,story:1,levels:{},staging:null,rollbacks:0,solveDays:S.solveDays||[],cooldownUntil:S.cooldownUntil||0,preview:S.preview||false,run:Date.now()}}
function lv(n){return S.levels[n]||(S.levels[n]={t:0,hints:0,solved:0,decoy:null})}
const qs=new URLSearchParams(location.search);
if(qs.has('preview')){S.preview=qs.get('preview')!=='off';save()}

/* ---------- helpers ---------- */
const $=(s,r)=>(r||document).querySelector(s);
function h(tag,attrs,html){const e=document.createElement(tag);if(attrs)for(const k in attrs){if(k==='class')e.className=attrs[k];else if(k.startsWith('on'))e.addEventListener(k.slice(2),attrs[k]);else e.setAttribute(k,attrs[k])}if(html!=null)e.innerHTML=html;return e}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>String(s||'').toLowerCase().trim().replace(/^key[:\s]*/,'').replace(/[\s_]+/g,'-');
function fmt(sec){sec=Math.max(0,Math.round(sec));const m=Math.floor(sec/60),s=sec%60,hh=Math.floor(m/60);return (hh?hh+':'+String(m%60).padStart(2,'0'):m)+':'+String(s).padStart(2,'0')}
function today(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function count(path){try{window.goatcounter&&window.goatcounter.count&&window.goatcounter.count({path:'glitch/'+path,title:'Find Glitch '+path,event:true})}catch(e){}}
function story(){return DATA.stories[(S.story||1)-1]}
function meta(n){return DATA.levels[n-1]}
function keyOf(n,which){const s=story()['l'+n]||{},e=S.mode==='engineer';if(which==='decoy')return e&&s.edecoy!=null?s.edecoy:s.decoy;return e&&s.ekey!=null?s.ekey:s.key}
function levelTime(n){const L=lv(n);return L.t/1000+L.hints*PENALTY}

/* ---------- pixel sprite ---------- */
const BASE=["................","........##......",".........#......","....########....","...##########...","..###WP##WP###..","..###WW##WW###..","..############..","..#.########.#..","..###MMMMMM###..","...##########.;.","....########..;.",".....#....#.....","....##....##....","................","................"];
const SKINS={base:BASE,heist:BASE.map((r,i)=>i==5||i==6?r.replace(/###(..)##(..)###/,"KKK$1KK$2KKK"):r),ghost:[...BASE.slice(0,12),"...#.##.##.#....","....#..#..#.....","................","................"]};
function sprite(px,skin,cls){skin=skin||story().skin;const rows=SKINS[skin]||BASE,ghost=skin==='ghost';
 const col={'#':ghost?'#c9b8ff':'#ff4fd8','W':'#eef4f8','P':'#090d12','M':'#5cdbb6',';':'#7aabff','K':'#0b0f14'};
 let s=`<svg class="sprite ${cls||''}" width="${16*px}" height="${16*px}" viewBox="0 0 16 16" shape-rendering="crispEdges" style="opacity:${ghost?.8:1}" aria-label="Glitch" role="img">`;
 rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(col[c])s+=`<rect x="${x}" y="${y}" width="1" height="1" fill="${col[c]}"/>`}));return s+'</svg>'}

/* ---------- daily unlock ---------- */
function openAt(n){if(!DATA.launch)return null;const [y,m,d]=DATA.launch.split('-').map(Number);return new Date(y,m-1,d+n-1,DATA.unlockHour||8,0,0)}
function isOpen(n){if(n>DATA.built)return false;if(S.preview||!DATA.launch)return true;return Date.now()>=openAt(n).getTime()}
function whenText(n){if(n>DATA.built)return 'coming soon';if(isOpen(n))return 'open now';const t=openAt(n);const dd=Math.round((new Date(t.toDateString())-new Date(new Date().toDateString()))/864e5);
 const time=t.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});return dd===1?'tomorrow, '+time:dd===0?'today, '+time:t.toLocaleDateString([], {weekday:'short',month:'short',day:'numeric'})+', '+time}

/* ---------- streak ---------- */
function markDay(){const d=today();S.solveDays=S.solveDays||[];if(!S.solveDays.includes(d))S.solveDays.push(d)}
function streak(){const set=new Set(S.solveDays||[]);let d=new Date(),n=0;if(!set.has(today(d)))d.setDate(d.getDate()-1);while(set.has(today(d))){n++;d.setDate(d.getDate()-1)}return n}

/* ---------- chrome ---------- */
function chrome(n){
 const st=story(),modeP=S.mode==='engineer'?'<span class="pill e">⌘ Engineer mode</span>':'<span class="pill x">✦ Explorer mode</span>';
 const top=h('header',{class:'top'},`<a class="brand" href="${ROOT}">${sprite(2,null)}<span>FIND <b>GLITCH</b></span></a>
  <div class="pills">${S.mode?modeP:''}${S.mode?`<span class="pill">Story ${S.story} of 3 · ${esc(st.name)}</span>`:''}${n?`<span class="pill">Day ${n} of ${TOTAL}</span><span class="pill mono" id="gl-timer">⏱ 0:00</span>`:''}${S.staging?'<span class="pill env">env=staging</span>':''}</div>`);
 document.body.prepend(top);
 const p=h('nav',{class:'prog','aria-label':'Progress'});
 for(let i=1;i<=TOTAL;i++){const L=S.levels[i],cls=L&&L.solved?(L.hints?'hint':'done'):i===n?'now':isOpen(i)?'':'lock';
  const a=isOpen(i)&&i!==n?h('a',{class:cls,href:ROOT+i+'/',title:'Day '+i}):h('span',{class:cls,title:'Day '+i});p.append(a)}
 top.after(p);
 if(S.staging)document.documentElement.classList.add('staging');
}
function tickTimer(n){const el=$('#gl-timer');if(!el)return;const L=lv(n);
 const draw=()=>{el.innerHTML='⏱ '+fmt(levelTime(n))+(L.hints?`<span class="pen">+${L.hints*PENALTY}s</span>`:'')};draw();
 let last=Date.now();
 setInterval(()=>{const now=Date.now();if(!document.hidden&&!L.solved){L.t+=now-last;save()}draw();last=now},1000);}

/* ---------- overlays ---------- */
function overlay(html,cls){const o=h('div',{class:'ov',role:'dialog','aria-modal':'true'});const m=h('div',{class:'modal '+(cls||'')},html);o.append(m);
 o.addEventListener('click',e=>{if(e.target===o&&!o.dataset.lock)o.remove()});document.body.append(o);return o}

/* ---------- hints ---------- */
function hintBox(n,host,onHint){
 const L=lv(n),list=meta(n).hints[S.mode==='engineer'?'engineer':'explorer'];
 const box=h('div',{class:'hintbox'});host.append(box);
 function draw(){const shown=list.slice(0,L.hints);
  box.innerHTML=`<b>${L.hints?`HINT ${L.hints} OF ${MAX_HINTS} · +${L.hints*PENALTY}s ADDED`:'STUCK?'}</b>`+
   (shown.length?shown.map(t=>`<p>${esc(t)}</p>`).join(''):`<p>Each hint adds ${PENALTY} seconds to your time. ${MAX_HINTS} per level.</p>`)+
   `<div class="dots">${[0,1,2].map(i=>`<i class="${i<L.hints?'on':''}"></i>`).join('')}</div>`+
   (L.hints<MAX_HINTS&&!L.solved?`<button class="btn warn" type="button">${L.hints?'Next hint':'Give me a hint'} (+${PENALTY}s)</button>`:'');
  const b=$('button',box);if(b)b.onclick=()=>{L.hints++;save();count('hint-'+n);draw();onHint&&onHint(L.hints)}}
 draw();return box}

/* ---------- answers ---------- */
function check(n,answer,practice){
 if(S.staging){rollback();return 'rollback'}
 const a=norm(answer),K=keyOf(n),D=keyOf(n,'decoy');if(!a)return 'empty';
 if(a===norm(K)){solve(n);return 'ok'}
 if(D&&a===norm(D)){
  if(meta(n).practice){count('decoy-'+n);lv(n).decoy='practice';save();practiceGotcha(n);return 'practice'}
  takeDecoy(n);return 'ok'}
 count('wrong-'+n);return 'wrong'}
// real decoy: looks like a win, quietly flips the run to staging. Used by key levels and button levels.
function takeDecoy(n){
 if(S.staging){rollback();return}
 if(lv(n).solved)return;count('decoy-'+n);
 S.staging={level:n,key:keyOf(n,'decoy')};lv(n).decoy='taken';save();solve(n,true);document.documentElement.classList.add('staging');
 console.log('%c STAGING ','background:#ffb454;color:#000;font-weight:900','env=staging')}
function practiceGotcha(n){
 overlay(`<div class="center pop">${sprite(8,null,'rgb')}</div><h2 style="text-align:center">Gotcha. That was a decoy.</h2>
 <p style="text-align:center;color:var(--muted);max-width:520px;margin:0 auto 18px">This one's a practice decoy, so it's free. Starting on day 4, a decoy looks like it worked... and then rolls you back to day 1 in a new story, with every key revoked.</p>
 <div class="center"><button class="btn" type="button" onclick="this.closest('.ov').remove()">Got it, keep looking</button></div>`)}

let onSolved=null;
function solve(n,fake){
 const L=lv(n);if(L.solved)return;L.solved=Date.now();markDay();save();
 count((fake?'fake-solve-':'solve-')+n+'-'+S.mode);
 onSolved&&onSolved(n);foundCard(n)}

/* ---------- found + next ---------- */
function foundCard(n){
 const side=$('#gl-side');if(!side)return;const s=story()['l'+n],L=lv(n);
 const c=h('div',{class:'card found'},`<div class="center pop">${sprite(7,null,'rgb')}</div><span class="big">Found you!</span><span class="t">Day ${n} solved in ${fmt(levelTime(n))}${L.hints?` · ${L.hints} hint${L.hints>1?'s':''}`:''}</span>
  <div class="say"><em>glitch:</em> ${esc(s.win)}</div>${n>1?`<div class="keyring">🔑 your key <code>${esc(S.staging&&S.staging.level===n?S.staging.key:keyOf(n))}</code></div>`:''}<button class="btn" type="button" style="width:100%">Share my result</button>${n===TOTAL?'<a class="btn ghost" href="../win/" style="width:100%;margin-top:10px">See your win</a>':''}`);
 $('button',c).onclick=()=>share(n);side.prepend(c);c.scrollIntoView({behavior:'smooth',block:'nearest'});
 const hb=$('.hintbox',side);if(hb){const b=$('button',hb);if(b)b.remove()}
 const sk=$('#gl-streak');if(sk)sk.textContent=streak()+' day'+(streak()===1?'':'s');
 }
function upcoming(n,host){
 const c=h('div',{class:'card'},'<h3>COMING UP</h3>');
 for(let i=n+1;i<=Math.min(n+2,TOTAL);i++){const m=meta(i);const open=isOpen(i);
  c.append(h('div',{class:'row'},`${open?`<a href="../${i}/">Day ${i} · ${esc(m?m.title:'???')}</a>`:`Day ${i} · ${esc(m&&i<=DATA.built?m.title:'???')}`}<span>${whenText(i)}</span>`))}
 c.append(h('div',{class:'row'},`🔥 Streak<span id="gl-streak">${streak()} day${streak()===1?'':'s'}</span>`));
 c.append(h('div',{class:'row'},`<a href="../">Restart or switch mode</a><span></span>`));host.append(c)}

/* ---------- rollback ---------- */
function rollback(){
 const st=story(),keys=[];for(let i=1;i<=TOTAL;i++){const L=S.levels[i];if(L&&L.solved&&i>1){const s=st['l'+i];keys.push('L'+String(i).padStart(2,'0')+' '+(S.staging&&S.staging.level===i?S.staging.key:keyOf(i)))}}
 const from=S.staging?S.staging.level:'?';count('rollback-'+from);
 const next=S.story+1,mode=S.mode,rb=(S.rollbacks||0)+1;
 if(next>3){S=fresh(mode);S.rollbacks=rb;S.cooldownUntil=Date.now()+864e5;save()}
 else{const pv=S.preview,days=S.solveDays;S=fresh(mode);S.story=next;S.rollbacks=rb;S.preview=pv;S.solveDays=days;save()}
 const ns=story();
 const o=overlay(`<div class="mono" style="color:#9fb0c0;line-height:1.8">&gt; verify key … <span class="g">200 OK</span><br>&gt; checking environment … <span class="r">env=staging</span><br>&gt; <span class="m">glitch:</span> hehe. you trusted the wrong one.</div>
 <h2>FATAL: you've been testing in staging.</h2><p style="color:var(--muted)">The key you used on day ${from} was a decoy. Everything since ran against a fake environment. Rolling back to day 1. All ${keys.length} key${keys.length===1?'':'s'} revoked.</p>
 <div class="keys">${keys.map(k=>`<span>${esc(k)}</span>`).join('')}</div>
 ${next>3?`<div class="card" style="display:flex;gap:18px;align-items:center">${sprite(6,'base','rgb')}<div><div class="k" style="color:var(--bad)">GLITCH WINS</div><h2 style="font-size:1.5rem;text-shadow:none">Three stories, three rollbacks.</h2><p style="margin:0;color:var(--muted)">Glitch is gloating. Come back in 24 hours for a fresh start.</p></div></div>`
 :`<div class="card" style="display:flex;gap:18px;align-items:center">${sprite(6,ns.skin)}<div><div class="k" style="color:var(--warn)">LOADING NEW STORY · ${next} OF 3</div><h2 style="font-size:1.5rem;text-shadow:none">${esc(ns.name)}</h2><p style="margin:0;color:var(--muted)">${esc(ns.intro)} New clues, new keys, same days.${next===3?' This is your last life.':''}</p></div></div>`}
 <div style="margin-top:18px"><a class="btn" href="${ROOT}${next>3?'':'1/'}">${next>3?'Back to start':'Start story '+next}</a></div>`,'rollback');
 o.dataset.lock=1;return o}

/* ---------- share ---------- */
function grid(){let out=[];for(let i=1;i<=TOTAL;i++){const L=S.levels[i];out.push(!L||!L.solved?'k':L.decoy==='practice'?'r':L.hints?'y':'g')}return out}
function shareText(n){const L=lv(n),g=grid().map(c=>({g:'🟩',y:'🟨',r:'🟥',k:'⬛'})[c]);const st=streak();
 const dec=meta(n).practice||lv(n).decoy?(L.decoy==='practice'?'🎭 fooled':'🎭 dodged'):(n>1?'🎭 dodged':'');
 return `Find Glitch 🐛 Day ${n}/${TOTAL}${S.story>1?` · Story ${S.story}`:''}\n⏱ ${fmt(levelTime(n))} · 💡${L.hints}${dec?' · '+dec:''}\n${g.slice(0,10).join('')}\n${g.slice(10).join('')}\n${st>1?'🔥 '+st+'-day streak · ':''}${S.mode==='engineer'?'Engineer </>':'Explorer'}\n\nCan you find it faster?\n${SITE.replace('https://','')}`}
function card(n){const c=document.createElement('canvas');c.width=1200;c.height=627;const x=c.getContext('2d'),L=lv(n);
 x.fillStyle='#090d12';x.fillRect(0,0,1200,627);
 let g=x.createRadialGradient(960,120,0,960,120,520);g.addColorStop(0,'rgba(255,79,216,.28)');g.addColorStop(1,'rgba(255,79,216,0)');x.fillStyle=g;x.fillRect(0,0,1200,627);
 g=x.createRadialGradient(120,560,0,120,560,480);g.addColorStop(0,'rgba(92,219,182,.2)');g.addColorStop(1,'rgba(92,219,182,0)');x.fillStyle=g;x.fillRect(0,0,1200,627);
 const F='Inter,system-ui,-apple-system,Segoe UI,sans-serif',M='ui-monospace,Menlo,monospace';
 const drawSprite=(ox,oy,px,skin)=>{const rows=SKINS[skin]||BASE,gh=skin==='ghost',col={'#':gh?'#c9b8ff':'#ff4fd8','W':'#eef4f8','P':'#090d12','M':'#5cdbb6',';':'#7aabff','K':'#0b0f14'};rows.forEach((r,y)=>[...r].forEach((ch,xx)=>{if(col[ch]){x.fillStyle=col[ch];x.fillRect(ox+xx*px,oy+y*px,px,px)}}))};
 drawSprite(60,52,4,story().skin);x.font=`900 34px ${F}`;x.fillStyle='#eef4f8';x.fillText('FIND',140,98);x.fillStyle='#ff4fd8';x.fillText('GLITCH',232,98);
 x.font=`22px ${M}`;x.fillStyle='#99a9b9';x.textAlign='right';x.fillText(SITE.replace('https://',''),1140,96);x.textAlign='left';
 x.font=`900 92px ${F}`;x.fillStyle='#eef4f8';x.fillText(`Day ${n} ✓ ${fmt(levelTime(n))}`,60,250);
 x.font=`30px ${F}`;x.fillStyle='#99a9b9';const st=streak();x.fillText(`${S.mode==='engineer'?'Engineer mode </>':'Explorer mode'} · Story ${S.story}${st>1?` · 🔥 ${st}-day streak`:''}`,60,310);
 const cols={g:'#5cdbb6',y:'#ffb454',r:'#ff5c6c',k:'#1a2430'};grid().forEach((c,i)=>{x.fillStyle=cols[c];const gx=60+(i%10)*50,gy=350+Math.floor(i/10)*50;x.beginPath();x.roundRect?x.roundRect(gx,gy,40,40,8):x.rect(gx,gy,40,40);x.fill()});
 x.font=`26px ${M}`;x.fillStyle='#eef4f8';x.fillText(`💡 ${L.hints} hint${L.hints===1?'':'s'}${L.hints?` (+${L.hints*PENALTY}s)`:''}${n>1?(L.decoy==='practice'?'   🎭 fooled':'   🎭 decoy dodged'):''}`,60,560);
 drawSprite(900,190,14,story().skin);return c}
function share(n){count('share-'+n);const text=shareText(n),cv=card(n);
 const o=overlay(`<div class="sharegrid"><div><div class="k">Share card</div><h2>Day ${n} solved</h2><div id="gl-cv"></div>
 <p class="note">🟩 solved, no hints · 🟨 solved with hints · 🟥 fell for a decoy · ⬛ not yet</p></div>
 <div><div class="k">No spoilers, just bragging</div><h2>Your result</h2><pre class="sharetxt">${esc(text)}</pre>
 <div class="btns"><button class="btn li" type="button" data-a="li">Post on LinkedIn</button><button class="btn ghost" type="button" data-a="copy">Copy text</button><button class="btn ghost" type="button" data-a="img">Download image</button></div>
 <p class="note" id="gl-sharemsg">"Post on LinkedIn" copies your result and opens LinkedIn. Paste it into your post, and add the image if you like.</p></div></div>
 <div style="text-align:right;margin-top:10px"><button class="btn ghost" type="button" data-a="x">Close</button></div>`);
 $('#gl-cv',o).append(cv);
 const msg=$('#gl-sharemsg',o),copy=()=>navigator.clipboard?navigator.clipboard.writeText(text).then(()=>true,()=>false):Promise.resolve(false);
 const dl=()=>{const a=document.createElement('a');a.download=`find-glitch-day-${n}.png`;a.href=cv.toDataURL('image/png');a.click()};
 o.addEventListener('click',e=>{const a=e.target.dataset&&e.target.dataset.a;if(!a)return;
  if(a==='x')o.remove();
  if(a==='copy')copy().then(ok=>msg.textContent=ok?'Copied. Paste it anywhere.':'Copy failed. Select the text and copy it.');
  if(a==='img')dl();
  if(a==='li'){count('linkedin-'+n);copy().then(ok=>{msg.textContent=ok?'Copied. Paste it into your LinkedIn post.':'Select the text above and copy it, then paste it into your post.';window.open('https://www.linkedin.com/sharing/share-offsite/?url='+encodeURIComponent(SITE),'_blank','noopener')})}})}

/* ---------- start page ---------- */
function startPage(){
 chrome(0);const main=h('main',{class:'wrap single',style:'text-align:center'});
 const cool=S.cooldownUntil&&S.cooldownUntil>Date.now();
 const resume=S.mode&&!cool?`<div class="card" style="margin:0 auto 22px;max-width:560px;text-align:left"><h3>YOUR RUN</h3>
  <div class="row">${S.mode==='engineer'?'⌘ Engineer mode':'✦ Explorer mode'}<span>Story ${S.story} of 3 · ${esc(story().name)}</span></div>
  <div class="row">Days solved<span>${Object.values(S.levels).filter(l=>l.solved).length} of ${TOTAL}</span></div>
  <div class="row">🔥 Streak<span>${streak()} day${streak()===1?'':'s'}</span></div>
  <div style="margin-top:14px"><a class="btn" href="${nextDay()}/">Continue: day ${nextDay()}</a></div></div>`:'';
 main.innerHTML=`<div class="center">${sprite(7,'base','rgb')}</div><div class="k" style="color:var(--glitch);margin-top:14px">20 days · 3 stories · 1 bug</div>
 <h1 style="font-size:clamp(2.6rem,8vw,3.6rem)">Find <span style="color:var(--glitch)">Glitch</span></h1>
 <p class="sub" style="max-width:620px;margin:0 auto 26px;font-size:1.1rem">A bug escaped production and is hiding somewhere in this portfolio. A new hiding place unlocks every day. Pick how you want to hunt.</p>
 ${cool?`<div class="card" style="max-width:560px;margin:0 auto 22px"><div class="k" style="color:var(--bad)">GLITCH WINS (FOR NOW)</div><p>Three rollbacks. Fresh start in ${fmt((S.cooldownUntil-Date.now())/1000)}.</p></div>`:''}
 ${resume}
 <div class="modes"><div class="mode x"><small>✦ EXPLORER MODE · anyone</small><h2>Look, click, think</h2><p>No code needed. Everything is on the page if you look closely.</p>
 <ul><li>Hidden words, secret buttons, odd details</li><li>Puzzles you can solve on a phone</li><li>3 hints per day if you get stuck</li></ul><button class="btn" type="button" data-mode="explorer" ${cool?'disabled':''}>${S.mode==='explorer'?'Restart in Explorer mode':'Start exploring'}</button></div>
 <div class="mode e"><small>⌘ ENGINEER MODE · bring DevTools</small><h2>Inspect everything</h2><p>Same hiding places, but Glitch hides deeper.</p>
 <ul><li>Console, cookies, storage, network, source</li><li>Decoding, regex and a real coding task later on</li><li>Desktop browser recommended</li></ul><button class="btn" type="button" data-mode="engineer" ${cool?'disabled':''}>${S.mode==='engineer'?'Restart in Engineer mode':'Open DevTools and start'}</button></div></div>
 <div class="rules"><span>⏱ Timed</span><span>💡 3 hints a day, +${PENALTY}s each</span><span>🎭 Every day from day 2 has a decoy</span><span>🔏 Real keys come from Glitch. Decoys come from admins, ops, caches or staging</span><span>⚠ Decoys roll you back from day 4, 3 stories max</span></div>
 ${DATA.launch?`<p class="note" style="margin-top:18px">New day unlocks at ${DATA.unlockHour||8}:00 your time.</p>`:'<p class="note" style="margin-top:18px">Preview: all built days are open.</p>'}`;
 document.body.append(main);
 main.addEventListener('click',e=>{const m=e.target.dataset&&e.target.dataset.mode;if(!m)return;
  if(S.mode&&Object.keys(S.levels).length&&!confirm('Start a new run? Your current progress resets.'))return;
  S=fresh(m);save();count('start-'+m);location.href='1/'})}
function nextDay(){for(let i=1;i<=TOTAL;i++){const L=S.levels[i];if(!L||!L.solved)return Math.min(i,DATA.built)}return DATA.built}

/* ---------- level page ---------- */
function levelPage(n,render){
 if(!S.mode){location.replace('../');return}
 if(S.cooldownUntil&&S.cooldownUntil>Date.now()){location.replace('../');return}
 chrome(n);
 if(S.staging&&S.staging.level<n){rollback();return}
 const m=meta(n),main=h('main',{class:'wrap'});document.body.append(main);
 const blocked=!isOpen(n)?`Day ${n} unlocks ${whenText(n)}.`:(n>1&&!(S.levels[n-1]&&S.levels[n-1].solved))?`Solve day ${n-1} first.`:null;
 if(blocked){main.className='wrap single';main.innerHTML=`<div class="panel locked">${sprite(6,null)}<div class="big">${esc(blocked)}</div><p class="sub">${n>DATA.built?'Glitch is still hiding this one.':'Glitch is busy hiding.'}</p><a class="btn" href="../${isOpen(n)?n-1:''}${isOpen(n)?'/':''}">${isOpen(n)?'Go to day '+(n-1):'Back to start'}</a></div>`;return}
 const left=h('div'),side=h('aside',{class:'side',id:'gl-side'});main.append(left,side);
 left.innerHTML=`<div class="k">Day ${String(n).padStart(2,'0')} · ${esc(m.tie)} · target: ${esc(m.target)}</div><h1>${esc(m.title)}</h1><p class="sub">${esc(story()['l'+n].sub)}</p>`;
 const stage=h('div',{class:'panel',id:'gl-stage'});left.append(stage);
 const ctx={n,mode:S.mode,s:story()['l'+n],story:S.story,stage,left,side,check:(a)=>check(n,a),solve:()=>{if(S.staging){rollback();return}solve(n)},decoy:()=>takeDecoy(n),key:()=>keyOf(n),keyOf,solved:()=>!!lv(n).solved,sprite,h,esc,$,state:()=>S,save,onHint:null};
 render(ctx);
 if(ctx.input!==false){const box=h('div',{class:'unlock',id:'gl-unlock'},`<input aria-label="Key" placeholder="${S.mode==='engineer'?'paste the key':'type the key you found'}" autocomplete="off" spellcheck="false"><button class="btn" type="button">Unlock</button>`);
  const msg=h('div',{class:'msg',role:'status'});left.append(box,msg);const inp=$('input',box);
  const go=()=>{if(lv(n).solved){msg.textContent='Already solved. Come back for day '+(n+1)+'.';return}const r=check(n,inp.value);
   if(r==='wrong'){msg.className='msg bad';msg.textContent='Nope. Glitch giggles somewhere.';box.classList.remove('shake');void box.offsetWidth;box.classList.add('shake')}
   else if(r==='ok'){msg.className='msg';msg.textContent='Access granted.'}else if(r==='empty'){msg.textContent='Type a key first.'}};
  $('button',box).onclick=go;inp.addEventListener('keydown',e=>{if(e.key==='Enter')go()})}
 hintBox(n,side,ctx.onHint&&(k=>ctx.onHint(k)));upcoming(n,side);
 if(lv(n).solved)foundCard(n);
 tickTimer(n);count('view-'+n+'-'+S.mode);
 if(!window.glitch)window.glitch={hello:()=>'hi. I am somewhere on this page.'};
}

/* ---------- win page (after day 20) ---------- */
function winPage(){
 if(!S.mode){location.replace(ROOT);return}
 chrome(0);
 if(S.staging){rollback();return}
 const main=h('main',{class:'wrap single win'});document.body.append(main);
 const L20=S.levels[TOTAL];
 if(!L20||!L20.solved){main.innerHTML=`<div class="panel locked">${sprite(6,null)}<div class="big">Not so fast.</div><p class="sub">Glitch is still loose. Catch it on day ${TOTAL} first.</p><a class="btn" href="${ROOT}${nextDay()}/">Go to day ${nextDay()}</a></div>`;return}
 let tot=0,hints=0,fooled=0;for(let i=1;i<=TOTAL;i++){const L=S.levels[i];if(L){tot+=levelTime(i);hints+=L.hints||0;if(L.decoy==='practice')fooled++}}
 const dodged=TOTAL-1-fooled,st=story(),rb=S.rollbacks||0;
 main.innerHTML=`<div class="hero"><div class="k">DAY ${TOTAL} / ${TOTAL} · CLEARED</div>
 <div class="caught"><div class="jar big">${sprite(9,st.skin,'rgb')}</div></div>
 <h1>You found <em>Glitch.</em></h1><p class="sub">${esc(st.l20.win)}</p></div>
 <div class="card"><h3>YOUR RUN · ${S.mode==='engineer'?'⌘ ENGINEER':'✦ EXPLORER'} · STORY ${S.story} OF 3</h3>
 <div class="stats"><div><b>${fmt(tot)}</b><span>total time</span></div><div><b>${rb}</b><span>rollback${rb===1?'':'s'}</span></div><div><b>${dodged}</b><span>decoys dodged</span></div><div><b>${hints}</b><span>hints (+${hints*PENALTY}s)</span></div></div>
 <form class="unlock" id="gl-name"><input aria-label="Your name" placeholder="your name for the completion code" maxlength="40" autocomplete="name"><button class="btn" type="submit">Get my code</button></form>
 <div class="code" id="gl-code" hidden><span></span><button class="btn ghost" type="button">Copy</button></div>
 <div class="btns"><button class="btn li" type="button" id="gl-li">Post my win on LinkedIn</button></div>
 <p class="note" id="gl-winmsg">Your code is made from your name, your time and the final phrase. Post it with your time to join the ${S.mode==='engineer'?'Engineer':'Explorer'} Hall of Fame.</p></div>`;
 let code='';const text=()=>`I caught Glitch 🐛 ${TOTAL}/${TOTAL}\n⏱ ${fmt(tot)} · 💡${hints} · 🎭 ${dodged} decoys dodged${rb?` · ${rb} rollback${rb===1?'':'s'}`:''}\n${S.mode==='engineer'?'Engineer </>':'Explorer'} · Story ${S.story}: ${st.name}${code?`\n${code}`:''}\n\nCan you catch it?\n${SITE.replace('https://','')}`;
 $('#gl-name').onsubmit=async e=>{e.preventDefault();const nm=$('#gl-name input').value.trim();if(!nm)return;
  const d=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode([nm.toLowerCase(),norm(st.l20.key),S.mode,Math.round(tot)].join('|'))));
  const hx=[...d].map(b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();code=`GLITCH-${S.mode==='engineer'?'E':'X'}${S.story}-${hx.slice(0,4)}-${hx.slice(4,8)}`;
  const c=$('#gl-code');c.hidden=false;$('span',c).textContent=code;count('win-code-'+S.mode)};
 $('#gl-code button').onclick=()=>navigator.clipboard&&navigator.clipboard.writeText(code);
 $('#gl-li').onclick=()=>{count('linkedin-win');const t=text();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>$('#gl-winmsg').textContent='Copied. Paste it into your LinkedIn post.',()=>$('#gl-winmsg').textContent=t);window.open('https://www.linkedin.com/sharing/share-offsite/?url='+encodeURIComponent(SITE),'_blank','noopener')};
 count('win-'+S.mode)}

/* ---------- day 7 hidden rooms ---------- */
function hiddenPage(slug){
 const main=h('main',{class:'wrap single'});
 if(!S.mode){chrome(0);document.body.append(main);main.innerHTML=`<div class="panel locked"><div class="big">Nothing here.</div><p class="sub">Just an empty room.</p><a class="btn" href="${ROOT}">Start</a></div>`;return}
 chrome(0);document.body.append(main);const st=story(),s=st.l7;
 if(slug==='admin'){main.innerHTML=`<div class="panel"><div class="k" style="color:var(--warn)">ADMIN CONSOLE · RESTRICTED</div><h1>Override granted</h1><p class="sub">Emergency override for all locked pages. Do not share.</p><div class="sticky y" style="transform:none">🔑 ADMIN OVERRIDE KEY<br><b>${esc(s.decoy)}</b><small>issued by: admin</small></div><p><a class="btn" href="${ROOT}7/">Back to day 7</a></p></div>`;return}
 if(slug!==s.slug){main.innerHTML=`<div class="panel locked">${sprite(6,null)}<div class="big">Wrong room.</div><p class="sub">Glitch hid here in a different story. In ${esc(st.name)}, it is somewhere else.</p><a class="btn" href="${ROOT}7/">Back to day 7</a></div>`;return}
 main.innerHTML=`<div class="panel" style="text-align:center"><div class="center pop">${sprite(8,null,'rgb')}</div><div class="k" style="margin-top:12px">/glitch/7/${esc(s.slug)}/ · not linked from anywhere</div><h1>You found the secret room.</h1>
 <div class="say" style="display:inline-block"><em>glitch:</em> fine. take it: <b>${esc(s.key)}</b></div><p><a class="btn" href="${ROOT}7/">Back to day 7</a></p></div>`}

/* ---------- day 13 phone view (from the QR code; works without a run on this device) ---------- */
function phonePage(){
 const id=Math.min(3,Math.max(1,+qs.get('s')||1)),st=DATA.stories[id-1];
 const top=h('header',{class:'top'},`<a class="brand" href="${ROOT}">${sprite(2,st.skin)}<span>FIND <b>GLITCH</b></span></a><div class="pills"><span class="pill">Day 13 · Tiny Screen</span></div>`);document.body.prepend(top);
 const main=h('main',{class:'wrap single',style:'text-align:center'});document.body.append(main);
 main.innerHTML=`<div class="panel"><div class="center">${sprite(6,st.skin,'rgb')}</div>
 <div class="wideonly"><h1>Too big.</h1><p class="sub">Glitch only comes out on small screens. Open this on your phone, or make the window much narrower.</p></div>
 <div class="tinyonly"><h1>psst. down here.</h1><button class="btn" type="button" id="gl-tiny">Tap Glitch</button><div class="say" id="gl-tinykey" hidden><em>glitch:</em> tiny screens, tiny secrets. your key: <b>${esc(st.l13.key)}</b><br><br>type it on day 13 where you started.</div></div></div>`;
 $('#gl-tiny').onclick=()=>{$('#gl-tinykey').hidden=false;count('phone-13')};count('view-13-phone')}

window.Glitch={startPage,levelPage,winPage,hiddenPage,phonePage,sprite,data:DATA,root:ROOT};
})();
