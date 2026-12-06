'use strict';

// A small, themed reader for Education PDFs. The source link remains available
// even when PDF.js or a particular document cannot be loaded.
function educationPdfViewer(source,label){
 const icon=path=>'<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
 const button=(action,title,path)=>'<button type="button" data-pdf-action="'+action+'" aria-label="'+title+'" title="'+title+'" disabled>'+icon(path)+'</button>';
 return '<div class="pdf-reader" data-education-pdf="'+E(source)+'" aria-label="'+E(label)+'">'+
  '<div class="pdf-reader-toolbar" role="group" aria-label="PDF controls">'+
   '<div class="pdf-reader-pages">'+button('previous','Previous page','<path d="m11 4-5 5 5 5"/>')+
    '<label class="pdf-reader-page-label"><span class="sr-only">Page number</span><input class="pdf-reader-page-input" type="number" min="1" value="1" inputmode="numeric" aria-label="Page number" disabled></label><span class="pdf-reader-page-count">/ <span data-pdf-count>—</span></span>'+
    button('next','Next page','<path d="m7 4 5 5-5 5"/>')+'</div>'+
   '<div class="pdf-reader-zoom">'+button('out','Zoom out','<path d="M4 9h10"/>')+'<output class="pdf-reader-zoom-value" aria-label="Zoom">100%</output>'+button('in','Zoom in','<path d="M4 9h10M9 4v10"/>')+
    button('fit','Fit to width','<path d="M3 4v10M15 4v10M6 9h6M7 7 5 9l2 2m4-4 2 2-2 2"/>')+'</div>'+
   '<a class="pdf-reader-download" href="'+E(source)+'" download aria-label="Download PDF" title="Download PDF">'+icon('<path d="M9 2v9m-3-3 3 3 3-3M3 12v3h12v-3"/>')+'</a>'+
  '</div><div class="pdf-reader-viewport" tabindex="0" role="region" aria-label="'+E(label)+' — document pages" aria-busy="true">'+
   '<p class="pdf-reader-status" role="status">Loading document…</p><div class="pdf-reader-sheet-stack"></div></div>'+
  '<span class="pdf-reader-announcement sr-only" aria-live="polite"></span></div>';
}

function setupEducationPdfViewers(){
 const base='https://cdn.jsdelivr.net/npm/pdfjs-dist@5.7.284/';
 let library;
 const load=()=>library||(library=import(base+'legacy/build/pdf.min.mjs').then(pdfjs=>{
  pdfjs.GlobalWorkerOptions.workerSrc=base+'legacy/build/pdf.worker.min.mjs';
  return pdfjs;
 }));
 const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
 document.querySelectorAll('[data-education-pdf]').forEach(reader=>{
  const viewport=reader.querySelector('.pdf-reader-viewport'),stack=reader.querySelector('.pdf-reader-sheet-stack');
  const status=reader.querySelector('.pdf-reader-status'),input=reader.querySelector('.pdf-reader-page-input');
  const count=reader.querySelector('[data-pdf-count]'),zoomValue=reader.querySelector('.pdf-reader-zoom-value');
  const announce=reader.querySelector('.pdf-reader-announcement');
  const buttons=Object.fromEntries(Array.from(reader.querySelectorAll('[data-pdf-action]')).map(b=>[b.dataset.pdfAction,b]));
  let doc,started=false,zoom=1,current=1,generation=0,resizeTimer,scrollFrame;
  let pages=[],pageObserver,renderQueue=Promise.resolve();
  function controls(){
   input.value=String(current);input.max=String(doc?.numPages||1);input.disabled=!doc;
   buttons.previous.disabled=!doc||current<=1;buttons.next.disabled=!doc||current>=doc.numPages;
   buttons.out.disabled=!doc||zoom<=.5;buttons.in.disabled=!doc||zoom>=2.5;buttons.fit.disabled=!doc;
   zoomValue.textContent=Math.round(zoom*100)+'%';
  }
  function failure(message){status.hidden=false;status.textContent=message;viewport.setAttribute('aria-busy','false')}
  function renderPage(index){
   const item=pages[index];if(!item||item.rendered===generation||item.queued===generation)return;
   const revision=generation;item.queued=revision;
   renderQueue=renderQueue.catch(()=>{}).then(async()=>{
    if(revision!==generation)return;
    try{
     const page=await doc.getPage(index+1);
     if(revision!==generation)return;
     const target=item.width;
     const natural=page.getViewport({scale:1});
     // Limit the bitmap while keeping a sharp image on Retina displays.
     const pixelRatio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(8000000/(target*target*natural.height/natural.width)));
     const rendered=page.getViewport({scale:target/natural.width*pixelRatio});
     const canvas=document.createElement('canvas');canvas.width=Math.ceil(rendered.width);canvas.height=Math.ceil(rendered.height);
     canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Page '+(index+1)+' of '+doc.numPages);
     await page.render({canvas,canvasContext:canvas.getContext('2d',{alpha:false}),viewport:rendered,background:'#ffffff'}).promise;
     if(revision!==generation){canvas.width=canvas.height=0;return}
     item.element.replaceChildren(canvas);item.rendered=revision;
     item.element.removeAttribute('aria-busy');
     if(index===0){status.hidden=true;viewport.setAttribute('aria-busy','false')}
    }catch(error){
     if(revision!==generation)return;
     item.queued=-1;
     item.element.textContent='Page unavailable. Open the full PDF using the link below.';
     item.element.removeAttribute('aria-busy');
     if(index===0)failure('Preview unavailable. Open the full PDF using the link below.');
     console.warn('Education PDF page unavailable:',error);
    }
   });
  }
  function jump(value){
   if(!doc)return;
   current=clamp(Math.round(Number(value)||current),1,doc.numPages);controls();
   const page=pages[current-1];
   viewport.scrollTo({top:page.element.offsetTop-stack.offsetTop,left:viewport.scrollLeft});
   renderPage(current-1);announce.textContent='Page '+current+' of '+doc.numPages;
  }
  function layout(){
   if(!doc||viewport.clientWidth<1)return;
   generation++;pageObserver?.disconnect();
   const width=Math.max(1,viewport.clientWidth-24)*zoom;
   pages.forEach(item=>{
    item.width=width;item.element.style.width=width+'px';item.element.style.height=width/item.ratio+'px';
    item.element.setAttribute('aria-busy','true');
   });
   if('IntersectionObserver' in window){
    pageObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)renderPage(Number(entry.target.dataset.pageIndex))}),{root:viewport,rootMargin:'200px 0px'});
    pages.forEach(item=>pageObserver.observe(item.element));
   }else pages.forEach((_,index)=>renderPage(index));
   renderPage(current-1);jump(current);controls();
  }
  async function start(){
   if(started||!reader.getClientRects().length)return;
   started=true;
   try{
    const pdfjs=await load();
    doc=await pdfjs.getDocument({url:reader.dataset.educationPdf,isEvalSupported:false,cMapUrl:base+'cmaps/',cMapPacked:true,standardFontDataUrl:base+'standard_fonts/',wasmUrl:base+'wasm/'}).promise;
    // Read page sizes without rasterising pages that are still out of view.
    const sizes=await Promise.all(Array.from({length:doc.numPages},async(_,i)=>{
     const page=await doc.getPage(i+1),size=page.getViewport({scale:1});return size.width/size.height;
    }));
    pages=sizes.map((ratio,i)=>{
     const element=document.createElement('div');element.className='pdf-reader-sheet';element.dataset.pageIndex=String(i);
     element.setAttribute('aria-label','Page '+(i+1));stack.append(element);
     return {element,ratio,rendered:-1,queued:-1};
    });
    count.textContent=String(doc.numPages);controls();layout();
   }catch(error){failure('Preview unavailable. Open the full PDF using the link below.');console.warn('Education PDF unavailable:',error)}
  }
  buttons.previous.addEventListener('click',()=>jump(current-1));
  buttons.next.addEventListener('click',()=>jump(current+1));
  function setZoom(value){if(!doc)return;zoom=clamp(Math.round(value*100)/100,.5,2.5);layout();announce.textContent='Zoom '+Math.round(zoom*100)+'%'}
  buttons.in.addEventListener('click',()=>setZoom(zoom+.25));
  buttons.out.addEventListener('click',()=>setZoom(zoom-.25));
  buttons.fit.addEventListener('click',()=>setZoom(1));
  input.addEventListener('change',()=>jump(input.value));
  input.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();jump(input.value)}});
  viewport.addEventListener('keydown',event=>{
   if(event.target!==viewport)return;
   if(event.key==='ArrowLeft'){event.preventDefault();jump(current-1)}
   if(event.key==='ArrowRight'){event.preventDefault();jump(current+1)}
  });
  viewport.addEventListener('scroll',()=>{
   if(scrollFrame||!doc)return;
   scrollFrame=requestAnimationFrame(()=>{
    scrollFrame=0;
    const marker=viewport.scrollTop+Math.min(100,viewport.clientHeight/4);
    const active=pages.findLastIndex(item=>item.element.offsetTop-stack.offsetTop<=marker)+1;
    if(active&&active!==current){current=active;controls()}
   });
  },{passive:true});
  if('ResizeObserver' in window){
   let previousWidth=0;
   new ResizeObserver(()=>{
    const width=viewport.clientWidth;if(width<1||Math.abs(width-previousWidth)<1)return;
    previousWidth=width;clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(doc)layout()},120);
   }).observe(viewport);
  }
  if('IntersectionObserver' in window){
   const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){observer.disconnect();start()}}),{rootMargin:'180px 0px'});
   observer.observe(reader);
  }else{
   reader.closest('details')?.addEventListener('toggle',start);start();
  }
 });
}
