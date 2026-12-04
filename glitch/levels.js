/* The five built levels. Each gets ctx from engine.js: {n, mode, s (story text), stage, check, solve, h, esc, $, onHint}. */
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
  return mode==='engineer'?`<span class="bar" data-redacted="${esc(t)}" aria-label="redacted">${'█'.repeat(Math.max(6,Math.round(t.length*.8)))}</span>`:`<span class="bar">${esc(t)}</span>`});stage.append(el)});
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
 try{localStorage.setItem('glitch.stash',JSON.stringify({key:s.key,left_by:'glitch',written:now.toISOString()}));localStorage.setItem('glitch.stash.master',JSON.stringify({key:s.decoy,label:s.official,written:'2019-03-14T09:00:00Z'}))}catch(e){}
 if(mode==='engineer'){stage.innerHTML='<p style="font-size:1.1rem">The page looks empty. Glitch says it stashed something in your browser and left.</p>';console.log('%c I left something in your storage. ','color:#ff4fd8');return}
 if(v<2&&!ctx.solved()){stage.innerHTML=`<div style="text-align:center;padding:30px 10px"><div style="display:inline-block;opacity:.25">${ctx.sprite(6,null)}</div><p style="font-size:1.1rem;color:var(--muted)">The page is empty. Glitch was here a second ago.</p></div>`;
  ctx.onHint=k=>{};return}
 stage.innerHTML=`<p style="color:var(--muted)">Two notes were left on the page while you were gone.</p><div style="text-align:center">
 <div class="sticky y"><b>🔑 ${esc(s.official)}</b><br>${esc(s.decoy)}<small>written 2019-03-14 · use this one</small></div>
 <div class="sticky p">you came back! latest stash:<br><b>${esc(s.key)}</b><small>written ${now.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})} today · glitch</small></div></div>`},
/* Day 5: cookie crumbs. Explorer: three crumbs around the page, read in dot order. Engineer: Base64 cookies. */
5(ctx){const {s,stage,h,esc,mode}=ctx;
 const b64=t=>btoa(unescape(encodeURIComponent(t)));
 document.cookie='glitch_crumb='+b64(JSON.stringify({baked_by:'glitch',key:s.key}))+';path=/glitch/;max-age=86400;SameSite=Lax';
 document.cookie='glitch_crumb_fresh_batch='+b64(JSON.stringify({baked_by:'admin',key:s.decoy,note:'newest batch, use this'}))+';path=/glitch/;max-age=86400;SameSite=Lax';
 const jar=`<div class="jar"><div class="lbl">FRESH BATCH<br>key: ${esc(s.decoy)}</div><div style="font-size:2.2rem;margin-top:8px">🍪🍪</div></div>`;
 if(mode==='engineer'){stage.innerHTML=`<div class="center" style="padding:20px">${jar.replace(/key: [^<]+/,'(empty)')}</div><p style="color:var(--muted);text-align:center">The jar is empty. Someone baked something for your browser instead.</p>`;console.log('%c nom nom. check your cookies. ','color:#ff4fd8');return}
 const w=s.key.split('-');const area=h('div',{class:'crumbarea'});area.innerHTML=`<div class="center" style="padding-top:90px">${jar}</div>`;
 const spots=[[78,8],[4,72],[62,86]];const order=[2,0,1];
 order.forEach((wi,j)=>{const c=h('span',{class:'crumb',style:`left:${spots[j][0]}%;top:${spots[j][1]}%`});c.textContent='•'.repeat(wi+1)+' '+w[wi];area.append(c)});
 stage.append(area)}
};
