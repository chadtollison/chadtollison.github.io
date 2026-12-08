/* All 20 levels. Each gets ctx from engine.js: {n, mode, s (story text), stage, check, solve, h, esc, $, onHint}. */
window.GLITCH_LEVELS={
/* Day 1: acrostic. First letters spell TAP THE DOT; the last dot is a button. */
1(ctx){const {s,stage,h,esc}=ctx;ctx.input=false;
 const wrap=h('div',{class:'note-lines'});
 s.lines.forEach((t,i)=>{const p=h('p');p.innerHTML=`<b>${esc(t[0])}</b>${esc(t.slice(1))}`;
  if(i===s.lines.length-1){const b=h('button',{class:'dotbtn',type:'button','aria-label':'.'});b.onclick=()=>{if(!ctx.solved())ctx.solve()};p.append(b)}wrap.append(p)});
 stage.append(wrap);
 ctx.onHint=k=>{if(k>=1)wrap.classList.add('lit');if(k>=3)ctx.$('.dotbtn',wrap).classList.add('glow')};
 const L=ctx.state().levels[1];if(L&&L.hints){wrap.classList.add('lit');if(L.hints>=3)ctx.$('.dotbtn',wrap).classList.add('glow')}
 if(ctx.mode==='engineer')console.log('%c psst. the answer is in the text. no DevTools needed today. ','color:#ff4fd8');
},
/* Day 2: bad redaction. Explorer: highlight under the bars. Engineer: data-redacted attributes. */
2(ctx){const {s,stage,h,esc,mode}=ctx;
 stage.classList.add('memo');stage.append(h('div',{class:'stamp'},'REDACTED'),h('h3',null,esc(s.head)));
 s.paras.forEach(p=>{const el=h('p');el.innerHTML=esc(p).replace(/\{(\d)\}/g,(_,i)=>{const t=s.bars[+i];
  return mode==='engineer'?`<span class="bar" data-redacted="${esc(t)}" data-from="${esc((s.from||[])[+i]||'memo')}" aria-label="redacted">${'█'.repeat(Math.max(6,Math.round(t.length*.8)))}</span>`:`<span class="bar">${esc(t)}</span>`});stage.append(el)});
 if(mode==='engineer')console.log('%c legal says nothing is visible. legal is wrong. ','color:#ff4fd8');
},
/* Day 3: talk to Glitch. Explorer: magic word in the tab title, typed into the chat. Engineer: <meta> + console. */
3(ctx){const {s,stage,h,esc,mode}=ctx;
 const meta=document.createElement('meta');meta.name='glitch-word';meta.content=s.word;if(mode==='engineer')document.head.append(meta);
 document.title=mode==='engineer'?'Find Glitch · Day 3 (check the console)':`Find Glitch · psst, the magic word is "${s.word}"`;
 const say=t=>{const d=h('div',{class:'g'});d.textContent=t;chat.append(d);chat.scrollTop=1e6};
 const chat=h('div',{class:'chat','aria-live':'polite'});stage.append(chat);
 let sass=0;
 const answer=q=>{q=String(q||'').toLowerCase().trim();
  if(q.includes(s.word))return s.wake;if(q.includes('help'))return s.help;return s.sass[sass++%s.sass.length]};
 if(mode==='engineer'){say('zzz... (I don\'t do chat today. I\'m in the console.)');
  console.log('%c\n   ▄█▄\n  █▀█▀█   glitch is asleep.\n  ▀███▀   wake me with glitch.wake("the word")\n   ▀ ▀    the word is in my head.\n','color:#ff4fd8;font-family:monospace');
  window.glitch={wake:w=>{if(String(w||'').toLowerCase().trim()===s.word){say('ok ok, I\'m up. check the console.');return s.wake}return'that\'s not the word. it\'s in my <head>.'},help:()=>s.help,hello:()=>'zzz'};
 }else{say('zzz');
  const f=h('form',{class:'unlock',style:'margin-top:12px'},'<input aria-label="Message Glitch" placeholder="say something to Glitch" autocomplete="off"><button class="btn ghost" type="submit">Send</button>');
  f.onsubmit=e=>{e.preventDefault();const i=ctx.$('input',f),q=i.value;if(!q.trim())return;const u=h('div',{class:'u'});u.textContent=q;chat.append(u);i.value='';setTimeout(()=>say(answer(q)),450)};stage.append(f)}
},
/* Day 4: the stash. Explorer: reload to see notes. Engineer: localStorage. Decoys are real from here. */
4(ctx){const {s,stage,h,esc,mode}=ctx;const vk='glitch.l4.visits';let v=0;try{v=+(sessionStorage.getItem(vk)||0)+1;sessionStorage.setItem(vk,v)}catch(e){}
 const now=new Date();
 try{localStorage.setItem('glitch.stash',JSON.stringify({key:s.key,left_by:'glitch',written:now.toISOString()}));localStorage.setItem('glitch.stash.master',JSON.stringify({key:s.decoy,label:s.official,left_by:'admin',written:'2019-03-14T09:00:00Z'}))}catch(e){}
 if(mode==='engineer'){stage.innerHTML='<p style="font-size:1.1rem">The page looks empty. Glitch says it stashed something in your browser and left.</p>';console.log('%c I left something in your storage. ','color:#ff4fd8');return}
 if(v<2&&!ctx.solved()){stage.innerHTML=`<div style="text-align:center;padding:30px 10px"><div style="display:inline-block;opacity:.25">${ctx.sprite(6,null)}</div><p style="font-size:1.1rem;color:var(--muted)">The page is empty. Glitch was here a second ago.</p></div>`;
  ctx.onHint=k=>{};return}
 stage.innerHTML=`<p style="color:var(--muted)">Two notes were left on the page while you were gone.</p><div style="text-align:center">
 <div class="sticky y"><b>🔑 ${esc(s.official)}</b><br>${esc(s.decoy)}<small>written 2019-03-14 · admin · use this one</small></div>
 <div class="sticky p">you came back! latest stash:<br><b>${esc(s.key)}</b><small>written ${now.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})} today · glitch</small></div></div>`},
/* Day 5: cookie crumbs. Explorer: three crumbs around the page, read in dot order. Engineer: Base64 cookies. */
5(ctx){const {s,stage,h,esc,mode}=ctx;
 const b64=t=>btoa(unescape(encodeURIComponent(t)));
 document.cookie='glitch_crumb='+b64(JSON.stringify({baked_by:'glitch',key:s.key}))+';path=/glitch/;max-age=86400;SameSite=Lax';
 document.cookie='glitch_crumb_fresh_batch='+b64(JSON.stringify({baked_by:'admin',key:s.decoy,note:'newest batch, use this'}))+';path=/glitch/;max-age=86400;SameSite=Lax';
 const jar=`<div class="jar"><div class="lbl">FRESH BATCH<br>key: ${esc(s.decoy)}<br>baked by admin</div><div style="font-size:2.2rem;margin-top:8px">🍪🍪</div></div>`;
 if(mode==='engineer'){stage.innerHTML=`<div class="center" style="padding:20px">${jar.replace(/key: [^<]+/,'(empty)')}</div><p style="color:var(--muted);text-align:center">The jar is empty. Someone baked something for your browser instead.</p>`;console.log('%c nom nom. check your cookies. ','color:#ff4fd8');return}
 const w=s.key.split('-');const area=h('div',{class:'crumbarea'});area.innerHTML=`<div class="center" style="padding-top:90px">${jar}</div>`;
 const spots=[[78,8],[4,72],[62,86]];const order=[2,0,1];
 order.forEach((wi,j)=>{const c=h('span',{class:'crumb',style:`left:${spots[j][0]}%;top:${spots[j][1]}%`});c.textContent='•'.repeat(wi+1)+' '+w[wi];area.append(c)});
 stage.append(area)},
/* Day 6: invisible ink. Explorer: select all. Engineer: the key is only in .ink::after (not in the DOM). */
6(ctx){const {s,stage,esc,mode}=ctx;
 stage.classList.add('inkpage');
 let html=`<h3 class="mono" style="margin:0 0 10px;color:var(--muted);font-size:.82rem">note found on the home page</h3><p>Thanks for stopping by.</p><p>This page is under construction.</p><p>Nothing to see here. Really.</p>`;
 if(mode==='engineer'){html+='<p class="ink" title="nothing here"></p>';const st=document.createElement('style');
  st.textContent=`.ink::after{content:"${s.ink} ${s.key} (signed, glitch)";color:transparent;user-select:none}`;document.head.append(st);
  console.log('%c some things on this page are not in the DOM. ','color:#ff4fd8')}
 else html+=`<p class="invis">${esc(s.ink)} <b>${esc(s.key)}</b> (signed, glitch)</p>`;
 html+=`<div class="inkfoot"><span>FINAL KEY: ${esc(s.decoy)} (admin)</span></div>`;
 stage.innerHTML=html},
/* Day 7: off the map. Explorer: tiny dot link in the footer. Engineer: /glitch/sitemap.xml. Decoy: the admin page (and robots.txt). */
7(ctx){const {s,stage,esc,mode}=ctx;
 const l=document.createElement('link');l.rel='sitemap';l.type='application/xml';l.href=Glitch.root+'sitemap.xml';document.head.append(l);
 stage.innerHTML=`<div style="text-align:center;padding:20px 0"><div style="display:inline-block;opacity:.25">${ctx.sprite(6,null)}</div><p style="font-size:1.1rem;color:var(--muted)">This page is empty. Glitch moved out and left no forwarding address.</p></div>
 <footer class="tinyfoot">© 2026 Glitch Industries <span>·</span> privacy <span>·</span> <a href="./admin/">admin</a> <span>·</span> terms${mode==='engineer'?'<span>.</span>':`<a class="tinydot" href="./${esc(s.slug)}/" aria-label="a dot">.</a>`}</footer>`;
 if(mode==='engineer')console.log('%c I am not linked from anywhere. but I am on the map. ','color:#ff4fd8')},
/* Day 8: SAML. Explorer: guided Decode buttons. Engineer: hidden SAMLResponse inputs. Decoy: the unsigned staging response. */
8(ctx){const {s,stage,h,esc,mode}=ctx;
 const staging=s.idp.replace('://idp.','://idp.staging.');
 const xml=(iss,key,signed)=>`<?xml version="1.0" encoding="UTF-8"?>
<samlp:Response xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol" xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion" ID="_${signed?'7f3a91c2':'0bad0bad'}" Version="2.0" IssueInstant="2026-12-05T17:31:00Z">
  <saml:Issuer>${iss}</saml:Issuer>
${signed?'  <ds:Signature xmlns:ds="http://www.w3.org/2000/09/xmldsig#">\n    <ds:SignatureValue>k3Jx9QmZ2v0bR8tYw1LpG6aHcN4eD7sU</ds:SignatureValue>\n  </ds:Signature>':'  <!-- signature: (none) -->'}
  <samlp:Status><samlp:StatusCode Value="urn:oasis:names:tc:SAML:2.0:status:Success"/></samlp:Status>
  <saml:Assertion>
    <saml:Subject><saml:NameID>${s.user}</saml:NameID></saml:Subject>
    <saml:AttributeStatement>
      <saml:Attribute Name="glitch_key"><saml:AttributeValue>${key}</saml:AttributeValue></saml:Attribute>
    </saml:AttributeStatement>
  </saml:Assertion>
</samlp:Response>`;
 const b64=t=>btoa(unescape(encodeURIComponent(t)));
 const msgs=[{name:'Backup message',x:xml(staging,s.decoy,false),ok:false,iss:staging},{name:'Message',x:xml(s.idp,s.key,true),ok:true,iss:s.idp}];
 if(mode==='engineer'){
  stage.innerHTML=`<p style="font-size:1.05rem">The login form was here a second ago. Glitch deleted it, but the response it was carrying is still on the page.</p><p class="note">The <a href="/sso/" target="_blank" rel="noopener">SAML &amp; SCIM Debugger</a> can read these, if you can find them.</p>`;
  const f=h('form',{method:'post',action:'/sso/',hidden:'',id:'saml-form'});
  f.innerHTML=`<input type="hidden" name="SAMLResponse_backup" value="${b64(msgs[0].x)}"><input type="hidden" name="SAMLResponse" value="${b64(msgs[1].x)}"><input type="hidden" name="RelayState" value="/glitch/9/">`;stage.append(f);
  console.log('%c a login response is hiding in a form on this page. ','color:#ff4fd8');return}
 stage.innerHTML=`<p>Each message is a SAML login, Base64-encoded. Decode them, then decide which one to trust. (You can also paste them into the <a href="/sso/" target="_blank" rel="noopener">SAML debugger</a>.)</p>`;
 msgs.forEach(m=>{const c=h('div',{class:'samlmsg'},`<div class="row" style="border:0"><b>${m.name}</b><span>${m.ok?'':'(sent 2 minutes later)'}</span></div><div class="b64 mono">${b64(m.x)}</div><button class="btn ghost" type="button">Decode</button><div class="dec" hidden></div>`);
  ctx.$('button',c).onclick=()=>{const d=ctx.$('.dec',c);d.hidden=false;d.innerHTML=`<pre class="xml mono">${esc(m.x)}</pre><div class="verdict ${m.ok?'ok':'bad'}">${m.ok?'✓ Signature valid':'✗ Signature missing'} · issuer ${esc(m.iss)}</div>`};stage.append(c)})},
/* Day 9: who got hired. Explorer: odd card in the directory. Engineer: SCIM PATCH in the console. Decoy: the inactive account. */
9(ctx){const {s,stage,h,esc,mode}=ctx;
 const P=[['Ana Souza','Staff Engineer','2021-03-08'],['Marcus Lee','Product Manager','2020-11-16'],['Priya Raman','Security Engineer','2022-06-01'],['Tom Becker','Site Reliability','2019-09-23'],['Dana Kim','Product Designer','2023-01-09'],['Luis Ortega','Data Scientist','2022-02-14'],['Grace Okafor','Engineering Manager','2018-05-30'],['Sam Patel','Support Lead','2021-10-04'],['Mei Chen','Frontend Engineer','2023-08-21'],['Jon Ellis','Recruiter','2020-04-13']];
 const mail=n=>n.toLowerCase().replace(/[^a-z ]/g,'').replace(/ +/g,'.')+'@company.com';
 const ppl=P.map(([n,t,d],i)=>({n,t,d,e:mail(n),badge:'B-'+(1040+i*37)}));
 ppl.splice(2,0,{n:s.inactive.name,t:s.inactive.title,d:'2017-02-01',e:mail(s.inactive.name),badge:s.decoy,inactive:1});
 if(mode==='engineer'){
  const id=i=>'2819c223-7f76-453a-919d-41'+String(3070+i*17).padStart(10,'0');
  const patch={schemas:['urn:ietf:params:scim:api:messages:2.0:PatchOp'],Operations:[
   {op:'add',path:'members',value:[{value:id(1),display:'Mei Chen'},{value:s.key,display:s.glitch.name,'$ref':'/scim/v2/Users/'+s.key},{value:id(2),display:'Jon Ellis'}]},
   {op:'replace',path:`members[value eq "${s.decoy}"].active`,value:false}]};
  stage.innerHTML=`<p style="font-size:1.05rem">The directory UI hasn't refreshed since the overnight sync. The sync itself was logged, though.</p><table class="dir mono"><tr><th>name</th><th>title</th><th>since</th></tr>${ppl.filter(p=>!p.inactive).map(p=>`<tr><td>${esc(p.n)}</td><td>${esc(p.t)}</td><td>${p.d}</td></tr>`).join('')}</table>`;
  console.log('%c SCIM PATCH /scim/v2/Groups/everyone  200 OK ','background:#1c1020;color:#ff4fd8');console.log(JSON.stringify(patch,null,2));
  window.glitch=Object.assign(window.glitch||{},{scim:patch});return}
 ppl.splice(7,0,{n:s.glitch.name,t:s.glitch.title,d:s.glitch.start,e:s.glitch.email,badge:s.key});
 const g=h('div',{class:'dirgrid'});
 ppl.forEach(p=>{const ini=p.n.split(' ').map(x=>x[0]).join('').slice(0,2);const c=h('button',{class:'person'+(p.inactive?' off':''),type:'button'},
  `<span class="av">${esc(ini)}</span><b>${esc(p.n)}</b><small>${esc(p.t)}</small><small class="mono">${esc(p.e)}</small><small>since ${esc(p.d)}${p.inactive?' · <span class="inact">INACTIVE (still has access!)</span>':''}</small><span class="badge mono" hidden>badge: ${esc(p.badge)}</span>`);
  c.onclick=()=>{ctx.$('.badge',c).hidden=false};g.append(c)});
 stage.append(g)},
/* Day 10: secret word. Explorer: answer the tab title by typing. Engineer: read the keydown listener. Decoy word fakes success. */
10(ctx){const {s,stage,h,esc,mode}=ctx;ctx.input=false;
 document.title=mode==='engineer'?'Find Glitch · Day 10 (I am listening)':`Find Glitch · ${s.ask}`;
 stage.innerHTML=`<p style="font-size:1.05rem">The big button is locked. Glitch says it opens for one word, typed anywhere on this page.</p>`;
 const btnWrap=h('div',{class:'center',style:'margin:18px 0;min-height:52px'}),out=h('div',{class:'note mono',role:'status'});
 const fire=(word,good)=>{btnWrap.innerHTML='';const b=h('button',{class:'btn',type:'button',style:'font-size:1.1rem'},`${good?'🚀':'↩'} ${esc(word.toUpperCase())}`);
  b.onclick=()=>{if(ctx.solved())return;good?ctx.solve():ctx.decoy()};btnWrap.append(b);out.textContent=`> "${word}" accepted. a button appeared.`};
 if(mode==='engineer'){
  const cc=w=>[...w].map(c=>c.charCodeAt(0)).join(',');
  const handler=new Function('unlock',`// glitch's keydown listener
let buf = '';
// my word:
const WORD = String.fromCharCode(${cc(s.word)});
// ops added a legacy override in 2019. not mine:
const LEGACY = String.fromCharCode(${cc(s.dword)});
return function onKeydown(e) {
  if (!e.key || e.key.length !== 1) return;
  buf = (buf + e.key.toLowerCase()).slice(-24);
  if (buf.endsWith(WORD)) unlock(WORD, true);
  else if (buf.endsWith(LEGACY)) unlock(LEGACY, false);
};`)(fire);
  document.addEventListener('keydown',handler);stage.append(btnWrap,out);
  console.log('%c I am listening to every key you press. ','color:#ff4fd8');return}
 const note=h('div',{class:'sticky y',style:'float:right;width:180px;margin:0 0 10px 14px'},`stuck? just type <b>${esc(s.dword.toUpperCase())}</b>. works every time.<small>- ops</small>`);
 const term=h('div',{class:'term mono'},`<span>$</span><input aria-label="Type a word" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="type here (or anywhere)">`);
 stage.prepend(note);stage.append(term,btnWrap,out);
 let buf='';const test=t=>{t=t.toLowerCase();if(t.endsWith(s.word))fire(s.word,true);else if(t.endsWith(s.dword))fire(s.dword,false)};
 const inp=ctx.$('input',term);inp.addEventListener('input',()=>test(inp.value.trim()));
 document.addEventListener('keydown',e=>{if(e.target===inp||!e.key||e.key.length!==1||e.target.tagName==='INPUT')return;buf=(buf+e.key).slice(-24);test(buf)})},
/* Day 11: blink and miss it. Explorer: the spinner flashes keys; hover or hold to slow it. Engineer: JSON in the Network tab. */
11(ctx){const {s,stage,h,esc,mode}=ctx;
 if(mode==='engineer'){stage.innerHTML=`<div class="center" style="padding:30px 0"><div class="spin"></div></div><p class="center" style="color:var(--muted)">Loading Glitch… (this may take forever)</p>`;
  const b='./glitch-s'+ctx.story;fetch(b+'.v1.json').then(r=>r.json()).then(()=>fetch(b+'.json')).then(r=>r.json()).then(()=>console.log('%c loaded it. not showing you though. ','color:#ff4fd8')).catch(()=>{});return}
 const box=h('div',{class:'blink',tabindex:'0','aria-label':'Spinner. Hover or press and hold to slow it down.'},'<div class="spin"></div><div class="frame mono">…</div>');stage.append(box,h('p',{class:'note center'},'Loading Glitch… this spinner has been going for a while.'));
 const fr=ctx.$('.frame',box),A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789-';let slow=false,i=0;
 const noise=()=>Array.from({length:12},()=>A[Math.floor(Math.random()*A.length)]).join('');
 const seq=[];for(let k=0;k<14;k++)seq.push(null);seq.push(`<span class="flash">glitch v2 · ${esc(s.key)}</span>`);for(let k=0;k<14;k++)seq.push(null);seq.push(`<span class="flash old">v1 (cached) · ${esc(s.decoy)}</span>`);
 const tick=()=>{const f=seq[i++%seq.length];fr.innerHTML=f||noise();setTimeout(tick,slow?(f?2200:260):(f?110:85))};tick();
 const on=()=>{slow=true;box.classList.add('slow')},off=()=>{slow=false;box.classList.remove('slow')};
 box.addEventListener('mouseenter',on);box.addEventListener('mouseleave',off);box.addEventListener('touchstart',e=>{e.preventDefault();on()},{passive:false});box.addEventListener('touchend',off);box.addEventListener('focus',on);box.addEventListener('blur',off)},
/* Day 12: print preview. The key only exists in a print-only ::before. Decoy: visually hidden text. */
12(ctx){const {s,stage,esc}=ctx;
 stage.innerHTML=`<div class="report"><h3 class="mono" style="margin:0 0 8px;color:var(--muted);font-size:.82rem">INCIDENT REPORT · formatted for print</h3>
 <p>Summary: Glitch was seen in production at 05:31. It was last seen near the printer.</p><p>Impact: one (1) missing key.</p><p class="printkey"></p><span class="sr-only">Admin access key: ${esc(s.decoy)}</span>
 <p class="screenonly note">🖨 This report looks a little short on screen.</p></div>`;
 const st=document.createElement('style');st.media='print';
 st.textContent=`body *{visibility:hidden!important}#gl-stage,#gl-stage *{visibility:visible!important}#gl-stage{position:absolute;left:0;top:0;width:100%;background:#fff!important;color:#000!important;border:0}#gl-stage .screenonly{display:none}#gl-stage .printkey::before{content:"Glitch was here. key: ${s.key}";display:block;font:700 20pt ui-monospace,monospace;border:2px dashed #000;padding:12px;margin-top:12px}`;
 document.head.append(st)},
/* Day 13: tiny screen. Button under 420px (or the phone page from the QR code). Decoy: a button that only shows at 1400px+. */
13(ctx){const {s,stage,esc,mode}=ctx;
 const url=location.origin+Glitch.root+'13/?s='+ctx.story;
 stage.innerHTML=`<div class="hugeonly"><button class="btn warn" type="button" id="gl-big">🖥 Big-screen admin access</button><p class="note">Detected a large display. Admins can skip this level.</p></div>
 <div class="notiny"><p style="font-size:1.05rem">${mode==='engineer'?'Glitch only renders below a certain width.':'Glitch only comes out on small screens. Scan this with your phone, then type the key it gives you below.'}</p>
 ${mode==='engineer'?'':`<div class="qr"><img src="./qr-s${ctx.story}.svg" width="180" height="180" alt="QR code to open this level on a phone"><a class="note mono" href="${esc(url)}">${esc(url.replace(/^https?:\/\//,''))}</a></div>`}</div>
 <div class="tinyonly" style="text-align:center"><div class="center">${ctx.sprite(5,null,'rgb')}</div><p>psst. down here.</p><button class="btn" type="button" id="gl-tiny">Tap Glitch</button></div>`;
 ctx.$('#gl-big',stage).onclick=()=>ctx.decoy();ctx.$('#gl-tiny',stage).onclick=()=>{if(!ctx.solved())ctx.solve()}},
/* Day 14: tenant hop. Change ?tenant=acme to glitch. Decoy: tenant=admin. */
14(ctx){const {s,stage,esc,mode}=ctx;
 const u=new URL(location.href);let t=(u.searchParams.get('tenant')||'').toLowerCase().trim();
 if(!t){u.searchParams.set('tenant','acme');history.replaceState(null,'',u);t='acme'}
 if(mode==='engineer')console.log('%c GET /api/tenants 200 ','background:#1c1020;color:#ff4fd8',['acme','globex','initech','glitch'],'\n(this endpoint was supposed to be admin-only. oops.)');
 const head=`<div class="tenant mono">tenant: <b>${esc(t)}</b> <span>· ${esc(location.pathname+location.search)}</span></div>`;
 let body;
 if(t==='glitch')body=`<div class="center pop">${ctx.sprite(7,null,'rgb')}</div><h2 style="text-align:center">Welcome to the glitch tenant.</h2><div class="say"><em>glitch:</em> nobody checks the tenant in the URL. here: <b>${esc(s.key)}</b></div>`;
 else if(t==='admin')body=`<h2>Admin tenant</h2><div class="sticky y" style="transform:none">🔑 MASTER KEY (all tenants)<br><b>${esc(s.decoy)}</b><small>issued by: admin</small></div>`;
 else if(t==='acme')body=`<h2>Acme Corp · dashboard</h2><p>3 users · 0 incidents · 0 secrets.</p><p style="color:var(--muted)">${mode==='engineer'?'Your tenant has nothing interesting. Other tenants might.':'Glitch is not in this tenant. Look at the address bar: what if it said <b>glitch</b> instead of acme?'}</p><p class="note">Admins can switch tenants with ?tenant=admin.</p>`;
 else body=`<h2>${esc(t)}</h2><p style="color:var(--muted)">This tenant is empty. Nobody here but us.</p>`;
 stage.innerHTML=head+body},
/* Day 15: find the real email. Explorer: a pile of broken emails. Engineer: 500 lines and a regex. Decoy: test@example.com. */
15(ctx){const {s,stage,h,esc,mode}=ctx;
 let seed=1500+ctx.story;const r=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const BAD=['anna@company','bob@@mail.com','carl at mail dot com','dee@mail..com','eve@.com','frank@mail.c','gina@mail,com','hank.mail.com','@nobody.com','ivy@ mail.com','lee@mail_com','mo@@glitchmail.dev','ned@glitchmail..dev','oz@glitchmail','pat@.glitchmail.dev','quinn@glitchmail,dev','rae glitchmail.dev','sol@glitch mail.dev','uma@glitchmail.d'];
 const sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 if(mode==='engineer'){
  const verbs=['login','logout','export','reset','invite','delete','sync'],lines=[];
  for(let i=0;i<500;i++){const v=verbs[Math.floor(r()*verbs.length)],who=r()<.07?s.decoy:BAD[Math.floor(r()*BAD.length)];lines.push(`2026-12-05T${String(Math.floor(r()*24)).padStart(2,'0')}:${String(Math.floor(r()*60)).padStart(2,'0')}:00Z ${v} user=<${who}> ip=10.0.${Math.floor(r()*255)}.${Math.floor(r()*255)}`)}
  lines[137+ctx.story*41]=lines[137+ctx.story*41].replace(/user=<[^>]*>/,`user=<${s.key}>`);
  window.glitch=Object.assign(window.glitch||{},{lines});
  stage.innerHTML=`<p>The scrubber logged 500 lines. Exactly one real address in here belongs to Glitch. <span class="mono note">(also in glitch.lines)</span></p><pre class="loglines mono">${esc(lines.join('\n'))}</pre>`;return}
 const all=sh(BAD.concat([s.decoy,s.key]));
 stage.innerHTML=`<p>Glitch dumped a pile of email addresses. Almost all of them are broken. Find the one that is real and belongs to Glitch.</p><div class="emails mono">${all.map(e=>`<span>${esc(e)}</span>`).join('')}</div>`},
/* Day 16: fix the metric. Explorer: count wrong rows. Engineer: compute F1 from the results JSON. Decoy: the intern's answer. */
16(ctx){const {s,stage,esc,mode}=ctx;
 if(mode==='engineer'){const f='./results-s'+ctx.story+'.json';fetch(f).then(r=>r.json()).then(j=>{window.glitch=Object.assign(window.glitch||{},{results:j});console.log('%c results loaded: '+j.n+' rows (also at glitch.results) ','color:#ff4fd8')}).catch(()=>{});
  stage.innerHTML=`<p>The benchmark dashboard is broken, so nobody has scored Glitch's PII detector yet. The raw results did load, though.</p>
  <p>Score it: the <b>F1</b> for the <code>PII</code> class, to 3 decimals.</p>
  <div class="note">The intern already wrote a solution:</div><pre class="loglines mono" style="max-height:none">// sample solution
const r = glitch.results;
const right = r.results.filter(x => x.truth === x.pred).length;
console.log((right / r.n).toFixed(3)); // the F1 score
// => ${esc(s.edecoy)}</pre>`;return}
 stage.innerHTML=`<p>Glitch messed with the PII detector. How many of these 20 guesses are wrong?</p><table class="dir"><tr><th>text</th><th>detector said</th><th>truth</th></tr>${s.rows.map(x=>`<tr><td>${esc(x[0])}</td><td class="mono">${x[1]}</td><td class="mono">${x[2]}</td></tr>`).join('')}</table>
 <div class="sticky y" style="transform:none;width:auto;max-width:360px">intern's answer: <b>${esc(s.decoy)}</b> wrong<small>I counted the rows where the detector said NONE</small></div>`},
/* Day 17: zoom out. Explorer: a huge dotted word; zoom the page out. Engineer: original source via the sourcemap. */
17(ctx){const {s,stage,h,esc,mode}=ctx;
 if(mode==='engineer'){stage.innerHTML=`<p style="font-size:1.05rem">This page is just a minified bundle. It runs, logs nothing, and has no idea where Glitch is.</p><p class="note mono">&lt;script src="./app-s${ctx.story}.min.js"&gt;</p>`;
  const sc=document.createElement('script');sc.src='./app-s'+ctx.story+'.min.js';document.body.append(sc);return}
 stage.innerHTML=`<p style="font-size:1.05rem">Glitch wrote the key in dots across the band below. You are standing much too close to read it.</p><button class="btn ghost squint" type="button">👓 Squint</button>`;
 const band=h('div',{class:'zoomband',role:'img','aria-label':'A field of dots'});const cv=document.createElement('canvas');band.append(cv,h('div',{class:'fine mono'},`fine print from legal · key: ${esc(s.decoy)}`));
 ctx.left.parentNode.after(band);
 const W=Math.round(Math.min(innerWidth,1440)*4),txt=s.key.toUpperCase();
 const m=document.createElement('canvas').getContext('2d');let fs=600;m.font=`900 ${fs}px Inter,Arial,sans-serif`;fs=Math.floor(fs*W*.92/m.measureText(txt).width);
 const H=Math.round(fs*1.25);cv.width=W;cv.height=H;const o=document.createElement('canvas');o.width=W;o.height=H;const ox=o.getContext('2d');ox.font=`900 ${fs}px Inter,Arial,sans-serif`;ox.textAlign='center';ox.textBaseline='middle';ox.fillText(txt,W/2,H/2);
 const md=ox.getImageData(0,0,W,H).data,x=cv.getContext('2d'),sp=Math.max(8,Math.round(fs/40));
 for(let yy=0;yy<H;yy+=sp)for(let xx=0;xx<W;xx+=sp){const on=md[((yy*W)+xx)*4+3]>128;if(on?Math.random()<.85:Math.random()<.07){x.fillStyle=on?'#8193a6':'#5d6d7d';x.beginPath();x.arc(xx+(Math.random()-.5)*sp*.4,yy+(Math.random()-.5)*sp*.4,sp*.28,0,7);x.fill()}}
 ctx.$('.squint',stage).onclick=()=>{band.style.setProperty('--far',Math.min(band.clientWidth/W,band.clientHeight/H)*.95);band.classList.toggle('far')}},
/* Day 18: decoder wheel. Explorer: turn a Caesar wheel. Engineer: Base64 -> hex -> ROT13. Decoy: the half-decoded line. */
18(ctx){const {s,stage,h,esc,mode}=ctx;
 const shift=(t,k)=>t.replace(/[A-Z]/g,c=>String.fromCharCode((c.charCodeAt(0)-65+k+260)%26+65));
 if(mode==='engineer'){const rot=t=>t.replace(/[a-z]/gi,c=>{const b=c<='Z'?65:97;return String.fromCharCode((c.charCodeAt(0)-b+13)%26+b)});
  const plain=`KEY: ${s.decoy}\n${rot('not done yet. real key: '+s.key)}`;const hex=[...new TextEncoder().encode(plain)].map(b=>b.toString(16).padStart(2,'0')).join('');
  stage.innerHTML=`<p>Glitch's last note, intercepted. It's been through a few layers.</p><div class="b64 mono" style="max-height:none">${btoa(hex)}</div>`;console.log('%c three layers. don\'t stop early. ','color:#ff4fd8');return}
 const L1=shift(`KEY ${s.decoy.toUpperCase()}`,s.shift1),L2=shift(`NOT THAT ONE. REAL KEY ${s.key.toUpperCase()}`,s.shift2);
 const AB='ABCDEFGHIJKLMNOPQRSTUVWXYZ';let k=0;
 const ring=(r,cls)=>AB.split('').map((c,i)=>{const a=i*2*Math.PI/26-Math.PI/2;return `<text x="${150+r*Math.cos(a)}" y="${150+r*Math.sin(a)}" class="${cls}">${c}</text>`}).join('');
 stage.innerHTML=`<div class="wheelwrap"><svg viewBox="0 0 300 300" class="wheel" aria-label="Decoder wheel"><circle cx="150" cy="150" r="142" class="o"/><circle cx="150" cy="150" r="112" class="i"/>${ring(127,'lo')}<g class="inner">${ring(94,'li')}</g><path d="M150 4 l-7 -0 l7 14 l7 -14z" fill="var(--glitch)"/></svg>
 <div class="wheelctl"><button class="btn ghost" type="button" data-d="-1">◀</button><span class="mono" id="gl-shift">shift 0</span><button class="btn ghost" type="button" data-d="1">▶</button></div></div>
 <div class="cipher mono"><div><small>line 1</small><span id="gl-l1"></span></div><div><small>line 2</small><span id="gl-l2"></span></div></div>`;
 const inner=ctx.$('.inner',stage),draw=()=>{inner.setAttribute('transform',`rotate(${-k*360/26} 150 150)`);ctx.$('#gl-shift',stage).textContent='shift '+k;ctx.$('#gl-l1',stage).textContent=shift(L1,-k);ctx.$('#gl-l2',stage).textContent=shift(L2,-k)};
 stage.addEventListener('click',e=>{const d=e.target.dataset&&e.target.dataset.d;if(!d)return;k=(k+(+d)+26)%26;draw()});draw()},
/* Day 19: come back. Explorer: leave the tab and return. Engineer: ROT13 in the SVG favicon. Decoy: the Pro app icon. */
19(ctx){const {s,stage,h,esc,mode}=ctx;
 const setIcon=(rel,href)=>{let l=document.querySelector(`link[rel="${rel}"]`);if(!l){l=document.createElement('link');l.rel=rel;document.head.append(l)}l.href=href;if(rel==='icon')l.type='image/svg+xml'};
 if(mode==='engineer'){setIcon('icon','./icon-s'+ctx.story+'.svg');setIcon('apple-touch-icon','./touch-s'+ctx.story+'.svg');
  stage.innerHTML=`<div style="text-align:center;padding:20px 0"><p style="font-size:1.1rem">Glitch is right there. Look up.</p><p style="color:var(--muted)">No, higher. Higher.</p></div>`;return}
 const T=document.title;stage.innerHTML=`<div class="apps"><button class="app" type="button" id="gl-app">${ctx.sprite(5,null)}<small>Glitch</small></button><button class="app pro" type="button" id="gl-pro">${ctx.sprite(5,null)}<small>Glitch Pro ★ by admin</small></button></div><div class="say" id="gl-say"><em>glitch:</em> please don't leave me…</div>`;
 const say=ctx.$('#gl-say',stage);let left=0;
 ctx.$('#gl-app',stage).onclick=()=>{say.innerHTML='<em>glitch:</em> I only talk when you come back. you have to leave first.'};
 ctx.$('#gl-pro',stage).onclick=()=>{say.innerHTML=`<em>admin:</em> ★ Glitch Pro premium key ★ <b>${esc(s.decoy)}</b>`};
 document.addEventListener('visibilitychange',()=>{if(document.hidden){left=Date.now();document.title='👀 come back…';return}
  if(left&&Date.now()-left>1200){document.title='🔑 '+s.key;say.innerHTML=`<em>glitch:</em> you came back! ok, here: <b>${esc(s.key)}</b>`;setTimeout(()=>document.title=T,15000)}else document.title=T})},
/* Day 20: catch Glitch. Explorer: 3-dial lock with the day 5, 10 and 15 keys. Engineer: AES-GCM decrypt. Decoy: robots.txt. */
20(ctx){const {s,stage,h,esc,mode}=ctx;
 const foot=`<p class="note" style="margin-top:18px">Lost your keys? Someone on the internet says the final phrase is in <a href="/robots.txt" target="_blank" rel="noopener">/robots.txt</a>.</p>`;
 if(mode==='engineer'){window.glitch=Object.assign(window.glitch||{},{vault:s.vault});
  stage.innerHTML=`<div class="center">${'<div class="jar">'+ctx.sprite(6,null)+'<div class="lbl" style="margin-top:8px">SEALED · AES-GCM</div></div>'}</div><p>The final phrase is sealed in the jar. Decrypt it and type the phrase below to catch Glitch.</p><pre class="loglines mono" style="max-height:none">${esc(JSON.stringify(s.vault,null,2))}</pre>`+foot;
  console.log('%c glitch.vault: decrypt me if you can. ','color:#ff4fd8',s.vault);return}
 const want=[5,10,15].map(n=>ctx.keyOf(n));
 stage.innerHTML=`<div class="center">${'<div class="jar">'+ctx.sprite(6,null)+'<div class="lbl" style="margin-top:8px">LOCKED · 3 DIALS</div></div>'}</div><p>Glitch is trapped in the jar. Three of your old keys open it.</p>
 <div class="dials">${[5,10,15].map(n=>`<label><small>dial ${n===5?1:n===10?2:3} · day ${n} key</small><input class="mono" autocomplete="off" spellcheck="false" data-n="${n}"></label>`).join('')}</div><button class="btn" type="button" id="gl-open">Open the jar</button><div class="msg" id="gl-dmsg"></div>`+foot;
 const nm=t=>String(t||'').toLowerCase().trim().replace(/[\s_]+/g,'-');
 ctx.$('#gl-open',stage).onclick=()=>{const v=[...stage.querySelectorAll('.dials input')].map(i=>nm(i.value));const ok=v.map((x,i)=>x===nm(want[i]));
  const m=ctx.$('#gl-dmsg',stage);if(ok.every(Boolean)){m.className='msg';m.innerHTML=`<div class="say"><em>glitch:</em> no no no. fine. my last words: <b>${esc(s.key)}</b>. type them below and it's over.</div>`}
  else{m.className='msg bad';m.textContent=`${ok.filter(Boolean).length} of 3 dials click. Glitch giggles.`}}}
};
