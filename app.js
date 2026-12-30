(()=>{const L=window.UXUILanguage;const t=s=>L?L.t(s):s;const num=n=>L?L.digits(n):String(n);const rtl=()=>document.documentElement.lang==='ar';const normalize=s=>s.normalize('NFKD').replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').toLowerCase();const key='samertall-uxui-saved';let saved;try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{saved=new Set()}const cards=Array.from(document.querySelectorAll('[data-card]')),grid=document.querySelector('#projects'),search=document.querySelector('#search'),sort=document.querySelector('#sort'),count=document.querySelector('#result-count'),empty=document.querySelector('#empty');let mode='all';const params=new URLSearchParams(location.search);if(params.get('category')&&['fintech','saas','mobile','commerce','systems'].includes(params.get('category')))mode=params.get('category');if(params.get('saved')==='1')mode='saved';
function updateSave(){document.querySelectorAll('[data-save]').forEach(b=>{const state=saved.has(b.dataset.save);b.setAttribute('aria-pressed',String(state));const label=b.querySelector('[data-save-label]');if(label)label.textContent=t(state?'Saved design':'Save design');if(!label){const title=b.closest('.project')?.querySelector('h3')?.textContent||'design';b.setAttribute('aria-label',(rtl()?(state?'إزالة من المحفوظات: ':'حفظ '):(state?'Remove saved ':'Save '))+title)}});document.querySelectorAll('[data-save-count]').forEach(x=>x.textContent=num(saved.size));try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{}}
const $=q=>document.querySelector(q);
const themeButton=$('#theme-toggle');
const themeKey='samertall-uxui-theme';
function syncTheme(){
 const dark=document.documentElement.dataset.theme!=='light';
 const label=t(dark?'Switch to light mode':'Switch to dark mode');
 themeButton.setAttribute('aria-label',label);themeButton.title=label;
 document.querySelector('meta[name="theme-color"]').content=dark?'#08080a':'#f4f2ec';
}
themeButton.onclick=()=>{
 const next=document.documentElement.dataset.theme==='light'?'dark':'light';
 document.documentElement.dataset.theme=next;
 try{localStorage.setItem(themeKey,next)}catch{}
 syncTheme();
};
addEventListener('pageshow',()=>{try{const t=localStorage.getItem(themeKey);if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch{}syncTheme()});
addEventListener('storage',ev=>{if(ev.key===themeKey&&(ev.newValue==='light'||ev.newValue==='dark')){document.documentElement.dataset.theme=ev.newValue;syncTheme()}});
syncTheme();

function update(){
 if(!grid)return;
 const q=normalize(search.value.trim());
 let total=0;
 for(const c of cards){
  c.hidden=!(mode==='all'||(mode==='saved'?saved.has(c.dataset.slug):c.dataset.category===mode))||!q.split(/\s+/).every(word=>normalize(c.dataset.text+' '+(L?.search[c.dataset.slug]||'')).includes(word));
  if(!c.hidden)total++;
 }
 document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===mode));
 $('[data-saved-nav]').setAttribute('aria-pressed',mode==='saved');
 $('#heading').textContent=t(mode==='saved'?'Saved designs':q?'Search results':'Collection');
 count.textContent=num(total);
 empty.hidden=total>0;
 grid.hidden=!total;
 const noSaved=mode==='saved'&&!saved.size;
 $('#empty h3').textContent=t(noSaved?'Your collection is empty':'No matching designs');
 $('#empty p').textContent=t(noSaved?'Bookmark a design to keep it on this device.':'Try another name or category.');
 const query=new URLSearchParams();
 if(mode==='saved')query.set('saved','1');
 else if(mode!=='all')query.set('category',mode);
 if(q)query.set('q',search.value);
 if(sort.value!=='curated')query.set('sort',sort.value);
 const path='/'+(query.size?'?'+query:'');
 history.replaceState(null,'',path+location.hash);
 try{sessionStorage.setItem('results',path+'#collection')}catch{}
}
function reorder(){
 const ordered=[...cards];
 if(sort.value!=='curated')ordered.sort((a,b)=>a.querySelector('h3').textContent.localeCompare(b.querySelector('h3').textContent,rtl()?'ar':'en')*(sort.value==='az'?1:-1));
 grid.append(...ordered);
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-save]');
 if(b){const slug=b.dataset.save;saved.has(slug)?saved.delete(slug):saved.add(slug);updateSave();update();return}
 const f=ev.target.closest('[data-filter]');
 if(f){mode=f.dataset.filter;update()}
 if(ev.target.closest('[data-saved-nav]')){
  if(!grid){location.href='/?saved=1#collection';return}
  mode=mode==='saved'?'all':'saved';search.value='';update();$('#collection').scrollIntoView();
 }
 if(ev.target.closest('#reset')){mode='all';search.value='';sort.value='curated';reorder();update()}
});
if(grid){
 search.value=params.get('q')||'';
 if(['az','za'].includes(params.get('sort'))){sort.value=params.get('sort');reorder()}
 search.oninput=()=>{update();$('#collection').scrollIntoView()};
 sort.onchange=()=>{reorder();update()};
 document.addEventListener('keydown',ev=>{if(ev.key==='/'&&!ev.metaKey&&!ev.ctrlKey&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)){ev.preventDefault();search.focus()}});
 const layouts=document.querySelectorAll('[data-layout]');
 function layout(name){
  grid.classList.toggle('list-view',name==='list');
  layouts.forEach(b=>b.setAttribute('aria-pressed',b.dataset.layout===name));
 }
 try{layout(localStorage.getItem('uxui-layout')==='list'?'list':'grid')}catch{}
 layouts.forEach(b=>b.onclick=()=>{layout(b.dataset.layout);try{localStorage.setItem('uxui-layout',b.dataset.layout)}catch{}});
 const slides=[...document.querySelectorAll('.slide')];
 let current=0;
 function show(n){
  current=(n+slides.length)%slides.length;
  slides.forEach((s,i)=>{s.hidden=i!==current;});
 }
 document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>show(current+Number(b.dataset.step)));

 swipe($('.hero'),n=>show(current+n));
}
function swipe(node,action){
 let x,y;
 node.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
 node.addEventListener('touchend',e=>{
 const dx=x-e.changedTouches[0].clientX;
 if(!node.classList.contains('zoomed')&&Math.abs(dx)>55&&Math.abs(dx)>Math.abs(y-e.changedTouches[0].clientY)*2)action(Math.sign(dx)*(rtl()?-1:1));
 });
}
let backResults=false;
if($('#back')){
 try{const path=sessionStorage.getItem('results');if(path?.startsWith('/?')){$('#back').href=path;backResults=true}}catch{}
 $('#back').textContent=t(backResults?'← Back to results':'← All projects');
 const progress=()=>{if($('.return-top'))$('.return-top').hidden=scrollY<innerHeight;$('progress').value=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)};
 addEventListener('scroll',progress,{passive:true});progress();
}
if($('#view')){
 const dialog=$('dialog'), stage=$('.stage'), img=$('.stage img'), items=[...document.querySelectorAll('.enlarge')];
 let i=0;
 function zoom(on){stage.classList.toggle('zoomed',on);$('#zoom').textContent=t(on?'Fit image':'Zoom in');stage.scrollTo(0,0)}
 function view(n){
  i=(n+items.length)%items.length;
  const src=items[i].firstElementChild;
  img.src=src.src;img.alt=src.alt;zoom(false);
  $('#position').textContent=num(i+1)+' / '+num(items.length);
  if(!dialog.open)dialog.showModal();
 }
 items.forEach((b,n)=>b.onclick=()=>view(n));
 $('#view').onclick=()=>{
  const at=items.findIndex(b=>b.getBoundingClientRect().bottom>innerHeight/2);
  view(at===-1?items.length-1:at);
 };$('#close').onclick=()=>dialog.close();
 $('#zoom').onclick=img.onclick=()=>zoom(!stage.classList.contains('zoomed'));
 $('#previous').onclick=()=>view(i-1);$('#following').onclick=()=>view(i+1);
 dialog.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();view(i+(e.key==='ArrowLeft'?-1:1)*(rtl()?-1:1))}};
 swipe(stage,n=>view(i+n));
 addEventListener('uxui-language-change',()=>{const source=items[i]?.firstElementChild;if(source)img.alt=source.alt;$('#zoom').textContent=t(stage.classList.contains('zoomed')?'Fit image':'Zoom in');$('#position').textContent=num(i+1)+' / '+num(items.length)});
}
addEventListener('pageshow',()=>{try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}updateSave();update()});
addEventListener('uxui-language-change',()=>{syncTheme();updateSave();if($('#back'))$('#back').textContent=t(backResults?'← Back to results':'← All projects');if(grid)reorder();update()});
updateSave();update()})();
