
const TOOLS=[];const reg=t=>TOOLS.push(t);const $=(r,s)=>r.querySelector(s);
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const loadScript=u=>new Promise((res,rej)=>{if(document.querySelector(`script[src="${u}"]`))return res();const s=document.createElement('script');s.src=u;s.onload=res;s.onerror=rej;document.head.appendChild(s)});
const download=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()};
const readText=f=>f.text();
function textTool(id,name,cat,desc,fn,extra=''){reg({id,name,cat,desc,render(c){
 c.innerHTML=`${extra}<textarea class=in rows=9 placeholder="Input"></textarea><button class=copy>Copy output</button><textarea class=out rows=9 readonly></textarea>`;
 const i=$(c,'.in'),o=$(c,'.out');const run=async()=>{try{o.value=await fn(i.value,c)}catch(e){o.value='Error: '+e.message}};
 i.oninput=run;c.querySelectorAll('select,input').forEach(x=>x.oninput=run);$(c,'.copy').onclick=()=>navigator.clipboard.writeText(o.value)}})}
const lines=(s)=>s.split(/\r?\n/);

// ---------- TEXT ----------
textTool('case-converter','Case Converter','Text','UPPER, lower, Title, camel, snake, kebab',(s,c)=>{const m=$(c,'select').value;
 const w=s.replace(/[_\-]+/g,' ').trim().split(/\s+/).filter(Boolean);
 return {upper:s.toUpperCase(),lower:s.toLowerCase(),title:s.toLowerCase().replace(/\b\w/g,x=>x.toUpperCase()),
 camel:w.map((x,i)=>i?x[0].toUpperCase()+x.slice(1).toLowerCase():x.toLowerCase()).join(''),snake:w.join('_').toLowerCase(),kebab:w.join('-').toLowerCase()}[m]},
 '<select><option>upper<option>lower<option>title<option>camel<option>snake<option>kebab</select>');
textTool('word-counter','Word & Character Counter','Text','Words, characters, sentences, reading time',s=>{const w=(s.match(/\S+/g)||[]).length;
 return `Words: ${w}\nCharacters: ${s.length}\nCharacters (no spaces): ${s.replace(/\s/g,'').length}\nLines: ${lines(s).length}\nSentences: ${(s.match(/[.!?]+(\s|$)/g)||[]).length}\nBytes (UTF-8): ${new TextEncoder().encode(s).length}\nReading time: ${Math.ceil(w/230)} min`});
textTool('sort-lines','Sort Lines','Text','Alphabetical sort',s=>lines(s).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})).join('\n'));
textTool('dedupe-lines','Remove Duplicate Lines','Text','Keep first of each line',s=>[...new Set(lines(s))].join('\n'));
textTool('remove-empty','Remove Empty Lines','Text','Delete blank lines',s=>lines(s).filter(l=>l.trim()).join('\n'));
textTool('reverse-lines','Reverse Lines','Text','Flip line order',s=>lines(s).reverse().join('\n'));
textTool('extract-urls','Extract URLs','Text','Pull links from text',s=>(s.match(/https?:\/\/[^\s"'<>)]+/g)||[]).join('\n'));
textTool('extract-emails','Extract Emails','Text','Find email addresses',s=>[...new Set(s.match(/[\w.+-]+@[\w-]+\.[\w.-]+/g)||[])].join('\n'));
textTool('extract-hashtags','Extract Hashtags','Text','Collect #hashtags',s=>[...new Set(s.match(/#[\p{L}\p{N}_]+/gu)||[])].join('\n'));
textTool('slugify','Slug Generator','Text','URL-friendly slugs',s=>lines(s).map(l=>l.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')).join('\n'));
textTool('text-cleaner','Text Cleaner','Text','Trim, collapse spaces, remove blank lines',s=>lines(s).map(l=>l.trim().replace(/\s+/g,' ')).filter(Boolean).join('\n'));
textTool('caption-formatter','Caption Formatter','Social','Instagram-safe line breaks (keeps blank lines)',s=>lines(s).map(l=>l.trim()===''?'\u2800':l).join('\n'));
textTool('telugu-inspector','Telugu / Unicode Inspector','Text','Code points, graphemes and counts for Telugu or any text',s=>{
 const g=[...new Intl.Segmenter('te',{granularity:'grapheme'}).segment(s)].map(x=>x.segment);
 return `Graphemes (visible chars): ${g.length}\nCode points: ${[...s].length}\nTelugu chars: ${(s.match(/[\u0C00-\u0C7F]/g)||[]).length}\n\n`+[...s].map(ch=>`${ch}  U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4,'0')}`).join('\n')});
textTool('lorem','Lorem Ipsum Generator','Text','Type a number of paragraphs',s=>{const n=Math.min(+s||3,50),b='Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.';return Array(n).fill(b).join('\n\n')});
reg({id:'markdown',name:'Markdown Editor',cat:'Text',desc:'Live preview, sanitized',render(c){
 c.innerHTML='<div class=row><textarea class=in rows=14 style="flex:1"># Hello\n**bold** *it*\n- item\n\n`code`</textarea><div class=pv style="flex:1;background:#171a23;padding:10px;border-radius:8px"></div></div>';
 const md=s=>esc(s).replace(/^### (.*)$/gm,'<h3>$1</h3>').replace(/^## (.*)$/gm,'<h2>$1</h2>').replace(/^# (.*)$/gm,'<h1>$1</h1>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<i>$1</i>').replace(/`(.+?)`/g,'<code>$1</code>').replace(/^- (.*)$/gm,'<li>$1</li>').replace(/\n/g,'<br>');
 const i=$(c,'.in'),p=$(c,'.pv');i.oninput=()=>p.innerHTML=md(i.value);i.oninput()}});

// ---------- DEVELOPER ----------
textTool('json-formatter','JSON Formatter','Developer','Format, validate, minify',(s,c)=>{const o=JSON.parse(s);return $(c,'select').value==='min'?JSON.stringify(o):JSON.stringify(o,null,+$(c,'select').value)},'<select><option value=2>Pretty 2<option value=4>Pretty 4<option value=min>Minify</select>');
textTool('base64-enc','Base64 Encoder','Developer','Text to Base64 (UTF-8 safe)',s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))));
textTool('base64-dec','Base64 Decoder','Developer','Base64 to text',s=>new TextDecoder().decode(Uint8Array.from(atob(s.trim()),c=>c.charCodeAt(0))));
textTool('url-enc','URL Encoder','Developer','Percent-encode',s=>encodeURIComponent(s));
textTool('url-dec','URL Decoder','Developer','Decode percent-encoding',s=>decodeURIComponent(s));
textTool('html-enc','HTML Encoder','Developer','Escape HTML entities',s=>esc(s));
textTool('html-dec','HTML Decoder','Developer','Entities to characters',s=>{const t=document.createElement('textarea');t.innerHTML=s;return t.value});
textTool('hash-gen','Hash Generator','Developer','SHA-1/256/384/512',async s=>{const d=new TextEncoder().encode(s);let r='';for(const a of['SHA-1','SHA-256','SHA-384','SHA-512'])r+=a+': '+[...new Uint8Array(await crypto.subtle.digest(a,d))].map(b=>b.toString(16).padStart(2,'0')).join('')+'\n';return r});
textTool('jwt-decoder','JWT Decoder','Developer','Decode header and claims (no verification)',s=>{const p=s.trim().split('.');const d=x=>JSON.parse(decodeURIComponent(escape(atob(x.replace(/-/g,'+').replace(/_/g,'/')))));const pl=d(p[1]);
 return 'HEADER\n'+JSON.stringify(d(p[0]),null,2)+'\n\nPAYLOAD\n'+JSON.stringify(pl,null,2)+(pl.exp?'\n\nExpires: '+new Date(pl.exp*1000).toISOString():'')});
textTool('timestamp','Timestamp Converter','Developer','Unix seconds/ms or date string',s=>{s=s.trim();if(!s)return 'Now: '+Math.floor(Date.now()/1000)+' / '+new Date().toISOString();
 const d=/^\d+$/.test(s)?new Date(s.length>11?+s:+s*1000):new Date(s);return `ISO: ${d.toISOString()}\nUnix: ${Math.floor(d/1000)}\nLocal: ${d.toString()}\nNew York: ${d.toLocaleString('en-US',{timeZone:'America/New_York'})}\nIndia: ${d.toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})}`});
textTool('sql-min','SQL Minifier','Developer','Collapse SQL to one line',s=>s.replace(/--.*$/gm,'').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').trim());
textTool('csv-to-json','CSV to JSON','Data','Convert CSV text to JSON',s=>JSON.stringify(parseCSV(s,true),null,2));
textTool('json-to-csv','JSON to CSV','Data','Array of objects to CSV',s=>{const a=JSON.parse(s),k=[...new Set(a.flatMap(Object.keys))];const q=v=>`"${String(v??'').replace(/"/g,'""')}"`;return [k.map(q).join(','),...a.map(r=>k.map(x=>q(r[x])).join(','))].join('\n')});
function parseCSV(t,obj){const rows=[];let r=[],f='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch=='"'&&t[i+1]=='"'){f+='"';i++}else if(ch=='"')q=false;else f+=ch}else if(ch=='"')q=true;else if(ch==','){r.push(f);f=''}else if(ch=='\n'||ch=='\r'){if(ch=='\r'&&t[i+1]=='\n')i++;r.push(f);rows.push(r);r=[];f=''}else f+=ch}
 if(f||r.length){r.push(f);rows.push(r)}if(!obj)return rows;const h=rows.shift();return rows.map(x=>Object.fromEntries(h.map((k,i)=>[k,x[i]])))}
reg({id:'uuid',name:'UUID Generator',cat:'Developer',desc:'v4 UUIDs in bulk',render(c){c.innerHTML='<input type=number class=n value=5><button class=g>Generate</button><textarea class=o rows=10></textarea>';$(c,'.g').onclick=()=>$(c,'.o').value=Array.from({length:+$(c,'.n').value},()=>crypto.randomUUID()).join('\n')}});
reg({id:'regex',name:'Regex Tester',cat:'Developer',desc:'Live matches and groups',render(c){
 c.innerHTML='<div class=row><input class=p placeholder="pattern e.g. \\d{4}-\\d{2}"><input class=f value=g style="max-width:80px"></div><textarea class=t rows=7 placeholder="Test text"></textarea><pre class=o></pre>';
 const run=()=>{try{const re=new RegExp($(c,'.p').value,$(c,'.f').value);const t=$(c,'.t').value;const m=re.global?[...t.matchAll(re)]:[t.match(re)].filter(Boolean);$(c,'.o').textContent=m.length+' match(es)\n'+m.map(x=>`@${x.index}: ${x[0]}`+(x.length>1?'  groups: '+x.slice(1).join(' | '):'')).join('\n')}catch(e){$(c,'.o').textContent=e.message}};
 c.querySelectorAll('input,textarea').forEach(x=>x.oninput=run)}});
reg({id:'diff',name:'Diff Checker',cat:'Developer',desc:'Line-by-line comparison',render(c){
 c.innerHTML='<div class=row><textarea class=a rows=10 placeholder="Original"></textarea><textarea class=b rows=10 placeholder="Changed"></textarea></div><button class=go>Compare</button><pre class=o></pre>';
 $(c,'.go').onclick=()=>{const A=lines($(c,'.a').value),B=lines($(c,'.b').value);const n=A.length,m=B.length;const L=Array.from({length:n+1},()=>new Array(m+1).fill(0));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=A[i]===B[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  let i=0,j=0,o='';while(i<n&&j<m){if(A[i]===B[j]){o+='  '+esc(A[i])+'\n';i++;j++}else if(L[i+1][j]>=L[i][j+1])o+='<span style="color:#f77">- '+esc(A[i++])+'</span>\n';else o+='<span style="color:#7f7">+ '+esc(B[j++])+'</span>\n'}
  while(i<n)o+='<span style="color:#f77">- '+esc(A[i++])+'</span>\n';while(j<m)o+='<span style="color:#7f7">+ '+esc(B[j++])+'</span>\n';$(c,'.o').innerHTML=o}}});

// ---------- SECURITY / UTILITIES ----------
reg({id:'password',name:'Password Generator',cat:'Security',desc:'Cryptographically random',render(c){
 c.innerHTML='<input type=number class=n value=20 min=6 max=128><label><input type=checkbox class=s checked style="width:auto"> symbols</label><button class=g>Generate</button><input class=o readonly>';
 $(c,'.g').onclick=()=>{const set='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'+($(c,'.s').checked?'!@#$%^&*()-_=+[]{}':'');const a=crypto.getRandomValues(new Uint32Array(+$(c,'.n').value));$(c,'.o').value=[...a].map(x=>set[x%set.length]).join('')};$(c,'.g').click()}});
reg({id:'qr',name:'QR Code Generator',cat:'Utilities',desc:'Text/URL to QR (PNG)',render(c){
 c.innerHTML='<input class=t placeholder="https://..."><button class=g>Generate</button><div class=o></div>';
 $(c,'.g').onclick=async()=>{await loadScript('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js');const q=qrcode(0,'M');q.addData($(c,'.t').value);q.make();$(c,'.o').innerHTML=q.createImgTag(8)}}});
const UNITS={Length:{m:1,km:1000,cm:.01,mm:.001,mi:1609.344,yd:.9144,ft:.3048,in:.0254},Mass:{kg:1,g:.001,lb:.45359237,oz:.0283495,tonne:1000},Data:{B:1,KB:1024,MB:1048576,GB:1073741824,TB:1099511627776},Speed:{'m/s':1,'km/h':.277778,mph:.44704,knot:.514444},Area:{'m²':1,'km²':1e6,ha:1e4,acre:4046.86,'ft²':.092903},Volume:{L:1,mL:.001,gal:3.78541,'fl oz':.0295735,cup:.24}};
reg({id:'unit-converter',name:'Unit Converter',cat:'Utilities',desc:'Length, mass, data, speed, area, volume, temperature',render(c){
 const cats=[...Object.keys(UNITS),'Temperature'];c.innerHTML=`<select class=k>${cats.map(x=>`<option>${x}`)}</select><div class=row><input class=v type=number value=1><select class=a></select><select class=b></select></div><h2 class=o></h2>`;
 const fill=()=>{const k=$(c,'.k').value,u=k==='Temperature'?['C','F','K']:Object.keys(UNITS[k]);$(c,'.a').innerHTML=u.map(x=>`<option>${x}`);$(c,'.b').innerHTML=u.map((x,i)=>`<option ${i==1?'selected':''}>${x}`);run()};
 const run=()=>{const k=$(c,'.k').value,v=+$(c,'.v').value,a=$(c,'.a').value,b=$(c,'.b').value;let r;
  if(k==='Temperature'){const C=a==='C'?v:a==='F'?(v-32)*5/9:v-273.15;r=b==='C'?C:b==='F'?C*9/5+32:C+273.15}else r=v*UNITS[k][a]/UNITS[k][b];$(c,'.o').textContent=`${v} ${a} = ${+r.toPrecision(10)} ${b}`};
 c.querySelectorAll('input,select').forEach(x=>x.oninput=x.classList.contains('k')?fill:run);fill()}});
const calcTool=(id,name,cat,desc,fields,fn)=>reg({id,name,cat,desc,render(c){c.innerHTML=fields.map(([k,l,v])=>`<label>${l}<input type=number step=any data-k=${k} value=${v}></label>`).join('')+'<button class=g>Calculate</button><pre class=o></pre>';
 const run=()=>{const o={};c.querySelectorAll('input').forEach(i=>o[i.dataset.k]=+i.value);$(c,'.o').textContent=fn(o)};$(c,'.g').onclick=run;run()}});
const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
calcTool('compound','Compound Interest','Utilities','Growth with monthly contributions',[['p','Principal',10000],['m','Monthly contribution',500],['r','Annual rate %',8],['y','Years',10]],o=>{let b=o.p,out='';for(let y=1;y<=o.y;y++){for(let i=0;i<12;i++)b=b*(1+o.r/1200)+o.m;out+=`Year ${y}: ${money(b)}\n`}return out+`\nContributed: ${money(o.p+o.m*12*o.y)}\nInterest: ${money(b-o.p-o.m*12*o.y)}`});
calcTool('loan','Loan / Mortgage Calculator','Utilities','Monthly payment',[['p','Loan amount',300000],['r','Annual rate %',6.5],['y','Years',30]],o=>{const i=o.r/1200,n=o.y*12,pm=i?o.p*i/(1-Math.pow(1+i,-n)):o.p/n;return `Monthly: ${money(pm)}\nTotal paid: ${money(pm*n)}\nTotal interest: ${money(pm*n-o.p)}`});
calcTool('breakeven','Break-even Calculator','Business','Units to cover costs',[['f','Fixed costs',5000],['p','Price/unit',25],['v','Variable cost/unit',10]],o=>{const u=o.f/(o.p-o.v);return `Break-even units: ${Math.ceil(u)}\nRevenue needed: ${money(u*o.p)}\nMargin/unit: ${money(o.p-o.v)}`});
calcTool('margin','Profit & Resale Margin','Business','Cost, sale price, fees: profit and ROI',[['c','Buy cost',20],['s','Sell price',50],['f','Fees %',13],['sh','Shipping',5]],o=>{const p=o.s-o.c-o.s*o.f/100-o.sh;return `Profit: ${money(p)}\nROI: ${(p/o.c*100).toFixed(1)}%\nMargin: ${(p/o.s*100).toFixed(1)}%`});
calcTool('aspect','Aspect Ratio Calculator','Utilities','Scale dimensions',[['w','Width',1920],['h','Height',1080],['nw','New width',1280]],o=>{const g=(a,b)=>b?g(b,a%b):a,d=g(o.w,o.h);return `Ratio: ${o.w/d}:${o.h/d}\nNew height: ${Math.round(o.nw*o.h/o.w)}`});

// ---------- DESIGN ----------
reg({id:'color',name:'Color Converter',cat:'Design',desc:'HEX / RGB / HSL',render(c){
 c.innerHTML='<input type=color class=p style="height:60px"><pre class=o></pre>';const run=()=>{const h=$(c,'.p').value,r=parseInt(h.slice(1,3),16),g=parseInt(h.slice(3,5),16),b=parseInt(h.slice(5,7),16);
 const mx=Math.max(r,g,b)/255,mn=Math.min(r,g,b)/255,l=(mx+mn)/2,d=mx-mn;let H=0,S=0;if(d){S=d/(1-Math.abs(2*l-1));const R=r/255,G=g/255,B=b/255;H=mx===R?((G-B)/d)%6:mx===G?(B-R)/d+2:(R-G)/d+4;H=(H*60+360)%360}
 $(c,'.o').textContent=`HEX ${h}\nRGB rgb(${r}, ${g}, ${b})\nHSL hsl(${Math.round(H)}, ${Math.round(S*100)}%, ${Math.round(l*100)}%)`};$(c,'.p').oninput=run;run()}});
reg({id:'contrast',name:'Contrast Checker',cat:'Design',desc:'WCAG contrast ratio',render(c){
 c.innerHTML='<div class=row><input type=color class=a value="#ffffff"><input type=color class=b value="#0f1117"></div><h2 class=o></h2>';
 const L=h=>{const v=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(x=>x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4));return .2126*v[0]+.7152*v[1]+.0722*v[2]};
 const run=()=>{const a=L($(c,'.a').value),b=L($(c,'.b').value),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);$(c,'.o').textContent=`${r.toFixed(2)}:1  AA ${r>=4.5?'✔':'✘'}  AAA ${r>=7?'✔':'✘'}`};c.querySelectorAll('input').forEach(x=>x.oninput=run);run()}});
reg({id:'gradient',name:'Gradient Generator',cat:'Design',desc:'CSS linear gradients',render(c){
 c.innerHTML='<div class=row><input type=color class=a value="#ff8fc7"><input type=color class=b value="#6c5ce7"><input type=number class=d value=135></div><div class=pv style="height:140px;border-radius:10px"></div><pre class=o></pre>';
 const run=()=>{const s=`background: linear-gradient(${$(c,'.d').value}deg, ${$(c,'.a').value}, ${$(c,'.b').value});`;$(c,'.pv').style.cssText=s;$(c,'.o').textContent=s};c.querySelectorAll('input').forEach(x=>x.oninput=run);run()}});

// ---------- IMAGES ----------
function imgTool(id,name,desc,ui,fn,ext='image/jpeg'){reg({id,name,cat:'Images',desc,render(c){
 c.innerHTML=`<input type=file class=f accept="image/*" multiple>${ui}<button class=go>Process &amp; download</button><div class=o></div>`;
 $(c,'.go').onclick=async()=>{for(const f of $(c,'.f').files){const bmp=await createImageBitmap(f);const r=await fn(bmp,c,f);if(r){const base=f.name.replace(/\.[^.]+$/,'');download(r.blob,base+r.suffix);$(c,'.o').innerHTML+=`<p>${esc(f.name)}: ${(f.size/1024).toFixed(0)} KB → ${(r.blob.size/1024).toFixed(0)} KB</p>`}}}}})}
const toBlob=(cv,t,q)=>new Promise(r=>cv.toBlob(r,t,q));
const draw=(b,w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(b,0,0,w,h);return cv};
imgTool('img-compress','Image Compressor','Reduce size with quality slider','<label>Quality <input type=range class=q min=10 max=100 value=70></label>',async(b,c)=>({blob:await toBlob(draw(b,b.width,b.height),'image/webp',$(c,'.q').value/100),suffix:'-min.webp'}));
imgTool('img-convert','Image Converter','PNG / JPEG / WebP','<select class=t><option value=image/png>PNG<option value=image/jpeg>JPEG<option value=image/webp>WebP</select>',async(b,c)=>{const t=$(c,'.t').value;return{blob:await toBlob(draw(b,b.width,b.height),t,.92),suffix:'.'+t.split('/')[1].replace('jpeg','jpg')}});
imgTool('img-resize','Image Resizer','By width, keep aspect','<input type=number class=w value=1080 placeholder="Width px">',async(b,c)=>{const w=+$(c,'.w').value;return{blob:await toBlob(draw(b,w,Math.round(b.height*w/b.width)),'image/png'),suffix:'-'+w+'.png'}});
imgTool('img-strip','Remove Image Metadata (EXIF/GPS)','Re-encodes pixels only','',async b=>({blob:await toBlob(draw(b,b.width,b.height),'image/png'),suffix:'-clean.png'}));
imgTool('yt-thumb','YouTube Thumbnail (1280x720)','Cover-fit + headline text','<input class=t placeholder="Headline text">',async(b,c)=>{const cv=document.createElement('canvas');cv.width=1280;cv.height=720;const x=cv.getContext('2d');const s=Math.max(1280/b.width,720/b.height);x.drawImage(b,(1280-b.width*s)/2,(720-b.height*s)/2,b.width*s,b.height*s);
 x.font='bold 96px sans-serif';x.lineWidth=12;x.strokeStyle='#000';x.fillStyle='#ffe600';x.textAlign='center';const t=$(c,'.t').value;x.strokeText(t,640,640,1200);x.fillText(t,640,640,1200);return{blob:await toBlob(cv,'image/jpeg',.92),suffix:'-thumb.jpg'}});
imgTool('ig-post','Instagram Post (1080x1080) / Story (1080x1920)','Cover-crop to size','<select class=s><option value="1080x1080">Post 1080x1080<option value="1080x1920">Story 1080x1920<option value="1080x1350">Portrait 1080x1350</select>',async(b,c)=>{const[W,H]=$(c,'.s').value.split('x').map(Number);const cv=document.createElement('canvas');cv.width=W;cv.height=H;const s=Math.max(W/b.width,H/b.height);cv.getContext('2d').drawImage(b,(W-b.width*s)/2,(H-b.height*s)/2,b.width*s,b.height*s);return{blob:await toBlob(cv,'image/jpeg',.92),suffix:`-${W}x${H}.jpg`}});

// ---------- PDF / FILES ----------
reg({id:'pdf-merge',name:'Merge PDF',cat:'PDF',desc:'Combine PDFs locally (pdf-lib)',render(c){
 c.innerHTML='<input type=file class=f accept=application/pdf multiple><button class=go>Merge</button><p class=o></p>';
 $(c,'.go').onclick=async()=>{await loadScript('https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js');const out=await PDFLib.PDFDocument.create();
  for(const f of $(c,'.f').files){const d=await PDFLib.PDFDocument.load(await f.arrayBuffer());(await out.copyPages(d,d.getPageIndices())).forEach(p=>out.addPage(p))}
  download(new Blob([await out.save()],{type:'application/pdf'}),'merged.pdf');$(c,'.o').textContent='Done, pages: '+out.getPageCount()}}});
reg({id:'pdf-split',name:'Split / Extract PDF Pages',cat:'PDF',desc:'e.g. 1-3,5,8-10',render(c){
 c.innerHTML='<input type=file class=f accept=application/pdf><input class=r placeholder="1-3,5"><button class=go>Extract</button>';
 $(c,'.go').onclick=async()=>{await loadScript('https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js');const d=await PDFLib.PDFDocument.load(await $(c,'.f').files[0].arrayBuffer());const idx=[];
  $(c,'.r').value.split(',').forEach(p=>{const[a,b]=p.split('-').map(Number);for(let i=a;i<=(b||a);i++)idx.push(i-1)});const o=await PDFLib.PDFDocument.create();(await o.copyPages(d,idx)).forEach(p=>o.addPage(p));download(new Blob([await o.save()],{type:'application/pdf'}),'extract.pdf')}}});
reg({id:'img-to-pdf',name:'Images to PDF',cat:'PDF',desc:'JPG/PNG to one PDF',render(c){
 c.innerHTML='<input type=file class=f accept="image/png,image/jpeg" multiple><button class=go>Create PDF</button>';
 $(c,'.go').onclick=async()=>{await loadScript('https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js');const o=await PDFLib.PDFDocument.create();
  for(const f of $(c,'.f').files){const u=new Uint8Array(await f.arrayBuffer());const im=f.type==='image/png'?await o.embedPng(u):await o.embedJpg(u);o.addPage([im.width,im.height]).drawImage(im,{x:0,y:0,width:im.width,height:im.height})}
  download(new Blob([await o.save()],{type:'application/pdf'}),'images.pdf')}}});
reg({id:'zip-create',name:'ZIP Creator',cat:'Files',desc:'Bundle files into a ZIP',render(c){
 c.innerHTML='<input type=file class=f multiple><button class=go>Create ZIP</button>';
 $(c,'.go').onclick=async()=>{await loadScript('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js');const z=new JSZip();for(const f of $(c,'.f').files)z.file(f.name,f);download(await z.generateAsync({type:'blob'}),'archive.zip')}}});
reg({id:'zip-extract',name:'ZIP Extractor',cat:'Files',desc:'List and download files from a ZIP',render(c){
 c.innerHTML='<input type=file class=f accept=.zip><div class=o></div>';
 $(c,'.f').onchange=async()=>{await loadScript('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js');const z=await JSZip.loadAsync($(c,'.f').files[0]);const o=$(c,'.o');o.innerHTML='';
  Object.values(z.files).filter(f=>!f.dir).forEach(f=>{const b=document.createElement('button');b.textContent='⬇ '+f.name;b.onclick=async()=>download(await f.async('blob'),f.name.split('/').pop());o.appendChild(b);o.appendChild(document.createElement('br'))})}}});
const MAGIC=[['89504E47','PNG image'],['FFD8FF','JPEG image'],['47494638','GIF image'],['25504446','PDF'],['504B0304','ZIP / DOCX / XLSX'],['52494646','RIFF (WAV/WebP/AVI)'],['1F8B','GZIP'],['494433','MP3 (ID3)'],['000000','MP4/MOV (ftyp)'],['7B','Probably JSON text']];
reg({id:'file-inspector',name:'File Inspector',cat:'Files',desc:'Detect type by signature, show hex',render(c){
 c.innerHTML='<input type=file class=f><pre class=o></pre>';$(c,'.f').onchange=async()=>{const f=$(c,'.f').files[0],u=new Uint8Array(await f.slice(0,256).arrayBuffer());const hx=[...u].map(b=>b.toString(16).padStart(2,'0').toUpperCase()).join('');
  const m=MAGIC.find(([s])=>hx.startsWith(s));$(c,'.o').textContent=`Name: ${f.name}\nSize: ${f.size} bytes\nDeclared type: ${f.type||'?'}\nDetected: ${m?m[1]:'unknown'}\nModified: ${new Date(f.lastModified).toISOString()}\n\nHex (first 256 bytes):\n`+hx.match(/.{1,32}/g).map(r=>r.match(/../g).join(' ')).join('\n')}}});

// ---------- DATA ----------
reg({id:'csv-studio',name:'CSV Studio',cat:'Data',desc:'Open CSV, profile columns, sort, export',render(c){
 c.innerHTML='<input type=file class=f accept=".csv,.txt"><div class=row><input class=s placeholder="Filter rows (contains)"><select class=k></select><button class=ex>Export filtered CSV</button></div><pre class=pf></pre><div style="overflow:auto;max-height:420px"><table class=tb></table></div>';
 let H=[],R=[],V=[],sk=-1,asc=true;
 const show=()=>{const t=$(c,'.s').value.toLowerCase();V=R.filter(r=>!t||r.join(' ').toLowerCase().includes(t));if(sk>=0)V.sort((a,b)=>{const x=a[sk],y=b[sk],n=!isNaN(x)&&!isNaN(y);return(n?x-y:String(x).localeCompare(y))*(asc?1:-1)});
  $(c,'.tb').innerHTML='<tr>'+H.map((h,i)=>`<th data-i=${i} style=cursor:pointer>${esc(h)}</th>`).join('')+'</tr>'+V.slice(0,500).map(r=>'<tr>'+r.map(x=>`<td>${esc(x||'')}</td>`).join('')+'</tr>').join('');
  c.querySelectorAll('th').forEach(th=>th.onclick=()=>{sk==+th.dataset.i?asc=!asc:(sk=+th.dataset.i,asc=true);show()})};
 $(c,'.f').onchange=async()=>{const rows=parseCSV(await readText($(c,'.f').files[0]));H=rows.shift();R=rows.filter(r=>r.length>1);
  $(c,'.pf').textContent=`${R.length} rows × ${H.length} columns\n`+H.map((h,i)=>{const v=R.map(r=>r[i]).filter(x=>x!==''&&x!=null),n=v.filter(x=>!isNaN(x)).map(Number);return `${h}: ${v.length} filled, ${new Set(v).size} unique`+(n.length==v.length&&n.length?`, min ${Math.min(...n)}, max ${Math.max(...n)}, avg ${(n.reduce((a,b)=>a+b,0)/n.length).toFixed(2)}`:'')}).join('\n');show()};
 $(c,'.s').oninput=show;$(c,'.ex').onclick=()=>download(new Blob([[H,...V].map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(',')).join('\n')],{type:'text/csv'}),'filtered.csv')}});
reg({id:'stock-indicators',name:'Stock CSV Indicators (SMA/EMA/RSI/MACD)',cat:'Finance',desc:'Upload OHLC CSV (Date,Open,High,Low,Close,Volume) and get indicators + signals',render(c){
 c.innerHTML='<input type=file class=f accept=.csv><div class=row><input type=number class=sm value=20><input type=number class=lg value=50></div><button class=ex>Download results CSV</button><pre class=o></pre><canvas class=cv width=1000 height=360></canvas>';
 let out=null;const sma=(a,n)=>a.map((_,i)=>i<n-1?null:a.slice(i-n+1,i+1).reduce((x,y)=>x+y,0)/n);
 const ema=(a,n)=>{const k=2/(n+1);let e=a[0];return a.map((v,i)=>i?(e=v*k+e*(1-k)):e)};
 const rsi=(a,n=14)=>{let g=0,l=0;return a.map((v,i)=>{if(!i)return null;const d=v-a[i-1];if(i<=n){g+=Math.max(d,0)/n;l+=Math.max(-d,0)/n;return i<n?null:100-100/(1+g/(l||1e-9))}g=(g*(n-1)+Math.max(d,0))/n;l=(l*(n-1)+Math.max(-d,0))/n;return 100-100/(1+g/(l||1e-9))})};
 $(c,'.f').onchange=async()=>{const rows=parseCSV(await readText($(c,'.f').files[0]));const h=rows.shift().map(x=>x.trim().toLowerCase());const ci=h.findIndex(x=>x.includes('close')),di=0;
  const d=rows.filter(r=>r[ci]&&!isNaN(r[ci])),cl=d.map(r=>+r[ci]),dt=d.map(r=>r[di]);const s=sma(cl,+$(c,'.sm').value),l=sma(cl,+$(c,'.lg').value),r=rsi(cl),m=ema(cl,12).map((v,i)=>v-ema(cl,26)[i]);
  out=[['Date','Close','SMA_fast','SMA_slow','RSI14','MACD'],...dt.map((x,i)=>[x,cl[i],s[i]?.toFixed(3)??'',l[i]?.toFixed(3)??'',r[i]?.toFixed(2)??'',m[i].toFixed(3)])];
  const n=cl.length-1;const sig=[];if(s[n]&&l[n])sig.push(s[n]>l[n]?'Fast SMA above slow SMA (bullish trend)':'Fast SMA below slow SMA (bearish trend)');if(r[n]>70)sig.push('RSI overbought');else if(r[n]<30)sig.push('RSI oversold');
  $(c,'.o').textContent=`Last close ${cl[n]} on ${dt[n]}\nRSI14: ${r[n]?.toFixed(1)}\nMACD: ${m[n].toFixed(3)}\n`+sig.join('\n')+'\n(Educational only. Not financial advice.)';
  const cv=$(c,'.cv'),x=cv.getContext('2d');x.clearRect(0,0,1000,360);const mn=Math.min(...cl),mx=Math.max(...cl);const P=(a,col)=>{x.beginPath();x.strokeStyle=col;a.forEach((v,i)=>{if(v==null)return;const px=i/(a.length-1)*1000,py=350-(v-mn)/(mx-mn||1)*340;x.lineTo(px,py)});x.stroke()};P(cl,'#fff');P(s,'#ff8fc7');P(l,'#6cf')};
 $(c,'.ex').onclick=()=>out&&download(new Blob([out.map(r=>r.join(',')).join('\n')],{type:'text/csv'}),'indicators.csv')}});

// ---------- MEDIA ----------
reg({id:'video-frames',name:'Video Frame Extractor',cat:'Media',desc:'Save a frame at a chosen time',render(c){
 c.innerHTML='<input type=file class=f accept="video/*"><video class=v controls style="width:100%"></video><button class=go>Save current frame as PNG</button>';
 $(c,'.f').onchange=()=>$(c,'.v').src=URL.createObjectURL($(c,'.f').files[0]);
 $(c,'.go').onclick=async()=>{const v=$(c,'.v');download(await toBlob(draw(v,v.videoWidth,v.videoHeight),'image/png'),'frame-'+v.currentTime.toFixed(2)+'.png')}}});
reg({id:'audio-trim',name:'Audio Trimmer (WAV)',cat:'Media',desc:'Cut a section and save as WAV',render(c){
 c.innerHTML='<input type=file class=f accept="audio/*"><div class=row><input type=number class=a value=0 step=0.1><input type=number class=b value=10 step=0.1></div><button class=go>Trim &amp; save WAV</button>';
 $(c,'.go').onclick=async()=>{const ac=new AudioContext(),buf=await ac.decodeAudioData(await $(c,'.f').files[0].arrayBuffer());const s=Math.floor($(c,'.a').value*buf.sampleRate),e=Math.min(buf.length,Math.floor($(c,'.b').value*buf.sampleRate));const n=e-s,ch=buf.numberOfChannels;
  const ab=new ArrayBuffer(44+n*ch*2),dv=new DataView(ab);const W=(o,t)=>[...t].forEach((x,i)=>dv.setUint8(o+i,x.charCodeAt(0)));W(0,'RIFF');dv.setUint32(4,36+n*ch*2,true);W(8,'WAVEfmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,ch,true);dv.setUint32(24,buf.sampleRate,true);dv.setUint32(28,buf.sampleRate*ch*2,true);dv.setUint16(32,ch*2,true);dv.setUint16(34,16,true);W(36,'data');dv.setUint32(40,n*ch*2,true);
  let o=44;const d=[...Array(ch)].map((_,k)=>buf.getChannelData(k));for(let i=s;i<e;i++)for(let k=0;k<ch;k++){dv.setInt16(o,Math.max(-1,Math.min(1,d[k][i]))*32767,true);o+=2}download(new Blob([ab],{type:'audio/wav'}),'trimmed.wav')}}});

// ---------- BUSINESS ----------
reg({id:'invoice',name:'Invoice Generator',cat:'Business',desc:'Line items, tax, discount; print or save as PDF',render(c){
 c.innerHTML=`<div class=noprint><div class=row><input class=fr placeholder="From (your business)"><input class=to placeholder="Bill to"><input class=no placeholder="Invoice #" value="001"></div>
 <div class=items></div><button class=add>+ Line</button><div class=row><input type=number class=tx placeholder="Tax %" value=0><input type=number class=ds placeholder="Discount %" value=0></div><button class=pr>Print / Save PDF</button></div><div class=pv></div>`;
 const it=$(c,'.items');const addRow=()=>{const d=document.createElement('div');d.className='row';d.innerHTML='<input class=d placeholder=Description><input type=number class=q value=1><input type=number class=p value=0>';it.appendChild(d);d.oninput=run};
 const run=()=>{let sub=0;const rows=[...it.children].map(r=>{const q=+$(r,'.q').value,p=+$(r,'.p').value;sub+=q*p;return `<tr><td>${esc($(r,'.d').value)}</td><td>${q}</td><td>${money(p)}</td><td>${money(q*p)}</td></tr>`}).join('');
  const dsc=sub*$(c,'.ds').value/100,tax=(sub-dsc)*$(c,'.tx').value/100;$(c,'.pv').innerHTML=`<h2>INVOICE #${esc($(c,'.no').value)}</h2><p><b>From:</b> ${esc($(c,'.fr').value)}<br><b>To:</b> ${esc($(c,'.to').value)}<br>${new Date().toLocaleDateString()}</p><table><tr><th>Item<th>Qty<th>Price<th>Total</tr>${rows}</table><p>Subtotal ${money(sub)}<br>Discount -${money(dsc)}<br>Tax ${money(tax)}<h3>Total ${money(sub-dsc+tax)}</h3></p>`};
 $(c,'.add').onclick=()=>{addRow();run()};c.querySelectorAll('input').forEach(x=>x.oninput=run);addRow();run();$(c,'.pr').onclick=()=>print()}});
textTool('social-counter','Social Character Counter','Social','Limits for X, Instagram, LinkedIn, YouTube, SMS',s=>{const n=[...s].length;return [['X/Twitter',280],['Instagram caption',2200],['LinkedIn post',3000],['YouTube title',100],['YouTube description',5000],['TikTok caption',2200],['SMS (1 segment)',160],['SEO title',60],['Meta description',160]].map(([k,l])=>`${k.padEnd(22)} ${n}/${l} ${n>l?'OVER by '+(n-l):'ok'}`).join('\n')});
