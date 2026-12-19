/* Biblioteca Universal · Legendas de apoio à leitura, em português */
window.piMontarLegendas = function(book, carregar, piloting) {
  'use strict';
  const selector='#book .page-prose [data-source-paragraph],#text-content [data-source-paragraph]';
  const expanded=document.querySelector('#text-dialog');
  const bar=document.querySelector('.pi-player-lower');
  if(!bar||bar.querySelector('.pi-legendas-toggle'))return;
  const btn=document.createElement('button');btn.type='button';btn.className='pi-player-button pi-legendas-toggle';btn.textContent='Legendas';btn.lang='pt-PT';btn.setAttribute('aria-pressed','false');
  const styling=document.createElement('style');styling.textContent=`
    .pi-voz--integrado .pi-legendas-toggle{background:var(--pi-wine,#522e3e);color:var(--pi-cream,#fff8eb);font:inherit;font-weight:600;white-space:nowrap;min-height:32px;padding:3px 7px;border:1px solid #916b7b;border-radius:7px;cursor:pointer;flex:none}
    .pi-voz--integrado .pi-legendas-toggle[aria-pressed=true]{background:#fff0d6;color:#542b3d;border-color:#fff0d6}
    .pi-voz--integrado .pi-legendas-toggle:focus-visible{outline:2px solid #ffe1a0;outline-offset:2px}
    .pi-legendas-dica{position:fixed;inset:auto 12px 110px auto;max-width:min(330px,calc(100vw - 24px));z-index:2147482000;border:1px solid #84576b;box-shadow:0 6px 26px #20131e55;border-radius:10px;background:#522e3e;color:#fff8eb;padding:.75rem .85rem;font:1rem/1.45 system-ui,sans-serif;overflow:auto;max-height:min(34vh,280px);margin:0;text-align:left}
    .pi-legendas-dica strong{display:block;font:700 .77rem/1.4 system-ui,sans-serif;letter-spacing:.075em;color:#ffe0ae;margin-bottom:.3rem}
    .pi-legendas-dica p{margin:0;padding:0;white-space:pre-line;text-align:left;overflow-wrap:break-word}
    .pi-legendas-dica[hidden]{display:none!important}.pi-legendas-dica[data-hover=true]{pointer-events:none}
    .pi-legendas-dica button{float:right;border:0;background:transparent;color:inherit;font:1.35rem/1 system-ui;cursor:pointer;margin:-.2rem -.2rem .15rem .65rem;padding:.2rem .35rem}
    .pi-legendas-janela{border:1px solid #d6c6c5;border-radius:12px;background:#fffdf7;color:#352730;padding:1.1rem;width:min(330px,calc(100% - 32px));margin:auto;box-shadow:0 6px 18px #30132436}
    .pi-legendas-janela h2{margin:0 0 .4rem}.pi-legendas-janela p{margin:0 0 .8rem}.pi-legendas-janela::backdrop{background:#261a2480}
    @media(max-width:680px){.pi-player-lower.pi-com-legendas{flex-wrap:wrap;justify-content:space-between}.pi-voz--integrado .pi-legendas-toggle{padding-inline:6px;font-size:.81rem}}
    @media(max-width:530px){.pi-legendas-dica{left:12px!important;right:12px!important;bottom:calc(118px + env(safe-area-inset-bottom))!important;top:auto!important;max-width:none;max-height:38vh}}
  `;document.head.append(styling);
  bar.classList.add('pi-com-legendas');bar.insertBefore(btn,bar.querySelector('.pi-player-tools'));
  const panel=document.createElement('aside');panel.className='pi-legendas-dica';panel.hidden=true;panel.lang='pt-PT';
  const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','Fechar legenda');
  const title=document.createElement('strong');const copy=document.createElement('p');copy.setAttribute('role','status');
  panel.append(close,title,copy);document.body.append(panel);
  const scope=()=>expanded?.open?expanded:document.fullscreenElement||document.body;
  let modal,modalTitle,modalInfo;
  function showNotice(heading,info){
    if(!modal){
      modal=document.createElement('dialog');modal.lang='pt-PT';modal.className='pi-legendas-janela';modal.setAttribute('aria-labelledby','pi-legendas-janela-titulo');
      modalTitle=document.createElement('h2');modalTitle.id='pi-legendas-janela-titulo';modalInfo=document.createElement('p');
      const end=document.createElement('button');end.type='button';end.className='button small';end.textContent='Voltar ao livro';
      end.addEventListener('click',()=>modal.close());modal.addEventListener('close',()=>btn.focus({preventScroll:true}));
      modal.append(modalTitle,modalInfo,end);
    }
    modalTitle.textContent=heading;modalInfo.textContent=info;
    if(!modal.open){scope().append(modal);modal.showModal();}
  }
  if(!carregar){
    btn.setAttribute('aria-haspopup','dialog');btn.addEventListener('click',()=>showNotice('Em breve…','As legendas em português ainda não estão disponíveis para este livro.'));
    return;
  }
  let enabled=false,ready,loading=false,timer,active='',pointX,pointY,inHover=false,touchStart=null;
  const memo=new Map();
  const originalLocale=book.language;
  const segmenter=locale=>typeof Intl.Segmenter==='function'?new Intl.Segmenter(locale,{granularity:'sentence'}):null;
  const segments=(s,seg)=>seg?[...seg.segment(s)]:[{segment:s,index:0}];
  const native=segmenter(originalLocale),pt=segmenter('pt-PT');
  function plain(h,breaks=false) {
    const t=document.createElement('template');t.innerHTML=h;
    if(breaks)for(const br of t.content.querySelectorAll('br'))br.replaceWith(document.createTextNode('\n'));
    return t.content.textContent;
  }
  const exact={
    0:[[1,2]],1:[[1,1],[1,2],[1,2]],2:[[1,2]],3:[[1,2],[1,1],[1,1]],4:[[1,1],[1,1],[1,1]],6:[[1,2],[1,1]],8:[[4,5]],9:[[1,1],[1,1],[1,1],[1,1],[1,1]],10:[[3,1]],11:[[1,2]],12:[[3,2],[2,2]],14:[[5,5]],21:[[1,1],[3,2]],22:[[1,1],[2,2]],23:[[4,3]],24:[[8,9]],25:[[1,1],[1,1],[1,1],[1,2]],26:[[2,1]],27:[[1,2]],28:[[1,1],[3,2]]
  };
  // Whitman is stored as three large paragraphs containing explicit verse breaks.
  // Never count a BR as a source character: reader offsets use textContent.
  const whitman=book.id==='canto-de-mim-mesmo';
  function verseSections(html) {
    const t=document.createElement('template');t.innerHTML=html;
    const sections=[];
    let section={heading:null,stanzas:[]}, stanza=[], offset=0, start=0, line='';
    const endStanza=()=>{if(stanza.length)section.stanzas.push(stanza);stanza=[];};
    const endSection=()=>{endStanza();if(section.heading||section.stanzas.length)sections.push(section);};
    function endLine(){
      const value=line.trim();
      if(/^\d{1,2}$/.test(value)){
        endSection();section={heading:value,stanzas:[]};
      }else if(!value)endStanza();
      else stanza.push([start+line.search(/\S/),start+line.trimEnd().length,value]);
      line='';start=offset;
    }
    const walker=document.createTreeWalker(t.content,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
    let node;
    while(node=walker.nextNode()){
      if(node.nodeType===3){line+=node.data;offset+=node.length;}
      else if(node.tagName==='BR')endLine();
    }
    endLine();endSection();
    return sections;
  }
  function alignWhitman(source,translation) {
    const a=verseSections(source),b=verseSections(translation);
    if(!a.length||a.length!==b.length||a.some((s,j)=>s.heading!==b[j].heading||s.stanzas.length!==b[j].stanzas.length))return [];
    return a.flatMap((s,j)=>s.stanzas.flatMap((lines,k)=>{
      const translated=b[j].stanzas[k];
      return lines.length===translated.length
        ? lines.map(([start,end],n)=>[start,end,translated[n][2],false])
        : [[lines[0][0],lines[lines.length-1][1],translated.map(l=>l[2]).join('\n'),true]];
    }));
  }
  const poetry=book.collection==='Poesia';
  const hardBreak=/<br\b/i;
  function poemBlock(i){
    const kind=book.paragraphMeta?.[i]?.kind;
    return poetry&&!whitman&&(kind==='verse'||(!kind||kind==='paragraph')&&hardBreak.test(book.paragraphs[i]));
  }
  function poemStructure(html) {
    const t=document.createElement('template');t.innerHTML=html;
    const lines=[];
    let offset=0, start=0, line='';
    function finish(){
      const value=line.trim();
      lines.push(value?[start+line.search(/\S/),start+line.trimEnd().length,value]:null);
      line='';start=offset;
    }
    const walk=document.createTreeWalker(t.content,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
    let node;
    while(node=walk.nextNode()){
      if(node.nodeType===3){line+=node.data;offset+=node.length;}
      else if(node.tagName==='BR')finish();
    }
    finish();
    const parts=[];
    let stanza=[];
    function flush(){if(stanza.length)parts.push({lines:stanza});stanza=[];}
    for(let i=0;i<lines.length;i++){
      const row=lines[i];
      if(!row){flush();continue;}
      // Use isolated numerals as anchors, not as evidence of verse alignment.
      if(!lines[i-1]&&!lines[i+1]&&/^(?:\d{1,4}|[IVXLCDM]{1,10})[.)]?$/.test(row[2])){
        flush();parts.push({anchor:row[2]});
      }else stanza.push(row);
    }
    flush();
    return parts;
  }
  function alignPoem(source,translation) {
    const a=poemStructure(source),b=poemStructure(translation);
    if(!a.length||a.length!==b.length||a.some((part,i)=>part.anchor!==b[i].anchor))return [];
    return a.flatMap((part,i)=>{
      if(!part.lines)return [];
      const lines=part.lines, translated=b[i].lines;
      if(lines.length!==translated.length){
        // The stanza is delimited and has a corresponding peer; its lines do not.
        return [[lines[0][0],lines[lines.length-1][1],translated.map(l=>l[2]).join('\n'),true]];
      }
      if(lines.length===1&&!hardBreak.test(source)&&!hardBreak.test(translation)){
        // A verse metadata block may contain a single verse or flattened verse.
        // Show only its whole corresponding block; do not infer line breaks.
        return [[lines[0][0],lines[0][1],translated[0][2],true]];
      }
      return lines.map(([start,end],n)=>[start,end,translated[n][2],false]);
    });
  }
  function align(i){
    if(memo.has(i))return memo.get(i);
    if(whitman && /<br\b/i.test(book.paragraphs[i])){
      const rows=alignWhitman(book.paragraphs[i],ready[i]);memo.set(i,rows);return rows;
    }
    if(poemBlock(i)){
      const rows=alignPoem(book.paragraphs[i],ready[i]);memo.set(i,rows);return rows;
    }
    const source=plain(book.paragraphs[i]), translation=plain(ready[i],true);
    const a=segments(source,native),b=segments(translation,pt);
    const kind=book.paragraphMeta?.[i]?.kind;
    const verse=kind==='verse'||/<br\s*\/?>/i.test(book.paragraphs[i]);
    const safe=!verse && !/[?!][\s”»"']*[—–-]/.test(source) && !/[?!][\s”»"']*[—–-]/.test(translation);
    const comparable=a.length===b.length && a.every((t,j)=>{
      const rate=b[j].segment.trim().length/Math.max(1,t.segment.trim().length);
      return rate>.48&&rate<2.1;
    });
    let groups=piloting&&exact[i] || (!piloting&&safe&&comparable?a.map(()=>[1,1]):null);
    if(groups && (groups.reduce((t,v)=>t+v[0],0)!==a.length||groups.reduce((t,v)=>t+v[1],0)!==b.length))groups=null;
    let x=0,y=0;
    const out=groups?groups.map(([u,v])=>{
      const start=a[x].index, end=a[x+u]?.index??source.length;
      const startPt=b[y].index,endPt=b[y+v]?.index??translation.length;
      x+=u;y+=v;return [start,end,translation.slice(startPt,endPt).trim(),u>1||v>1];
    }):[[0,source.length,translation.trim(),verse||a.length!==1||b.length!==1]];
    memo.set(i,out);return out;
  }
  function cancel(){clearTimeout(timer);active='';panel.hidden=true;}
  function blocked(){
    const s=getSelection();return Boolean(s&&!s.isCollapsed)||Boolean(document.querySelector('.pi-player-from-here[aria-pressed="true"],#pi-marca-toques[aria-pressed="true"]'));
  }
  function at(e) {
    const block=e.target.closest?.(selector);
    if(!block||blocked()||e.target.closest?.('a,button'))return null;
    const i=Number(block.dataset.sourceParagraph);if(!Number.isInteger(i)||i<0||i>=ready.length)return null;
    const rows=align(i);
    const origin=Number(block.dataset.legendasOffset)||0;
    const walk=document.createTreeWalker(block,NodeFilter.SHOW_TEXT), nodes=[];
    let total=0,node;
    while(node=walk.nextNode()){if(node.length){nodes.push([node,total,total+node.length]);total+=node.length;}}
    const point=(position,end)=>{
      const part=nodes.find(([,a,b])=>end?(a<position&&position<=b):(a<=position&&position<b));
      return part?[part[0],position-part[1]]:null;
    };
    for(let slot=0;slot<rows.length;slot++){
      const segment=rows[slot], a=Math.max(0,segment[0]-origin),b=Math.min(total,segment[1]-origin);
      if(a>=b)continue;
      const start=point(a,false),end=point(b,true);if(!start||!end)continue;
      const range=document.createRange();range.setStart(...start);range.setEnd(...end);
      if(Array.from(range.getClientRects()).some(r=>r.width>0&&e.clientX>=r.left-2&&e.clientX<=r.right+2&&e.clientY>=r.top-2&&e.clientY<=r.bottom+2))return {key:i+':'+slot,row:segment};
    }
    return null;
  }
  function show(found,x,y,hover){
    if(!enabled)return;
    const host=scope();
    if(panel.parentNode!==host)host.append(panel);
    inHover=hover;panel.dataset.hover=String(hover);close.hidden=hover;
    title.textContent=found.row[3]?'Português · trecho':'Português';
    copy.textContent=found.row[2];panel.style.right='auto';panel.style.bottom='auto';
    panel.hidden=false;
    const b=panel.getBoundingClientRect(), left=Math.max(12,Math.min(x+12,innerWidth-b.width-12));
    let top=y+19;
    if(top+b.height>innerHeight-60)top=Math.max(12,y-b.height-15);
    panel.style.left=left+'px';panel.style.top=top+'px';
  }
  function openAt(e){const m=at(e);if(!m)return;if(active===m.key&&!panel.hidden&&!inHover){cancel();return;}cancel();active=m.key;show(m,e.clientX,e.clientY,false);}
  btn.addEventListener('click',async()=>{
    if(loading)return;
    if(enabled){enabled=false;btn.setAttribute('aria-pressed','false');cancel();return;}
    if(!ready){
      loading=true;btn.setAttribute('aria-busy','true');
      try{
        const data=await carregar();
        if(!Array.isArray(data)||data.length!==book.paragraphs.length||data.some(x=>typeof x!=='string'||!x.trim()))throw Error('Tradução incompleta');
        ready=data;
      }catch{showNotice('Legendas indisponíveis','Não foi possível carregar as legendas. Podes continuar a ler o original e voltar a tentar.');return;}
      finally{loading=false;btn.removeAttribute('aria-busy');}
    }
    enabled=true;btn.setAttribute('aria-pressed','true');
    const notice=document.querySelector('#pi-voz-estado');
    if(notice){
      const touch=matchMedia('(pointer:coarse)').matches;
      const poem=poetry&&book.paragraphs.some((_,i)=>poemBlock(i));
      notice.textContent=poem
        ? (touch?'Legendas ligadas. Toca num verso ou numa frase.':'Legendas ligadas. Passa o cursor por um verso ou uma frase.')
        : (touch?'Legendas ligadas. Toca numa frase.':'Legendas ligadas. Passa o cursor por uma frase.');
    }
  });
  close.addEventListener('click',cancel);
  function hoverAt(e){
    if(!enabled||e.sourceCapabilities?.firesTouchEvents||e.pointerType&&e.pointerType!=='mouse'||e.buttons||!inHover&&!panel.hidden)return;
    const found=at(e);
    if(!found){if(inHover||panel.hidden)cancel();return;}
    pointX=e.clientX;pointY=e.clientY;
    if(found.key===active)return;
    cancel();active=found.key;inHover=true;
    timer=setTimeout(()=>show(found,pointX,pointY,true),320);
  }
  window.addEventListener('mousemove',hoverAt,{capture:true,passive:true});
  window.addEventListener('pointerover',hoverAt,{capture:true,passive:true});
  window.addEventListener('click',e=>{if(enabled&&e.pointerType!=='touch'&&!e.sourceCapabilities?.firesTouchEvents)openAt(e);},{capture:true,passive:true});
  window.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch'||e.pointerType==='pen')touchStart={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};
    if(!e.target.closest?.('.pi-legendas-dica,.pi-legendas-toggle')&&!e.target.closest?.(selector))cancel();
  },{capture:true,passive:true});
  window.addEventListener('pointerup',e=>{
    const start=touchStart;touchStart=null;
    if(!enabled||!start||e.pointerId!==start.id||performance.now()-start.t>440||Math.hypot(start.x-e.clientX,start.y-e.clientY)>9)return;
    openAt(e);
  },{capture:true,passive:true});
  window.addEventListener('pointercancel',()=>touchStart=null,{capture:true,passive:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')cancel();});
  document.addEventListener('selectionchange',()=>{if(blocked())cancel();});
  document.addEventListener('scroll',()=>{if(inHover)cancel();},true);
  window.addEventListener('resize',cancel);
  document.addEventListener('fullscreenchange',cancel);
  expanded?.addEventListener('close',cancel);
  const pg=document.querySelector('#page-announcement');if(pg)new MutationObserver(cancel).observe(pg,{subtree:true,childList:true,characterData:true});
};
