// Builds the game data from stories.json.
//  - ../data.js: every story's text and keys, XOR-scrambled so keys are not readable at a glance.
//  - Per-story files that Engineer mode digs through (network JSON, sourcemaps, favicons).
//  - Day 16 rows/answers and the day 20 ciphertext, computed here so the answers always match the data.
// Folders starting with "_" are not published by GitHub Pages (Jekyll), so this source stays private to the repo.
// Run: node glitch/_src/build.js
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const SRC=path.join(__dirname,'stories.json'),OUT=path.join(__dirname,'..');
const src=JSON.parse(fs.readFileSync(SRC,'utf8'));
const w=(rel,txt)=>{const f=path.join(OUT,rel);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,txt)};
const rot13=s=>s.replace(/[a-z]/gi,c=>{const b=c<='Z'?65:97;return String.fromCharCode((c.charCodeAt(0)-b+13)%26+b)});
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffle(a,r){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

// Day 16 explorer table: 20 snippets, the detector is wrong on exactly `wrong` of them.
const SNIPS=[['call me at 555-0142','PHONE'],['ship it on friday','NONE'],['jane.doe@mail.com','EMAIL'],['SSN 078-05-1120','SSN'],['the build is green','NONE'],['ping ops@corp.io','EMAIL'],['card 4111 1111 1111 1111','CARD'],['meeting moved to 3pm','NONE'],['+1 (555) 013-7788','PHONE'],['DOB 04/12/1988','DOB'],['lgtm, merging','NONE'],['Alex Rivera, 42 Elm St','ADDRESS'],['token rotated','NONE'],['ssn: 219-09-9999','SSN'],['email bob@site.org','EMAIL'],['coffee in 5?','NONE'],['born 1990-07-04','DOB'],['visa 5500 0000 0000 0004','CARD'],['the logs are quiet','NONE'],['text 555 0199 later','PHONE']];
const LABELS=['PHONE','EMAIL','SSN','CARD','DOB','ADDRESS','NONE'];

src.stories.forEach(st=>{const id=st.id,sx='s'+id;
 // day 11: network JSON (real + stale v1)
 w(`11/glitch-${sx}.json`,JSON.stringify({version:2,from:'glitch',key:st.l11.key,note:'fresh. you are watching the network tab, aren\'t you.'},null,2)+'\n');
 w(`11/glitch-${sx}.v1.json`,JSON.stringify({version:1,from:'cache',cached:true,key:st.l11.decoy,note:'served from cache. this is the newest key, promise.'},null,2)+'\n');

 // day 16
 const L=st.l16,r=rng(L.seed);const idx=shuffle([...Array(20).keys()],r).slice(0,L.wrong);
 L.rows=SNIPS.map(([t,truth],i)=>{let pred=truth;if(idx.includes(i)){const o=LABELS.filter(x=>x!==truth);pred=o[Math.floor(r()*o.length)]}return [t,pred,truth]});
 L.key=String(L.wrong);L.intern=L.rows.filter(x=>x[1]==='NONE').length;if(L.intern===L.wrong)L.intern+=2;L.decoy=String(L.intern);
 const {tp,fp,fn,tn}=L;const rows=[];const add=(n,t,p)=>{for(let i=0;i<n;i++)rows.push({truth:t,pred:p})};
 add(tp,'PII','PII');add(fp,'CLEAN','PII');add(fn,'PII','CLEAN');add(tn,'CLEAN','CLEAN');shuffle(rows,rng(L.seed+1));
 L.ekey=(2*tp/(2*tp+fp+fn)).toFixed(3);L.edecoy=((tp+tn)/(tp+fp+fn+tn)).toFixed(3);
 if(L.ekey===L.edecoy)throw new Error('day 16 key equals decoy');
 w(`16/results-${sx}.json`,JSON.stringify({detector:'glitch-pii-v0',positive_class:'PII',n:rows.length,results:rows.map((x,i)=>({id:i+1,...x}))})+'\n');

 // day 17: minified bundle with a decoy comment, original source (via sourcemap) with the key
 const orig=`// glitch-app.js\n// Original source. Minifiers strip comments. Sourcemaps don't.\n//\n// key: ${st.l17.key}\n//\n// - glitch\n\nexport function boot() {\n  const msg = 'nothing to see here';\n  console.debug(msg);\n}\nboot();\n`;
 w(`17/app-${sx}.min.js`,`/*! glitch-app v2.0.0 | build key: ${st.l17.decoy} */!function(){console.debug("nothing to see here")}();\n//# sourceMappingURL=app-${sx}.min.js.map\n`);
 w(`17/app-${sx}.min.js.map`,JSON.stringify({version:3,file:`app-${sx}.min.js`,sources:['webpack://glitch/src/glitch-app.js'],sourcesContent:[orig],names:[],mappings:';AAQA'})+'\n');

 // day 19: favicon (ROT13 key in a comment) and the decoy apple-touch-icon
 const sprite=`<rect x="4" y="3" width="8" height="8" rx="2" fill="${st.skin==='ghost'?'#c9b8ff':'#ff4fd8'}"/><rect x="5" y="5" width="2" height="2" fill="#fff"/><rect x="9" y="5" width="2" height="2" fill="#fff"/><rect x="5" y="9" width="6" height="1" fill="#5cdbb6"/><rect x="8" y="1" width="1" height="2" fill="#ff4fd8"/>`;
 w(`19/icon-${sx}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">\n<!-- glitch says: ${rot13('the key is '+st.l19.key)} -->\n<!-- (rot13. obviously.) -->\n${sprite}\n</svg>\n`);
 w(`19/touch-${sx}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">\n<!-- Glitch Pro app icon, made by admin. pro key: ${st.l19.decoy} -->\n<rect width="16" height="16" rx="3" fill="#ffb454"/>${sprite}\n</svg>\n`);

 // day 20: final phrase, AES-GCM encrypted with a key derived from the day 5, 10 and 15 keys
 const pass=[st.l5.key,st.l10.key,st.l15.key].map(s=>s.toLowerCase()).join('|');
 const salt=crypto.createHash('sha256').update('glitch-salt-'+id).digest().subarray(0,16),iv=crypto.createHash('sha256').update('glitch-iv-'+id).digest().subarray(0,12);
 const k=crypto.pbkdf2Sync(pass,salt,100000,32,'sha256');const c=crypto.createCipheriv('aes-256-gcm',k,iv);
 const ct=Buffer.concat([c.update(st.l20.key,'utf8'),c.final(),c.getAuthTag()]);
 st.l20.vault={alg:'AES-GCM',kdf:'PBKDF2',hash:'SHA-256',iterations:100000,salt:salt.toString('base64'),iv:iv.toString('base64'),ciphertext:ct.toString('base64'),password:'day5key|day10key|day15key (lowercase)'};
});

const s=Buffer.from(JSON.stringify(src),'utf8');const k=Buffer.from('glitch-was-here');
const x=Buffer.alloc(s.length);for(let i=0;i<s.length;i++)x[i]=s[i]^k[i%k.length];
w('data.js','/* generated by _src/build.js. nice try. */\nwindow.GLITCH_DATA="'+x.toString('base64')+'";\n');
console.log('wrote data.js',x.length,'bytes');
src.stories.forEach(st=>console.log(st.id,'d16',st.l16.key,'/',st.l16.decoy,'F1',st.l16.ekey,'acc',st.l16.edecoy));
