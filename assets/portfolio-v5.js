'use strict';
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>Array.from(c.querySelectorAll(s));
const E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const short=v=>String(v??'').trim().replace(/[.。]+\s*$/u,'');
function url(v){if(typeof v!=='string'||!v.trim())return '';try{let u=new URL(v,location.href);return ['http:','https:','mailto:'].includes(u.protocol)?u.href:''}catch{return ''}}
function uiIcon(name){
 const shapes={
  external:'<path d="M5 14 14 5M7 5h7v7"/>',
  down:'<path d="M9 3v12m-5-5 5 5 5-5"/>',
  up:'<path d="M9 15V3m-5 5 5-5 5 5"/>',
  left:'<path d="M15 9H3m5-5L3 9l5 5"/>',
  right:'<path d="M3 9h12m-5-5 5 5-5 5"/>',
  play:'<path d="m6 3 9 6-9 6Z"/>',
  pause:'<path d="M6 3v12M12 3v12"/>'
 };
 return '<svg class="ui-icon ui-icon-'+name+'" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(shapes[name]||'')+'</svg>';
}
function link(v,label,cl=''){let u=url(v);return u?'<a class="'+E(cl)+'" href="'+E(u)+'"'+(/^https?:/.test(u)?' target="_blank" rel="noopener noreferrer"':'')+'>'+E(label)+(/^https?:/.test(u)?uiIcon('external'):'')+'</a>':''}
function heading(roman,title){return '<div class="section-head"><span class="section-number" aria-label="Section '+E(roman)+'">'+E(roman)+'</span><h2>'+E(title)+'</h2></div>'}
function collapsible(roman,title,id,preview,html){
 const key='panel-'+id;
 return '<section class="site-section collapsible-section" id="'+E(id)+'" data-collapsible><div class="section-head section-toggle-head"><h2 class="section-heading"><button type="button" class="section-toggle" aria-expanded="false" aria-controls="'+key+'"><span class="section-number">'+E(roman)+'</span><span class="section-toggle-title">'+E(title)+'</span><span class="section-mark" aria-hidden="true"></span></button></h2></div><p class="section-preview">'+E(preview)+'</p><div class="section-expanded" id="'+key+'" hidden>'+html+'</div></section>';
}
function setupCvLinks(p){
 const cvs={work:{url:p.cv_work_url,show:p.show_cv_work},phd:{url:p.cv_phd_url,show:p.show_cv_phd}};
 $$('[data-cv]').forEach(a=>{const x=cvs[a.dataset.cv];const src=x&&url(x.url);
 if(!x||x.show!==true||!src){a.hidden=true;return}
 a.href=src;a.hidden=false;
 });
}
function setupContactActions(){
 const copyButton=$('.copy-email');
 if(!copyButton)return;
 copyButton.addEventListener('click',async()=>{
  const value=copyButton.getAttribute('data-copy-email');
  if(!value)return;
  let copied=false;
  try{
   if(navigator.clipboard&&navigator.clipboard.writeText){
    await navigator.clipboard.writeText(value);copied=true;
   }
  }catch(err){}
  if(!copied){
   let input;
   try{
    input=document.createElement('textarea');
    input.value=value;input.setAttribute('readonly','');
    input.style.position='fixed';input.style.opacity='0';
    document.body.appendChild(input);input.select();
    copied=document.execCommand('copy');
   }catch(err){}
   finally{if(input)input.remove()}
  }
  const status=$('.copy-feedback');
  if(status)status.textContent=copied?'Email address copied':'Select the email address to copy';
 });
}
function setupTopLink(){
 const link=$('[data-back-to-top]');
 if(!link)return;
 link.addEventListener('click',event=>{
  event.preventDefault();
  const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({top:0,left:0,behavior:reduce?'auto':'smooth'});
  if(window.history&&window.history.replaceState){
   window.history.replaceState(null,'',window.location.pathname+window.location.search);
  }
 });
}
function setupDisclosures(){
 $$('[data-collapsible]').forEach(section=>{
 const button=$('.section-toggle',section),panel=$('.section-expanded',section);
 function set(open){button.setAttribute('aria-expanded',String(open));panel.hidden=!open;section.classList.toggle('is-expanded',open)}
 button.addEventListener('click',()=>set(button.getAttribute('aria-expanded')!=='true'));
 section.openPanel=()=>set(true);
 });
 const byHash=()=>{
   const id=decodeURIComponent(location.hash.replace(/^#/,''));
   if(!id)return;
   const target=document.getElementById(id);if(!target)return;
   const section=target.closest('[data-collapsible]');
   if(section)section.openPanel();
 };
 document.addEventListener('click',event=>{
  const anchor=event.target.closest('a[href^="#"]');if(!anchor)return;
  const targetId=decodeURIComponent(anchor.getAttribute('href').slice(1));
  const target=document.getElementById(targetId);if(!target)return;
  const section=target.closest('[data-collapsible]');if(section)section.openPanel();
 });
 window.addEventListener('hashchange',byHash);
 byHash();
}
const safeId=s=>String(s||'').replace(/[^a-zA-Z0-9_-]/g,'');
function setupProjectNavigation(){
 const scrollToProject=id=>{
  const entry=document.getElementById(id);
  if(!entry||!entry.matches('details.project-entry'))return;
  entry.closest('[data-collapsible]')?.openPanel?.();entry.open=true;
  const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  requestAnimationFrame(()=>entry.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'}));
 };
 const openFromHash=()=>{
  const id=decodeURIComponent(location.hash.replace(/^#/,''));if(id.startsWith('project-'))scrollToProject(id);
 };
 window.addEventListener('hashchange',openFromHash);
 document.addEventListener('click',event=>{
  const anchor=event.target.closest('a[href^="#project-"]');
  if(!anchor)return;
  const id=decodeURIComponent(anchor.getAttribute('href').slice(1));
  requestAnimationFrame(()=>scrollToProject(id));
 });
 openFromHash();
}
function rotatingMedia(items,alt,extra=''){
 const list=(items||[]).map(v=>typeof v==='string'?{url:v,caption:alt}:v).filter(v=>url(v.url));
 return list.map((v,i)=>'<img class="'+E(extra)+' rotating-media-image'+(i===0?' is-active':'')+'" src="'+E(url(v.url))+'" alt="'+E(v.caption||alt)+'" loading="lazy"'+(i?' hidden':'')+'>').join('');
}
function carouselMarkup(cards,count,label,extra=''){
 return count?'<div class="evidence-carousel '+E(extra)+'" role="region" aria-roledescription="carousel" aria-label="'+E(label)+'"><div class="evidence-gallery evidence-carousel-track" tabindex="0" aria-label="Swipe or use arrow keys">'+cards+'</div><div class="evidence-carousel-controls"><span class="evidence-carousel-count" aria-live="polite">1 / '+count+'</span><div class="evidence-carousel-buttons"><button type="button" class="evidence-carousel-prev" aria-label="Previous item">'+uiIcon('left')+'</button><button type="button" class="evidence-carousel-next" aria-label="Next item">'+uiIcon('right')+'</button></div></div></div>':'';
}
function documentGallery(items,label){
 const valid=(items||[]).map(v=>typeof v==='string'?{url:v}:v).filter(v=>url(v.url));
 if(!valid.length)return '';
 const cards=valid.map((v,i)=>{const caption=v.caption||label+' — page '+(i+1),src=url(v.url);return '<button type="button" class="evidence-image credential-image" data-lightbox-src="'+E(src)+'" data-lightbox-caption="'+E(caption)+'" data-lightbox-alt="'+E(caption)+'" aria-label="'+E('Open '+caption)+'"><span class="evidence-image-frame is-paper"><img src="'+E(src)+'" alt="'+E(caption)+'" loading="lazy"></span><small>'+E(caption)+'</small></button>'}).join('');
 return valid.length>1?carouselMarkup(cards,valid.length,label,'credential-carousel'):'<div class="evidence-gallery credential-gallery">'+cards+'</div>';
}
function setupRotatingMedia(){
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const groups=$$('[data-rotating-media]').filter(g=>g.querySelectorAll('.rotating-media-image').length>1);
 if(!groups.length)return;
 const visible=new Set();
 const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>entries.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target)),{threshold:.15}):null;
 groups.forEach(g=>{if(observer)observer.observe(g);else visible.add(g)});
 setInterval(()=>{if(document.hidden)return;groups.forEach(g=>{
  if(!visible.has(g)||g.closest('.showcase-slide:not(.is-current)')||g.closest('.showcase')?.matches(':hover,:focus-within')||g.closest('a')?.matches(':focus-visible')||g.matches(':hover'))return;
  const imgs=$$('.rotating-media-image',g),i=imgs.findIndex(x=>!x.hidden),next=(i+1)%imgs.length;
  imgs.forEach((img,j)=>{img.hidden=j!==next;img.classList.toggle('is-active',j===next)});
 })},2600);
}
function intro(p,projects,pubs){return '<section id="home" class="intro-section"><div class="intro-grid"><div class="intro-main"><div class="intro-label">'+E('ACADEMIC & ENGINEERING PORTFOLIO')+'</div><h1>'+E(p.name||'Vasilii Andreev')+'</h1><p class="profession">'+E(p.professional_title||'Civil & Structural Engineer')+'</p><p class="intro-scope">'+E(p.intro_scope||'Structural design of buildings and bridges')+'</p><p class="research-status">'+E(p.postgraduate_label||'Postgraduate Researcher')+'</p></div>'+showcase(projects,pubs)+'</div><div class="intro-foot"><span class="intro-spacer"></span><a class="text-link" href="#research">Explore '+uiIcon('down')+'</a>'+(p.show_cv===true?link(p.resume_url,'Academic CV','text-link'):'')+'</div></section>'}
function mergeWorks(projects,pubs){
 const eligible=[
  ...(projects||[]).filter(x=>x.visible!==false).map(x=>({...x,entryType:'project'})),
  ...(pubs||[]).filter(x=>x.visible!==false&&x.type!=='Conference abstract').map(x=>({...x,entryType:'publication'}))
 ].filter(x=>x.show_media===true&&url(x.cover_image));
 const selected=eligible.filter(x=>Number.isFinite(x.showcase_order));
 return (selected.length?selected.sort((a,b)=>a.showcase_order-b.showcase_order):eligible).slice(0,6);
}
function showcase(projects,pubs){
 const items=mergeWorks(projects,pubs);if(!items.length)return '';
 const slides=items.map((x,i)=>{
  const paper=x.entryType==='publication',type=paper?'PUBLICATION':'PROJECT';
  const views=x.show_media===true?(x.showcase_images?.length?x.showcase_images:[x.cover_image||x.gallery?.[0]?.url||x.analysis_model?.url||x.calculations?.[0]?.url].filter(Boolean)):[];
  const photo=views.length?rotatingMedia(views,(paper?'First page: ':'')+x.title,'showcase-image'):'<div class="showcase-canvas '+(paper?'canvas-publication':'canvas-project')+'" aria-hidden="true"><span class="canvas-motif"></span></div>';
  const excerpt=paper?short(x.venue):short(x.summary);
  const dest=paper?'#publication-'+(safeId(x.slug)||String((pubs||[]).filter(y=>y.visible!==false).findIndex(y=>y.title===x.title)+1)):'#project-'+safeId(x.slug);
  const external='';
  const title=short(x.title);
  return '<article class="showcase-slide'+(i===0?' is-current':'')+'" role="group" aria-roledescription="slide" aria-label="'+(i+1)+' of '+items.length+'" aria-hidden="'+(i===0?'false':'true')+'" data-item-type="'+type+'"><div class="showcase-image-region" data-rotating-media>'+photo+'</div><div class="showcase-slide-copy"><span class="showcase-category">'+type+' · '+E(x.year||'')+'</span><h3>'+E(title)+'</h3><p>'+E(excerpt)+'</p><a class="showcase-link" href="'+E(dest)+'"'+external+' aria-label="Explore '+E(title)+'">View '+uiIcon('external')+'</a></div></article>';
 }).join('');
 return '<aside class="showcase" role="region" aria-roledescription="carousel" aria-label="Selected works"><div class="showcase-top"><span>SELECTED WORKS</span><span class="showcase-counter" aria-live="off">01 / '+String(items.length).padStart(2,'0')+'</span></div><div class="showcase-viewport" tabindex="0" aria-label="Selected works. Swipe or use arrow keys.">'+slides+'</div><div class="showcase-controls"><button type="button" class="showcase-play" aria-label="Pause slideshow" aria-pressed="true">'+uiIcon('pause')+'</button><div class="showcase-buttons"><button type="button" class="showcase-prev" aria-label="Previous work">'+uiIcon('left')+'</button><button type="button" class="showcase-next" aria-label="Next work">'+uiIcon('right')+'</button></div></div></aside>'
}
function carouselStart(enabled){
 const root=$('.showcase');if(!root)return;
 const slides=$$('.showcase-slide',root),view=$('.showcase-viewport',root),counter=$('.showcase-counter',root),control=$('.showcase-play',root);
 let n=0,paused=enabled===false,hover=false,focused=false,timer=null,inViewport=true;
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{inViewport=entries[0]?.isIntersecting??true},{threshold:.1});
  observer.observe(root);
 }
 const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduce)paused=true;
 const setPauseUI=()=>{control.innerHTML=uiIcon(paused?'play':'pause');control.setAttribute('aria-pressed',String(!paused));control.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow')};
 function show(next){
  n=(next+slides.length)%slides.length;
  slides.forEach((s,i)=>{const active=i===n;s.classList.toggle('is-current',active);s.setAttribute('aria-hidden',String(!active));s.querySelectorAll('a,button').forEach(el=>{el.tabIndex=active?0:-1})});
  counter.textContent=String(n+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0')
 }
 function schedule(){clearInterval(timer);if(!paused&&!reduce)timer=setInterval(()=>{if(!document.hidden&&inViewport&&!hover&&!focused)show(n+1)},5000)}
 $('.showcase-prev',root).addEventListener('click',()=>{show(n-1);schedule()});
 $('.showcase-next',root).addEventListener('click',()=>{show(n+1);schedule()});
 control.addEventListener('click',()=>{paused=!paused;setPauseUI();schedule()});
 root.addEventListener('mouseenter',()=>hover=true);
 root.addEventListener('mouseleave',()=>hover=false);
 root.addEventListener('focusin',()=>{focused=true;});
 root.addEventListener('focusout',()=>{if(!root.contains(document.activeElement)){focused=false;}});
 view.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(n+(e.key==='ArrowRight'?1:-1));schedule()}});
 let touch=null;view.addEventListener('touchstart',e=>{const t=e.changedTouches[0];touch={x:t.clientX,y:t.clientY}},{passive:true});
 view.addEventListener('touchend',e=>{if(!touch)return;const t=e.changedTouches[0],dx=t.clientX-touch.x,dy=t.clientY-touch.y;touch=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3){show(n+(dx<0?1:-1));schedule()}},{passive:true});
 show(0);setPauseUI();schedule()
}
function research(p,pubs){
 const topics=(p.research_areas||[]).map((x,i)=>'<article class="topic" id="research-topic-'+(i+1)+'"><span class="topic-index">'+String(i+1).padStart(2,'0')+'</span><div><h3>'+E(x.title)+'</h3><p>'+E(short(x.description))+'</p></div></article>').join('');
 const all=(pubs||[]).filter(x=>x.visible!==false);
 const papers=all.filter(x=>x.type!=='Conference abstract');
 const abstracts=all.filter(x=>x.type==='Conference abstract');
 const renderPaper=(x,i)=>{
  const id='publication-'+(safeId(x.slug)||String(i+1));
  const meta=[x.type,x.status&&x.status!=='Published'?x.status:''].filter(Boolean).join(' · ');
  const inner='<span class="paper-year">'+E(x.year||'')+'</span><span class="paper-main"><span class="paper-meta">'+E(meta)+'</span><span class="paper-title">'+E(short(x.title))+'</span><span class="paper-citation">'+E([x.authors,x.venue].filter(Boolean).join(' · '))+'</span></span><span class="plus" aria-hidden="true"></span>';
  const primary=url(x.researchgate_url)?link(x.researchgate_url,'Read on ResearchGate','paper-action paper-action-primary'):'';
  const source=link(x.url,x.source_label||'Original publication','paper-action'+(primary?'':' paper-action-primary'));
  const actions=[primary,source].filter(Boolean).join('');
  return '<li class="paper" id="'+E(id)+'"><details class="paper-entry"><summary class="paper-inner">'+inner+'</summary><div class="paper-expanded">'+(x.original_title?'<p class="paper-original-title" lang="ru">'+E(x.original_title)+'</p>':'')+(x.abstract?'<h5>Overview</h5><p class="paper-abstract">'+E(x.abstract)+'</p>':'')+'<div class="paper-actions">'+actions+'</div></div></details></li>';
 };
 const paperCards=papers.map(renderPaper).join('');
 const abstractCards=abstracts.map(renderPaper).join('');
 const abstractSection=abstractCards?'<div class="subsection-head conference-abstract-head" id="conference-abstracts"><h3>Conference abstracts</h3></div><ol class="paper-list paper-list-abstracts">'+abstractCards+'</ol>':'';
 return '<section class="site-section" id="research">'+heading('I','Research')+(p.research_question?'<div class="research-direction"><h3>Proposed PhD research</h3><p class="research-question">'+E(p.research_question)+'</p>'+(p.research_context?'<p>'+E(p.research_context)+'</p>':'')+'</div>':'')+'<div class="topic-list" id="research-areas">'+topics+'</div><div class="subsection-head" id="publications"><h3>Publications</h3></div><ol class="paper-list">'+paperCards+'</ol>'+abstractSection+'</section>'
}
function floorAssessmentResults(x){
 const rows=x.calculation_results||[];
 const table=(items)=>items.length?'<div class="floor-assessment-table-wrap"><table class="floor-assessment-table"><thead><tr><th scope="col">Section / check</th><th scope="col">Calculated action</th><th scope="col">Resistance</th><th scope="col">Utilisation</th><th scope="col">Reserve</th></tr></thead><tbody>'+items.map(r=>'<tr'+(r.check==='Bending moment Mx'?' class="is-governing"':'')+'><th scope="row">'+E(r.check)+'</th><td>'+E(r.result)+'</td><td>'+E(r.limit||'—')+'</td><td>'+E(r.utilisation||'—')+'</td><td>'+E(r.reserve||'—')+'</td></tr>').join('')+'</tbody></table></div>':'';
 const beams=rows.filter(r=>r.group==='Beams');
 const slab=rows.filter(r=>r.group==='Slab');
 const other=rows.filter(r=>r.group==='Additional slab actions');
 return '<div class="floor-assessment-results-inner">'+
  '<div class="floor-assessment-governing"><span>Governing verification</span><strong>Slab bending Mx · 20.0 / 25.19 kN·m</strong><small>79.4% utilisation · 20% remaining reserve</small></div>'+
  (x.calculation_summary?'<p class="floor-assessment-summary">'+E(x.calculation_summary)+'</p>':'')+
  (beams.length?'<h5>Existing beams · Bm1 and Bm2</h5>'+table(beams):'')+
  (slab.length?'<h5>Reinforced-concrete slab</h5>'+table(slab):'')+
  (other.length?'<p class="floor-assessment-other"><strong>Other reported slab actions:</strong> '+other.map(r=>E(r.check)+': '+E(r.result)).join('; ')+'. No separate resistance comparison is provided for these components in the source summary.</p>':'')+
  (x.outcome?'<p class="floor-assessment-recommendation"><strong>Report recommendation:</strong> '+E(x.outcome)+'</p>':'')+
  (x.calculation_note?'<p class="floor-assessment-note">'+E(x.calculation_note)+'</p>':'')+
 '</div>';
}
function mediaOf(x){
 if(x.show_media!==true)return '';
 const imageCards=(items,kind,label)=>{
  const valid=(items||[]).filter(g=>url(g.url));
  const cards=valid.map(g=>{
   const src=url(g.url),caption=short(g.caption||x.title||'Project image');
   const image='<img alt="'+E(caption)+'" src="'+E(src)+'" loading="lazy">';
   const media='<span class="evidence-image-frame'+(g.white_canvas===true||kind==='technical'?' is-paper':' is-photo')+'">'+image+'</span>';
   return '<button type="button" class="evidence-image '+(kind==='technical'?'is-technical':'')+'" data-lightbox-src="'+E(src)+'" data-lightbox-caption="'+E(caption)+'" data-lightbox-alt="'+E(caption)+'" aria-label="Open image full screen: '+E(caption)+'">'+media+'<small>'+E(caption)+'</small></button>';
  }).join('');
  if(!cards)return '';
  if(x.gallery_carousel===true&&valid.length<=4)return '<div class="evidence-gallery is-grid-two">'+cards+'</div>';
  if(x.gallery_carousel!==true||valid.length<2)return '<div class="evidence-gallery is-grid-two">'+cards+'</div>';
  return '<div class="evidence-carousel" role="region" aria-roledescription="carousel" aria-label="'+E(label||'Project images')+'"><div class="evidence-gallery evidence-carousel-track" tabindex="0" aria-label="Browse images with arrow keys or swipe">'+cards+'</div><div class="evidence-carousel-controls"><span class="evidence-carousel-count" aria-live="polite">1 / '+valid.length+'</span><div class="evidence-carousel-buttons"><button type="button" class="evidence-carousel-prev" aria-label="Previous image" disabled>'+uiIcon('left')+'</button><button type="button" class="evidence-carousel-next" aria-label="Next image">'+uiIcon('right')+'</button></div></div></div>';
 };
 const fileCards=(items)=>{
  const cards=(items||[]).filter(d=>url(d.url)).map(d=>{
   const href=url(d.url),powerPoint=/\.pptx?$/i.test(href.split(/[?#]/)[0]);
   const label=short(d.label||'Project document').replace(/\s*·\s*(PDF|PPTX)$/i,'');
   const type=powerPoint?'PPTX':'PDF',action=powerPoint?'Download':'Open';
   const icon=powerPoint?uiIcon('down'):uiIcon('external');
   const attrs=powerPoint?' download':' target="_blank" rel="noopener noreferrer"';
   return '<a class="evidence-document" href="'+E(href)+'"'+attrs+'><span>'+E(label)+'</span><span>'+action+' '+type+' '+icon+'</span></a>';
  }).join('');
  return cards?'<div class="evidence-gallery evidence-file-list">'+cards+'</div>':'';
 };
 const documentGrid=(items,extra='')=>{
  const cards=items.filter(d=>url(d.url)).map(d=>{
   const href=url(d.url),powerPoint=/\.pptx?$/i.test(href.split(/[?#]/)[0]);
   const label=short(d.label||'Project document').replace(/\s*·\s*(PDF|PPTX)$/i,'');
   const type=powerPoint?'PPTX':'PDF',action=powerPoint?'Download':'Open';
   const icon=powerPoint?uiIcon('down'):uiIcon('external');
   const attrs=powerPoint?' download':' target="_blank" rel="noopener noreferrer"';
   return '<a class="project-document-card" href="'+E(href)+'"'+attrs+' aria-label="'+E(action+' '+type+': '+label)+'"><span class="project-document-title">'+E(label)+'</span><span class="project-document-open" aria-hidden="true">'+type+' '+icon+'</span></a>';
  }).join('');
  return cards?'<div class="project-document-grid '+E(extra)+'">'+cards+'</div>':'';
 };
 const drawingPreviews=(items,stacked=false)=>{
  const cards=items.filter(d=>url(d.url)).map(d=>{
   const href=url(d.url),label=short(d.label||'Technical drawing').replace(/\s*·\s*PDF$/i,'');
   return '<a class="project-document-card project-drawing-preview-card" href="'+E(href)+'" target="_blank" rel="noopener noreferrer" aria-label="'+E('Open PDF: '+label)+'"><span class="project-drawing-preview-frame" data-pdf-preview="'+E(href)+'"><canvas hidden aria-hidden="true"></canvas><span class="project-drawing-preview-status" aria-hidden="true">Loading drawing preview…</span></span><span class="project-drawing-preview-caption"><span class="project-document-title">'+E(label)+'</span><span class="project-document-open" aria-hidden="true">PDF '+uiIcon('external')+'</span></span></a>';
  }).join('');
  return cards?'<div class="project-document-grid project-drawing-grid'+(stacked?' is-stacked':'')+'">'+cards+'</div>':'';
 };
 const section=(title,body,extra='')=>body?'<section class="project-media-section '+extra+'"><div class="project-media-heading"><h4>'+E(title)+'</h4></div>'+body+'</section>':'';
 const visualisations=imageCards(x.gallery,'visual','Visualisations');
 const designAlternatives=x.slug==='orthotropic-deck-bridge-superstructure'?(x.design_alternatives||[]).reduce((out,g,i,a)=>i%2===0?out+'<div class="ortho-variant-pair"><h5>Variant '+String(i/2+1).padStart(2,'0')+'</h5>'+imageCards(a.slice(i,i+2),'technical','Design variant '+(i/2+1))+'</div>':out,''):imageCards(x.design_alternatives,'technical','Design alternatives');
 const designAlternativeDrawings=drawingPreviews(x.design_alternative_drawings||[]);
 const designAlternativeMedia=designAlternativeDrawings||designAlternatives;
 const calculationImages=imageCards(x.calculations,'technical','Calculation illustrations');
 const softwareNote=x.calculation_software?'<p class="project-calculation-software"><strong>Calculation software:</strong> '+E(x.calculation_software)+'</p>':'';
 const model=x.analysis_model?'<div class="analysis-model-feature"><h5>Finite-element model</h5>'+imageCards([x.analysis_model],'technical','Finite-element model')+'</div>':'';
 const contextImages=imageCards(x.context_images,'technical','Existing floor and loading layouts');
 const calculations=calculationImages?softwareNote+model+(model?'<h5 class="analysis-model-heading">Internal forces and displacements</h5>':'')+calculationImages:softwareNote+model;
 const resultRows=x.slug==='industrial-floor-assessment'?[]:(x.calculation_results||[]);
  const resultCards=resultRows.map(r=>{
  const metrics=[['Result',r.result],['Limit',r.limit],['Utilisation',r.utilisation],['Reserve',r.reserve],['Settlement',r.settlement]].filter(v=>v[1]).map(([label,value])=>'<div class="project-result-metric"><small>'+E(label)+'</small><strong>'+E(value)+'</strong></div>').join('');
  return '<article class="project-result-card"><span class="project-result-group">'+E(r.group||'')+'</span><h5>'+E(r.check||'')+'</h5><div class="project-result-metrics">'+metrics+'</div><p class="project-result-location">'+E(r.location||'')+'</p></article>';
 }).join('');
 const resultSummary=x.calculation_summary?'<p class="project-results-summary">'+E(x.calculation_summary)+'</p>':'';
 const resultNote=x.calculation_note?'<p class="project-results-note">'+E(x.calculation_note)+'</p>':'';
 const results=resultCards?resultSummary+'<div class="project-results-grid">'+resultCards+'</div>'+resultNote:'';
  const floorResults=x.slug==='industrial-floor-assessment'?floorAssessmentResults(x):'';
 const drawings=x.drawing_carousel===true?carouselMarkup(drawingPreviews(x.drawings||[]).replace(/^<div[^>]*>/,'').replace(/<\/div>$/,''),(x.drawings||[]).length,'Technical drawings','drawing-carousel'):fileCards(x.drawings);
 const documents=fileCards(x.documents);
 const presentation=x.presentation&&url(x.presentation.url)?fileCards([x.presentation]):'';
 const groupedDocuments=x.grouped_documents===true||x.slug==='alarchin-bridge-rehabilitation';
 const selectedDrawings=groupedDocuments?(x.drawings||[]).filter(d=>d.highlight===true):[];
 const remainingDrawings=groupedDocuments?(x.drawings||[]).filter(d=>d.highlight!==true):[];
 const selected=groupedDocuments?drawingPreviews(selectedDrawings,x.drawing_previews_stacked===true):'';
 const grouped=groupedDocuments?documentGrid([
  ...remainingDrawings,
  ...(x.documents||[]),
  ...(x.presentation?[x.presentation]:[]),
  ...(x.presentation_source?[x.presentation_source]:[])
 ]):'';
 const disclosure=(title,body,extra='')=>body?'<details class="project-media-section project-media-disclosure '+E(extra)+'"><summary class="project-media-heading"><span class="project-results-title">'+E(title)+'</span><span class="plus" aria-hidden="true"></span></summary><div class="project-results-panel">'+body+'</div></details>':'';

 if(x.case_study?.metrics?.length){
  const c=x.case_study,base='case-'+safeId(x.slug);
  const panel=(key,title,body,open=false)=>body?'<details class="project-media-section project-media-disclosure case-panel" id="'+E(base+'-'+key)+'"'+(open?' open':'')+'><summary class="project-media-heading"><span class="project-results-title">'+E(title)+'</span><span class="plus" aria-hidden="true"></span></summary><div class="project-results-panel">'+body+'</div></details>':'';
  const note=t=>t?'<p class="case-note">'+E(t)+'</p>':'';
  const drawing=d=>d&&url(d.url)&&url(d.preview)?'<figure class="case-drawing"><button type="button" class="evidence-image is-technical" data-lightbox-src="'+E(url(d.preview))+'" data-lightbox-caption="'+E(d.label)+'" data-lightbox-alt="'+E(d.label)+'" aria-label="'+E('Enlarge '+d.label)+'"><img src="'+E(url(d.preview))+'" alt="'+E(d.label)+'" loading="lazy"></button><figcaption><span>'+E(d.label)+'</span>'+link(d.url,'Open full PDF','case-document-link')+'</figcaption></figure>':'';
  const kpis=c.metrics.map(v=>'<div class="case-metric"><strong>'+E(v.value)+'</strong><span class="case-unit">'+E(v.unit)+'</span><small>'+E(v.label)+'</small></div>').join('');
  const variants=(c.variants||[]).map(v=>{
   const label=v.name+' — '+v.heading;
   const plan='<button class="case-plan evidence-image" type="button" data-lightbox-src="'+E(url(v.image))+'" data-lightbox-caption="'+E(label)+'" data-lightbox-alt="'+E(label)+'" aria-label="'+E('Enlarge '+v.name+' pedestrian-flow diagram')+'"><img src="'+E(url(v.image))+'" alt="'+E(v.name+' pedestrian-flow diagram')+'" loading="lazy"></button>';
   const sheet=drawingPreviews([{url:v.pdf,label:'Technical drawing'}]);
   return '<article class="case-variant'+(v.chosen?' is-selected':'')+'"><header><span>'+E(v.name)+'</span>'+(v.chosen?'<span class="case-selected">Selected</span>':'')+'</header><h5>'+E(v.heading)+'</h5><div class="case-variant-media"><div class="case-variant-scheme">'+plan+'<span class="case-media-caption">Pedestrian-flow diagram</span></div><div class="case-variant-sheet">'+sheet+'</div></div><div class="case-variant-summary"><div class="case-variant-quantity"><strong>'+E(v.volume)+' <small>m³</small></strong><span>Reported total quantity</span></div><p>'+E(v.description)+'</p></div></article>';
  }).join('');
  const contextItems=x.gallery||[];
  const contextWall='<div class="case-context-column">'+imageCards(contextItems.filter((item,index)=>index===0||index===2),'visual','Site photographs and pedestrian plan')+'</div><div class="case-context-column">'+imageCards(contextItems.filter((item,index)=>index===1),'visual','Aerial site view')+drawing(c.topography)+'</div>';
  const nav=[['context','Site & demand'],['alternatives','Alternatives'],['structure','Structure'],['analysis','FE analysis'],['results','Results'],['construction','Construction'],['documents','Documents']].map(([key,label])=>'<a href="#'+E(base+'-'+key)+'">'+E(label)+'</a>').join('');
  const stages=(c.construction_steps||[]).map(t=>'<li>'+E(t)+'</li>').join('');
  return '<div class="project-media-groups case-study"><div class="case-metrics">'+kpis+'</div><nav class="case-nav" aria-label="Case study sections">'+nav+'</nav>'+
   panel('context','01 / Site & pedestrian demand',note(c.context_note)+'<div class="case-context">'+contextWall+'</div>',true)+
   panel('alternatives','02 / Design alternatives','<div class="case-variants">'+variants+'</div>'+note(c.comparison_note),true)+
   panel('structure','03 / Selected structural solution',drawing(c.structure),true)+
   panel('analysis','04 / Finite-element model & load cases',softwareNote+note(c.model_note)+'<div class="case-model">'+imageCards(c.model,'technical','Finite-element model')+'</div><h5 class="case-subhead">Design load combinations / ULS</h5>'+imageCards(c.design_loads,'technical','Design load combinations')+'<h5 class="case-subhead">Characteristic load combinations / SLS</h5>'+imageCards(c.characteristic_loads,'technical','Characteristic load combinations'))+
   panel('results','05 / Critical calculation results',results,true)+
   panel('construction','06 / Construction sequence','<ol class="case-steps">'+stages+'</ol>'+drawing(c.construction))+
   panel('documents','07 / Project documents',grouped)+'</div>';
 }
 const html=[
  section('Visualisations',visualisations,'visualisations-section'),
  section('Design alternatives',designAlternativeMedia,'design-alternatives-section'),
  section('Existing floor and loading layout',contextImages,'floor-context-section'),
  section('Calculation illustrations',calculations,'calculations-section'),
  floorResults?section('Assessment results',floorResults,'floor-assessment-results'):'',
  groupedDocuments?section('Technical drawings',selected,'drawings-section'):'',
  disclosure('Critical calculation results',results,'results-section project-results-disclosure'),
  groupedDocuments?disclosure('Project documents',grouped,'project-documents-section'):section('Technical drawings',drawings,'drawings-section'),
  groupedDocuments?'':section('Calculation summary',documents,'documents-section'),
  groupedDocuments?'':section('Project presentation',presentation,'presentation-section')
 ].join('');
 return html?'<div class="project-media-groups">'+html+'</div>':'';
}
function projects(rows){
 const visible=(rows||[]).filter(x=>x.visible!==false);
 const group=kind=>visible.filter(x=>x.kind===kind).map((x,i)=>{
  const facts=[['Contribution',x.role],['Project stage',x.project_stage],['Construction status',x.construction_status],['Context',x.challenge],['Approach',x.approach],['Outcome',x.outcome],['Scope',x.scope_note],['Recognition',x.recognition],['Methods',x.methods],['Software used',x.software_used]].filter(y=>y[1]);
  const detail=facts.map(([k,v])=>'<div class="project-fact"><dt>'+E(k)+'</dt><dd>'+E(short(v))+'</dd></div>').join('');
  const recognitionLink=url(x.recognition_url)?'<p class="project-recognition-source"><a href="'+E(url(x.recognition_url))+'" target="_blank" rel="noopener noreferrer">Official award entry '+uiIcon('external')+'</a></p>':'';
  const externalLinks=(x.external_links||[]).filter(d=>url(d.url)).map(d=>'<p class="project-recognition-source"><a href="'+E(url(d.url))+'" target="_blank" rel="noopener noreferrer">'+E(d.label||'Project reference')+' '+uiIcon('external')+'</a></p>').join('');
  const projectId='project-'+safeId(x.slug);
  return '<details class="project-entry'+(x.case_study?.metrics?.length?' project-case-entry':'')+'" id="'+E(projectId)+'"><summary><span class="project-index">'+String(i+1).padStart(2,'0')+'</span><span class="project-info"><span class="project-title">'+E(short(x.title))+'</span><span class="project-description">'+E(short(x.summary))+'</span><span class="project-discipline">'+E(x.discipline||'')+'</span></span><span class="project-year">'+E(x.year||'')+'</span><span class="plus" aria-hidden="true"></span></summary><div class="project-expanded"><dl>'+detail+'</dl>'+recognitionLink+mediaOf(x)+(externalLinks?'<div class="project-external-links">'+externalLinks+'</div>':'')+'</div></details>';
 }).join('');
 const academic=group('Academic'),professional=group('Professional');
 return '<section class="site-section" id="projects">'+heading('II','Projects')+(academic?'<div class="subsection-head" id="academic-projects"><h3>Academic projects</h3></div><div class="project-list">'+academic+'</div>':'')+(professional?'<div class="subsection-head project-group" id="professional-projects"><h3>Professional projects</h3></div><div class="project-list">'+professional+'</div>':'')+'</section>';
}
function education(rows){
 const cards=(rows||[]).filter(x=>x.visible!==false).map((x,i)=>{
  const courses=(x.subjects||[]).map(s=>'<li>'+E(short(s))+'</li>').join('');
  const competences=(x.competencies||[]).map(s=>'<li>'+E(short(s))+'</li>').join('');
  const ongoing=x.in_progress===true||/present|current|ongoing/i.test(x.period||'');
  const images=ongoing?'':documentGallery(x.diploma_images,'Diploma');
  const doc=ongoing?'':images?images:x.show_diploma===true&&url(x.diploma_url)?'<div class="education-diploma-preview">'+educationPdfViewer(url(x.diploma_url),x.diploma_label||'Diploma')+'<a href="'+E(url(x.diploma_url))+'" target="_blank" rel="noopener noreferrer">Open '+E(x.diploma_label||'diploma')+' '+uiIcon('external')+'</a></div>':'<div class="education-diploma-placeholder" aria-label="Diploma preview not uploaded"><span class="diploma-paper" aria-hidden="true"></span><span>Diploma to be added</span></div>';
  const learning='<div class="education-learning">'+(x.qualification_details?.length?'<h4>Qualification</h4><ul>'+x.qualification_details.map(t=>'<li>'+E(t)+'</li>').join('')+'</ul>':'')+(courses?'<h4>Selected subjects / research areas</h4><ul>'+courses+'</ul>':'')+(competences?'<h4>Competencies</h4><ul>'+competences+'</ul>':'')+'</div>';
  const summary='<summary><span class="education-date">'+E(x.period)+'</span><span class="edu-primary"><span class="education-title">'+E(x.qualification)+'</span><span class="education-institution">'+E(x.institution)+'</span><span class="education-description">'+E(short(x.details))+'</span></span><span class="plus" aria-hidden="true"></span></summary>';
  return '<details class="education-entry'+(doc?' has-education-document':'')+'" id="education-item-'+(i+1)+'">'+summary+'<div class="education-expanded'+(ongoing?' is-ongoing':'')+'">'+learning+(doc?'<div class="education-diploma">'+doc+'</div>':'')+'</div></details>';
 }).join('');
 return collapsible('III','Education','education','Specialist degree with honours · Postgraduate studies · Professional retraining','<div class="education-list">'+cards+'</div>')
}
function software(rows,projects){
 const projectBySlug=new Map((projects||[]).filter(p=>p.visible!==false).map(p=>[p.slug,p]));
 const projectGallery=items=>{
  const cards=(items||[]).map(item=>{
   const src=url(item.url);if(!src)return '';
   const project=projectBySlug.get(item.project_slug),caption=short(item.caption||(project&&project.title)||'Software example');
   if(project){
    const href='#project-'+safeId(project.slug);
    const views=item.slides?.length?item.slides:[item];
    return '<a class="software-project-card" href="'+E(href)+'" aria-label="'+E('Open project: '+project.title)+'"><span class="software-project-image" data-rotating-media>'+rotatingMedia(views,caption)+'</span><span class="software-project-caption"><span class="software-project-caption-title">'+E(caption)+'</span><small>View project '+uiIcon('right')+'</small></span></a>';
   }
   return '<div class="software-project-card is-image-only"><button type="button" class="software-project-image software-project-image-button" data-lightbox-src="'+E(src)+'" data-lightbox-caption="'+E(caption)+'" data-lightbox-alt="'+E(caption)+'" aria-label="'+E('Open image: '+caption)+'"><img src="'+E(src)+'" alt="'+E(caption)+'" loading="lazy"></button><span class="software-project-caption"><span class="software-project-caption-title">'+E(caption)+'</span><small>Open image</small></span></div>';
  }).join('');
  return cards?'<div class="software-project-gallery">'+cards+'</div>':'';
 };
 const drawingCard=d=>{
  const source=url(d.url),project=projectBySlug.get(d.project_slug),label=short(d.label||'Technical drawing');
  if(!source)return '';
  const dest=project?'#project-'+safeId(project.slug):source;
  const attrs=project?'':' target="_blank" rel="noopener noreferrer"';
  return '<a class="project-document-card project-drawing-preview-card software-drawing-preview-card" href="'+E(dest)+'"'+attrs+' aria-label="'+E((project?'Open project: ':'Open PDF: ')+label)+'"><span class="project-drawing-preview-frame" data-pdf-preview="'+E(source)+'"><canvas hidden aria-hidden="true"></canvas><span class="project-drawing-preview-status" aria-hidden="true">Loading drawing preview…</span></span><span class="project-drawing-preview-caption"><span class="project-document-title">'+E(label)+'</span><span class="project-document-open">'+(project?'View project '+uiIcon('right'):'PDF '+uiIcon('external'))+'</span></span></a>';
 };
 const drawingPreviews=(items,grouped)=>{
  if(!items?.length)return '';
  if(grouped){
   const groups=new Map();items.forEach(d=>{const k=d.project_slug||'other';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(d)});
   return Array.from(groups).map(([slug,drawings])=>'<details class="software-drawing-group"><summary><span>'+E(projectBySlug.get(slug)?.title||'Technical drawings')+'</span><small>'+drawings.length+' '+(drawings.length===1?'sheet':'sheets')+'</small><span class="plus"></span></summary>'+carouselMarkup(drawings.map(drawingCard).join(''),drawings.length,'Drawing examples','drawing-carousel')+'</details>').join('');
  }
  return '<div class="project-document-grid project-drawing-grid software-drawing-grid">'+items.map(drawingCard).join('')+'</div>';
 };
 const list=(rows||[]).filter(x=>x.visible!==false).map((x,i)=>{
  const gallery=x.show_media===true?projectGallery(x.gallery):'';
  const drawings=x.show_media===true&&x.drawings?.length?'<div class="software-drawing-block"><h5 class="software-drawing-heading">'+E(x.drawings_title||'Technical drawings')+'</h5>'+drawingPreviews(x.drawings,x.drawing_mode==='groups')+'</div>':'';
  const combined=x.name==='Tekla Structures'&&drawings?'<div class="software-tekla-layout">'+gallery+drawings+'</div>':gallery+drawings;
  return '<details class="software-entry" id="software-item-'+(i+1)+'"><summary><span class="software-index">'+String(i+1).padStart(2,'0')+'</span><span class="software-summary"><span class="software-name">'+E(x.name)+'</span><span class="software-desc">'+E(short(x.description))+'</span></span><span class="software-category">'+E(x.category)+'</span><span class="plus" aria-hidden="true"></span></summary><div class="software-expanded"><p>'+E(short(x.methods||''))+'</p>'+combined+'</div></details>';
 }).join('');
 return collapsible('VI','Software & methods','software','AutoCAD · Revit · Tekla Structures · SOFiSTiK · SCAD Office · LIRA-SAPR 2021 · PLAXIS 2D · PARIS','<div class="software-list">'+list+'</div>');
}
function about(p){
 const groups=(p.about_sections||[]).filter(x=>x.title||x.body||x.points?.length);
 const fmt=(x,extra='')=>'<article class="about-group '+E(extra)+'"><span class="about-group-label">'+E(x.label||'')+'</span><h3>'+E(x.title||'')+'</h3>'+(x.body?'<p>'+E(x.body)+'</p>':'')+(x.points?.length?'<ul class="about-competencies">'+x.points.map(pt=>'<li>'+E(short(pt))+'</li>').join('')+'</ul>':'')+'</article>';
 const links=(p.links||[]).map(x=>link(x.url,x.label,'social-link')).join('');
 const main=groups.length?fmt(groups[0],'about-professional'):'';
 const others=groups.slice(1).map((x,i)=>fmt(x,'about-research')).join('');
 const side='<aside class="about-links"><span class="eyebrow">ACADEMIC PROFILES</span><nav aria-label="Academic profiles" class="socials">'+links+'</nav><div class="contact-block" id="contact"><span>CONTACT</span><div class="contact-tools">'+link('mailto:'+p.email,p.email,'email-link')+'<button type="button" class="copy-email" data-copy-email="'+E(p.email||'')+'" aria-label="Copy email address">Copy</button></div><span class="copy-feedback" aria-live="polite"></span></div></aside>';
 const lead='Structural engineer and postgraduate researcher working across building and bridge design, assessment of existing structures and infrastructure lifecycle management.';
 return collapsible('IV','About','about',lead,'<div class="about-grid editorial-about"><div class="about-main">'+main+'</div>'+side+others+'</div>');
}

function additional(rows,options={}){
 const settings={roman:'VII',title:'Additional information',id:'additional',lead:'Independent software projects · Competitive sailing',...options};
 const cards=(rows||[]).filter(x=>x.visible!==false).map((x,i)=>{
  const isSailing=(x.regattas||[]).length>0;
  const links=(x.links||[]).filter(y=>url(y.url));
  const refs=links.map(ref=>'<li><a href="'+E(url(ref.url))+'" target="_blank" rel="noopener noreferrer"><span class="evidence-title">'+E(ref.title||'External reference')+'</span><span class="evidence-source">'+E(ref.source||'Source')+' '+uiIcon('external')+'</span></a></li>').join('');
  const events=(x.regattas||[]).map(ev=>{
   const sources=(ev.sources||[]).filter(s=>url(s.url)).map(s=>'<a class="regatta-source" href="'+E(url(s.url))+'" target="_blank" rel="noopener noreferrer"><span class="source-kind">'+E(s.kind||'Source')+'</span><span class="source-title">'+E(s.label||'Reference')+'</span>'+uiIcon('external')+'</a>').join('');
   return '<li class="regatta-entry"><span class="regatta-year">'+E(ev.year||'')+'</span><div class="regatta-content"><h4>'+E(ev.competition||'')+'</h4><div class="regatta-result">'+E(ev.result||'')+'</div>'+(ev.detail?'<p class="regatta-detail">'+E(ev.detail)+'</p>':'')+(sources?'<div class="regatta-sources" aria-label="Race results and articles">'+sources+'</div>':'')+'</div><span class="regatta-class">'+E(ev.class||'')+'</span></li>';
  }).join('');
  const keyFacts=(x.highlights||[]).map(t=>'<li>'+E(short(t))+'</li>').join('');
  const evidence=events?'<ol class="regatta-list">'+events+'</ol>':refs?'<ul class="additional-evidence">'+refs+'</ul>':'';
  const evidenceLabel=x.evidence_label||(isSailing?'Competition archive':'Articles & applications');
  const certificateImages=settings.id==='achievements'?documentGallery(x.certificate_images,'Certificate'):'';
  const certificatePdf=settings.id==='achievements'&&url(x.certificate_url)?'<div class="education-diploma-preview">'+educationPdfViewer(url(x.certificate_url),'Award certificate: '+x.title)+'<a href="'+E(url(x.certificate_url))+'" target="_blank" rel="noopener noreferrer">Open full certificate '+uiIcon('external')+'</a></div>':'';
  const certificate=certificateImages||certificatePdf?'<div class="achievement-certificate">'+(certificateImages||certificatePdf)+'</div>':'';
  return '<article class="additional-card '+(isSailing?'additional-sailing':'')+'" id="'+E(settings.id+'-item-'+(i+1))+'"><h3>'+E(x.title)+'</h3><p>'+E(short(x.description))+'</p>'+(keyFacts?'<ul class="additional-highlights">'+keyFacts+'</ul>':'')+(evidence?'<details class="evidence-disclosure"><summary><span>'+E(evidenceLabel)+'</span><span class="archive-count">'+(isSailing?(x.regattas||[]).length:links.length)+' entries</span><span class="plus" aria-hidden="true"></span></summary><div class="evidence-panel">'+evidence+'</div></details>':'')+certificate+'</article>';
 }).join('');
 return collapsible(settings.roman,settings.title,settings.id,settings.lead,'<div class="additional-grid">'+cards+'</div>');
}
function achievements(rows){
 return additional(rows,{roman:'V',title:'Achievements',id:'achievements',lead:'Professional recognition · Engineering and research'});
}

const targets=[['research','Research','I'],['projects','Projects','II'],['education','Education','III'],['about','About','IV'],['achievements','Achievements','V'],['software','Software','VI'],['additional','Additional','VII']];
function setupSectionMenus(){
 const projectGroups=[
  {heading:'Academic projects',items:$$('#academic-projects + .project-list .project-entry').map(x=>[x.id,$('.project-title',x).textContent,$('.project-index',x)?.textContent||''])},
  {heading:'Professional projects',items:$$('#professional-projects + .project-list .project-entry').map(x=>[x.id,$('.project-title',x).textContent,$('.project-index',x)?.textContent||''])}
 ].filter(group=>group.items.length);
 const map={
  research:[['research-areas','Research areas'],['publications','Publications'],['conference-abstracts','Conference abstracts']],
  projects:projectGroups,
  education:$$('.education-entry').map((x,i)=>[x.id,$('.education-title',x).textContent,String(i+1).padStart(2,'0')]),
  about:[['about','Overview'],['contact','Contact']],
  achievements:$$('#achievements .additional-card').map((x,i)=>[x.id,$('h3',x).textContent,String(i+1).padStart(2,'0')]),
  software:$$('.software-entry').map((x,i)=>[x.id,$('.software-name',x).textContent,String(i+1).padStart(2,'0')]),
  additional:$$('#additional .additional-card').map((x,i)=>[x.id,$('h3',x).textContent,String(i+1).padStart(2,'0')])
 };
 function renderItems(items){
  return items.filter(([target])=>document.getElementById(target)).map(([target,label,index])=>'<a href="#'+E(target)+'">'+(index?'<span class="section-menu-item-index">'+E(index)+'</span>':'')+'<span class="section-menu-item-label">'+E(label)+'</span></a>').join('');
 }
 function renderPanel(id,items){
  if(id==='projects'){
   const groups=items.map(group=>'<section class="section-menu-group"><h3 class="section-menu-group-title">'+E(group.heading)+'<span>'+String(group.items.length).padStart(2,'0')+'</span></h3><div class="section-menu-group-items">'+renderItems(group.items)+'</div></section>').join('');
   return '<div class="section-menu-groups section-menu-groups-projects">'+groups+'</div>';
  }
  return '<div class="section-menu-group-items section-menu-items-flat">'+renderItems(items)+'</div>';
 }
 function install(root){
  if(!root)return;
  Array.from(root.children).filter(el=>el.matches('a[href^="#"]')).forEach(a=>{
   const id=a.getAttribute('href').slice(1),raw=map[id];
   if(!raw||!raw.length)return;
   const groups=id==='projects'?raw:null;
   const items=groups?groups:raw.filter(([target])=>document.getElementById(target));
   const hasItems=groups?groups.some(g=>g.items.some(([target])=>document.getElementById(target))):items.length>0;
   if(!hasItems)return;
   const wrap=document.createElement('div');wrap.className='section-menu section-menu-'+id;
   a.before(wrap);wrap.append(a);
   const panel=document.createElement('div');
   panel.className='section-menu-panel'+(id==='projects'?' section-menu-panel-projects':'');
   panel.id='section-menu-'+id+'-'+(root.id||'side');
   panel.setAttribute('aria-label',a.textContent.trim()+' subsections');
   panel.innerHTML=renderPanel(id,items);
   a.setAttribute('aria-haspopup','true');
   a.setAttribute('aria-expanded','false');
   a.setAttribute('aria-controls',panel.id);
   wrap.append(panel);
   const set=open=>{
    wrap.classList.toggle('is-open',Boolean(open));
    a.setAttribute('aria-expanded',String(Boolean(open)));
   };
   const touch=()=>window.matchMedia('(hover: none) and (pointer: coarse)').matches;
   wrap.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch'&&!touch())set(true)});
   wrap.addEventListener('pointerleave',event=>{if(event.pointerType!=='touch'&&!touch())set(false)});
   wrap.addEventListener('focusin',()=>{if(!touch())set(true)});
   wrap.addEventListener('focusout',()=>requestAnimationFrame(()=>{if(!touch()&&!wrap.contains(document.activeElement))set(false)}));
   a.addEventListener('click',event=>{
    if(!touch())return;
    if(!wrap.classList.contains('is-open')){event.preventDefault();set(true)}
    else set(false);
   });
   panel.addEventListener('click',event=>{if(event.target.closest('a'))set(false)});
   document.addEventListener('pointerdown',event=>{if(!wrap.contains(event.target))set(false)});
   document.addEventListener('keydown',event=>{if(event.key==='Escape'&&wrap.classList.contains('is-open')){set(false);a.focus()}});
  });
 }
 install($('#site-nav'));install($('.side-index-links'));
 function reveal(id){
  const target=document.getElementById(id);if(!target)return;
  const ancestors=[];for(let node=target;node;node=node.parentElement)ancestors.unshift(node);
  ancestors.forEach(node=>{if(node.matches('[data-collapsible]'))node.openPanel?.();if(node.matches('details'))node.open=true});
 }
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;reveal(a.hash.slice(1))},true);
 if(location.hash)reveal(location.hash.slice(1));
}
function setupAutoCollapse(){
 const selector='details.project-entry,details.case-panel,details.project-media-disclosure';
 const elements=$$(selector),seen=new WeakSet();
 let lastY=window.scrollY,movingDown=false,timer,holdUntil=0,adjusting=false,pressed=false;
 const visible=el=>{
  if(!el.open||!el.getClientRects().length)return false;
  const box=el.getBoundingClientRect();
  return box.top<window.innerHeight&&box.bottom>0;
 };
 elements.forEach(el=>{if(visible(el))seen.add(el)});
 // Track what has actually been read without measuring every disclosure on every scroll.
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting&&entry.target.open)seen.add(entry.target);
  }));
  elements.forEach(el=>observer.observe(el));
 }
 document.addEventListener('toggle',event=>{
  if(event.target.matches?.(selector)&&visible(event.target))seen.add(event.target);
 },true);
 function schedule(){
  clearTimeout(timer);timer=setTimeout(collapseCompleted,180);
 }
 function collapseCompleted(){
  clearTimeout(timer);
  if(adjusting||pressed||!movingDown||document.querySelector('dialog[open]'))return;
  if(performance.now()<holdUntil){timer=setTimeout(collapseCompleted,holdUntil-performance.now()+20);return}
  const header=$('.site-header')?.getBoundingClientRect().bottom||80;
  const candidates=elements.filter(el=>{
   if(!el.open||!el.getClientRects().length)return false;
   const box=el.getBoundingClientRect();
   if(box.top<window.innerHeight&&box.bottom>header)seen.add(el);
   // Keep a focused control safe, but allow an offscreen summary to remain focused.
   const active=document.activeElement;
   return seen.has(el)&&box.bottom<header-40&&
    (!el.contains(active)||active===el.querySelector(':scope > summary'));
  });
  const completed=candidates.filter(el=>!candidates.some(parent=>parent!==el&&parent.contains(el)));
  if(!completed.length)return;
  // A following element is independent of the content being removed, even in nested panels.
  let node=completed[completed.length-1],anchor;
  while(node&&node!==document.body){
   for(let next=node.nextElementSibling;next;next=next.nextElementSibling){
    if(next.getClientRects().length){anchor=next;break}
   }
   if(anchor)break;node=node.parentElement;
  }
  if(!anchor)return;
  const before=anchor.getBoundingClientRect().top;
  const roots=[document.documentElement,document.body];
  const styles=roots.map(root=>['overflow-anchor','scroll-behavior'].map(property=>({
   property,value:root.style.getPropertyValue(property),priority:root.style.getPropertyPriority(property)
  })));
  adjusting=true;
  roots.forEach(root=>{root.style.setProperty('overflow-anchor','none');root.style.setProperty('scroll-behavior','auto')});
  completed.forEach(el=>{el.open=false;seen.delete(el)});
  // Compensate the actual displacement, including any native scroll anchoring/clamping.
  const displacement=anchor.getBoundingClientRect().top-before;
  if(Math.abs(displacement)>.5)window.scrollBy({top:displacement,left:0,behavior:'instant'});
  lastY=window.scrollY;movingDown=false;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   roots.forEach((root,i)=>styles[i].forEach(({property,value,priority})=>{
    if(value)root.style.setProperty(property,value,priority);else root.style.removeProperty(property);
   }));
   lastY=window.scrollY;adjusting=false;
  }));
 }
 const hold=()=>{holdUntil=performance.now()+1400;clearTimeout(timer)};
 document.addEventListener('click',event=>{if(event.target.closest('a[href^="#"],summary'))hold()},true);
 window.addEventListener('hashchange',hold);
 window.addEventListener('pointerdown',()=>{pressed=true;clearTimeout(timer)},{passive:true});
 window.addEventListener('pointerup',()=>{pressed=false;schedule()},{passive:true});
 window.addEventListener('pointercancel',()=>{pressed=false;schedule()},{passive:true});
 window.addEventListener('scroll',()=>{
  const y=window.scrollY,delta=y-lastY;lastY=y;
  if(adjusting)return;
  if(Math.abs(delta)>.5)movingDown=delta>0;
  schedule();
 },{passive:true});
 // Native scrollend handles trackpad/touch inertia; the debounce also supports older browsers.
 window.addEventListener('scrollend',collapseCompleted,{passive:true});
}
function navigation(){
 const aside=document.createElement('nav');
 aside.className='side-index';
 aside.id='side-index';
 aside.setAttribute('aria-label','Section navigation');
 aside.innerHTML='<button type="button" class="side-index-toggle" aria-expanded="false" aria-controls="side-index-links" aria-label="Open section navigation"><span class="side-index-current">I</span><span class="side-index-bars" aria-hidden="true"><span></span><span></span></span></button><div class="side-index-links" id="side-index-links">'+targets.map(([id,name,n])=>'<a href="#'+id+'" data-for="'+id+'"><span class="side-index-roman">'+n+'</span><span>'+name+'</span></a>').join('')+'</div>';
 document.body.appendChild(aside);
 const header=$('.site-header'),headerNav=$('#site-nav'),menu=$('#nav-toggle');
 const label=$('.nav-toggle-label',menu);
 const sideButton=$('.side-index-toggle',aside);
 const sideCurrent=$('.side-index-current',aside);
 const isCompact=()=>window.matchMedia('(max-width: 1020px)').matches;
 function setSide(open){
  const next=Boolean(open)&&document.body.classList.contains('reading-mode');
  aside.classList.toggle('is-expanded',next);
  sideButton.setAttribute('aria-expanded',String(next));
  const n=sideCurrent.textContent||'I';
  sideButton.setAttribute('aria-label',(next?'Close':'Open')+' section navigation, current section '+n);
 }
 function setMenu(open){
  const next=Boolean(open)&&isCompact();
  if(next)setSide(false);
  menu.setAttribute('aria-expanded',String(next));
  menu.setAttribute('aria-label',next?'Close navigation':'Open navigation');
  headerNav.classList.toggle('open',next);
  header.classList.toggle('menu-active',next);
  document.body.classList.toggle('menu-open',next);
  if(label)label.textContent=next?'Close':'Menu';
 }
 // Read layout once per animation frame; only update navigation when it changes.
 const sections=targets.map(([id,name,roman])=>({id,name,roman,node:document.getElementById(id)}));
 const navLinks=$$('[data-for]',aside),intro=$('#home');
 let positionFrame=0,readingMode=null,currentSection='';
 function updatePosition(){
  const introHeight=intro?.offsetHeight||600;
  const threshold=Math.min(360,Math.max(120,introHeight-240));
  const reading=window.scrollY>threshold,top=window.innerHeight*.35;
  let current=sections[0];
  for(const section of sections){if(section.node&&section.node.getBoundingClientRect().top<=top)current=section}
  // Finish all layout reads before writing classes or text.
  if(reading!==readingMode){
   readingMode=reading;document.body.classList.toggle('reading-mode',reading);
   if(!reading)setSide(false);
  }
  if(current.id!==currentSection){
   currentSection=current.id;sideCurrent.textContent=current.roman;
   navLinks.forEach(a=>{
    const on=a.dataset.for===current.id;a.classList.toggle('is-active',on);
    if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
   });
   sideButton.setAttribute('aria-label',(sideButton.getAttribute('aria-expanded')==='true'?'Close':'Open')+' section navigation, current section '+current.name);
  }
 }
 function schedulePosition(){
  if(positionFrame)return;
  positionFrame=requestAnimationFrame(()=>{positionFrame=0;updatePosition()});
 }
 menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
 sideButton.addEventListener('click',()=>{
  setMenu(false);
  setSide(sideButton.getAttribute('aria-expanded')!=='true');
 });
 $$('#site-nav a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
 $$('.side-index-links a',aside).forEach(a=>a.addEventListener('click',()=>setSide(false)));
 document.addEventListener('click',event=>{
  if(menu.getAttribute('aria-expanded')==='true'&&!header.contains(event.target))setMenu(false);
  if(sideButton.getAttribute('aria-expanded')==='true'&&!aside.contains(event.target))setSide(false);
 });
 document.addEventListener('keydown',event=>{
  if(event.key!=='Escape')return;
  const sideOpen=sideButton.getAttribute('aria-expanded')==='true';
  const menuOpen=menu.getAttribute('aria-expanded')==='true';
  setSide(false);setMenu(false);
  if(sideOpen)sideButton.focus();
  else if(menuOpen&&isCompact())menu.focus();
 });
 window.addEventListener('resize',()=>{
  if(!isCompact())setMenu(false);
  if(window.innerWidth>=1550)setSide(false);
  schedulePosition();
 },{passive:true});
 window.addEventListener('scroll',schedulePosition,{passive:true});
 document.addEventListener('toggle',schedulePosition,true);
 updatePosition();setMenu(false);setSide(false);setupSectionMenus();
 headerNav.addEventListener('click',event=>{if(event.target.closest('.section-menu-panel a'))setMenu(false)});
 aside.addEventListener('click',event=>{if(event.target.closest('.section-menu-panel a'))setSide(false)});
}

function setupEvidenceCarousels(){
 $$('.evidence-carousel').forEach(root=>{
  const track=$('.evidence-carousel-track',root),items=Array.from(track.children);
  const prev=$('.evidence-carousel-prev',root),next=$('.evidence-carousel-next',root),count=$('.evidence-carousel-count',root);
  const offsets=()=>items.map(item=>item.offsetLeft-items[0].offsetLeft);
  const maximum=()=>Math.max(0,track.scrollWidth-track.clientWidth);
  const index=()=>{const positions=offsets(),left=track.scrollLeft;return positions.reduce((best,pos,i)=>Math.abs(Math.min(pos,maximum())-left)<Math.abs(Math.min(positions[best],maximum())-left)?i:best,0)};
  const visible=()=>Math.max(1,Math.min(items.length,Number.parseInt(getComputedStyle(track).getPropertyValue('--gallery-visible'),10)||1));
  function sync(){
   if(!track.clientWidth)return;
   const n=visible(),maxStart=Math.max(0,items.length-n),i=Math.min(index(),maxStart);
   prev.disabled=track.scrollLeft<=2;
   next.disabled=track.scrollLeft>=maximum()-2;
   const label=(i+1)+'–'+Math.min(items.length,i+n)+' / '+items.length;
   if(count.textContent!==label)count.textContent=label;
  }
  function move(step){
   const maxStart=Math.max(0,items.length-visible());
   const i=Math.max(0,Math.min(maxStart,index()+step));
   const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   track.scrollTo({left:Math.min(maximum(),offsets()[i]),behavior:reduced?'auto':'smooth'});
  }
  prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
  track.addEventListener('scroll',sync,{passive:true});
  track.addEventListener('keydown',event=>{
   if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();move(event.key==='ArrowLeft'?-1:1)}
  });
  if('ResizeObserver' in window){const observer=new ResizeObserver(sync);observer.observe(track)}
  else window.addEventListener('resize',sync);
  const project=root.closest('details.project-entry');if(project)project.addEventListener('toggle',sync);
  sync();
 });
}

function setupEvidenceLightbox(){
 if(document.querySelector('.evidence-lightbox'))return;
 const dialog=document.createElement('dialog');
 dialog.className='evidence-lightbox';
 dialog.setAttribute('aria-label','Project image viewer');
 dialog.innerHTML='<div class="evidence-lightbox-toolbar"><button type="button" class="evidence-lightbox-close" data-lightbox-close aria-label="Close image viewer">×</button></div><button type="button" class="evidence-lightbox-arrow is-prev" data-lightbox-prev aria-label="Previous image">‹</button><figure class="evidence-lightbox-figure"><img alt=""><figcaption></figcaption></figure><button type="button" class="evidence-lightbox-arrow is-next" data-lightbox-next aria-label="Next image">›</button>';
 document.body.append(dialog);
 const image=$('img',dialog),caption=$('figcaption',dialog),prev=$('[data-lightbox-prev]',dialog),next=$('[data-lightbox-next]',dialog),close=$('[data-lightbox-close]',dialog);
 let items=[],index=0,returnFocus=null;
 function render(){
  const item=items[index];
  if(!item)return;
  image.src=item.dataset.lightboxSrc;
  image.alt=item.dataset.lightboxAlt||'Project image';
  caption.textContent=item.dataset.lightboxCaption||'';
  const multiple=items.length>1;
  prev.hidden=!multiple;next.hidden=!multiple;
  prev.disabled=!multiple;next.disabled=!multiple;
 }
 function move(step){if(!items.length)return;index=(index+step+items.length)%items.length;render()}
 document.addEventListener('click',event=>{
  const trigger=event.target.closest('[data-lightbox-src]');
  if(!trigger)return;
  event.preventDefault();
  const group=trigger.closest('.evidence-gallery,.software-project-gallery');
  items=group?Array.from(group.querySelectorAll('[data-lightbox-src]')):[trigger];
  index=Math.max(0,items.indexOf(trigger));returnFocus=trigger;render();
  if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
  close.focus();
 });
 close.addEventListener('click',()=>dialog.close());
 prev.addEventListener('click',()=>move(-1));
 next.addEventListener('click',()=>move(1));
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{if(returnFocus&&document.contains(returnFocus))returnFocus.focus()});
 document.addEventListener('keydown',event=>{
  if(!dialog.open)return;
  if(event.key==='ArrowLeft'){event.preventDefault();move(-1)}
  if(event.key==='ArrowRight'){event.preventDefault();move(1)}
 });
}
// Render the real first page only when a highlighted drawing approaches the viewport.
// PDF.js is loaded on demand; the original PDF link remains usable without the preview.
function setupDrawingPreviews(){
 const frames=$$('[data-pdf-preview]');if(!frames.length)return;
 const base='https://cdn.jsdelivr.net/npm/pdfjs-dist@5.7.284/';
 let library;
 const load=()=>library||(library=import(base+'legacy/build/pdf.min.mjs').then(pdfjs=>{
  pdfjs.GlobalWorkerOptions.workerSrc=base+'legacy/build/pdf.worker.min.mjs';
  return pdfjs;
 }));
 async function render(frame){
  if(frame.dataset.previewStarted)return;
  frame.dataset.previewStarted='true';
  const canvas=$('canvas',frame),status=$('.project-drawing-preview-status',frame);
  let task;
  try{
   const pdfjs=await load();
   task=pdfjs.getDocument({url:frame.dataset.pdfPreview,isEvalSupported:false,cMapUrl:base+'cmaps/',cMapPacked:true,standardFontDataUrl:base+'standard_fonts/',wasmUrl:base+'wasm/'});
   const doc=await task.promise,page=await doc.getPage(1),natural=page.getViewport({scale:1});
   const width=Math.min(2400,Math.max(1000,Math.ceil(frame.getBoundingClientRect().width*Math.min(window.devicePixelRatio||1,2))));
   const viewport=page.getViewport({scale:Math.min(width/natural.width,2400/natural.height)});
   canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
   const context=canvas.getContext('2d',{alpha:false});if(!context)throw Error('Canvas unavailable');
   await page.render({canvas,canvasContext:context,viewport,background:'#ffffff'}).promise;
   frame.style.aspectRatio=String(natural.width)+' / '+String(natural.height);
   canvas.hidden=false;status.hidden=true;frame.classList.add('is-preview-ready');
  }catch(error){
   canvas.hidden=true;status.textContent=frame.closest('a[href^="#project-"]')?'Preview unavailable — view project':'Preview unavailable — open the PDF';
   frame.classList.add('is-preview-unavailable');
   console.warn('Drawing preview unavailable:',error);
  }finally{
   if(task)try{await task.destroy()}catch(error){}
  }
 }
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{if(entry.isIntersecting){observer.unobserve(entry.target);render(entry.target)}});
  },{rootMargin:'180px 0px'});
  frames.forEach(frame=>observer.observe(frame));
 }else frames.forEach(render);
}

function setupPublications(){
 const openHash=()=>{
  const id=location.hash.slice(1);if(!id.startsWith('publication-'))return;
  const entry=document.getElementById(id)?.querySelector('.paper-entry');
  if(entry)entry.open=true;
 };
 window.addEventListener('hashchange',openHash);
 document.addEventListener('click',event=>{
  const a=event.target.closest('a[href^="#publication-"]');if(!a)return;
  const entry=document.getElementById(a.hash.slice(1))?.querySelector('.paper-entry');if(entry)entry.open=true;
 });
 openHash();
}

async function main(){
 try{
 const names=['profile','projects','publications','education','software','achievements','additional'];
 const values=await Promise.all(names.map(n=>fetch('content/'+n+'.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error(n+' '+r.status);return r.json()})));
 const d=Object.fromEntries(names.map((k,i)=>[k,values[i]]));
 const available=async items=>(await Promise.all((items||[]).map(async item=>{try{const response=await fetch(item.url,{method:'HEAD',cache:'no-store'});return response.ok?item:null}catch{return null}}))).filter(Boolean);
 await Promise.all([...d.projects.filter(x=>x.optional_context_images).map(async x=>{x.context_images=[...(x.context_images||[]),...await available(x.optional_context_images)]}),...d.software.filter(x=>x.optional_drawings).map(async x=>{x.drawings=[...(x.drawings||[]),...await available(x.optional_drawings)]})]);

 $('#app').innerHTML=intro(d.profile,d.projects,d.publications)+research(d.profile,d.publications)+projects(d.projects)+education(d.education)+about(d.profile)+achievements(d.achievements)+software(d.software,d.projects)+additional(d.additional);
 $('#header-contact').href='#contact';
 $('#copyright-year').textContent=new Date().getFullYear();
 const safeInit=(name,fn)=>{try{fn()}catch(error){console.error('Portfolio '+name+' initialization failed:',error)}};
 safeInit('slideshow',()=>carouselStart(d.profile.showcase_autoplay));
 safeInit('CV links',()=>setupCvLinks(d.profile));
 safeInit('section controls',()=>setupDisclosures());
 safeInit('project navigation',()=>setupProjectNavigation());
 safeInit('publication controls',()=>setupPublications());
 safeInit('case navigation',()=>{
  const openCase=()=>{
   const target=document.getElementById(location.hash.slice(1));if(!target)return;
   const entry=target.closest('.project-case-entry');if(!entry)return;
   entry.open=true;if(target.matches('details'))target.open=true;
   if(target!==entry)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
  };
  window.addEventListener('hashchange',openCase);
  document.addEventListener('click',event=>{
   const a=event.target.closest('a[href^="#case-"],a[href^="#project-"]');if(!a)return;
   const target=document.getElementById(a.hash.slice(1));const entry=target?.closest('.project-case-entry');
   if(entry){entry.open=true;if(target.matches('details'))target.open=true;}
  });
  openCase();
 });
 safeInit('contact actions',()=>setupContactActions());
 safeInit('evidence lightbox',()=>setupEvidenceLightbox());
 safeInit('evidence carousels',()=>setupEvidenceCarousels());
 safeInit('drawing previews',()=>setupDrawingPreviews());
 safeInit('education PDF readers',()=>setupEducationPdfViewers());
 safeInit('back to top',()=>setupTopLink());
 safeInit('navigation',()=>navigation());
 safeInit('automatic project collapse',()=>setupAutoCollapse());
 safeInit('rotating media',()=>setupRotatingMedia());
 if(location.hash){requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start',behavior:'instant'}))}
 }catch(err){console.error(err);$('#app').innerHTML='<section class="site-section"><h2>Content unavailable</h2><p>Check portfolio content files.</p></section>'}
}
main();

