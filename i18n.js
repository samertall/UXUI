(() => {
  'use strict';
  const key='samertall-uxui-lang', root=document.documentElement;
  const data=window.UXUIArabic||{strings:{},search:{},titles:{}};
  const dictionary=data.strings, button=document.getElementById('lang-toggle');
  const ar=()=>root.lang==='ar';
  const digits=n=>ar()?String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]):String(n);
  const t=(s)=>{
    if(!ar())return s;
    if(Object.prototype.hasOwnProperty.call(dictionary,s))return dictionary[s];
    let m;
    if((m=s.match(/^Expand gallery \((\d+)\)$/)))return 'توسيع المعرض ('+digits(m[1])+')';
    if((m=s.match(/^Expand image (\d+)$/)))return 'تكبير الصورة '+digits(m[1]);
    if((m=s.match(/^(.+) artwork (\d+)$/)))return 'صورة تصميم '+(dictionary[m[1]]||m[1])+' '+digits(m[2]);
    if((m=s.match(/^\d+$/)))return digits(s);
    return s;
  };
  // Snapshot static text and accessibility labels exactly once; dynamic labels are managed by app.js.
  const dynamic='#lang-toggle,#heading,#result-count,#back,#zoom,#position,#empty h3,#empty p,[data-save-label],[data-save-count]';
  const nodes=[];
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  for(let n=walker.nextNode();n;n=walker.nextNode()){
    const el=n.parentElement;
    if(!el||el.closest('script,style,template,'+dynamic)||!n.nodeValue.trim())continue;
    nodes.push([n,n.nodeValue]);
  }
  const attrs=[];
  document.querySelectorAll('[aria-label],[title],[placeholder],[alt]').forEach(el=>{
    if(el===button||el.id==='theme-toggle'||el.matches('[data-save]')||el.closest('.stage'))return;
    for(const name of ['aria-label','title','placeholder','alt'])if(el.hasAttribute(name))attrs.push([el,name,el.getAttribute(name)]);
  });
  function apply(l,persist=true){
    root.lang=l==='ar'?'ar':'en';
    root.dir=ar()?'rtl':'ltr';
    for(const [n,original] of nodes){const trim=original.trim();n.nodeValue=original.replace(trim,t(trim));}
    for(const [el,name,original] of attrs)el.setAttribute(name,t(original));
    if(button){
      button.textContent=ar()?'English':'العربية';
      button.lang=ar()?'en':'ar';
      const label=ar()?'Switch to English':'التبديل إلى العربية';
      button.setAttribute('aria-label',label);button.title=label;
    }
    if(persist)try{localStorage.setItem(key,root.lang)}catch{}
    dispatchEvent(new Event('uxui-language-change'));
  }
  window.UXUILanguage={t,digits,isArabic:ar,search:data.search,titles:data.titles,apply};
  if(button)button.addEventListener('click',()=>apply(ar()?'en':'ar'));
  addEventListener('pageshow',()=>{try{const l=localStorage.getItem(key);if((l==='en'||l==='ar')&&l!==root.lang)apply(l,false)}catch{}});
  addEventListener('storage',e=>{if(e.key===key&&['en','ar'].includes(e.newValue))apply(e.newValue,false)});
  apply(root.lang,false);
})();
