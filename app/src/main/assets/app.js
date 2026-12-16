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
const prefs=()=>({stars:device?[]:demo.stars.slice(),theme:0,mode:device?'list':'grid',folders:[],assigned:{},desc:false,panelSpeed:.5,shiftSpeed:.5,customBase:null,backgrounds:{},lang});
const key='rozcestnik-sample-v1';
let state=prefs(),persist=true;
try{const old=JSON.parse((device?Phone.readState():localStorage.getItem(key))||'null');if(old&&Array.isArray(old.stars)&&modes[old.mode]&&themes[old.theme])Object.assign(state,old)}catch(e){persist=false}
if(state.lang==='cs'||state.lang==='en')lang=state.lang;
setLocale();
if(device&&Object.keys(modes).includes(Phone.mode()))state.mode=Phone.mode();
const save=()=>{try{const s=JSON.stringify(state);if(device){persist=Phone.saveState(s)}else{localStorage.setItem(key,s);persist=true}}catch(e){persist=false}};
let q='',tab='all',group=-1,modal=null,prevFocus=null,toastTimer,letterTimer,v=1,searching=false,byId,apps,groups,groupKeys,placed,sceneDispose,dirty=true;
const get=id=>byId.get(+id),favs=()=>state.stars.filter(id=>byId.has(id)),fav=a=>state.stars.includes(a.id);
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
glyphs.honey='<g fill="currentColor" stroke="none">'+[[12,12,3.8],[5,12,2.4],[19,12,2.4],[8.5,5.8,2.65],[15.5,5.8,2.65],[8.5,18.2,2.65],[15.5,18.2,2.65]].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+p[2]+'"/>').join('')+'</g>';
glyphs.palette='<path d="M12 3a9 9 0 1 0 0 18h1a2.1 2.1 0 0 0 1.5-3.6 2 2 0 0 1 1.4-3.4h2.3A2.8 2.8 0 0 0 21 11.2C21 6.7 16.8 3 12 3Z"/><circle cx="7" cy="12" r=".75"/><circle cx="10" cy="8" r=".75"/><circle cx="15" cy="8" r=".75"/>';
glyphs.widgets='<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M3 11h18M11 11v9M15 5v5"/>';
const fold=s=>String(s).toLocaleLowerCase(lang).normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const first=a=>{let ch=(fold(a.n)[0]||'#').toUpperCase();return /[A-Z]/.test(ch)?ch:'#'};

const az=(a,b)=>{const x=first(a),y=first(b);return x===y?collator.compare(a.n,b.n):x==='#'?1:y==='#'?-1:x<y?-1:1};

function catalog(){
 const raw=device?JSON.parse(Phone.catalog()):demo.apps;
 // Keep assignments from older versions independent of the display language.
 groupKeys=(device?categories:demo.groups).concat(state.folders);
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
function showToast(t){let n=$('snack');n.textContent=t;n.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.hidden=true,1700)}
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
function tiles(a){return '<div class="tile" data-app="'+a.id+'">'+btn('open:'+a.id,pic(a)+'<span>'+esc(a.n)+'</span>','tileBody',a.n)+(fav(a)?'<i>'+icon('star',11,true)+'</i>':'')+'</div>'}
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
 showToast(removing?app.n+tr(" · Odebráno z oblíbených"," · Removed from Favorites"):app.n+tr(" · Přidáno do oblíbených"," · Added to Favorites"))
}
function alphabetical(arr){
 let c='';return arr.map((a,i)=>{const x=first(a),newGroup=c!==x;c=x;return (newGroup?'<div class="groupmark" data-letter="'+x+'">'+x+'</div>':'')+row(a,i)}).join('')
}
function jump(l,preview=true){
 const marker=feed.querySelector('[data-letter="'+l+'"]');if(!marker)return;
 feed.scrollTop+=marker.getBoundingClientRect().top-feed.getBoundingClientRect().top;
 if(preview){$('letter').textContent=l;$('letter').hidden=false;clearTimeout(letterTimer);letterTimer=setTimeout(()=>$('letter').hidden=true,480)}
}
let dragging=false;
function onSlide(e){
 if(!abc.children.length)return;
 const rect=abc.getBoundingClientRect(),y=Math.max(0,Math.min(rect.height-.01,e.clientY-rect.top));
 const key=abc.children[Math.floor(y/rect.height*abc.children.length)];if(key)jump(key.textContent);
}
abc.addEventListener('pointerdown',e=>{dragging=true;abc.setPointerCapture(e.pointerId);onSlide(e)});
abc.addEventListener('pointermove',e=>{if(dragging)onSlide(e)});
abc.addEventListener('lostpointercapture',()=>dragging=false);
function modalShow(name,inside,type='options'){
 if($('shade').hidden)prevFocus=document.activeElement;
 for(const n of [head,foot,$('bodypane')])n.inert=true;
 modal=type; $('shade').hidden=false;
 sheet.innerHTML='<div class="sheetbar"><h3 id="modalName">'+name+'</h3>'+ib('close','close',tr("Zavřít","Close"))+'</div>'+inside;
 hydrate(sheet);sheet.scrollTop=0;sheet.focus({preventScroll:true});$('snack').hidden=true
}
function hideSheet(){
 if(editor)finishPaint(false);
 for(const n of [head,foot,$('bodypane')])n.inert=false;
 modal=null;$('shade').hidden=true;sheet.textContent='';if(prevFocus&&prevFocus.isConnected)prevFocus.focus({preventScroll:true});prevFocus=null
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
 foot.innerHTML=tr("<nav class=\"tabs\" aria-label=\"Zobrazení\">","<nav class=\"tabs\" aria-label=\"Views\">")+Object.keys(modes).map(m=>{
  const sel=state.mode===m;
  return btn('mode:'+m,icon(m,22)+'<span>'+modes[m]+'</span>','navbutton'+(sel?' sel':''),'','aria-pressed="'+sel+'"')
 }).join('')+'</nav>';
 if($('query'))$('query').addEventListener('input',e=>{q=e.target.value;head.querySelector('.clear').hidden=!q;body()});
 body(keep);
}
function body(keep=false){
 const y=keep?feed.scrollTop:0, home=group<0&&tab==='all'&&!q, comb=v===11&&home&&apps.length;
 area.hidden=!comb;feed.hidden=!!comb;abc.className='';abc.textContent='';$('letter').hidden=true;
 if(comb){
   feed.textContent='';
   if(dirty){if(sceneDispose)sceneDispose();sceneDispose=mountScene(scene);dirty=false}
   else scene.dispatchEvent(new Event('redraw'));
   return
 }
 const arr=current(),grid=v===5, indexed=v===1&&home&&arr.length>0;
 let html=home&&apps.length?favoritesPanel(grid):'';
 let label=q?tr("Výsledky","Results"):group>=0?tr("Ve složce","In this folder"):tr("Všechny aplikace","All apps");
 html+=heading(label+count(arr.length),ib('sort','sort',state.desc?tr("Řadit od A do Z","Sort A to Z"):tr("Řadit od Z do A","Sort Z to A")),'results'+(state.desc?' reverse':''));
 if(!arr.length){
  html+='<div class="empty">'+icon(q?'search':'grid',35)+'<b>'+(q?tr("Nic jsem nenašel","No results"):tr("Žádné aplikace","No apps"))+'</b><p>'+(q?tr("Zkus kratší část názvu.","Try a shorter search term."):tr("Tady se zobrazí dostupné aplikace.","Available apps will appear here."))+'</p>'+(q?btn('clear',tr("Vymazat hledání","Clear search"),'primary'):'')+'</div>'
 }else if(grid)html+='<div class="tilegrid">'+arr.map(tiles).join('')+'</div>';
 else html+='<div class="rows">'+(indexed?alphabetical(arr):arr.map(row).join(''))+'</div>';
 feed.className=indexed?'indexed':'';feed.innerHTML=html;hydrate(feed);sizePanel();feed.scrollTop=y;
 if(indexed){abc.className='visible';abc.innerHTML=Array.from(new Set(arr.map(first))).map(x=>btn('letter:'+x,x,'abcKey',tr("Písmeno ","Letter ")+x)).join('')}
}
function folders(id){
 const edit=get(id);
 let content=edit?btn('defaultFolder:'+id,tr("Výchozí zařazení","Use default category")+icon('reset',19),'option')+tr("<form id=\"createFolder\"><input id=\"folderName\" maxlength=\"32\" aria-label=\"Název nové složky\" placeholder=\"Nová složka\" required>","<form id=\"createFolder\"><input id=\"folderName\" maxlength=\"32\" aria-label=\"New folder name\" placeholder=\"New folder\" required>")+btn('newFolder:'+id,icon('plus'),'iconBtn',tr("Vytvořit a zařadit","Create folder and move app"))+'</form>':'';
 content+=groups.map((g,i)=>{
  const items=apps.filter(a=>a.g===i);if(!items.length&&!edit)return '';
  return btn(edit?'assign:'+id+':'+i:'group:'+i,'<span class="stack">'+items.slice(0,4).map(a=>pic(a)).join('')+'</span><span>'+esc(g)+'<small>'+items.length+'</small></span>'+icon(edit&&edit.g===i?'tick':'chev',17),'folderrow')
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
window.openMode=function(m){
 if(!Object.keys(modes).includes(m))return;
 if(press)endPress(null,true);if(!popup.hidden)dismissMenu();
 if(modal)hideSheet();
 clearFilters();state.mode=m;save();render();
 if(m==='honey'&&apps.length)scene.dispatchEvent(new Event('center'))
};
window.refreshApps=function(){if(press)endPress(null,true);if(!popup.hidden)dismissMenu();if(modal)hideSheet();catalog();if(group>=groups.length)group=-1;render(true)};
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
 if(!device){showToast(a.n+tr(" · Ukázka spuštění"," · Launch preview"));return}
 if(!Phone.launch(id))showToast(tr("Aplikaci nelze otevřít.","Can’t open this app."))
}
function act(action){
 const [kind,p,t]=action.split(':'),id=Number(p);
 switch(kind){
 case 'mode':case 'simulate':window.openMode(p);break;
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
 case 'assign':state.assigned[id]=groupKeys[+t];save();window.refreshApps();break;
 case 'defaultFolder':delete state.assigned[id];save();window.refreshApps();break;
 case 'newFolder':{
   const name=$('folderName').value.trim();if(!name){$('folderName').focus();break}
   const old=groups.find(n=>fold(n)===fold(name));if(!old)state.folders.push(name);
   state.assigned[id]=old?groupKeys[groups.indexOf(old)]:name;save();window.refreshApps();break
 }
 case 'search':searching=!searching;if(!searching)q='';render();if(searching)$('query').focus();break;
 case 'clear':q='';if(v===11&&searching){searching=false;render()}else{const field=$('query');field.value='';field.focus();head.querySelector('.clear').hidden=true;body()}break;
 case 'open':case 'launch':launch(id);break;
 case 'favorite':toggle(id);break;
 case 'letter':jump(p);break;
 case 'sort':state.desc=!state.desc;save();body();break;
 case 'restart':if(!device){if(modal)hideSheet();state=prefs();syncMotion();expanded=false;save();clearFilters();catalog();render()}break;
 }
}
// The menu stays open on release. Moving a held favorite changes the gesture into a drag.
let press=null,menuTarget=null,skip=false;
const popup=$('quickMenu');
function dismissMenu(focus=false){
 if(menuTarget){menuTarget.classList.remove('holding');if(focus&&menuTarget.isConnected)menuTarget.focus({preventScroll:true})}
 menuTarget=null;popup.hidden=true;popup.textContent=''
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
 if(g.button.hasPointerCapture(g.pid))g.button.releasePointerCapture(g.pid);
 if(g.dragging){
  cancelAnimationFrame(g.frame);g.ghost.remove();$('screen').classList.remove('reordering');
  if(!cancel&&g.ok){
   state.stars=g.order;dirty=true;save();
   // Only move the held node. Neighboring icons keep animating after the finger lifts.
   const others=g.items.filter(b=>b!==g.button);
   $('rollGrid').insertBefore(g.button,others[g.at]||null);
   g.items.forEach(b=>b.style.removeProperty('order'));
   g.button.classList.remove('dragSource');
   if(g.at!==g.before.indexOf(g.id))showToast(get(g.id).n+' · '+(lang==='cs'?(g.at+1)+'. místo':'Position '+(g.at+1)))
  }else{expanded=g.oldExpanded;body(true)}
  skip=true
 }else if(g.long){
  skip=true;if(cancel)dismissMenu();else if(!popup.hidden)popup.querySelector('.quickAction').focus({preventScroll:true})
 }
}
document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary){endPress(null,true);return}
 if(press)endPress(null,true);skip=false;
 if(!popup.hidden){if(!popup.contains(e.target))dismissMenu();return}
 if(e.button!==0||modal)return;
 const b=e.target.closest('[data-act^="open:"]');if(!b)return;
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
 if(g.scrolling||dist>7){
  clearTimeout(g.timer);skip=true;
  if(g.pin){g.scrolling=true;feed.scrollTop=g.scroll+g.y0-g.y}
  else endPress(e)
 }
},true);
document.addEventListener('pointerup',e=>endPress(e),true);
document.addEventListener('pointercancel',e=>endPress(e,true),true);
window.addEventListener('blur',()=>{if(press)endPress(null,true)});
document.addEventListener('contextmenu',e=>{
 const b=e.target.closest('[data-act^="open:"]');if(!b)return;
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
function mountScene(el){
 el.innerHTML='<div class="honey"></div><button class="hreset">'+icon('reset',16)+tr(" Vrátit na střed</button><div class=\"hextrack\"><button class=\"scbtn\" data-zoom=\"-1\" aria-label=\"Oddálit\">"," Recenter</button><div class=\"hextrack\"><button class=\"scbtn\" data-zoom=\"-1\" aria-label=\"Zoom out\">")+icon('minus')+tr("</button><button class=\"hexsel\"></button><button data-zoom=\"1\" class=\"scbtn\" aria-label=\"Přiblížit\">","</button><button class=\"hexsel\"></button><button data-zoom=\"1\" class=\"scbtn\" aria-label=\"Zoom in\">")+icon('plus')+'</button></div>';
 const area=el.querySelector('.honey'),sel=el.querySelector('.hexsel'),spots=[],touch=new Map();
 let x=0,y=0,z=1,selected=0,start=null,pan=false,raf=0,all=[];
 const span=Math.ceil(Math.sqrt(apps.length)*.8)+2;
 for(let r=-span;r<=span;r++)for(let c=-span;c<=span;c++){const u=c+(r%2)*.5,v=r*.866;spots.push({x:u,y:v,d:Math.hypot(u,v*.83)})}
 spots.sort((a,b)=>a.d-b.d||Math.atan2(a.y,a.x)-Math.atan2(b.y,b.x));spots.length=apps.length;const boundary=spots.length?spots[spots.length-1].d+.25:0;
 function populate(){
 const pool=starFirst();x=0;y=0;area.textContent='';selected=-1;all=pool.map((a,i)=>{let b=document.createElement('button');b.className='cell';b.setAttribute('aria-label',a.n);b.dataset.act='open:'+a.id;const img=new Image();img.alt='';img.draggable=false;b.append(img);area.append(b);return {a,b,...spots[i]}});paint()
 }
 function paint(){
 const W=area.clientWidth,H=area.clientHeight,unit=Math.min(W/5.05,H/6.25)*z;if(!W||!H)return;let best=1e6,now;
 for(const p of all){
  let dx=(p.x-x)*unit,dy=(p.y-y)*unit,dist=Math.hypot(dx/W*2,dy/H*2);
  if(Math.abs(dx)>W*.62+unit||Math.abs(dy)>H*.6+unit){if(!p.b.hidden)p.b.hidden=true;continue}
  if(!p.b.firstChild.hasAttribute('src'))p.b.firstChild.src=p.a.img;p.b.hidden=false;const k=1.09-.12*Math.min(1.7,dist*dist),scale=clamp(1.02-.20*dist*dist-.8*Math.max(0,dist-.73),.16,1.02);
  p.b.style.transform='translate3d('+(W/2+dx*k-36)+'px,'+(H/2+dy*k-36)+'px,0) scale('+(unit*scale/72)+')';
  p.b.style.opacity=String(clamp((1.26-dist)*3.2,.09,1));let d=dx*dx+dy*dy;if(d<best){best=d;now=p}
 }
 if(now&&selected!==now.a.id){selected=now.a.id;sel.innerHTML='<b>'+esc(now.a.n)+'</b><small>'+esc(groups[now.a.g])+'</small>';sel.dataset.act='open:'+selected}
 }
 function draw(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()})}
 const pos=()=>{const p=[...touch.values()];return p.length===1?[...p[0],0]:[(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2,Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1])]};
 const base=()=>{start=[...pos(),x,y,z]};
 area.addEventListener('pointerdown',e=>{if(e.button!==0)return;if(!touch.size)pan=false;touch.set(e.pointerId,[e.clientX,e.clientY]);if(touch.size>1)pan=true;base()});
 area.addEventListener('pointermove',e=>{if(!touch.has(e.pointerId))return;touch.set(e.pointerId,[e.clientX,e.clientY]);let [u,v,d]=pos(),dx=u-start[0],dy=v-start[1];
 if(!pan&&Math.hypot(dx,dy)<6)return;pan=true;if(!area.hasPointerCapture(e.pointerId))area.setPointerCapture(e.pointerId);
 let unit=Math.min(area.clientWidth/5.05,area.clientHeight/6.25)*start[5];x=start[3]-dx/unit;y=start[4]-dy/unit;
 const reach=Math.hypot(x,y*.83);if(reach>boundary){x*=boundary/reach;y*=boundary/reach}
 if(start[2]>5)z=clamp(start[5]*d/start[2],.42,1.65);draw()});
 function end(e){if(e.type==='lostpointercapture'&&e.target!==area)return;if(!touch.delete(e.pointerId))return;if(touch.size){base();return}if(!pan)return;
 let near=all.reduce((a,b)=>Math.hypot(a.x-x,a.y-y)<Math.hypot(b.x-x,b.y-y)?a:b);x=near.x;y=near.y;draw()}
 for(const k of ['pointerup','pointercancel','lostpointercapture'])area.addEventListener(k,end);
 area.addEventListener('click',e=>{if(pan&&e.detail){e.preventDefault();e.stopImmediatePropagation();pan=false}},true);
 area.addEventListener('wheel',e=>{e.preventDefault();z=clamp(z*Math.exp(-e.deltaY*.0019),.42,1.65);draw()},{passive:false});
 el.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>{z=clamp(z*1.22**Number(b.dataset.zoom),.42,1.65);draw()});
 const center=()=>{x=y=0;z=1;paint()};
 el.querySelector('.hreset').onclick=center;el.addEventListener('center',center);
 const watch=typeof ResizeObserver==='function'?new ResizeObserver(draw):null;
 if(watch)watch.observe(area);
 el.addEventListener('redraw',draw);window.addEventListener('resize',draw);populate();
 return ()=>{el.removeEventListener('center',center);el.removeEventListener('redraw',draw);if(watch)watch.disconnect();window.removeEventListener('resize',draw);if(raf)cancelAnimationFrame(raf)}
}
syncMotion();catalog();render();save();
