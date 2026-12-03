
const app=document.getElementById('app'),q=document.getElementById('q');
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}};
let favs=LS('favs',[]),cat='All';
const cats=['All','Favorites',...new Set(TOOLS.map(t=>t.cat))];
function home(){
 const term=q.value.toLowerCase().trim();
 let list=TOOLS.filter(t=>(cat==='All'||(cat==='Favorites'?favs.includes(t.id):t.cat===cat))&&(!term||(t.name+t.desc+t.cat).toLowerCase().includes(term)));
 app.innerHTML=`<h1>${TOOLS.length} free tools. Private by design.</h1>
 <div class=chips>${cats.map(c=>`<span class="chip ${c===cat?'on':''}" data-c="${c}">${c}</span>`).join('')}</div>
 <div class=grid>${list.map(t=>`<div class=card data-id="${t.id}"><span class="star ${favs.includes(t.id)?'on':''}" data-s="${t.id}">★</span><b>${t.name}</b><small>${t.cat} · ${t.desc}</small></div>`).join('')||'No tools found'}</div>`;
 app.querySelectorAll('.chip').forEach(e=>e.onclick=()=>{cat=e.dataset.c;home()});
 app.querySelectorAll('.card').forEach(e=>e.onclick=ev=>{
  if(ev.target.dataset.s){const id=ev.target.dataset.s;favs=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];localStorage.setItem('favs',JSON.stringify(favs));home();return}
  location.hash='#/'+e.dataset.id});
}
function open(id){
 const t=TOOLS.find(x=>x.id===id); if(!t)return home();
 app.innerHTML=`<p><a href="#" style="color:#ff8fc7">← All tools</a></p><h2>${t.name}</h2><p style="color:#9aa">${t.desc}</p><div id=tool></div>`;
 document.title=t.name+' | MyKit'; t.render(document.getElementById('tool'));
}
function route(){const h=location.hash.replace('#/','');h&&h!=='#'?open(h):home()}
q.oninput=()=>{if(location.hash)location.hash='';home()};
addEventListener('hashchange',route);
addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();q.focus()}});
route();
