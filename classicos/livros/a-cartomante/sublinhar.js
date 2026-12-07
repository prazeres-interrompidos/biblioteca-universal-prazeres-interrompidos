(() => {
  'use strict';
  const panel=document.querySelector('#pi-sublinhar'), toggle=document.querySelector('#pi-sublinhar-toggle');
  if (!panel || !toggle) return;
  const bookId='a-cartomante';
  const storageKey='biblioteca-universal:sublinhados:'+bookId+':v1';
  const stage=document.querySelector('#book-stage');
  const status=panel.querySelector('[role=status]');
  const saveButton=panel.querySelector('#pi-marca-guardar'), removeButton=panel.querySelector('#pi-marca-remover'), undoButton=panel.querySelector('#pi-marca-desfazer');
  const touch=panel.querySelector('#pi-marca-toques');
  const colors=['amarelo','verde','azul','rosa'];
  const help='Seleciona o texto e escolhe uma cor. Para virar a página, usa as setas.';
  let active=false, loaded=false, choice=null, marks=[], undo=null, frame=0, modelRef, layout, byTouch=false, touchAnchor=null;
  const disabled=new Map();
  toggle.hidden=false;
  if (!window.CSS?.highlights || typeof window.Highlight!=='function') {
    toggle.addEventListener('click',()=>{
      panel.hidden=!panel.hidden;
      toggle.setAttribute('aria-pressed',String(!panel.hidden));
      status.textContent='Este navegador não disponibiliza sublinhados neste leitor.';
      panel.querySelector('.pi-marca-acoes').hidden=true;
      touch.style.display='none';
      panel.querySelector('.pi-marca-cores').hidden=true;
    });
    panel.querySelector('#pi-marca-sair').addEventListener('click',()=> {panel.hidden=true;toggle.setAttribute('aria-pressed','false');toggle.focus();});
    return;
  }
  function mapPages() {
    const reader=window.bibliotecaReader;
    if(!reader?.pages) return null;
    if (modelRef===reader.pages) return layout;
    modelRef=reader.pages;
    const offsets=new Map(), fragments=new Map();
    reader.pages.forEach((page,pageno)=>page.querySelectorAll('.page-prose [data-source-paragraph]').forEach((block,slot)=>{
      const p=Number(block.dataset.sourceParagraph), from=offsets.get(p)||0, to=from+block.textContent.length;
      fragments.set(pageno+':'+slot,{p,from,to}); offsets.set(p,to);
    }));
    return layout={offsets,fragments};
  }
  function fragmentFor(block) {
    const page=block?.closest('.story-page');
    const pageNum=Number(page?.querySelector('.folio')?.textContent)-1;
    const slot=Array.from(page?.querySelectorAll('.page-prose [data-source-paragraph]')||[]).indexOf(block);
    return mapPages()?.fragments.get(pageNum+':'+slot);
  }
  function getPoint(node,offset) {
    const el=node.nodeType===Node.ELEMENT_NODE?node:node.parentElement;
    const block=el?.closest('#book .page-prose [data-source-paragraph]');
    const frag=block&&fragmentFor(block);
    if(!frag) return null;
    const r=document.createRange();r.setStart(block,0);r.setEnd(node,offset);
    return {p:frag.p,pos:frag.from+r.toString().length};
  }
  function readSelection() {
    if(!active)return;
    const selection=window.getSelection();
    if(touchAnchor || !selection || selection.isCollapsed || !selection.rangeCount)return;
    const range=selection.getRangeAt(0);
    const a=getPoint(range.startContainer,range.startOffset), b=getPoint(range.endContainer,range.endOffset);
    if(!a || !b || a.p>b.p || (a.p===b.p && a.pos>=b.pos) || !selection.toString().trim()) {choice=null;updateButtons();return;}
    const source=mapPages(), spans=[];
    for(let p=a.p;p<=b.p;p++) {
      const total=source.offsets.get(p)||0,from=p===a.p?a.pos:0,to=p===b.p?b.pos:total;
      if(to>from)spans.push({p,a:from,b:to});
    }
    choice=spans.length?spans:null;updateButtons();
  }
  function rangeOf(block,lo,hi) {
    const walk=document.createTreeWalker(block,NodeFilter.SHOW_TEXT);
    let at=0, first=null,last=null;
    for(let n=walk.nextNode();n;n=walk.nextNode()) {
      if(!first && lo<at+n.length)first=[n,lo-at];
      if(hi<=at+n.length){last=[n,hi-at];break;}
      at+=n.length;
    }
    if(!first||!last)return null;
    const r=document.createRange();r.setStart(...first);r.setEnd(...last);return r;
  }
  function repaint() {
    if(frame)cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      frame=0;
      const model=mapPages();
      if(!model)return;
      if(!loaded){
        loaded=true;
        try {
          const raw=JSON.parse(localStorage.getItem(storageKey)||'[]');
          if(Array.isArray(raw)) marks=raw.filter(x=>x&&colors.includes(x.c)&&[x.p,x.a,x.b].every(Number.isInteger)&&x.a>=0&&x.a<x.b&&x.b<=model.offsets.get(x.p));
        } catch { status.textContent='Não consegui recuperar os sublinhados guardados.'; }
      }
      const highlights=Object.fromEntries(colors.map(c=>[c,new Highlight()]));
      document.querySelectorAll('#book .page-prose [data-source-paragraph]').forEach(block=>{
        const f=fragmentFor(block);
        if(!f)return;
        for(const m of marks) {
          if(m.p!==f.p||m.b<=f.from||m.a>=f.to)continue;
          const range=rangeOf(block,Math.max(m.a,f.from)-f.from,Math.min(m.b,f.to)-f.from);
          if(range)highlights[m.c].add(range);
        }
      });
      for(const c of colors)CSS.highlights.set('pi-marca-'+c,highlights[c]);
      updateButtons();
    });
  }
  function updateButtons() {
    saveButton.setAttribute('aria-disabled',String(!choice));
    removeButton.setAttribute('aria-disabled',String(!choice || !marks.some(m=>choice.some(s=>s.p===m.p&&s.a<m.b&&s.b>m.a))));
    undoButton.setAttribute('aria-disabled',String(!undo));
  }
  function clearSelection() {choice=null;window.getSelection()?.removeAllRanges();updateButtons();}
  function persist(message) {
    let saved=true;
    try {localStorage.setItem(storageKey,JSON.stringify(marks));} catch {saved=false;}
    status.textContent=saved?message:'O navegador não conseguiu guardar. As alterações só ficam nesta sessão.';
    clearSelection();repaint();
  }
  function change(add) {
    readSelection();
    if(!choice || (!add&&removeButton.getAttribute('aria-disabled')==='true'))return;
    undo=marks;
    const color=panel.querySelector('input:checked')?.value;
    const result=[];
    for(const mark of marks) {
      let left=[mark];
      for(const span of choice) if(span.p===mark.p) left=left.flatMap(m=>{
        if(span.b<=m.a || span.a>=m.b)return [m];
        return [span.a>m.a&&{...m,b:span.a},span.b<m.b&&{...m,a:span.b}].filter(Boolean);
      });
      result.push(...left);
    }
    if(add) result.push(...choice.map(s=>({...s,c:color})));
    const compact=[];
    result.sort((a,b)=>a.p-b.p||a.a-b.a).forEach(m=>{
      const prev=compact.at(-1);
      if(prev&&prev.p===m.p&&prev.b===m.a&&prev.c===m.c)prev.b=m.b;
      else compact.push({...m});
    });
    marks=compact;
    persist(add?'Sublinhado guardado neste navegador.':'Sublinhado removido da seleção.');
  }
  function open() {
    active=true;panel.hidden=false;toggle.setAttribute('aria-pressed','true');stage.closest('.reader-surface').classList.add('pi-marca-ativa');
    if(document.querySelector('#pi-voz-pausa-direta')?.getAttribute('aria-label')==='Pausar leitura')document.querySelector('#pi-voz-pausa-direta').click();
    if(document.querySelector('#pi-voz-toggle')?.getAttribute('aria-expanded')==='true')document.querySelector('#pi-voz-fechar').click();
    for(const target of document.querySelectorAll('#page-number,#contents,#resume-reading,#reader-font-smaller,#reader-font-larger,#text-mode,#fullscreen,#pi-voz-toggle')){
      disabled.set(target,target.disabled);target.disabled=true;
    }
    status.textContent=help;paintButton(true);
  }
  function close() {
    byTouch=false;touchAnchor=null;touch.setAttribute('aria-pressed','false');
    active=false;panel.hidden=true;toggle.setAttribute('aria-pressed','false');stage.closest('.reader-surface').classList.remove('pi-marca-ativa');
    for(const [target,was] of disabled)target.disabled=was;
    disabled.clear();clearSelection();toggle.focus({preventScroll:true});
  }
  function touchWord(event) {
    const modern=document.caretPositionFromPoint?.(event.clientX,event.clientY);
    const legacy=modern?null:document.caretRangeFromPoint?.(event.clientX,event.clientY);
    const node=modern?.offsetNode || legacy?.startContainer;
    const pos=modern?.offset ?? legacy?.startOffset;
    if (node?.nodeType!==Node.TEXT_NODE || !node.parentElement.closest('#book .page-prose [data-source-paragraph]'))return null;
    const found=Array.from(node.data.matchAll(/\S+/gu)).find(word=>word.index<=pos&&pos<=word.index+word[0].length);
    if(!found)return null;
    const r=document.createRange(); r.setStart(node,found.index);r.setEnd(node,found.index+found[0].length);return r;
  }
  function selectByTouch(event) {
    const word=touchWord(event);
    if(!word)return;
    const selection=window.getSelection();
    if(!touchAnchor || !touchAnchor.startContainer.isConnected){
      touchAnchor=word;
      selection.removeAllRanges();selection.addRange(word);
      choice=null;updateButtons();
      status.textContent='Agora toca na última palavra da passagem.';
      return;
    }
    const a=touchAnchor.compareBoundaryPoints(Range.START_TO_START,word)<=0?touchAnchor:word;
    const b=a===touchAnchor?word:touchAnchor;
    const range=document.createRange();range.setStart(a.startContainer,a.startOffset);range.setEnd(b.endContainer,b.endOffset);
    touchAnchor=null;
    selection.removeAllRanges();selection.addRange(range);
    readSelection();
    status.textContent=choice?'Escolhe a cor e toca em «Sublinhar seleção».':help;
  }
  function paintButton(open) {
    clearSelection();
    if(open)panel.querySelector('#pi-marca-sair').focus({preventScroll:true});
  }
  toggle.addEventListener('click',()=>active?close():open());
  touch.addEventListener('click',()=>{
    byTouch=!byTouch;touchAnchor=null;clearSelection();touch.setAttribute('aria-pressed',String(byTouch));
    status.textContent=byTouch?'Toca na primeira palavra da passagem.':help;
  });
  panel.querySelector('#pi-marca-sair').addEventListener('click',close);
  saveButton.addEventListener('click',()=>change(true));
  removeButton.addEventListener('click',()=>change(false));
  undoButton.addEventListener('click',()=>{if(undo){marks=undo;undo=null;persist('Última alteração desfeita.');}});
  document.addEventListener('selectionchange',readSelection);
  // Suppress PageFlip’s gesture handlers without cancelling native text selection.
  for(const name of ['pointerdown','pointermove','pointerup','mousedown','mousemove','mouseup','touchstart','touchmove','touchend','click','dblclick','dragstart']){
    window.addEventListener(name,event=>{
      if(!active||!stage.contains(event.target))return;
      if((name==='pointerdown'||name==='touchstart')&&!window.getSelection()?.toString()){choice=null;updateButtons();}
      if(name==='click'&&byTouch){event.preventDefault();selectByTouch(event);}
      if(name==='click'&&event.target.closest('a'))event.preventDefault();
      event.stopPropagation();
    },{capture:true,passive:false});
  }
  panel.addEventListener('mousedown',event=>{if(event.target.closest('button:not(#pi-marca-sair)'))event.preventDefault();});
  window.addEventListener('keydown',event=>{
    if(!active)return;
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();}
    if((event.shiftKey || stage.contains(event.target) || panel.contains(event.target)) && /^Arrow/.test(event.key))event.stopPropagation();
  },true);
  new MutationObserver(()=>{if(active){touchAnchor=null;clearSelection();if(byTouch)status.textContent='Toca na primeira palavra da passagem.';}repaint();}).observe(document.querySelector('#page-announcement'),{childList:true});
  new MutationObserver(()=>repaint()).observe(stage,{childList:true,subtree:true});
  repaint();
})();
