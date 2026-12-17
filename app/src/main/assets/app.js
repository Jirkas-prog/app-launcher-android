'use strict';
const $=id=>document.getElementById(id), feed=$('feed'), sheet=$('sheet'), head=$('head'),foot=$('foot'),scene=$('scene'),area=$('canvasArea');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const glyphs={
 search:'<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
 star:'<path d="m12 2.4 3.04 6.18 6.83 1-4.94 4.81 1.16 6.8-6.09-3.21-6.09 3.21 1.16-6.8-4.94-4.81 6.83-1Z"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',chev:'<path d="m9 6 6 6-6 6"/>',up:'<path d="m6 14 6-6 6 6"/>',down:'<path d="m6 10 6 6 6-6"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 list:'<path d="M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1" />',
 sort:'<path d="M5 4v16m-3-3 3 3 3-3M12 5h10M12 11h7M12 17h4"/>',
 folder:'<path d="M2.5 7V5.8a2 2 0 0 1 2-2H10l2.4 2.6h7.1a2 2 0 0 1 2 2v9.8a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z"/><path d="M3 10h18"/>',
 tag:'<path d="M3 3h8l10 10-8 8L3 11Z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
 sliders:'<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
 keypad:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M6 9h.2M10 9h.2M14 9h.2M18 9h.2M6 12h.2M10 12h.2M14 12h.2M18 12h.2M8 16h8"/>',
 backspace:'<path d="M9 5h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-7-7zM11 9l6 6m0-6-6 6"/>',
 text:'<path d="m2 19 6-15 6 15M4 14h8m10 5v-6a3 3 0 0 0-5.3-2M22 14h-3a2.5 2.5 0 1 0 3 2.3"/>',
 sun:'<circle cx="12" cy="12" r="4.4"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1m11.4 11.4 2.1 2.1m0-15.6-2.1 2.1M6.3 17.7l-2.1 2.1"/>',
 book:'<path d="M12 6Q7 2 2 5v14q5-3 10 1 5-4 10-1V5q-5-3-10 1v14"/>',
 hand:'<path d="M8 13V5a1.6 1.6 0 1 1 3.2 0v6-8a1.6 1.6 0 0 1 3.2 0v8-6a1.6 1.6 0 0 1 3.2 0v7-4a1.6 1.6 0 0 1 3.2 0v7c0 4-2 7-7 7-4 0-5-1-7-4l-3.8-6c-1-2 1-3 2.4-2Z"/>',
 orbit:'<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="11" ry="5.2" transform="rotate(-35 12 12)"/><path d="M6 5a9 9 0 0 1 14 4M4 15a9 9 0 0 0 14 4"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',tick:'<path d="m4 12 5 5L20 6"/>',reset:'<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7"/>',
 home:'<path d="m2 11 10-8 10 8M5 9v12h5v-7h4v7h5V9"/>',
 work:'<rect x="2" y="7" width="20" height="14" rx="3"/><path d="M8 7V4h8v3M2 12q10 4 20 0M12 13v3"/>',
 travel:'<path d="m3 10 18-7-7 18-3-8Z"/>',
 more:'<circle cx="4" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="20" cy="12" r="1"/>'
};
function icon(k,z=21,fill=false){return '<svg aria-hidden="true" width="'+z+'" height="'+z+'" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+glyphs[k]+'</svg>'}

const abc=$('abc'), device=typeof window.Phone!=='undefined',demo=device?null:window.DEMO;
let lang=/^cs\b/i.test(navigator.language)?'cs':'en';
let modes,themes,sections,descriptions,motionNames,collator;
const tr=(cs,en)=>lang==='cs'?cs:en;
function setLocale(){
 modes={honey:tr("Plástve","Honeycomb"),list:tr("Abeceda","A–Z"),grid:tr("Dlaždice","Grid")},themes=[tr("Originál","Original"),tr("Půlnoc","Midnight"),tr("Papír","Paper"),tr("Máta","Mint"),tr("Vlastní","Custom")];
 descriptions=[tr("Černé plástve, modrá abeceda a fialové dlaždice. Mezi nimi přepneš dole.","Black Honeycomb, blue A–Z and purple Grid. Switch views at the bottom."),tr("Tmavé pozadí a světlé ikony. Přepínač režimů najdeš nahoře, hned pod hledáním.","A dark background with light icons. Switch views at the top, just below the search bar."),tr("Teplé odstíny papíru, výrazné nadpisy a jemné linky mezi aplikacemi.","Warm paper tones, bold headings and subtle lines between apps."),tr("Mátově zelené plochy, kulatá tlačítka a prostorný seznam s názvy složek.","Mint green backgrounds, round buttons and a spacious list with folder names."),tr("Každá sekce má vlastní pozadí. Klepnutím na Vlastní upravíš barvy i základní vzhled.","Each section has its own background. Tap Custom to change the colors and base theme.")];
 motionNames={panel:tr("Rozbalení a sbalení","Expand and collapse"),shift:tr("Odsouvání ikon","Icon movement")};
 sections=modes;
 collator=new Intl.Collator(lang,{sensitivity:'base',numeric:true});
 document.documentElement.lang=lang;
 document.querySelector('.frame').setAttribute('aria-label',tr("Mobilní aplikace","Mobile app"));
 feed.setAttribute('aria-label',tr("Seznam aplikací","App list"));
 abc.setAttribute('aria-label',tr("Přejít na písmeno","Jump to letter"));
}
setLocale();

const categories=['Hry','Hudba','Video','Fotky','Sociální sítě','Zprávy','Mapy','Práce','Zpřístupnění','Ostatní'];
const englishCategories=['Games','Music','Video','Photos','Social','News','Maps','Productivity','Accessibility','Other'];
const prefs=()=>({stars:device?[]:demo.stars.slice(),theme:0,mode:device?'list':'honey',honeySort:'original',folders:[],assigned:{},desc:false,panelSpeed:.5,shiftSpeed:.5,customBase:null,backgrounds:{},lang});
const key='rozcestnik-sample-v1';
let state=prefs(),persist=true;
try{const old=JSON.parse((device?Phone.readState():localStorage.getItem(key))||'null');if(old&&Array.isArray(old.stars)&&modes[old.mode]&&themes[old.theme])Object.assign(state,old)}catch(e){persist=false}
if(!['original','color','wheel'].includes(state.honeySort))state.honeySort='original';
if(state.lang==='cs'||state.lang==='en')lang=state.lang;
setLocale();
if(device&&Object.keys(modes).includes(Phone.mode()))state.mode=Phone.mode();
function save(){
 try{
  const s=JSON.stringify(state);
  if(device)persist=Phone.saveState(s);
  else{localStorage.setItem(key,s);persist=true}
 }catch(e){persist=false}
 if(!persist)showToast(tr('Změny se nepodařilo uložit. Po restartu se mohou ztratit.','Could not save your changes. They may be lost after a restart.'))
}
let q='',tab='all',group=-1,modal=null,prevFocus=null,toastTimer,letterTimer,v=1,searching=false,byId,apps,groups,groupKeys,placed,sceneDispose,dirty=true;
const get=id=>byId.get(+id),favs=()=>state.stars.filter(id=>byId.has(id)),fav=a=>state.stars.includes(a.id);
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
glyphs.honey='<g fill="currentColor" stroke="none">'+[[12,12,3.8],[5,12,2.4],[19,12,2.4],[8.5,5.8,2.65],[15.5,5.8,2.65],[8.5,18.2,2.65],[15.5,18.2,2.65]].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+p[2]+'"/>').join('')+'</g>';
glyphs.palette='<path d="M12 3a9 9 0 1 0 0 18h1a2.1 2.1 0 0 0 1.5-3.6 2 2 0 0 1 1.4-3.4h2.3A2.8 2.8 0 0 0 21 11.2C21 6.7 16.8 3 12 3Z"/><circle cx="7" cy="12" r=".75"/><circle cx="10" cy="8" r=".75"/><circle cx="15" cy="8" r=".75"/>';
glyphs.widgets='<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M3 11h18M11 11v9M15 5v5"/>';
const fold=s=>String(s).toLocaleLowerCase(lang).normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const first=a=>{let ch=(fold(a.n)[0]||'#').toUpperCase();return /[A-Z]/.test(ch)?ch:'#'};

const az=(a,b)=>{const x=first(a),y=first(b);return x===y?collator.compare(a.n,b.n):x==='#'?1:y==='#'?-1:x<y?-1:1};

// A translated category can hide its historic storage key. Only colliding
// custom names need a numeric key. Existing string assignments keep their meaning.
const categoryKeys=device?categories:demo.groups;
const customKey=(name,i)=>categoryKeys.includes(name)?i:name;
function catalog(raw=currentRaw){
 currentRaw=raw;
 // Keep assignments from older versions independent of the display language.
 groupKeys=categoryKeys.concat(state.folders.map(customKey));
 const names=device?categories.map((name,i)=>lang==='cs'?name:englishCategories[i]):(lang==='cs'?demo.groupsCs:demo.groups);
 groups=names.concat(state.folders);
 placed=raw.map(a=>{
   const base=device?(a.cat>=0&&a.cat<9?a.cat:9):a.g, custom=groupKeys.indexOf(state.assigned[a.id]);
   const g=custom<0?base:custom,words=fold([a.n,a.alt,groups[g],a.p].join(' '));
   return {...a,g,words}
 });
 byId=new Map(placed.map(a=>[a.id,a]));apps=placed.slice().sort(az);dirty=true;
}
function starFirst(){const g=new Set(),firsts=placed.filter(a=>{if(g.has(a.g))return false;g.add(a.g);return true});return Array.from(new Set([...favs().map(get),...firsts,...placed]))}
function showToast(text,name=''){
 const n=$('snack');
 n.textContent=text;
 if(name){
  const label=document.createElement('bdi');label.textContent=name;
  n.prepend(label,' · ')
 }
 n.hidden=false;clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>n.hidden=true,persist?1700:4000)
}
const pic=(a,css='')=>'<img loading="lazy" data-pic="'+a.id+'" alt="" class="pic '+css+'" draggable="false">';
function hydrate(node){node.querySelectorAll('img[data-pic]').forEach(i=>i.src=get(i.dataset.pic).img)}
function btn(action,inner,cl='',label='',extra=''){return '<button type="button" class="'+cl+'" data-act="'+action+'" '+(label?'aria-label="'+esc(label)+'" title="'+esc(label)+'" ':'')+extra+'>'+inner+'</button>'}
const ib=(a,i,label,cls='iconBtn')=>btn(a,icon(i),cls,label);
const search=(placeholder=tr("Hledat aplikaci","Search apps"))=>'<div class="search">'+icon('search',20)+tr("<input id=\"query\" type=\"search\" inputmode=\"search\" aria-label=\"Hledat aplikaci\" placeholder=\"","<input id=\"query\" type=\"search\" inputmode=\"search\" aria-label=\"Search apps\" placeholder=\"")+placeholder+'" autocomplete="off" spellcheck="false" value="'+esc(q)+tr("\"><button class=\"clear\" type=\"button\" data-act=\"clear\" aria-label=\"Vymazat hledání\" ","\"><button class=\"clear\" type=\"button\" data-act=\"clear\" aria-label=\"Clear search\" ")+(q?'':'hidden')+'>'+icon('close',18)+'</button></div>';
const star=a=>fav(a)?tr("<span aria-label=\"Oblíbená aplikace\" class=\"star on\">","<span aria-label=\"Favorite app\" class=\"star on\">")+icon('star',18,true)+'</span>':'';
const count=n=>'<span class="count">'+n+'</span>';
const header=(txt,end='',note='')=>'<div class="topline"><div class="headline">'+note+'<h2>'+txt+'</h2></div>'+end+'</div>';
const heading=(txt,end='',cls='')=>'<div class="section '+cls+'"><h3>'+txt+'</h3>'+end+'</div>';

function row(a){
 const sub=layoutTheme()===3||q?groups[a.g]:'';
 return '<div class="row" data-app="'+a.id+'">'+btn('open:'+a.id,pic(a)+'<span class="apptext"><b>'+esc(a.n)+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</span>','open',a.n)+star(a)+'</div>'
}
function tiles(a,letter=''){return '<div class="tile" data-app="'+a.id+'"'+(letter?' data-letter="'+letter+'"':'')+'>'+btn('open:'+a.id,pic(a)+'<span>'+esc(a.n)+'</span>','tileBody',a.n)+(fav(a)?'<i>'+icon('star',11,true)+'</i>':'')+'</div>'}
let expanded=false;
function favoritesPanel(grid){
 const cols=grid?4:5,ids=favs(),hasMore=ids.length>cols;
 if(!hasMore)expanded=false;
 const more=hasMore?btn('expand',expanded?tr("Sbalit ","Collapse ")+icon('up',17):tr("Všechny ","Show all ")+icon('down',17),'goFav','','aria-expanded="'+expanded+'" aria-controls="rollClip"'):'';
 const appButtons=ids.map(id=>get(id)).map(a=>btn('open:'+a.id,pic(a)+'<span>'+esc(a.n)+'</span>','pin',a.n,'data-id="'+a.id+'" aria-haspopup="dialog"')).join('');
 const panel=ids.length?'<div id="rollClip"><div class="pins rollGrid" id="rollGrid" style="--columns:'+cols+'" data-cols="'+cols+'">'+appButtons+'</div></div>':tr("<p class=\"emptyFav\">Podrž ikonu aplikace a vyber Přidat do oblíbených.</p>","<p class=\"emptyFav\">Touch and hold an app icon, then select Add to Favorites.</p>");
 return '<section class="favPanel '+(grid?'banner':'topstars')+tr("\" aria-label=\"Oblíbené aplikace\">","\" aria-label=\"Favorite apps\">")+heading(tr("Oblíbené","Favorites"),more)+panel+'</section>'
}
function sizePanel(animate=false){
 const clip=$('rollClip'),grid=$('rollGrid');if(!clip||!grid)return;
 const pins=Array.from(grid.children),cols=Number(grid.dataset.cols),button=feed.querySelector('.goFav');
 if(!pins.length)return;
 if(button){
  button.setAttribute('aria-expanded',String(expanded));
  button.innerHTML=expanded?tr("Sbalit ","Collapse ")+icon('up',17):tr("Všechny ","Show all ")+icon('down',17)
 }
 pins.forEach((b,i)=>{const off=!expanded&&i>=cols;b.tabIndex=off?-1:0;b.setAttribute('aria-hidden',String(off))});
 const h=expanded?grid.scrollHeight:pins[0].offsetTop+pins[0].offsetHeight;
 clip.classList.toggle('sliding',animate);clip.style.height=h+'px';
}
function expandFavorites(){
 expanded=!expanded;sizePanel(true)
}
window.addEventListener('resize',()=>{if(!press)sizePanel()});
function toggle(id){
 const app=get(id);if(!app)return;
 const removing=fav(app);
 state.stars=removing?state.stars.filter(x=>x!==id):[...favs(),id];
 dirty=true;save();body(true);
 if(persist)showToast(removing?tr("Odebráno z oblíbených","Removed from Favorites"):tr("Přidáno do oblíbených","Added to Favorites"),app.n)
}
function alphabetical(arr){
 let c='';return arr.map((a,i)=>{const x=first(a),newGroup=c!==x;c=x;return (newGroup?'<div class="groupmark" data-letter="'+x+'">'+x+'</div>':'')+row(a,i)}).join('')
}
// Both the list and the four-column grid expose one anchor per initial.
// Interpolate in *measured scroll coordinates*, not in item counts: a long
// section or a taller theme gets the right amount of travel between letters.
let railDrag=null,railFrame=0,railGoal=0,railLast=0,railCurrent=null,railFlash=0;
function resetRail(){
 if(railFrame)cancelAnimationFrame(railFrame);
 railFrame=0;railDrag=null;railCurrent=null;
 clearTimeout(letterTimer);clearTimeout(railFlash);$('letter').hidden=true
}
function railMetrics(){
 const keys=[...abc.children],marks=[...feed.querySelectorAll('[data-letter]')];
 if(!keys.length||keys.length!==marks.length||!abc.clientHeight)return null;
 const edge=feed.getBoundingClientRect().top,top=feed.scrollTop;
 const pad=v===5?7:0,rect=abc.getBoundingClientRect();
 const points=marks.map((el,i)=>{
  const box=keys[i].getBoundingClientRect();
  return {el,key:keys[i],letter:el.dataset.letter,y:box.top+box.height/2,offset:top+el.getBoundingClientRect().top-edge-pad}
 });
 // Keep even the last initial reachable at the top. Only add the missing
 // space below the final row, leaving normal grid column counts unchanged.
 const tail=feed.querySelector('.railTail');
 if(tail){
  const end=top+tail.getBoundingClientRect().top-edge+parseFloat(getComputedStyle(feed).paddingBottom);
  const height=Math.max(0,Math.ceil(feed.clientHeight+points[points.length-1].offset-end));
  if(tail.offsetHeight!==height)tail.style.height=height+'px'
 }
 return {points,top:rect.top,bottom:rect.bottom}
}
function railLabel(point,stay){
 if(!point)return;
 if(railCurrent!==point.key){
  if(railCurrent)railCurrent.removeAttribute('aria-current');
  railCurrent=point.key;railCurrent.setAttribute('aria-current','true')
 }
 const badge=$('letter');
 if(badge.textContent!==point.letter)badge.textContent=point.letter;
 badge.hidden=false;clearTimeout(letterTimer);
 if(!stay)letterTimer=setTimeout(()=>{
  badge.hidden=true;if(railCurrent)railCurrent.removeAttribute('aria-current');railCurrent=null
 },520)
}
function jump(l,preview=true){
 const m=railMetrics(),point=m?.points.find(p=>p.letter===l);
 if(!point)return;
 cancelAnimationFrame(railFrame);railFrame=0;
 feed.scrollTop=point.offset;
 if(preview)railLabel(point,false);
 if(v===5){
  const old=feed.querySelector('.railHit');
  if(old)old.classList.remove('railHit');
  clearTimeout(railFlash);point.el.classList.add('railHit');
  railFlash=setTimeout(()=>point.el.classList.remove('railHit'),760)
 }
}
function railAt(layout,y){
 const a=layout.points;
 if(y<=a[0].y){
  const part=clamp((y-layout.top)/Math.max(1,a[0].y-layout.top),0,1);
  return {point:a[0],offset:a[0].offset*part}
 }
 for(let i=1;i<a.length;i++){
  const p=a[i-1],q=a[i];if(y>q.y)continue;
  const u=clamp((y-p.y)/Math.max(1,q.y-p.y),0,1);
  return {point:u<.5?p:q,offset:p.offset+(q.offset-p.offset)*u}
 }
 const last=a[a.length-1];return {point:last,offset:last.offset}
}
function scrollRailFrame(time){
 railFrame=0;
 const dt=clamp(time-railLast,1,55),delta=railGoal-feed.scrollTop;
 railLast=time;
 // A short time-based filter fills the gaps between input samples without
 // introducing snaps at letter boundaries or a fling when the finger lifts.
 if(Math.abs(delta)<1.4||motionReduced()){feed.scrollTop=railGoal;return}
 const step=delta*(1-Math.exp(-dt/31));
 feed.scrollTop+=Math.sign(delta)*Math.max(1,Math.abs(step));
 railFrame=requestAnimationFrame(scrollRailFrame)
}
function trackRail(y){
 const r=railDrag,ref=railAt(r.layout,y);
 r.point=ref.point;railLabel(ref.point,true);
 railGoal=clamp(ref.offset,0,Math.max(0,feed.scrollHeight-feed.clientHeight));
 if(!railFrame){
  railLast=performance.now()-8;
  railFrame=requestAnimationFrame(scrollRailFrame)
 }
}
function endRail(e,cancel=false){
 const r=railDrag;if(!r||e&&e.pointerId!==r.pid)return;
 if(cancel){
  cancelAnimationFrame(railFrame);railFrame=0;
  $('letter').hidden=true;if(railCurrent)railCurrent.removeAttribute('aria-current');railCurrent=null
 }else if(r.sliding){
  if(e&&e.clientY!==r.y)trackRail(e.clientY);
  railLabel(r.point,false)
 }else jump(r.point.letter);
 railDrag=null;abc.classList.remove('scrubbing');
 if(abc.hasPointerCapture(r.pid))abc.releasePointerCapture(r.pid);
 holdCatalog(190)
}
abc.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary||railDrag||modal||!popup.hidden)return;
 const m=railMetrics();if(!m)return;
 e.preventDefault();cancelAnimationFrame(railFrame);railFrame=0;
 const point=m.points.find(p=>p.key===e.target.closest('.abcKey'))||railAt(m,e.clientY).point;
 railDrag={pid:e.pointerId,layout:m,y0:e.clientY,y:e.clientY,point,sliding:false};
 abc.setPointerCapture(e.pointerId);abc.classList.add('scrubbing');railLabel(point,true)
});
abc.addEventListener('pointermove',e=>{
 const r=railDrag;if(!r||e.pointerId!==r.pid)return;
 if(!r.sliding&&Math.abs(e.clientY-r.y0)<3)return;
 r.sliding=true;r.y=e.clientY;trackRail(r.y)
});
abc.addEventListener('pointerup',e=>endRail(e));
abc.addEventListener('pointercancel',e=>endRail(e,true));
abc.addEventListener('lostpointercapture',e=>{if(e.target===abc)endRail(e,true)});
abc.addEventListener('click',e=>{if(e.detail){e.preventDefault();e.stopPropagation()}},true);
window.addEventListener('blur',()=>endRail(null,true));
window.addEventListener('resize',()=>{endRail(null,true);if(abc.childElementCount)railMetrics()});
feed.addEventListener('pointerdown',()=>{cancelAnimationFrame(railFrame);railFrame=0},{passive:true});
feed.addEventListener('wheel',()=>{cancelAnimationFrame(railFrame);railFrame=0},{passive:true});
function modalShow(name,inside,type='options'){
 if($('shade').hidden)prevFocus=document.activeElement;
 for(const n of [head,foot,$('bodypane')])n.inert=true;
 modal=type; $('shade').hidden=false;
 sheet.innerHTML='<div class="sheetbar"><h3 id="modalName">'+name+'</h3>'+ib('close','close',tr("Zavřít","Close"))+'</div>'+inside;
 hydrate(sheet);sheet.scrollTop=0;sheet.focus({preventScroll:true});$('snack').hidden=true
}
function hideSheet(){
 $('shade').classList.remove('launching');
 if(editor)finishPaint(false);
 for(const n of [head,foot,$('bodypane')])n.inert=false;
 modal=null;queueCatalog();$('shade').hidden=true;sheet.textContent='';if(prevFocus&&prevFocus.isConnected)prevFocus.focus({preventScroll:true});prevFocus=null
}

function current(){
 let arr=apps;
 if(group>=0)arr=arr.filter(a=>a.g===group);
 if(fold(q)){const terms=fold(q).split(/\s+/);arr=arr.filter(a=>terms.every(t=>a.words.includes(t)))}
 if(state.desc)arr=arr.slice().reverse();
 return arr
}
function widgetMark(m){return btn('simulate:'+m,icon(m,27),'wmark '+m,tr("Otevřít ","Open ")+modes[m])}
function widgetRow(){return '<div class="wtrio">'+Object.keys(modes).map(widgetMark).join('')+'</div>'}
function themeSwitch(){
 const presets=themes.slice(0,4).map((t,i)=>btn('theme:'+i,'<span class="paint p'+i+'"><i></i><i></i><i></i></span>'+t+(state.theme===i?icon('tick',16):''),'themeChoice'+(state.theme===i?' picked':''),t,'aria-pressed="'+(state.theme===i)+'"')).join('');
 const dots=Object.keys(sections).map(k=>{const c=selectedColor(readBackground(k));return c?'<i style="background:'+c+'"></i>':''}).join('');
 return presets+btn('theme:4',icon('palette',22)+tr("<b>Vlastní</b><span class=\"currentPaint\">","<b>Custom</b><span class=\"currentPaint\">")+dots+'</span>'+(state.theme===4?icon('tick',16):'')+icon('chev',16),'themeChoice customChoice'+(state.theme===4?' picked':''),tr("Vlastní vzhled a pozadí sekcí","Custom theme and section backgrounds"),'aria-pressed="'+(state.theme===4)+'"')
}
// Per-section backgrounds are independent of the four layout themes.

function layoutTheme(){return editor?editor.base:state.theme===4?(state.customBase||0):state.theme}
const activeSection=()=>state.mode;
const defaultCustom={honey:'#17253C',list:'#DAEBFF',grid:'#E7DEFF'};
const swatches=['#182639','#344B5C','#D0EDDC','#D6EBFF','#E2D6FF','#FFDCD4','#FFEAB5'];
const validHex=value=>typeof value==='string'&&/^#[a-f0-9]{6}$/i.test(value);
const hex=values=>'#'+values.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('').toUpperCase();
const rgb=color=>[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
function blend(a,b,f){
 const end=rgb(b);return hex(rgb(a).map((x,i)=>x+(end[i]-x)*f))
}
function light(color){
 const c=rgb(color).map(x=>x/255).map(x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4));
 return c[0]*.2126+c[1]*.7152+c[2]*.0722
}
function customPalette(bg){
 const level=light(bg),dark=level<.1791288,edge=dark?'#FFFFFF':'#000000';
 const base=dark?'#000000':'#FFFFFF';
 const wash=level<.08||level>.42?blend(bg,edge,.085):blend(bg,base,.16);
 const panel=blend(bg,base,.32);
 const dim=blend(wash,base,.29);
 const limit=dark?Math.max(...[bg,wash,panel,dim].map(light)):Math.min(...[bg,wash,panel,dim].map(light));
 function readable(color,ratio=4.5){
  const meets=c=>{const y=light(c);return dark?(y+.05)/(limit+.05)>=ratio:(limit+.05)/(y+.05)>=ratio};
  if(meets(color))return color;
  for(let i=1;i<=20;i++){const c=blend(color,edge,i/20);if(meets(c))return c}
  return edge
 }
 const accents=dark?['#BCF574','#8FD7FF','#FFB698','#8BE8BF']:['#2458DF','#2D59AB','#A64026','#006953'];
 if(!layoutTheme())accents[0]=dark?(v===11?'#BCF574':v===5?'#CBB8FF':'#9ACDFF'):(v===11?'#356B08':v===5?'#6233C6':'#2458DF');
 const accent=readable(accents[layoutTheme()]),ink=readable(dark?'#F5F7FF':'#141B2D',7);
 return {bg,ink,muted:readable(blend(bg,edge,.62)),accent,on:light(accent)<.1791288?'#FFFFFF':'#000000',
   panel,wash,dim,line:blend(bg,edge,.19),gold:readable(dark?'#FFD16D':'#915207'),ring:blend(bg,accent,.54)}
}
const variables=['bg','ink','muted','accent','on','panel','wash','dim','line','gold','ring'];
let editor=null;
function readBackground(key){
 const item=state.backgrounds&&state.backgrounds[key]||{};
 return {mode:['black','white','color'].includes(item.mode)?item.mode:'theme',
  color:validHex(item.color)?item.color.toUpperCase():defaultCustom[key]}
}
function selectedColor(item){
 return item.mode==='color'?item.color:item.mode==='black'?'#000000':item.mode==='white'?'#FFFFFF':null
}
function syncBackground(){
 const key=activeSection(),node=$('screen'),choice=editor?editor.draft[key]:readBackground(key);
 let color=(editor||state.theme===4)?selectedColor(choice):null;node.dataset.section=key;
 if(color){
  node.dataset.background=choice.mode;
  const palette=customPalette(color);
  for(const name of variables)node.style.setProperty('--'+name,palette[name])
 }else{
  delete node.dataset.background;
  for(const name of variables)node.style.removeProperty('--'+name);
  color=getComputedStyle(node).getPropertyValue('--bg').trim()
 }
 document.querySelector('meta[name=theme-color]').content=color;
 if(device&&Phone.setBars)Phone.setBars(light(color)<.1791288,color)
}
function toHSV(color,lastHue=0){
 const [r,g,b]=rgb(color).map(x=>x/255),v=Math.max(r,g,b),d=v-Math.min(r,g,b);
 const h=!d?lastHue:((v===r?(g-b)/d:v===g?(b-r)/d+2:(r-g)/d+4)*60+360)%360;
 return [h,v?d/v:0,v]
}
function fromHSV(h,s,v){
 const part=n=>{const k=(n+h/60)%6;return 255*v*(1-s*Math.max(0,Math.min(k,4-k,1)))};
 return hex([part(5),part(3),part(1)])
}
function editBackgrounds(){
 if(editor)return;
 const draft={};for(const key of Object.keys(sections))draft[key]=readBackground(key);
 editor={draft,base:state.customBase===null?layoutTheme():state.customBase,key:activeSection(),original:{mode:state.mode,q,tab,group,searching,y:feed.scrollTop}};
 $('shade').classList.add('editingColors');
 sheet.classList.toggle('nightEditor',light(getComputedStyle($('screen')).getPropertyValue('--bg').trim())<.1791288);
 modalShow(tr("Vlastní vzhled","Custom theme"),
  tr("<label class=\"baseLayout\">Základní vzhled<select id=\"baseLayout\" aria-label=\"Základní vzhled\">","<label class=\"baseLayout\">Base theme<select id=\"baseLayout\" aria-label=\"Base theme\">")+themes.slice(0,4).map((t,i)=>'<option value="'+i+'" '+(editor.base===i?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'+
  tr("<div class=\"sectionKeys\" role=\"group\" aria-label=\"Sekce\">","<div class=\"sectionKeys\" role=\"group\" aria-label=\"Sections\">")+Object.keys(sections).map(k=>
   btn('paintSection:'+k,icon(k==='fav'?'star':k,20)+'<span>'+sections[k]+'</span><i></i>','sectionKey',sections[k])).join('')+'</div>'+
  tr("<div class=\"paintModes\" role=\"group\" aria-label=\"Režim pozadí\">","<div class=\"paintModes\" role=\"group\" aria-label=\"Background mode\">")+['black','white','color'].map((m,i)=>
   btn('paintMode:'+m,'<i class="sample '+m+'"></i>'+[tr("Černá","Black"),tr("Bílá","White"),tr("Barva","Color")][i],'paintMode')).join('')+'</div>'+
  '<div id="customPaint" hidden>'+
   tr("<div id=\"svArea\" tabindex=\"0\" role=\"group\" aria-label=\"Sytost a jas, uprav šipkami nebo tažením\"><i></i></div>","<div id=\"svArea\" tabindex=\"0\" role=\"group\" aria-label=\"Saturation and brightness. Drag or use the arrow keys to adjust.\"><i></i></div>")+
   tr("<div class=\"hueLine\"><input id=\"hue\" type=\"range\" min=\"0\" max=\"360\" step=\"1\" aria-label=\"Odstín\"></div>","<div class=\"hueLine\"><input id=\"hue\" type=\"range\" min=\"0\" max=\"360\" step=\"1\" aria-label=\"Hue\"></div>")+
   '<div class="swatchLine"><div class="swatches">'+swatches.map((c,i)=>btn('swatch:'+i,'<i style="background:'+c+'"></i>','swatch',[tr("Noční modř","Midnight blue"),tr("Břidlice","Slate"),tr("Máta","Mint"),tr("Nebe","Sky blue"),tr("Šeřík","Lilac"),tr("Broskev","Peach"),tr("Vanilka","Vanilla")][i])).join('')+'</div>'+
    tr("<label class=\"hexBox\"><i id=\"chosen\"></i><input id=\"hexValue\" aria-label=\"Barva v zápisu HEX\" autocomplete=\"off\" spellcheck=\"false\" maxlength=\"7\" autocapitalize=\"characters\" enterkeyhint=\"done\"></label></div>","<label class=\"hexBox\"><i id=\"chosen\"></i><input id=\"hexValue\" aria-label=\"Hex color code\" autocomplete=\"off\" spellcheck=\"false\" maxlength=\"7\" autocapitalize=\"characters\" enterkeyhint=\"done\"></label></div>")+
   tr("<div id=\"hexError\" role=\"alert\" hidden>Zadej šest číslic nebo písmen A–F, třeba #85C8FF.</div></div>","<div id=\"hexError\" role=\"alert\" hidden>Enter six characters using 0–9 and A–F, such as #85C8FF.</div></div>")+
  '<div class="paintActions">'+btn('paintMode:theme',icon('reset',16)+tr(" Podle vzhledu"," Use theme"),'themeReset',tr("Vrátit pozadí této sekce podle vzhledu","Restore this section’s default theme background"))+
  btn('applyPaint',tr("Použít","Apply"),'primary')+'</div>','colors');
 $('baseLayout').onchange=e=>{editor.base=Number(e.target.value);render()};
 bindPicker();selectSection(editor.key)
}
function selectSection(key){
 if(!editor||!sections[key])return;
 editor.key=key;
 clearFilters();
 state.mode=key;
 render();updatePaintControls()
}
function updatePaintControls(){
 const item=editor.draft[editor.key];
 for(const b of sheet.querySelectorAll('.sectionKey')){
  const k=b.dataset.act.split(':')[1], sample=selectedColor(editor.draft[k]);
  b.setAttribute('aria-pressed',String(k===editor.key));b.querySelector('i').hidden=!sample;
  if(sample)b.querySelector('i').style.background=sample
 }
 for(const b of sheet.querySelectorAll('.paintMode,.themeReset'))b.setAttribute('aria-pressed',String(b.dataset.act==='paintMode:'+item.mode));
 $('customPaint').hidden=item.mode!=='color';
 setHexValid(true);editor.hsv=toHSV(item.color);updatePicker();syncBackground()
}
function setHexValid(ok){
 $('hexValue').setAttribute('aria-invalid',String(!ok));
 $('hexError').hidden=ok;sheet.querySelector('[data-act=applyPaint]').disabled=!ok
}
function updatePicker(typing=false){
 const [h,s,v]=editor.hsv,color=editor.draft[editor.key].color;
 const field=$('svArea'),cursor=field.firstElementChild;
 field.style.backgroundColor='hsl('+h+',100%,50%)';
 cursor.style.left=s*100+'%';cursor.style.top=(1-v)*100+'%';cursor.style.background=color;
 field.setAttribute('aria-label',tr("Sytost ","Saturation ")+Math.round(s*100)+tr(" %, jas "," %, brightness ")+Math.round(v*100)+tr(" %. Uprav šipkami nebo tažením."," %. Drag or use the arrow keys to adjust."));
 $('hue').style.setProperty('--hue','hsl('+h+',100%,50%)');$('hue').value=Math.round(h);$('chosen').style.background=color;
 if(!typing)$('hexValue').value=color;
 for(const b of sheet.querySelectorAll('.swatch'))b.setAttribute('aria-pressed',String(swatches[+b.dataset.act.split(':')[1]]===color));
 const sample=sheet.querySelector('.sectionKey[aria-pressed=true] i');
 if(sample&&!sample.hidden)sample.style.background=selectedColor(editor.draft[editor.key]);
}
function changeColor(color,typing=false,asHSV=false){
 if(!editor||!validHex(color))return;
 editor.draft[editor.key].color=color.toUpperCase();
 if(!asHSV)editor.hsv=toHSV(color,editor.hsv[0]);
 setHexValid(true);updatePicker(typing);syncBackground()
}
function bindPicker(){
 const box=$('svArea'),field=$('hexValue');
 function useHSV(h,s,v){editor.hsv=[h,clamp(s,0,1),clamp(v,0,1)];changeColor(fromHSV(...editor.hsv),false,true)}
 const point=e=>{const r=box.getBoundingClientRect();useHSV(editor.hsv[0],(e.clientX-r.left)/r.width,1-(e.clientY-r.top)/r.height)};
 box.onpointerdown=e=>{if(e.isPrimary&&e.button===0){box.setPointerCapture(e.pointerId);point(e)}};
 box.onpointermove=e=>{if(box.hasPointerCapture(e.pointerId))point(e)};
 box.onkeydown=e=>{
  const step=e.shiftKey ? .1 : .01,[h,s,v]=editor.hsv;
  const delta={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,step],ArrowDown:[0,-step]}[e.key];
  if(delta){e.preventDefault();useHSV(h,s+delta[0],v+delta[1])}
 };
 $('hue').oninput=e=>useHSV(+e.target.value,editor.hsv[1],editor.hsv[2]);
 field.onfocus=()=>field.select();
 field.oninput=()=>{
  const text=field.value.trim().replace(/^#/,'');
  if(/^[0-9a-f]{6}$/i.test(text))changeColor('#'+text,true);
  else setHexValid(false)
 };
 field.onblur=()=>{if(editor&&field.getAttribute('aria-invalid')!=='true')field.value=editor.draft[editor.key].color};
 field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();field.blur()}}
}
function finishPaint(commit){
 const {draft,original,base}=editor;
 editor=null;$('shade').classList.remove('editingColors');sheet.classList.remove('nightEditor');
 state.mode=original.mode;tab=original.tab;group=original.group;q=original.q;searching=original.searching;
 if(commit){state.backgrounds=draft;state.customBase=base;state.theme=4;save()}
 render();feed.scrollTop=original.y
}

function appearance(){
 v={honey:11,list:1,grid:5}[state.mode];
 document.body.className='v'+v+' t'+layoutTheme()+' device'+(device?'':' preview');
 syncBackground();

}
function render(keep=false){
 appearance();
 const h=v===11, title=group>=0?esc(groups[group]):h?tr("Plástve","Honeycomb"):tr("Aplikace","Apps");
 let actions=(h&&!searching?ib('search','search',tr("Hledat aplikaci","Search apps")):'')+ib('folders','folder',tr("Složky","Folders"))+ib('widgets','widgets',tr("Widgety na plochu","Home screen widgets"))+ib('settings','sliders',tr("Vzhled a nastavení","Appearance and settings"));
 if(group>=0)actions=ib('back','close',tr("Zpět na aplikace","Back to apps"))+ib('settings','sliders',tr("Vzhled a nastavení","Appearance and settings"));
 head.innerHTML=header(title,actions)+(!h||searching||group>=0?search(tr("Hledat aplikace a složky","Search apps and folders")):'');
 if(h&&group<0&&!searching)head.insertAdjacentHTML('beforeend',sortBar());
 foot.innerHTML=tr("<nav class=\"tabs\" aria-label=\"Zobrazení\">","<nav class=\"tabs\" aria-label=\"Views\">")+Object.keys(modes).map(m=>{
  const sel=state.mode===m;
  return btn('mode:'+m,icon(m,22)+'<span>'+modes[m]+'</span>','navbutton'+(sel?' sel':''),'','aria-pressed="'+sel+'"')
 }).join('')+'</nav>';
 if($('query'))$('query').addEventListener('input',e=>{q=e.target.value;head.querySelector('.clear').hidden=!q;body()});
 body(keep);
}
function body(keep=false){
 resetRail();
 const y=keep?feed.scrollTop:0, home=group<0&&tab==='all'&&!q, comb=v===11&&home&&apps.length;
 area.hidden=!comb;feed.hidden=!!comb;abc.className='';abc.textContent='';$('letter').hidden=true;
 if(comb){
   feed.textContent='';
   if(dirty){if(sceneDispose)sceneDispose();sceneDispose=mountScene(scene);dirty=false}
   else scene.dispatchEvent(new Event('redraw'));
   return
 }
 const arr=current(),grid=v===5, indexed=(v===1||grid)&&home&&arr.length>0;
 let html=home&&apps.length?favoritesPanel(grid):'';
 let label=q?tr("Výsledky","Results"):group>=0?tr("Ve složce","In this folder"):tr("Všechny aplikace","All apps");
 html+=heading(label+count(arr.length),ib('sort','sort',state.desc?tr("Řadit od A do Z","Sort A to Z"):tr("Řadit od Z do A","Sort Z to A")),'results'+(state.desc?' reverse':''));
 if(!arr.length){
  html+='<div class="empty">'+icon(q?'search':'grid',35)+'<b>'+(q?tr("Nic jsem nenašel","No results"):tr("Žádné aplikace","No apps"))+'</b><p>'+(q?tr("Zkus kratší část názvu.","Try a shorter search term."):tr("Tady se zobrazí dostupné aplikace.","Available apps will appear here."))+'</p>'+(q?btn('clear',tr("Vymazat hledání","Clear search"),'primary'):'')+'</div>'
 }else if(grid)html+='<div class="tilegrid">'+arr.map((a,i)=>tiles(a,indexed&&(!i||first(a)!==first(arr[i-1]))?first(a):'')).join('')+'</div>';
 else html+='<div class="rows">'+(indexed?alphabetical(arr):arr.map(row).join(''))+'</div>';
 feed.className=indexed?'indexed':'';feed.innerHTML=html+(indexed?'<div class="railTail" aria-hidden="true"></div>':'');hydrate(feed);sizePanel();
 if(indexed){abc.className='visible';abc.innerHTML=Array.from(new Set(arr.map(first))).map(x=>btn('letter:'+x,x,'abcKey',tr("Písmeno ","Letter ")+x)).join('');railMetrics()}
 feed.scrollTop=y;
}
function folders(id){
 const edit=get(id);
 let content=edit?btn('defaultFolder:'+id,tr("Výchozí zařazení","Use default category")+icon('reset',19),'option')+tr("<form id=\"createFolder\"><input id=\"folderName\" maxlength=\"32\" aria-label=\"Název nové složky\" placeholder=\"Nová složka\" required>","<form id=\"createFolder\"><input id=\"folderName\" maxlength=\"32\" aria-label=\"New folder name\" placeholder=\"New folder\" required>")+btn('newFolder:'+id,icon('plus'),'iconBtn',tr("Vytvořit a zařadit","Create folder and move app"))+'</form>':'';
 content+=groups.map((g,i)=>{
  const items=apps.filter(a=>a.g===i);if(!items.length&&!edit)return '';
  const duplicate=i>=categoryKeys.length&&groups.slice(0,categoryKeys.length).some(n=>fold(n)===fold(g));
  const label=esc(g)+(duplicate?tr(' (vlastní)',' (custom)'):'');
  return btn(edit?'assign:'+id+':'+i:'group:'+i,'<span class="stack">'+items.slice(0,4).map(a=>pic(a)).join('')+'</span><span>'+label+'<small>'+items.length+'</small></span>'+icon(edit&&edit.g===i?'tick':'chev',17),'folderrow')
 }).join('');
 modalShow(edit?tr("Zařadit do složky","Move to folder"):tr("Složky","Folders"),content||tr("<p class=\"meta\">Zatím tu nejsou žádné aplikace.</p>","<p class=\"meta\">There are no apps here yet.</p>"),'folders');
 if(edit)$('createFolder').onsubmit=e=>{e.preventDefault();act('newFolder:'+id)}
}
// 1× matches the original HTML prototype. The middle stop is half speed.
const speeds=[.2,.25,.3,.35,.4,.45,.5,.6,.75,1,1.25,1.5,2];
const originalMs={panel:280,shift:140};

const motionReduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const speedOf=k=>speeds.includes(state[k+'Speed'])?state[k+'Speed']:.5;
const duration=k=>Math.round(originalMs[k]/speedOf(k));
const speedText=k=>String(speedOf(k)).replace('.',lang==='cs'?',':'.')+'×';
function syncMotion(){
 $('screen').style.setProperty('--panel-time',duration('panel')+'ms');
 $('screen').style.setProperty('--shift-time',duration('shift')+'ms')
}
function speedControl(k){
 const speed=speedOf(k),position=speeds.indexOf(speed);
 const samples=starFirst().slice(0,8);
 const cell=(i)=>samples[i]?pic(samples[i]):'<span class="sampleGlyph">'+icon(['honey','folder','star','list'][i%4],17)+'</span>';
 const row=from=>'<span class="demoRow">'+[0,1,2,3].map(i=>cell(i+from)).join('')+'</span>';
 return '<section class="motionGroup"><label class="motionTitle" for="'+k+'Speed">'+motionNames[k]+
  '<output id="'+k+'Value" for="'+k+'Speed">'+speedText(k)+'</output></label>'+
  '<input type="range" class="speedControl" id="'+k+'Speed" min="0" max="'+(speeds.length-1)+'" step="1" value="'+position+'">'+
  tr("<div class=\"speedScale\"><span>Pomaleji</span><b id=\"","<div class=\"speedScale\"><span>Slower</span><b id=\"")+k+tr("Time\"></b><span>Rychleji</span></div>","Time\"></b><span>Faster</span></div>")+
  btn('testMotion:'+k,'<span class="sampleMotion" aria-hidden="true">'+row(0)+(k==='panel'?row(4):'')+'</span><span class="testLabel">'+icon('reset',16)+tr(" Vyzkoušet</span>"," Preview</span>"),'motionDemo '+k+'Demo',tr("Vyzkoušet · ","Preview · ")+motionNames[k])+'</section>'
}
function showSpeed(k){
 const input=$(k+'Speed'),ms=duration(k);
 input.value=speeds.indexOf(speedOf(k));input.style.setProperty('--fill',Number(input.value)/Number(input.max)*100+'%');
 input.setAttribute('aria-valuetext',speedText(k)+', '+ms+' ms');
 $(k+'Value').textContent=speedText(k);$(k+'Time').textContent=ms+' ms'
}
function previewMotion(k){
 const row=sheet.querySelector('.'+k+'Demo');
 if(row)row.classList.toggle('sampleActive')
}
function motionSettings(){
 modalShow(tr("Rychlost animací","Animation speed"),
  '<div class="motionEditor">'+speedControl('panel')+speedControl('shift')+
   '<p class="meta">'+(motionReduced()?tr("V systému máš zapnuté omezení pohybu. Animace jsou nyní vypnuté.","Reduced motion is on in your system settings. Animations are disabled."):tr("Rychlost 1× odpovídá původnímu návrhu. Výchozí je 0,5×.","1× is the original speed. The default is 0.5×."))+'</p>'+
   '<div class="motionButtons">'+btn('resetMotion',icon('reset',17)+tr(" Výchozí"," Reset"),'reset',tr("Obnovit obě rychlosti","Reset both speeds"))+btn('close',tr("Hotovo","Done"),'primary')+'</div></div>','motion');
 for(const k of Object.keys(originalMs)){
  const input=$(k+'Speed');showSpeed(k);
  input.oninput=()=>{state[k+'Speed']=speeds[+input.value];syncMotion();showSpeed(k);save()};
  input.onchange=()=>previewMotion(k)
 }
}
function resetMotion(){
 for(const k of Object.keys(originalMs)){state[k+'Speed']=.5;showSpeed(k)}
 syncMotion();save()
}

glyphs.motion='<path d="M3 16a9 9 0 1 1 18 0v2H3v-2Z"/><path d="m12 14 4-5M6 14h1M8 9l.8.8M12 7v1M17 14h1"/><circle cx="12" cy="14" r="1"/>';
function settings(){
 modalShow(tr("Vzhled a nastavení","Appearance and settings"),'<div class="themeGrid">'+themeSwitch()+'</div><p class="meta">'+descriptions[state.theme]+'</p>'+
 tr("<label class=\"option\"><span>Jazyk</span><select id=\"language\"><option lang=\"en\" value=\"en\">English</option><option lang=\"cs\" value=\"cs\">Čeština</option></select></label>","<label class=\"option\"><span>Language</span><select id=\"language\"><option lang=\"en\" value=\"en\">English</option><option lang=\"cs\" value=\"cs\">Čeština</option></select></label>")+
 btn('motion',icon('motion')+tr("<span>Rychlost animací</span>","<span>Animation speed</span>")+icon('chev',18),'option')+
 btn('widgets',icon('widgets')+tr("<span>Widgety na plochu</span>","<span>Home screen widgets</span>")+icon('chev',18),'option')+
 btn('folders',icon('folder')+tr("<span>Složky</span>","<span>Folders</span>")+icon('chev',18),'option')+
 '<p class="meta">'+(device?tr("Klepnutím spustíš aplikaci. Podržením ikony otevřeš nabídku. V oblíbených ji můžeš rovnou přetáhnout na jiné místo.","Tap an app to open it. Touch and hold its icon to open the menu. In Favorites, you can drag it to a new position."):tr("Podrž ikonu pro přidání nebo odebrání z oblíbených. Pořadí změníš podržením a tažením v rozbaleném pruhu.","Touch and hold an icon to add it to or remove it from Favorites. To reorder apps, expand the bar, then touch and hold an icon and drag it."))+'</p>'+
 (!persist?tr("<p class=\"meta\">Změny se v tomto prostředí neukládají.</p>","<p class=\"meta\">Changes won’t be saved here.</p>"):'')+(!device?btn('restart',tr("Obnovit ukázku","Reset demo"),'reset'):''),'settings');
 const picker=$('language');
 picker.value=lang;
 picker.onchange=()=>{
   lang=state.lang=picker.value;
   setLocale();save();catalog();render();settings();$('language').focus()
 }
}
function widgets(){
 const action=m=>device?btn('pin:'+m,icon('plus',18)+tr(" Přidat"," Add"),'addwidget',tr("Přidat ","Add ")+(modes[m]||tr("všechny režimy","all views"))):'';
 modalShow(tr("Widgety na plochu","Home screen widgets"),'<p class="widgetHelp">'+(device?tr("Vyber widget a potvrď přidání na plochu.","Choose a widget, then confirm that you want to add it to your home screen."):tr("Klepni na symbol. Vyzkoušíš si tak otevření přímo z plochy.","Tap an icon to preview opening a view from your home screen."))+'</p>'+
 tr("<h4>Jeden režim <small>1 × 1</small></h4>","<h4>Single view <small>1 × 1</small></h4>")+Object.keys(modes).map(m=>'<div class="wline">'+widgetMark(m)+'<b>'+modes[m]+'</b>'+action(m)+'</div>').join('')+
 tr("<h4>Tři tlačítka <small>2 × 1</small></h4><div class=\"wline\">","<h4>Three buttons <small>2 × 1</small></h4><div class=\"wline\">")+widgetRow()+action('trio')+'</div><p class="meta">'+(device?tr("Widget najdeš také podržením volného místa na ploše v nabídce Widgety → Rozcestník.","You can also touch and hold an empty spot on your home screen and select Widgets → Rozcestník."):tr("V Androidu můžeš přidat každý widget zvlášť. Pořadí tlačítek je Plástve, Abeceda a Dlaždice.","On Android, you can add each widget separately. The buttons appear in the order Honeycomb, A–Z and Grid."))+'</p>','widgets')
}
function clearFilters(){tab='all';q='';searching=false;group=-1}
window.centerHoney=function(animate=false){
 if(state.mode==='honey'&&!area.hidden)scene.dispatchEvent(new CustomEvent('overview',{detail:animate}))
};
window.openMode=function(m){
 if(!Object.keys(modes).includes(m))return;
 if(press)endPress(null,true);if(!popup.hidden)dismissMenu();
 if(modal)hideSheet();
 const repeat=m==='honey'&&state.mode==='honey'&&!area.hidden&&!searching&&group<0;
 clearFilters();state.mode=m;save();render();
 if(m==='honey')window.centerHoney(repeat);

};
// An immutable catalog snapshot is prepared offscreen. Newer scans supersede
// older ones. Idle notifications, not a repeating timer, drive the final swap.
let currentRaw=[],pendingCatalog=null,catalogTimer=0,quietUntil=0;
const fingers=new Set();
function getCatalog(){
 const raw=device?JSON.parse(Phone.catalog()):demo.apps;
 // Multiple launcher components may use the same label. Only identical IDs
 // refer to the same entry. Keep the latest version in a repeated snapshot.
 return Array.from(new Map(raw.map(a=>[a.id,a])).values())
}
function sameCatalog(a,b){
 return a.length===b.length&&a.every((x,i)=>{
  const y=b[i];
  return x.id===y.id&&x.n===y.n&&x.p===y.p&&x.img===y.img&&x.cat===y.cat&&x.g===y.g&&x.alt===y.alt
 })
}
function holdCatalog(ms=130){quietUntil=performance.now()+ms;queueCatalog()}
function queueCatalog(){
 if(!pendingCatalog?.ready)return;
 clearTimeout(catalogTimer);
 if(fingers.size||press||modal||!popup.hidden||document.hidden)return;
 catalogTimer=setTimeout(commitCatalog,Math.max(0,quietUntil-performance.now())+24)
}
function commitCatalog(){
 const job=pendingCatalog;
 if(!job?.ready)return;
 if(fingers.size||press||modal||!popup.hidden||document.hidden||performance.now()<quietUntil){queueCatalog();return}
 pendingCatalog=null;
 const nextImages=new Set(job.items.map(a=>a.img));
 for(const key of chromaCache.keys())if(!nextImages.has(key))chromaCache.delete(key);
 catalog(job.items);
 if(sceneDispose){sceneDispose();sceneDispose=null;scene.textContent=''}
 if(group>=groups.length){clearFilters();render(true)}
 else body(true); // keep search focus, scroll position and current view
 if(job.notice)showToast(job.notice)
}
window.refreshApps=function(notice){
 const items=getCatalog();
 if(pendingCatalog&&sameCatalog(items,pendingCatalog.items))return;
 if(sameCatalog(items,currentRaw)){pendingCatalog=null;clearTimeout(catalogTimer);return}
 const job=pendingCatalog={items,ready:false,notice:typeof notice==='string'?notice:''};
 const ready=()=>{if(pendingCatalog===job){job.ready=true;queueCatalog()}};
 if(state.mode==='honey'||chromaCache.size)inspectColors(items).then(ready,ready);
 else ready()
};
function applyAssignment(){
 if(modal)hideSheet();
 catalog(currentRaw);body(true);queueCatalog()
}
document.addEventListener('pointerdown',e=>fingers.add(e.pointerId),true);
for(const type of ['pointerup','pointercancel'])document.addEventListener(type,e=>{
 fingers.delete(e.pointerId);holdCatalog(180)
},true);
feed.addEventListener('scroll',()=>holdCatalog(),{passive:true});
window.addEventListener('blur',()=>{fingers.clear();holdCatalog()});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)fingers.clear();
 else queueCatalog()
});

window.goBack=function(){
 if(press){endPress(null,true);return true}
 if(!popup.hidden){dismissMenu(true);return true}
 if(modal==='motion'){settings();return true}
 if(modal){hideSheet();return true}
 if(q||searching){q='';searching=false;render();return true}
 if(group>=0){clearFilters();render();return true}
 if(expanded&&$('rollGrid')){expandFavorites();return true}
 return false
};
function launch(id){
 const a=get(id);if(!a)return;
 if(!device){
  $('shade').classList.add('launching');
  const label=state.mode==='honey'?tr('Zpět do Pláství','Back to Honeycomb'):tr('Zpět na aplikace','Back to apps');
  modalShow(tr('Ukázka spuštění','Launch preview'),'<div class="launchPreview">'+pic(a)+'<h3>'+esc(a.n)+'</h3><p>'+tr('V telefonu by se teď otevřela tato aplikace.','On your phone this app would now open.')+'</p>'+btn('close',icon('arrow',18)+label,'launchBack')+'</div>','launch');
  return
 }
 if(!Phone.launch(id))showToast(tr("Aplikaci nelze otevřít.","Can’t open this app."))
}
function act(action){
 const [kind,p,t]=action.split(':'),id=Number(p);
 switch(kind){
 case 'mode':case 'simulate':window.openMode(p);break;
 case 'honeySort':changeHoneySort(p);break;
 case 'expand':expandFavorites();break;
 case 'back':window.goBack();break;
 case 'paintSection':selectSection(p);break;
 case 'paintMode':if(editor){editor.draft[editor.key].mode=p;updatePaintControls()}break;
 case 'swatch':changeColor(swatches[id]);break;
 case 'applyPaint':if(editor&&!sheet.querySelector('[data-act=applyPaint]').disabled){finishPaint(true);hideSheet();showToast(persist?tr("Pozadí uloženo","Background saved"):tr("Pozadí se nepodařilo uložit","Couldn’t save the background"))}break;
 case 'theme':if(!themes[id])break;if(id===4){editBackgrounds();break}if(editor)hideSheet();state.theme=id;save();render(true);if(modal)hideSheet();break;
 case 'widgets':widgets();break;
 case 'pin':if(device){if(Phone.pin(p)){hideSheet();showToast(tr("Přidání potvrď na ploše.","Confirm on your home screen to add the widget."))}else modalShow(tr("Přidání widgetu","Add a widget"),tr("<p class=\"widgetHelp\">Podrž volné místo na ploše, otevři Widgety a vyhledej Rozcestník. Vyber ","<p class=\"widgetHelp\">Touch and hold an empty spot on your home screen, open Widgets and find Rozcestník. Select ")+(modes[p]||tr("tři tlačítka","Three buttons"))+tr(" a přetáhni widget na plochu.</p>"," and drag the widget to your home screen.</p>"))}break;
 case 'settings':settings();break;
 case 'motion':motionSettings();break;
 case 'testMotion':previewMotion(p);break;
 case 'resetMotion':resetMotion();break;
 case 'close':hideSheet();break;
 case 'folders':folders();break;
 case 'folderFor':folders(id);break;

 case 'group':hideSheet();clearFilters();group=id;render();break;
 case 'assign':state.assigned[id]=groupKeys[+t];save();applyAssignment();break;
 case 'defaultFolder':delete state.assigned[id];save();applyAssignment();break;
 case 'newFolder':{
   const name=$('folderName').value.trim();if(!name){$('folderName').focus();break}
   const old=groups.findIndex(n=>fold(n)===fold(name));
   if(old<0){
    state.assigned[id]=customKey(name,state.folders.length);
    state.folders.push(name)
   }else state.assigned[id]=groupKeys[old];
   save();applyAssignment();break
 }
 case 'search':searching=!searching;if(!searching)q='';render();if(searching)$('query').focus();break;
 case 'clear':q='';if(v===11&&searching){searching=false;render()}else{const field=$('query');field.value='';field.focus();head.querySelector('.clear').hidden=true;body()}break;
 case 'open':case 'launch':launch(id);break;
 case 'favorite':toggle(id);break;
 case 'letter':jump(p);break;
 case 'sort':state.desc=!state.desc;save();body();break;
 case 'restart':if(!device){if(modal)hideSheet();state=prefs();Object.assign(honeyView,{x:0,y:0,z:1,auto:true});Object.assign(wheelView,{x:0,y:0,z:1,auto:true});syncMotion();expanded=false;save();clearFilters();catalog();render()}break;
 }
}
// The menu stays open on release. Moving a held favorite changes the gesture into a drag.
let press=null,menuTarget=null,skip=false;
const popup=$('quickMenu');
function dismissMenu(focus=false){
 if(menuTarget){menuTarget.classList.remove('holding');if(focus&&menuTarget.isConnected)menuTarget.focus({preventScroll:true})}
 menuTarget=null;popup.hidden=true;popup.textContent='';queueCatalog()
}
function showMenu(button){
 const id=+button.dataset.act.split(':')[1],a=get(id);if(!a)return;
 dismissMenu();menuTarget=button;button.classList.add('holding');$('snack').hidden=true;
 const pinned=button.classList.contains('pin');
 const action=fav(a)?tr("Odebrat z oblíbených","Remove from Favorites"):tr("Přidat do oblíbených","Add to Favorites");
 popup.innerHTML='<div id="quickCard" role="dialog" aria-label="'+esc(a.n)+'"><div class="quickTitle">'+pic(a)+'<div><b>'+esc(a.n)+'</b><small>'+esc(groups[a.g])+'</small></div>'+ib('dismiss','close',tr("Zavřít","Close"))+'</div>'+
  btn('favorite:'+id,icon('star',21,fav(a))+'<span>'+action+'</span>','quickAction')+
  btn('folderFor:'+id,icon('folder')+tr("<span>Změnit složku</span>","<span>Change folder</span>"),'quickAction')+
  (pinned?tr("<div class=\"quickHint\">Pro přesun drž ikonu a táhni ji na nové místo.</div>","<div class=\"quickHint\">Touch and hold the icon, then drag it to a new position.</div>"):'')+'</div>';
 hydrate(popup);popup.hidden=false;
 const root=$('screen').getBoundingClientRect(),card=$('quickCard'),r=button.getBoundingClientRect();
 const left=clamp(r.left+r.width/2-root.left-card.offsetWidth/2,10,root.width-card.offsetWidth-10);
 const below=r.bottom-root.top+9,above=r.top-root.top-card.offsetHeight-9;
 const top=clamp(below+card.offsetHeight<root.height-10?below:above,10,root.height-card.offsetHeight-10);
 card.style.left=left+'px';card.style.top=top+'px';
 if(!press)card.querySelector('.quickAction').focus({preventScroll:true})
}
function startDrag(g){
 dismissMenu();g.dragging=true;g.before=favs();g.order=g.before.slice();g.oldExpanded=expanded;
 g.items=Array.from($('rollGrid').children);g.at=g.order.indexOf(g.id);g.ok=true;
 g.button.classList.add('dragSource');$('screen').classList.add('reordering');
 if(!expanded&&g.items.length>Number($('rollGrid').dataset.cols)){expanded=true;sizePanel(true)}
 const ghost=document.createElement('div');ghost.id='movingPin';ghost.innerHTML=pic(get(g.id))+'<span></span>';
 $('screen').appendChild(ghost);hydrate(ghost);g.ghost=ghost;
 function tick(){
  if(press!==g||!g.dragging)return;
  const r=feed.getBoundingClientRect(),step=g.y<r.top+38?-1:g.y>r.bottom-38?1:0;
  if(step&&g.x>=r.left&&g.x<=r.right){feed.scrollTop+=step*6;dragTo(g)}
  g.frame=requestAnimationFrame(tick)
 }
 tick()
}
function dragTo(g){
 const root=$('screen').getBoundingClientRect(),grid=$('rollGrid');
 if(!grid)return;
 const box=grid.getBoundingClientRect(),f=feed.getBoundingClientRect();
 g.ok=g.x>=f.left&&g.x<=f.right&&g.y>=Math.max(f.top-10,box.top-30)&&g.y<=Math.min(f.bottom+10,box.bottom+30);
 g.ghost.style.transform='translate3d('+(g.x-root.left-32)+'px,'+(g.y-root.top-44)+'px,0)';
 g.ghost.classList.toggle('outside',!g.ok);
 const badge=g.ghost.lastElementChild;
 if(!g.ok){badge.textContent='×';return}
 let nearest=null,best=Infinity;
 for(const el of g.items){
  const px=box.left+el.offsetLeft+el.offsetWidth/2,py=box.top+el.offsetTop+el.offsetHeight/2;
  const dist=(g.x-px)**2+(g.y-py)**2;
  if(dist<best){nearest=el;best=dist}
 }
 const i=g.order.indexOf(+nearest.dataset.id);
 if(i!==g.at&&i>=0){
  // Start from the current visual positions even if the previous shift is still running.
  const positions=g.items.map(b=>b.getBoundingClientRect());
  g.order.splice(g.at,1);g.order.splice(i,0,g.id);g.at=i;
  const order=new Map(g.order.map((id,k)=>[id,k]));
  g.items.forEach(b=>{
   if(b.shiftAnimation)b.shiftAnimation.cancel();
   b.style.order=String(order.get(+b.dataset.id))
  });
  const targets=g.items.map(b=>b.getBoundingClientRect());
  if(!motionReduced())g.items.forEach((b,k)=>{
   const dx=positions[k].left-targets[k].left,dy=positions[k].top-targets[k].top;
   if(b!==g.button&&(Math.abs(dx)>.1||Math.abs(dy)>.1)&&b.animate){
    b.shiftAnimation=b.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate(0,0)'}],{duration:duration('shift'),easing:'ease-out'})
   }
  })
 }
 badge.textContent=String(g.at+1)
}
function endPress(e,cancel=false){
 const g=press;if(!g||e&&g.pid!==e.pointerId)return;
 clearTimeout(g.timer);press=null;
 if(g.pin&&g.button.hasPointerCapture(g.pid))g.button.releasePointerCapture(g.pid);
 if(g.dragging){
  cancelAnimationFrame(g.frame);g.ghost.remove();$('screen').classList.remove('reordering');
  if(!cancel&&g.ok){
   state.stars=g.order;dirty=true;save();
   // Only move the held node. Neighboring icons keep animating after the finger lifts.
   const others=g.items.filter(b=>b!==g.button);
   $('rollGrid').insertBefore(g.button,others[g.at]||null);
   g.items.forEach(b=>b.style.removeProperty('order'));
   g.button.classList.remove('dragSource');
   if(persist&&g.at!==g.before.indexOf(g.id))showToast(lang==='cs'?(g.at+1)+'. místo':'Position '+(g.at+1),get(g.id).n)
  }else{expanded=g.oldExpanded;body(true)}
  skip=true
 }else if(g.long){
  skip=true;if(cancel)dismissMenu();else if(!popup.hidden)popup.querySelector('.quickAction').focus({preventScroll:true})
 }
}
// Some WebViews drop the compatibility click immediately after a cancelled
// touch or pinch. Handle a stationary primary tap on release, exactly once.
let directTap=null,handledTouch=false;
document.addEventListener('pointerdown',e=>{
 handledTouch=false;directTap=null;
 if(!e.isPrimary||e.button!==0||modal||!popup.hidden)return;
 const sprite=sceneButton(e);
 if(e.pointerType!=='touch'&&!sprite)return;
 const b=sprite||e.target.closest('.cell,.navbutton,.sortChoice');
 if(!b||b.disabled)return;
 directTap={b,sprite,pid:e.pointerId,x:e.clientX,y:e.clientY}
},true);
document.addEventListener('pointermove',e=>{
 const t=directTap;
 if(t&&e.pointerId===t.pid&&Math.hypot(e.clientX-t.x,e.clientY-t.y)>panSlop)directTap=null
},true);
document.addEventListener('pointercancel',()=>{directTap=null},true);
window.addEventListener('blur',()=>{directTap=null;handledTouch=false});
document.addEventListener('pointerup',e=>{
 const t=directTap;directTap=null;
 if(!t||e.pointerId!==t.pid||e.defaultPrevented||!t.b.isConnected||skip||modal||!popup.hidden)return;
 if(Math.hypot(e.clientX-t.x,e.clientY-t.y)>panSlop||(!t.sprite&&!t.b.contains(e.target)))return;
 handledTouch=true;t.b.click()
});
document.addEventListener('click',e=>{
 if(handledTouch&&e.isTrusted&&e.detail>0){
  handledTouch=false;e.preventDefault();e.stopImmediatePropagation()
 }
},true);
document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary){endPress(null,true);return}
 if(press)endPress(null,true);skip=false;
 if(!popup.hidden){if(!popup.contains(e.target)){dismissMenu();skip=true}return}
 if(e.button!==0||modal)return;
 const b=sceneButton(e)||e.target.closest('[data-act^="open:"]');if(!b)return;
 const pin=b.classList.contains('pin'),g=press={button:b,id:+b.dataset.act.slice(5),pin,pid:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,scroll:feed.scrollTop};
 if(pin)b.setPointerCapture(e.pointerId);
 g.timer=setTimeout(()=>{
  if(press!==g||!b.isConnected)return;
  g.long=true;skip=true;showMenu(b)
 },440)
},true);
document.addEventListener('pointermove',e=>{
 const g=press;if(!g||g.pid!==e.pointerId)return;
 g.x=e.clientX;g.y=e.clientY;const dist=Math.hypot(g.x-g.x0,g.y-g.y0);
 if(g.dragging){dragTo(g);return}
 if(g.long){
  if(g.pin&&dist>7){startDrag(g);dragTo(g)}
  return
 }
 if(g.scrolling||dist>panSlop){
  clearTimeout(g.timer);skip=true;
  if(g.pin){g.scrolling=true;feed.scrollTop=g.scroll+g.y0-g.y}
  else endPress(e)
 }
},true);
document.addEventListener('pointerup',e=>endPress(e),true);
document.addEventListener('pointercancel',e=>endPress(e,true),true);
window.addEventListener('blur',()=>{if(press)endPress(null,true)});
document.addEventListener('contextmenu',e=>{
 const b=sceneButton(e)||e.target.closest('[data-act^="open:"]');if(!b)return;
 e.preventDefault();if(!press&&!modal&&popup.hidden)showMenu(b)
});
document.addEventListener('click',e=>{
 if(skip&&e.detail){skip=false;e.preventDefault();return}
 if(!popup.hidden){
  const b=e.target.closest('[data-act]');if(!b||!popup.contains(b)){dismissMenu();return}
  const action=b.dataset.act;dismissMenu(action==='dismiss');if(action!=='dismiss')act(action);return
 }
 if(e.target===$('shade')){hideSheet();return}
 const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
 act(b.dataset.act)
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(press){endPress(null,true);return}
  if(!popup.hidden){dismissMenu(true);return}
  window.goBack();return
 }
 const b=e.target.closest('[data-act^="open:"]');
 if(b&&(e.key==='ContextMenu'||e.shiftKey&&e.key==='F10')){e.preventDefault();showMenu(b);return}
 if(b&&b.classList.contains('pin')&&e.altKey&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();const ids=favs(),id=+b.dataset.id,i=ids.indexOf(id),j=i+(e.key==='ArrowLeft'?-1:1);
  if(j<0||j>=ids.length)return;ids.splice(i,1);ids.splice(j,0,id);state.stars=ids;dirty=true;save();
  if(j>=Number($('rollGrid').dataset.cols))expanded=true;
  body(true);feed.querySelector('.pin[data-id="'+id+'"]').focus();return
 }
 if(e.key==='Enter'&&e.target===$('query'))e.target.blur()
});
// Read the pixels actually visible inside each circular launcher icon. OKLab
// separates perceived lightness from hue. Transparent corners and white lettering
// should not overpower the color of the icon or the mark on a white tile.
const chromaCache=new Map();
const radians=Math.PI*2;
const linearLight=Float64Array.from({length:256},(_,i)=>{
 const s=i/255;return s<=.04045?s/12.92:Math.pow((s+.055)/1.055,2.4)
});
function dominantColor(data,n){
 const bins=Array.from({length:36},()=>({w:0,a:0,b:0,L:0}));
 let total=0,lightness=0,foreground=0,ink=0,white=0,black=0;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=4*(y*n+x),alpha=data[i+3]/255;
  if(alpha<.25||((x+.5)/n-.5)**2+((y+.5)/n-.5)**2>.224)continue;
  const r=linearLight[data[i]],g=linearLight[data[i+1]],b=linearLight[data[i+2]];
  const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b);
  const m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b);
  const s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  const L=.2104542553*l+.793617785*m-.0040720468*s;
  const A=1.9779984951*l-2.428592205*m+.4505937099*s;
  const B=.0259040371*l+.7827717662*m-.808675766*s;
  const C=Math.hypot(A,B);
  total+=alpha;lightness+=L*alpha;
  if(C<.046){if(L>.86)white+=alpha;if(L<.34)black+=alpha;continue}
  const angle=(Math.atan2(B,A)/radians+1)%1;
  const bin=bins[Math.round(36*angle)%36];
  const w=alpha*Math.min(1,(C-.027)/.105);
  bin.w+=w;bin.a+=A*w;bin.b+=B*w;bin.L+=L*w;
  foreground+=w;ink+=alpha
 }
 if(!total)return {h:-1,L:.5,C:0,tone:.5};
 const tone=lightness/total;
 // Smooth adjacent hue bins so gradients and reds across 0° stay together.
 let best=-1,winning;
 for(let j=0;j<36;j++){
  const sum={w:0,a:0,b:0,L:0};
  for(let k=-3;k<=3;k++){
   const f=[1,.94,.62,.24][Math.abs(k)],b=bins[(j+k+36)%36];
   for(const c of ['w','a','b','L'])sum[c]+=b[c]*f
  }
  if(sum.w>best){best=sum.w;winning=sum}
 }
 const share=best/total;
 if(share<.058||ink/total<.105||foreground/total<.077||(black/total>.62&&share<.24))
  return {h:-1,L:tone,C:0,tone};
 const h=(360+Math.atan2(winning.b,winning.a)*360/radians)%360;
 const C=Math.hypot(winning.a,winning.b)/winning.w;
 return {h,L:winning.L/winning.w,C,tone,share,white:white/total,black:black/total}
}
const readingImages=new Map();
async function inspectColors(entries){
 const canvas=document.createElement('canvas'),n=32;
 canvas.width=canvas.height=n;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 const missing=entries.filter(a=>!chromaCache.has(a.img));
 for(let base=0;base<missing.length;base+=12){
  await Promise.all(missing.slice(base,base+12).map(async a=>{
   if(chromaCache.has(a.img))return;
   if(readingImages.has(a.img))return readingImages.get(a.img);
   const task=(async()=>{
   const img=new Image();
   try{
    await new Promise((ok,fail)=>{img.onload=ok;img.onerror=fail;img.src=a.img});
    ctx.clearRect(0,0,n,n);ctx.drawImage(img,0,0,n,n);
    const pixels=ctx.getImageData(0,0,n,n).data;
    chromaCache.set(a.img,{...dominantColor(pixels,n),wheel:wheelSample(pixels,n)})
   }catch{
    // A missing or unreadable image still keeps its original, tappable slot.
    chromaCache.set(a.img,{h:-1,L:.5,C:0,tone:.5,missing:true})
   }
   })();
   readingImages.set(a.img,task);
   try{await task}finally{readingImages.delete(a.img)}
  }));
  if(base+12<missing.length)await new Promise(r=>setTimeout(r,0))
 }
}
function colorLayout(entries,spots){
 // Each family takes precisely as many adjacent angular slots as it has apps.
 // Neutral icons form a light-to-dark arc along the rim. Saturated colors sit
 // nearer the middle and pale or dark variations sit farther out.
 const families=Array.from({length:24},()=>[]),neutral=[];
 for(const a of entries){
  const c=chromaCache.get(a.img);
  if(!c||c.h<0)neutral.push(a);
  else families[Math.floor(((c.h+360-7.5)%360)/15)].push(a)
 }
 const angle=p=>(Math.atan2(p.x,-p.y)/radians+1.079)%1;
 const order=(a,b)=>angle(a)-angle(b)||a.d-b.d||a.index-b.index;
 const slots=spots.slice(0,entries.length-neutral.length).sort(order);
 const outer=spots.slice(slots.length).sort(order);
 const result=new Array(entries.length),of=a=>chromaCache.get(a.img);
 const stable=(a,b)=>a.id-b.id;
 neutral.sort((a,b)=>(of(b)?.tone??.5)-(of(a)?.tone??.5)||stable(a,b));
 outer.forEach((s,i)=>result[s.index]=neutral[i]);
 let start=0;
 for(const group of families){
  const zone=slots.slice(start,start+group.length).sort((a,b)=>a.d-b.d||order(a,b));
  start+=group.length;
  const intensity=c=>.54*c.share+1.15*c.C-.24*Math.abs(.65-c.tone)-.09*c.white-.12*c.black;
  group.sort((a,b)=>intensity(of(b))-intensity(of(a))||stable(a,b));
  zone.forEach((s,i)=>result[s.index]=group[i])
 }
 return result
}
// HSV wheel. Pixels are read from the same clipped bitmap as the previous
// algorithm, not from labels, package names, category IDs or a preset table.
function wheelSample(data,n){
 const bins=Array.from({length:36},()=>[0,0,0,0,0]);
 let weight=0,luma=0,chroma=0;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=4*(y*n+x),a=data[i+3]/255;
  if(a<.25||((x+.5)/n-.5)**2+((y+.5)/n-.5)**2>.224)continue;
  const r=data[i]/255,g=data[i+1]/255,b=data[i+2]/255;
  const v=Math.max(r,g,b),d=v-Math.min(r,g,b);
  weight+=a;luma+=a*(.2126*r+.7152*g+.0722*b);
  if(d<.045||v<.09)continue;
  const h=((v===r?(g-b)/d:v===g?(b-r)/d+2:(r-g)/d+4)+6)%6;
  const bin=bins[Math.round(h*6)%36],theta=h*Math.PI/3;
  const w=a*d*Math.sqrt(v);
  bin[0]+=w;bin[1]+=w*Math.sin(theta);bin[2]+=w*Math.cos(theta);
  bin[3]+=w*d/v;bin[4]+=w*v;chroma+=a*d
 }
 let peak=[0,0,0,0,0];
 for(let i=0;i<36;i++){
  const sum=[0,0,0,0,0];
  for(let k=-3;k<=3;k++){
   const bin=bins[(i+k+36)%36],f=[1,.94,.58,.2][Math.abs(k)];
   for(let j=0;j<5;j++)sum[j]+=f*bin[j]
  }
  if(sum[0]>peak[0])peak=sum
 }
 const L=weight?luma/weight:.5;
 if(!weight||peak[0]/weight<.026||chroma/weight<.048)return {angle:0,s:0,L};
 // A colored mark on a white tile retains its hue, with reduced radial strength.
 const h=(Math.atan2(peak[1],peak[2])+radians)%radians;
 const purity=peak[3]/peak[0],value=peak[4]/peak[0];
 const coverage=Math.min(1,peak[0]/weight/Math.max(.05,purity*value*Math.sqrt(value)));
 const s=purity*(.32+.68*Math.sqrt(coverage))*(.74+.26*value);
 return {angle:h,s:clamp(s,0,1),L}
}
// The original layouts use a taller ellipse. The wheel has circular shells
// cut from the same hexagonal lattice. Space a partial last shell evenly.
function wheelSlots(n){
 if(!n)return [];
 const r=Math.ceil(Math.sqrt(n))+1,points=[];
 for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
  const x=j+.5*(i%2),y=i*Math.sqrt(3)/2;
  const d2=Math.round(x*x+y*y),angle=(Math.atan2(x,-y)+radians)%radians;
  points.push({x,y,d:Math.sqrt(d2),angle})
 }
 points.sort((a,b)=>a.d-b.d||a.angle-b.angle);
 const outer=points[n-1].d,result=points.filter(p=>p.d<outer);
 const rim=points.filter(p=>p.d===outer),need=n-result.length;
 for(let k=0;k<need;k++)result.push(rim[Math.floor(k*rim.length/need)]);
 return result
}
// Shortest augmenting paths for minimum-cost one-to-one assignment. This
// resolves collisions between icons targeting the same point on the disk.
function minimumAssignment(cost){
 const n=cost.length,u=new Float64Array(n+1),v=new Float64Array(n+1);
 const matched=new Int32Array(n+1),from=new Int32Array(n+1);
 const distance=new Float64Array(n+1),seen=new Uint8Array(n+1);
 for(let i=1;i<=n;i++){
  matched[0]=i;let col=0;distance.fill(Infinity);seen.fill(0);
  do{
   seen[col]=1;
   const row=matched[col],c=cost[row-1];
   let delta=Infinity,next=0;
   for(let j=1;j<=n;j++)if(!seen[j]){
    const d=c[j-1]-u[row]-v[j];
    if(d<distance[j]){distance[j]=d;from[j]=col}
    if(distance[j]<delta){delta=distance[j];next=j}
   }
   for(let j=0;j<=n;j++){
    if(seen[j]){u[matched[j]]+=delta;v[j]-=delta}
    else distance[j]-=delta
   }
   col=next
  }while(matched[col]);
  do{const prev=from[col];matched[col]=matched[prev];col=prev}while(col)
 }
 return Array.from(matched.subarray(1),row=>row-1)
}
function colorWheelLayout(entries,slots){
 const items=entries.map(a=>({a,...(chromaCache.get(a.img)?.wheel||{angle:0,s:0,L:.5})}));
 // Image data breaks color ties reproducibly even if Android enumerates the
 // same apps in a different order. Exact copies are visually interchangeable.
 items.sort((a,b)=>a.s-b.s||b.L-a.L||a.angle-b.angle||(a.a.img<b.a.img?-1:a.a.img>b.a.img?1:0));
 const neutral=items.filter(c=>!c.s),color=items.slice(neutral.length);
 const result=neutral.map(c=>c.a);
 if(!color.length)return result;
 const radius=slots[slots.length-1].d||1;
 // Blend absolute saturation and its rank. The rank makes use of all rings
 // even in catalogs with few pastels. Equal saturation gets equal target radii.
 for(let k=0,end;k<color.length;k=end){
  end=k+1;
  while(end<color.length&&Math.abs(color[end].s-color[k].s)<.00001)end++;
  const quantile=(neutral.length+(k+end)/2)/entries.length;
  for(let j=k;j<end;j++)color[j].radius=.68*Math.sqrt(quantile)+.32*color[j].s
 }
 const cells=slots.slice(neutral.length);
 function place(rows,points){
  // Bound memory use for very large catalogs by partitioning angularly.
  if(rows.length>360){
   const byHue=(a,b)=>a.angle-b.angle;
   rows.sort(byHue);points.sort(byHue);
   const m=rows.length>>1;
   place(rows.slice(0,m),points.slice(0,m));place(rows.slice(m),points.slice(m));return
  }
  const costs=rows.map(c=>Float64Array.from(points,p=>{
   const r=p.d/radius,dr=r-c.radius;
   // Chord distance is periodic. Red at 359° is adjacent to red at 1°.
   const angular=p.d?2*(1-Math.cos(p.angle-c.angle)):0;
   return 1.65*dr*dr+angular*(.22+.78*r*r)*(.27+.73*c.s)
  }));
  const assignment=minimumAssignment(costs);
  points.forEach((p,i)=>{result[p.index]=rows[assignment[i]].a})
 }
 cells.forEach((p,i)=>p.index=neutral.length+i);
 place(color,cells);return result
}
function sortBar(){
 const options=[
  ['original',icon('honey',17),tr('Původní','Original')],
  ['color','<i class="swatchStack" aria-hidden="true"></i>',tr('Podle barev','By color')],
  ['wheel','<i class="hueRing" aria-hidden="true"></i>',tr('Barevný kruh','Color wheel')]
 ];
 return '<div class="honeySort" role="group" aria-label="'+tr('Řazení pláství','Honeycomb order')+'">'+
  options.map(([key,svg,label])=>btn('honeySort:'+key,svg+'<span>'+label+'</span>','sortChoice','','aria-pressed="'+(state.honeySort===key)+'"')).join('')+'</div>'
}
function changeHoneySort(type){
 if(!['original','color','wheel'].includes(type))return;
 if(state.honeySort===type){window.centerHoney(true);return}
 state.honeySort=type;save();
 for(const button of head.querySelectorAll('.sortChoice'))button.setAttribute('aria-pressed',String(button.dataset.act==='honeySort:'+type));
 scene.dispatchEvent(new Event('orderchange'))
}


// One atlas per catalog and theme. The camera moves without touching each button.
let honeySurface=null;
async function buildTexture(items,fill,expired){
 // Four pixels of clearance between adjacent sprites at native resolution.
 const columns=Math.ceil(Math.sqrt(items.length));
 // Keep the sheet near 2048px while retaining native detail at medium zoom.
 const side=clamp(Math.floor(2048/columns/8)*8-8,48,128),step=side+8;
 const canvas=document.createElement('canvas');
 canvas.width=columns*step;canvas.height=step*Math.ceil(items.length/columns);
 const ctx=canvas.getContext('2d',{alpha:true});ctx.imageSmoothingQuality='high';
 const rects=[];
 for(let i=0;i<items.length;i++){
  if(i && i%32===0){await new Promise(r=>requestAnimationFrame(r));if(expired())return null}
  const {b}=items[i];
  const x=i%columns*step+4,y=Math.floor(i/columns)*step+4;
  const img=b.firstChild;
  ctx.save();ctx.beginPath();ctx.arc(x+side/2,y+side/2,side/2,0,Math.PI*2);ctx.clip();
  ctx.fillStyle=fill;ctx.fillRect(x,y,side,side);
  if(img.naturalWidth){
   const ratio=1.055*side/Math.max(img.naturalWidth,img.naturalHeight);
   const w=img.naturalWidth*ratio,h=img.naturalHeight*ratio;
   ctx.drawImage(img,x+(side-w)/2,y+(side-h)/2,w,h)
  }
  ctx.restore();rects.push({x,y})
 }
 // Mip levels keep small labels and curves readable at low device pixel ratios.
 const levels=[canvas];
 return {canvas,levels,side,rects}
}
function addLevels({levels}){if(levels.length>1)return;
 for(let level=1;level<=2;level++){
  const half=document.createElement('canvas'),source=levels[level-1];
  half.width=source.width/2;half.height=source.height/2;
  const g=half.getContext('2d');g.imageSmoothingQuality='medium';
  g.drawImage(source,0,0,half.width,half.height);levels.push(half)
 }

}
function startGL(surface,sprites){
 const gl=surface.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:true,preserveDrawingBuffer:false});
 if(!gl||gl.isContextLost())throw Error('WebGL 2 není dostupné');
 const program=gl.createProgram();
 function attach(type,source){
  const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 attach(gl.VERTEX_SHADER,`#version 300 es
 precision highp float;
 layout(location=0) in vec4 info;
 uniform vec2 screenSize, texel;
 uniform float spriteSide;
 uniform vec4 camera;
 out vec2 uv;
 out float opacity;
 void main(){
   vec2 corner=vec2(float(gl_VertexID & 1),float(gl_VertexID >> 1));
   vec2 delta=(info.xy-camera.xy)*camera.z;
   vec2 v=2.*delta/screenSize;
   float rr=dot(v,v),d=sqrt(rr),lens=camera.w;
   float k=1.+lens*(.09-.12*min(1.7,rr));
   float size=camera.z*mix(.94,clamp(1.02-.20*rr-.8*max(0.,d-.73),.16,1.02),lens);
   vec2 center=delta*k;
   if(any(greaterThan(abs(delta),screenSize*.62+camera.z)))center=screenSize*3.;
   vec2 at=center+(corner-.5)*size;
   gl_Position=vec4((at/screenSize)*vec2(2.,-2.),0.,1.);
   uv=(info.zw+corner*spriteSide)*texel;
   opacity=mix(1.,clamp((1.26-d)*3.2,.09,1.),lens);
 }`);
 attach(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 uniform sampler2D icons;
 in vec2 uv;
 in float opacity;
 out vec4 pixel;
 void main(){ pixel=texture(icons,uv)*opacity; }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const loc=name=>gl.getUniformLocation(program,name),camera=loc('camera'),size=loc('screenSize');
 const tex=gl.createTexture(),buf=gl.createBuffer();
 gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,3);
 function upload(sheet){
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sheet.canvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.uniform1f(loc('spriteSide'),sheet.side);
  gl.uniform2f(loc('texel'),1/sheet.canvas.width,1/sheet.canvas.height);
  if(gl.getError()!==gl.NO_ERROR)throw Error('Textura se nenačetla')
 }
 upload(sprites);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(0,1);
 return {
  update(sheet,items){
   if(sheet!==sprites){upload(sheet);sprites=sheet}
   const data=new Float32Array(items.length*4);
   items.forEach((v,i)=>{const r=sheet.rects[i];data.set([v.slot.x,v.slot.y,r.x,r.y],i*4)});
   gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
  },
  paint(w,h,x,y,unit,lens,count){
   gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
   gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(size,w,h);gl.uniform4f(camera,x,y,unit,lens);
   gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,count)
  },
  dispose(){gl.deleteTexture(tex);gl.deleteBuffer(buf);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()}
 }
}
function sceneButton(e){
 const host=e.target.closest('.honey');
 return host&&honeySurface?.field===host&&honeySurface.raster()?honeySurface.pick(e):null
}

// Automatic framing is reserved for entry and explicit overview requests.
// A dragged or pinched field keeps its continuous coordinates during refresh.
const honeyView={x:0,y:0,z:1,auto:true},wheelView={x:0,y:0,z:1,auto:true};
const panSlop=7;
function mountScene(el){
 el.innerHTML='<div class="honey" role="group" aria-label="'+tr('Plástve aplikací','App honeycomb')+'"></div>';
 const field=el.firstChild,spots=[],pointers=new Map(),disk=wheelSlots(apps.length);
 const diskRadius=disk.length?disk[disk.length-1].d:0;
 const guide=document.createElement('i');guide.className='wheelGuide';guide.ariaHidden='true';guide.hidden=true;field.append(guide);
 let view=honeyView,wheelApps=null;
 const span=Math.ceil(Math.sqrt(apps.length)*.8)+2;
 for(let row=-span;row<=span;row++)for(let col=-span;col<=span;col++){
  const x=col+(row%2)*.5,y=row*.866;
  spots.push({x,y,d:Math.hypot(x,y*.83)})
 }
 spots.sort((a,b)=>a.d-b.d||Math.atan2(a.y,a.x)-Math.atan2(b.y,b.x));
 spots.length=apps.length;spots.forEach((s,i)=>s.index=i);
 const normalRadius=spots.length?spots[spots.length-1].d+.25:0;
 const original=starFirst();
 const deck=document.createElement('div'),flat=document.createElement('canvas'),shader=document.createElement('canvas');
 deck.className='buttonDeck';flat.className=shader.className='spriteScreen';
 flat.hidden=shader.hidden=true;field.append(deck,flat,shader);
 const nodes=original.map((a,i)=>{
  const b=document.createElement('button'),img=new Image();
  b.type='button';b.className='cell';b.setAttribute('aria-label',a.n);b.dataset.act='open:'+a.id;
  img.alt='';img.draggable=false;img.decoding='async';img.src=a.img;b.append(img);deck.append(b);
  return {a,b,slot:spots[i]}
 });
 let W=0,H=0,baseUnit=1,raf=0,dead=false,anchor=null,moved=false,hadPinch=false;
 let homeMotion=null,emptyTap=null;
 let lastSample=null,vx=0,vy=0,lastFrame=0,coasting=false,colors=null,order='original',animations=[];
 const unit=()=>baseUnit*view.z;

 let ctx2=null,revision=0,pendingFill='',transitionTimer=0,accessTimer=0;
 let active='dom',texture=null,gpu=null,glBlocked=false,pictureReady=false,lastDraw=null;
 const surfaceSize=()=>{
  const dpr=window.devicePixelRatio||1;
  for(const canvas of [flat,shader]){
   if(canvas.hidden)continue;
   const w=Math.max(1,Math.round(W*dpr)),h=Math.max(1,Math.round(H*dpr));
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  }
 };
 // Hidden visual copies retain native semantics for keyboard and TalkBack.
 function syncButtons(){
  accessTimer=0;
  if(dead||active==='dom'||!lastDraw||pointers.size||area.hidden)return;
  const {x,y,u,lens}=lastDraw;
  for(const {slot,b} of nodes){
   const p=project(slot,x,y,u,lens);
   if(b.hidden===!!p)b.hidden=!p;
   if(p)b.style.transform='translate3d('+(p.cx-36)+'px,'+(p.cy-36)+'px,0) scale('+(p.size/72)+')'
  }
 }
 async function prime(){
  if(!nodes.length||dead)return;
  const fill=getComputedStyle(nodes[0].b).backgroundColor;
  if(fill===pendingFill)return;
  pendingFill=fill;
  const current=++revision,expired=()=>dead||current!==revision;
  try{
   if(texture?.fill===fill)return;
   await Promise.all(nodes.map(n=>n.b.firstChild.decode().catch(()=>{})));
   if(expired())return;
   const sheet=await buildTexture(nodes,fill,expired);
   if(expired()||!sheet)return;
   while(pointers.size||coasting||homeMotion||animations.some(a=>a.playState==='running')){
    await new Promise(r=>setTimeout(r,60));
    if(expired())return
   }
   texture={...sheet,fill};pictureReady=true;
   if(gpu)gpu.update(texture,nodes);
   if(!setup('gl')&&!setup('canvas'))setup('dom');
   paint();field.dataset.prepared='true'
  }catch{
   if(!expired()){pendingFill='';setup('dom');paint()}
  }
 }
 function setup(kind){
  if(!pictureReady&&kind!=='dom')return false;
  if(kind==='gl'&&!gpu){
   if(glBlocked)return false;
   try{gpu=startGL(shader,texture);gpu.update(texture,nodes)}
   catch(error){console.warn('WebGL',error.message);glBlocked=true;return false}
  }
  if(kind==='canvas'){
   ctx2=ctx2||flat.getContext('2d',{alpha:true});if(!ctx2)return false;
   addLevels(texture)
  }
  active=kind;
  field.dataset.renderer=kind;
  flat.hidden=kind!=='canvas';shader.hidden=kind!=='gl';
  if(kind==='canvas'||kind==='gl'){
   surfaceSize()
  }
  return true
 }
 shader.addEventListener('webglcontextlost',e=>{
  if(dead)return;e.preventDefault();glBlocked=true;gpu=null;
  if(active==='gl'){if(!setup('canvas'))setup('dom');paint()}
 });
 function project(slot,x,y,u,lens,index){
  const dx=(slot.x-x)*u,dy=(slot.y-y)*u;
  if(Math.abs(dx)>W*.62+u||Math.abs(dy)>H*.62+u)return;
  const r2=4*(dx*dx/(W*W)+dy*dy/(H*H)),d=Math.sqrt(r2);
  const k=1+lens*(.09-.12*Math.min(1.7,r2));
  const size=u*(.94*(1-lens)+lens*clamp(1.02-.20*r2-.8*Math.max(0,d-.73),.16,1.02));
  const cx=W/2+dx*k,cy=H/2+dy*k,half=size*.5;
  if(cx+half<0||cy+half<0||cx-half>W||cy-half>H)return;
  const opacity=1-lens+lens*clamp((1.26-d)*3.2,.09,1);
  if(index!==undefined){
   const rect=texture.rects[index];
   ctx2.globalAlpha=opacity;
   const pixels=size*flat.width/W,level=pixels<34?2:pixels<68?1:0,s=1/(1<<level);
   ctx2.drawImage(texture.levels[level],rect.x*s,rect.y*s,texture.side*s,texture.side*s,cx-half,cy-half,size,size);
   return
  }
  return {cx,cy,half,size,opacity}
 }
 let hitEvent=null,hit=null;
 function pick(e){
  if(hitEvent===e)return hit;
  hitEvent=e;hit=null;
  if(!lastDraw)return null;
  const r=field.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;
  const {x,y,u,lens}=lastDraw;
  for(let i=nodes.length-1;i>=0;i--){
   const {slot,b}=nodes[i],p=project(slot,x,y,u,lens);
   if(p&&(p.cx-px)**2+(p.cy-py)**2<=p.half*p.half){
    // Position just this accessible button for the existing long-press menu.
    b.hidden=false;b.style.transform='translate3d('+(p.cx-36)+'px,'+(p.cy-36)+'px,0) scale('+(p.size/72)+')';
    return hit=b
   }
  }
  return null
 }
 function renderFast(u,lens){
  if(accessTimer){clearTimeout(accessTimer);accessTimer=0}
  if(!raf&&!pointers.size)accessTimer=setTimeout(syncButtons,120);
  lastDraw={x:view.x,y:view.y,u,lens};
  if(active==='gl'){gpu.paint(W,H,view.x,view.y,u,lens,nodes.length);return}
  ctx2.setTransform(flat.width/W,0,0,flat.height/H,0,0);
  ctx2.clearRect(0,0,W,H);
  for(let i=0;i<nodes.length;i++)project(nodes[i].slot,view.x,view.y,u,lens,i);
  ctx2.globalAlpha=1
 }
 const api={field,pick,raster:()=>active!=='dom'};
 honeySurface=api;
 function constrain(){
  const r=Math.hypot(view.x,view.y*(view===wheelView?1:.83));
  const radius=view===wheelView?diskRadius+.22:normalRadius;
  if(r>radius&&r){const k=radius/r;view.x*=k;view.y*=k;return true}
  return false
 }
 const fit=()=>Math.min(1.13,Math.min(W*.963,H*.89)/(baseUnit*2*(diskRadius+.89)));
 function overviewZoom(camera){
  if(camera===wheelView)return fit();
  // Roughly 11 icons across a phone. Keep small catalogs and tablets usable.
  const columns=clamp(.76*Math.sqrt(original.length),5.05,10.6);
  return clamp(clamp(W/columns,28,52)/baseUnit,.24,1.1)
 }
 function resetOverview(camera){
  camera.x=0;camera.y=0;camera.auto=true;
  if(W&&H)camera.z=overviewZoom(camera)
 }
 function center(animate=false){
  if(dead||pointers.size||area.hidden||modal||!popup.hidden)return;
  stop();cancelEffects();
  const camera=state.honeySort==='wheel'?wheelView:honeyView;
  if(camera!==view||!animate||!W||!H||motionReduced()){
   resetOverview(camera);draw();return
  }
  const z=overviewZoom(camera);
  if(!camera.x&&!camera.y&&Math.abs(camera.z-z)<.001){resetOverview(camera);draw();return}
  camera.auto=false;
  homeMotion={x:camera.x,y:camera.y,z:camera.z,start:performance.now()};
  holdCatalog(255);draw()
 }
 function onOverview(e){center(!!e.detail)}
 function measure(){
  W=field.clientWidth;H=field.clientHeight;
  if(pictureReady&&W&&H){surfaceSize();prime()}
  if(W&&H){
   baseUnit=Math.min(W/5.05,H/6.25);
   if(honeyView.auto)honeyView.z=overviewZoom(honeyView);
   if(wheelView.auto)wheelView.z=fit()
  }
  constrain();draw()
 }
 function paint(){
  if(!W||!H||dead)return;
  const u=unit(),isWheel=view===wheelView;
  const lens=isWheel?clamp((view.z-fit())/.58,0,1):clamp((view.z-.24)/.47,0,1);
  const hideGuide=!isWheel||lens>.24;
  if(guide.hidden!==hideGuide)guide.hidden=hideGuide;
  if(!guide.hidden){
   const size=2*(diskRadius+.85)*u;
   guide.style.width=guide.style.height=size+'px';
   guide.style.opacity=String(.8*clamp(1-lens/.24,0,1));
   guide.style.transform='translate3d('+(W/2-view.x*u-size/2)+'px,'+(H/2-view.y*u-size/2)+'px,0)'
  }
  if(active!=='dom'){renderFast(u,lens);return}
  for(const item of nodes){
   const {slot,b}=item,dx=(slot.x-view.x)*u,dy=(slot.y-view.y)*u;
   if(Math.abs(dx)>W*.62+u||Math.abs(dy)>H*.62+u){if(!b.hidden)b.hidden=true;continue}
   const dist=Math.hypot(dx/W*2,dy/H*2);
   const k=1+lens*(.09-.12*Math.min(1.7,dist*dist));
   const scale=.94*(1-lens)+lens*clamp(1.02-.20*dist*dist-.8*Math.max(0,dist-.73),.16,1.02);
   const tx=W/2+dx*k,ty=H/2+dy*k,sz=u*scale;
   if(tx+sz/2<0||ty+sz/2<0||tx-sz/2>W||ty-sz/2>H){if(!b.hidden)b.hidden=true;continue}
   b.hidden=false;
   b.style.transform='translate3d('+(tx-36)+'px,'+(ty-36)+'px,0) scale('+(sz/72)+')';
   b.style.opacity=String(1-lens+lens*clamp((1.26-dist)*3.2,.09,1))
  }
 }
 function draw(){if(!dead&&!raf)raf=requestAnimationFrame(frame)}
 function stop(){coasting=false;vx=0;vy=0;lastSample=null;homeMotion=null}
 function frame(now){
  raf=0;if(dead)return;
  if(homeMotion){
   const a=homeMotion,t=clamp((now-a.start)/230,0,1);
   if(t>=1||motionReduced()||area.hidden){resetOverview(view);homeMotion=null}
   else{
    const ease=(1-t)**3;
    view.x=a.x*ease;view.y=a.y*ease;view.z=a.z*ease+overviewZoom(view)*(1-ease);
    draw()
   }
  }
  if(coasting){
   holdCatalog(110);
   if(motionReduced()||pointers.size||modal||!popup.hidden||area.hidden||document.hidden)stop();
   else{
    // Exact exponential integration gives the same short glide at 60 and 120 Hz.
    const dt=Math.max(0,now-lastFrame),tau=82,decay=Math.exp(-dt/tau);
    lastFrame=now;
    view.x+=vx*tau*(1-decay);view.y+=vy*tau*(1-decay);
    vx*=decay;vy*=decay;
    if(constrain()||Math.hypot(vx,vy)*unit()<.012)stop();
    else draw()
   }
  }
  paint()
 }
 function resumeMotion(){
  if(!transitionTimer)return;
  clearTimeout(transitionTimer);transitionTimer=0;
  if(dead)return;
  if(!setup('gl')&&!setup('canvas'))setup('dom');
  paint()
 }
 function cancelEffects(){for(const a of animations)a.cancel();animations=[];resumeMotion()}
 function arrange(animate=true){
  if(dead)return;
  const next=state.honeySort;
  const waiting=next!=='original'&&!colors;
  field.setAttribute('aria-busy',String(waiting));
  if(waiting||order===next)return;
  if(next==='wheel'&&!wheelApps)wheelApps=colorWheelLayout(original,disk);
  order=next;stop();cancelEffects();
  if(animate&&active!=='dom'&&!motionReduced()&&!pointers.size&&!area.hidden){
   setup('dom');paint();
   transitionTimer=setTimeout(resumeMotion,360)
  }
  view=next==='wheel'?wheelView:honeyView;
  if(view.auto&&W&&H)view.z=overviewZoom(view);
  constrain();
  const before=nodes.map(({b,slot})=>b.hidden?null:{transform:b.style.transform,slot});
  const pool=next==='wheel'?wheelApps:next==='color'?colors:original;
  const slots=next==='wheel'?disk:spots;
  const target=new Map(pool.map((a,i)=>[a.id,slots[i]]));
  for(const p of nodes)p.slot=target.get(p.a.id);
  if(gpu)gpu.update(texture,nodes);
  paint();
  if(active!=='dom'||!animate||motionReduced()||pointers.size||area.hidden)return;
  nodes.forEach(({b},i)=>{
   if(b.hidden||!b.animate||before[i]?.transform===b.style.transform)return;
   const dest=b.style.transform;
   // Long jumps fade in locally to keep the middle of the field readable.
   const was=before[i],far=!was||Math.hypot(was.slot.x-nodes[i].slot.x,was.slot.y-nodes[i].slot.y)*unit()>Math.min(W,H)*.85;
   const opacity=Number(b.style.opacity);
   const keys=far?[{transform:dest+' scale(.72)',opacity:0},{transform:dest,opacity}]:
    [{transform:was.transform,opacity:opacity*.65},{transform:dest,opacity}];
   animations.push(b.animate(keys,{duration:340,easing:'cubic-bezier(.22,.72,.24,1)'}))
  })
 }
 function orderChange(){holdCatalog(380);resetOverview(state.honeySort==='wheel'?wheelView:honeyView);arrange();draw()}
 function pos(){
  const [a,b]=pointers.values();
  return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:{x:a.x,y:a.y,d:0}
 }
 function rebase(){
  const p=pos(),box=field.getBoundingClientRect();
  anchor={...p,cx:box.left+W/2,cy:box.top+H/2,x0:view.x,y0:view.y,z0:view.z};
  lastSample={x:view.x,y:view.y,t:performance.now()};
  vx=vy=0
 }
 function down(e){
  if(e.button!==0||modal||!popup.hidden||pointers.size>=2)return;
  stop();cancelEffects();
  if(!pointers.size){
   moved=false;hadPinch=false;
   emptyTap=e.isPrimary&&!e.target.closest('.cell')&&!sceneButton(e)&&!skip?
    {id:e.pointerId,x:e.clientX,y:e.clientY,start:performance.now()}:null
  }else emptyTap=null;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size>1){moved=hadPinch=skip=true;if(press)endPress(null,true)}
  // Capture on the pressed button so a real click still targets the icon.
  const owner=e.target.closest('.cell')||field;
  try{owner.setPointerCapture(e.pointerId)}catch{}
  rebase()
 }
 function move(e){
  if(!pointers.has(e.pointerId)||!anchor||modal||!popup.hidden)return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const p=pos(),dx=p.x-anchor.x,dy=p.y-anchor.y;
  if(!moved&&Math.hypot(dx,dy)<=panSlop)return;
  moved=true;skip=true;view.auto=false;
  if(press&&!press.long)endPress(null,true);
  const was=baseUnit*anchor.z0;
  if(anchor.d>5&&pointers.size>1)view.z=clamp(anchor.z0*p.d/anchor.d,view===wheelView?Math.min(fit(),.24):.24,1.75);
  const u=unit();
  view.x=anchor.x0+(anchor.x-anchor.cx)/was-(p.x-anchor.cx)/u;
  view.y=anchor.y0+(anchor.y-anchor.cy)/was-(p.y-anchor.cy)/u;
  constrain();
  const t=performance.now(),dt=t-lastSample.t;
  if(dt>=3){
   const weight=1-Math.exp(-dt/31);
   vx+=(clamp((view.x-lastSample.x)/dt,-.04,.04)-vx)*weight;
   vy+=(clamp((view.y-lastSample.y)/dt,-.04,.04)-vy)*weight;
   lastSample={x:view.x,y:view.y,t}
  }
  draw()
 }
 function end(e){
  if(!pointers.has(e.pointerId))return;
  pointers.delete(e.pointerId);
  if(pointers.size){rebase();return}
  anchor=null;
  if(active!=='dom'&&moved)draw();
  const tap=emptyTap;emptyTap=null;
  if(tap&&tap.id===e.pointerId&&e.type==='pointerup'&&!moved&&!hadPinch&&!skip&&
    performance.now()-tap.start<440&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<=panSlop){
   center(true);return
  }
  if(!moved||e.type!=='pointerup'||hadPinch||motionReduced()||!popup.hidden||!lastSample){stop();return}
  const now=performance.now(),age=now-lastSample.t,speed=Math.hypot(vx,vy);
  if(age>90||speed*unit()<.055){stop();return}
  // Limit travel to about one icon and decay the velocity if the finger pauses.
  const factor=Math.min(.76,.0108/speed)*Math.exp(-Math.max(0,age-18)/28);
  vx*=factor;vy*=factor;lastFrame=now;coasting=true;draw()
 }
 function cancel(){pointers.clear();anchor=null;emptyTap=null;stop();cancelEffects()}
 function wheel(e){
  holdCatalog(180);
  if(modal||!popup.hidden||pointers.size)return;
  e.preventDefault();stop();cancelEffects();
  const rect=field.getBoundingClientRect(),dx=e.clientX-rect.left-W/2,dy=e.clientY-rect.top-H/2;
  view.auto=false;
  const u=unit(),dz=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?H:1);
  view.z=clamp(view.z*Math.exp(-dz*.0019),view===wheelView?Math.min(fit(),.24):.24,1.75);
  view.x+=dx*(1/u-1/unit());view.y+=dy*(1/u-1/unit());constrain();draw()
 }
 field.addEventListener('pointerdown',down);
 field.addEventListener('pointermove',move);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(type,end);
 field.addEventListener('click',e=>{if(moved&&e.detail){e.preventDefault();e.stopImmediatePropagation();skip=false}},true);
 field.addEventListener('wheel',wheel,{passive:false});
 field.addEventListener('dragstart',e=>e.preventDefault());
 const watch=typeof ResizeObserver==='function'?new ResizeObserver(measure):null;
 if(watch)watch.observe(field);
 el.addEventListener('overview',onOverview);
 el.addEventListener('orderchange',orderChange);
 el.addEventListener('redraw',measure);
 window.addEventListener('resize',measure);
 window.addEventListener('blur',cancel);
 document.addEventListener('visibilitychange',cancel);
 function applyColors(){
  if(dead)return;
  colors=colorLayout(original,spots);arrange(false);
  field.dataset.colorsReady='true';prime()
 }
 measure();
 if(original.every(a=>chromaCache.has(a.img))){applyColors();paint()}
 else{
  // Avoid flashing an unrelated order while decoding a cold color layout.
  if(state.honeySort!=='original')field.classList.add('readingColors');
  paint();arrange(false);
  inspectColors(original).then(()=>{
   if(dead)return;
   applyColors();field.classList.remove('readingColors')
  })
 }
 return ()=>{
  dead=true;cancel();if(raf)cancelAnimationFrame(raf);
  clearTimeout(transitionTimer);clearTimeout(accessTimer);
  if(honeySurface===api)honeySurface=null;if(gpu)gpu.dispose();
  el.removeEventListener('overview',onOverview);
  el.removeEventListener('orderchange',orderChange);
  el.removeEventListener('redraw',measure);
  window.removeEventListener('resize',measure);window.removeEventListener('blur',cancel);
  document.removeEventListener('visibilitychange',cancel);if(watch)watch.disconnect()
 }
}

syncMotion();catalog(getCatalog());render();save();
