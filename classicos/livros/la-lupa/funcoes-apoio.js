(() => {
  'use strict';
  const root=document.documentElement;
  const script=document.currentScript;
  if(root.dataset.view!=='reader'||!root.dataset.book||document.querySelector('#pi-voz-toggle'))return;
  const tool=document.querySelector('#contents');
  const end=document.querySelector('#reader-font-status');
  if(!tool||!end)return;
  tool.insertAdjacentHTML('beforebegin',"<button class=\"button small\" type=\"button\" id=\"pi-voz-toggle\" aria-controls=\"pi-voz\" aria-expanded=\"false\">Ler em voz alta</button><button class=\"button small\" type=\"button\" id=\"pi-voz-pausa-direta\" aria-label=\"Pausar leitura\" hidden>Pausar</button><button class=\"button small\" type=\"button\" id=\"pi-sublinhar-toggle\" aria-pressed=\"false\" aria-controls=\"pi-sublinhar\" hidden>Realçar</button><button class=\"button small\" type=\"button\" id=\"pi-copia-toggle\" aria-expanded=\"false\" aria-controls=\"pi-copia-painel\" hidden>Cópia dos realces</button>");
  end.insertAdjacentHTML('beforebegin',"<section id=\"pi-voz\" class=\"pi-voz\"  aria-label=\"Leitura em voz alta\" hidden>\n  <div class=\"pi-voz__cabecalho\" id=\"pi-voz-cabecalho\">\n    <strong>Leitura em voz alta</strong><button class=\"button small\" type=\"button\" id=\"pi-voz-fechar\" aria-label=\"Fechar janela de leitura\">Fechar</button>\n  </div>\n  <div class=\"pi-voz__opcoes\" id=\"pi-voz-opcoes\">\n    <label for=\"pi-voz-voice\">Voz</label>\n    <select id=\"pi-voz-voice\" aria-describedby=\"pi-voz-estado\" disabled><option>Sem vozes disponíveis</option></select>\n  </div>\n  <div class=\"pi-voz__velocidade\" id=\"pi-voz-velocidade\" role=\"group\" aria-labelledby=\"pi-voz-velocidade-titulo\" hidden>\n    <span id=\"pi-voz-velocidade-titulo\">Velocidade</span>\n    <button class=\"button small\" type=\"button\" id=\"pi-voz-mais-lento\" aria-label=\"Diminuir velocidade\">−</button>\n    <output id=\"pi-voz-ritmo\" aria-label=\"Velocidade atual\">1 ×</output>\n    <button class=\"button small\" type=\"button\" id=\"pi-voz-mais-rapido\" aria-label=\"Aumentar velocidade\">+</button>\n  </div>\n  <div class=\"pi-voz__controles\">\n    <button class=\"button small\" type=\"button\" id=\"pi-voz-start\" aria-describedby=\"pi-voz-estado\" disabled>Iniciar leitura</button>\n    <button class=\"button small\" type=\"button\" id=\"pi-voz-stop\" hidden>Parar</button>\n  </div>\n  <div class=\"pi-voz__controles pi-voz__frases\" role=\"group\" aria-label=\"Navegar por frase\">\n    <button class=\"button small\" type=\"button\" id=\"pi-voz-anterior\" aria-disabled=\"true\">Frase anterior</button>\n    <button class=\"button small\" type=\"button\" id=\"pi-voz-seguinte\" aria-disabled=\"true\">Frase seguinte</button>\n  </div>\n  <p id=\"pi-voz-estado\" role=\"status\">Usa uma voz na língua do livro, disponível no dispositivo.</p>\n</section>\n<section id=\"pi-sublinhar\" aria-label=\"Realçar texto\" hidden>\n  <div class=\"pi-marca-cabecalho\"><strong>Realçar</strong><button class=\"button small\" type=\"button\" id=\"pi-marca-sair\">Sair do modo</button></div>\n  <fieldset class=\"pi-marca-cores\"><legend>Cor do realce</legend>\n    <label title=\"Amarelo\"><input name=\"pi-marca-cor\" type=\"radio\" value=\"amarelo\" checked><span class=\"marca-amarelo\"><span class=\"sr-only\">Amarelo</span></span></label>\n    <label title=\"Verde\"><input name=\"pi-marca-cor\" type=\"radio\" value=\"verde\"><span class=\"marca-verde\"><span class=\"sr-only\">Verde</span></span></label>\n    <label title=\"Azul\"><input name=\"pi-marca-cor\" type=\"radio\" value=\"azul\"><span class=\"marca-azul\"><span class=\"sr-only\">Azul</span></span></label>\n    <label title=\"Rosa\"><input name=\"pi-marca-cor\" type=\"radio\" value=\"rosa\"><span class=\"marca-rosa\"><span class=\"sr-only\">Rosa</span></span></label>\n  </fieldset>\n  <button class=\"button small\" type=\"button\" id=\"pi-marca-toques\" aria-pressed=\"false\">Selecionar com dois toques</button>\n  <div class=\"pi-marca-acoes\">\n    <button class=\"button small\" type=\"button\" id=\"pi-marca-guardar\" aria-disabled=\"true\">Realçar seleção</button>\n    <button class=\"button small\" type=\"button\" id=\"pi-marca-remover\" aria-disabled=\"true\">Remover</button>\n    <button class=\"button small\" type=\"button\" id=\"pi-marca-desfazer\" aria-disabled=\"true\">Desfazer</button>\n  </div>\n  <p id=\"pi-marca-estado\" role=\"status\">Seleciona o texto e escolhe uma cor. Para virar a página, usa as setas.</p>\n</section>\n<section id=\"pi-copia-painel\" aria-label=\"Cópia dos realces\" hidden>\n  <div class=\"pi-marca-cabecalho\"><strong>Cópia dos realces</strong><button class=\"button small\" type=\"button\" id=\"pi-copia-fechar\" aria-label=\"Fechar cópia dos realces\">Fechar</button></div>\n  <p>Os teus realces ficam guardados automaticamente neste navegador. Exporta uma cópia para os poderes recuperar mais tarde ou noutro dispositivo. Para os recuperar, abre esta mesma edição e importa o ficheiro.</p>\n  <div class=\"pi-marca-acoes\">\n    <button class=\"button small\" type=\"button\" id=\"pi-marca-exportar\">Exportar realces</button>\n    <button class=\"button small\" type=\"button\" id=\"pi-marca-importar\">Importar realces</button>\n    <input id=\"pi-marca-ficheiro\" type=\"file\" accept=\".json,application/json\" hidden>\n  </div>\n  <p id=\"pi-copia-estado\" role=\"status\"></p>\n</section>");
  const voice=document.querySelector('#pi-voz');
  if(voice&&script?.dataset?.editionLocale)voice.dataset.language=script.dataset.editionLocale;
})();

(() => {
  'use strict';
  const expanded=document.querySelector('#text-dialog'), article=expanded?.querySelector('#text-content');
  const voicePanel=document.querySelector('#pi-voz'), markPanel=document.querySelector('#pi-sublinhar');
  let voiceViewButton, markViewButton;
  if(expanded && article && voicePanel && markPanel){
    const toolbar=document.createElement('div');toolbar.className='pi-text-tools';
    const dock=document.createElement('div');dock.className='pi-text-dock';
    article.before(toolbar,dock);
    const head=expanded.querySelector('.dialog-head');
    if(head && window.ResizeObserver){
      const size=new ResizeObserver(()=>{
        expanded.style.setProperty('--pi-text-head',head.offsetHeight+'px');
        expanded.style.setProperty('--pi-text-tools-size',toolbar.offsetHeight+'px');
      });
      size.observe(head);size.observe(toolbar);
    }
    function control(id,label,attribute,target) {
      const button=document.createElement('button');button.type='button';button.id=id;button.className='button small';button.textContent=label;
      button.setAttribute('aria-controls',target);button.setAttribute(attribute,'false');toolbar.append(button);return button;
    }
    voiceViewButton=control('pi-text-voz','Ler em voz alta','aria-expanded','pi-voz');
    markViewButton=control('pi-text-realces','Realces','aria-pressed','pi-sublinhar');
    for(const [panel,home] of [ [voicePanel,document.createComment('voz')], [markPanel,document.createComment('realces')] ]) {
      panel.before(home);
      new MutationObserver(()=>{
        if(expanded.open) dock.append(panel);
        else if(panel.parentNode===dock) home.after(panel);
      }).observe(expanded,{attributes:true,attributeFilter:['open']});
    }
  }
  const panel = voicePanel;
  if (!panel) return;
  const synth = window.speechSynthesis;
  const prev = panel.querySelector('#pi-voz-anterior');
  const nextSentence = panel.querySelector('#pi-voz-seguinte');
  const status = panel.querySelector('[role=status]');
  const start = panel.querySelector('#pi-voz-start');
  const stop = panel.querySelector('#pi-voz-stop');
  const select = panel.querySelector('#pi-voz-voice');
  const toggle = document.querySelector('#pi-voz-toggle');
  const quickPause = document.querySelector('#pi-voz-pausa-direta');
  const close = panel.querySelector('#pi-voz-fechar');
  let voices = [], state = 'idle', pieces = [], index = 0, active, generation = 0;
  const options=panel.querySelector('#pi-voz-opcoes');
  const chooseVoice=document.createElement('button');
  chooseVoice.type='button';chooseVoice.id='pi-voz-escolher';chooseVoice.className='button small';
  chooseVoice.textContent='Escolher voz';chooseVoice.setAttribute('aria-controls',options.id);
  chooseVoice.setAttribute('aria-expanded','false');
  options.hidden=true;options.before(chooseVoice);
  chooseVoice.addEventListener('click',()=>{
    options.hidden=!options.hidden;
    chooseVoice.setAttribute('aria-expanded',String(!options.hidden));
    if(!options.hidden)select.focus({preventScroll:true});
  });
  const player=prev.parentElement;
  player.classList.add('pi-voz__player');
  player.setAttribute('aria-label','Controlos da leitura em voz alta');
  player.prepend(prev,start,nextSentence);
  player.after(stop);
  chooseVoice.before(player);
  prev.textContent='−15 s'; prev.setAttribute('aria-label','Recuar cerca de 15 segundos');
  nextSentence.textContent='+15 s'; nextSentence.setAttribute('aria-label','Avançar cerca de 15 segundos');
  function showPanel() {
    panel.hidden = false;
    for(const b of [toggle,voiceViewButton])b?.setAttribute('aria-expanded','true');
  }
  function hidePanel() {
    panel.hidden = true;
    options.hidden=true;chooseVoice.setAttribute('aria-expanded','false');
    for(const b of [toggle,voiceViewButton])b?.setAttribute('aria-expanded','false');
    (expanded?.open && voiceViewButton ? voiceViewButton : toggle).focus({preventScroll:true});
    if (state==='playing' && pieces[index]) paint(pieces[index]);
  }
  function usePlayer(){showPanel();start.click();}
  toggle.addEventListener('click',usePlayer);
  voiceViewButton?.addEventListener('click',usePlayer);
  close.addEventListener('click',hidePanel);
  panel.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();hidePanel();}
  });
  if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') {
    start.hidden = true;
    status.textContent = 'Este navegador não disponibiliza leitura em voz alta.';
    return;
  }
  let timer = 0, expectedPage = -1, pageModel, watcher = 0;
  const voicePreferences=new Map();
  const rates=[0.75,0.9,1,1.1,1.25,1.5,1.75,2], rateKey='biblioteca-universal:velocidade-da-voz:v1';
  const slower=panel.querySelector('#pi-voz-mais-lento'), faster=panel.querySelector('#pi-voz-mais-rapido');
  const rateOutput=panel.querySelector('#pi-voz-ritmo');
  const estimate=document.createElement('p');
  estimate.id='pi-voz-estimativa';estimate.hidden=true;estimate.setAttribute('aria-live','polite');
  panel.querySelector('#pi-voz-velocidade').after(estimate);
  let estimateBook, wordCount=0;
  function paintEstimate(){
    const book=window.bibliotecaReader?.book;
    if(!book || !article)return;
    if(estimateBook!==book){
      estimateBook=book;
      // Count the same edition text queued for speech (not the covers, title or ficha).
      wordCount=Array.from(article.querySelectorAll('[data-source-paragraph]')).reduce((n,block)=>
        n+(textMap(block).source.match(/[\p{L}\p{N}]+(?:['’‑-][\p{L}\p{N}]+)*/gu)?.length || 0),0);
    }
    if(!wordCount)return;
    const min=Math.round(wordCount/(160*rates[rateIndex]));
    const duration=min<1?'menos de 1 min':min<60?min+' min':Math.floor(min/60)+' h'+(min%60?' '+min%60+' min':'');
    estimate.textContent='Tempo estimado em voz alta: '+duration+'.';
    estimate.hidden=false;
  }
  if(article)new MutationObserver(()=>paintEstimate()).observe(article,{childList:true});

  const rateFormat=new Intl.NumberFormat('pt-PT',{maximumFractionDigits:2});
  let rateIndex=rates.indexOf(1);
  try {const saved=Number(localStorage.getItem(rateKey));if(rates.includes(saved))rateIndex=rates.indexOf(saved);}catch{}
  const formatRate=()=>rateFormat.format(rates[rateIndex])+' ×';
  toggle.addEventListener('click',paintEstimate);
  function paintRate() {
    rateOutput.textContent=formatRate();
    paintEstimate();
    slower.setAttribute('aria-disabled',String(rateIndex===0));
    faster.setAttribute('aria-disabled',String(rateIndex===rates.length-1));
  }
  function changeRate(direction) {
    const index=Math.max(0,Math.min(rates.length-1,rateIndex+direction));
    if(index===rateIndex)return;
    rateIndex=index;
    paintRate();
    try {localStorage.setItem(rateKey,String(rates[rateIndex]));}catch{}
    status.textContent='Velocidade: '+formatRate()+(state==='playing'?' a partir do próximo trecho.':'.');
  }
  slower.addEventListener('click',()=>changeRate(-1));
  faster.addEventListener('click',()=>changeRate(1));
  paintRate();
  panel.querySelector('#pi-voz-velocidade').hidden=false;

  const supported = new Map([
    ['pt','português'], ['en','inglês'], ['es','espanhol'], ['fr','francês'], ['it','italiano'],
  ]);
  const normalizeLang = value => String(value || '').toLowerCase().replace(/_/g,'-');
  const editionLocale = () => normalizeLang(panel.dataset.language || window.bibliotecaReader?.book?.language);
  const baseLanguage = locale => locale.split('-')[0];
  const voiceKey = v => v.voiceURI || `${v.name}|${v.lang}`;
  const preferenceKey = family => 'biblioteca-universal:voz:'+family+':v1';
  function preferredVoice(family) {
    try {
      const current=JSON.parse(localStorage.getItem(preferenceKey(family))||'null');
      if(current && typeof current.key==='string' && typeof current.name==='string' && typeof current.lang==='string' && baseLanguage(normalizeLang(current.lang))===family) return current;
    } catch {}
    return voicePreferences.get(family);
  }
  select.addEventListener('change',()=>{
    const family=baseLanguage(editionLocale());
    const voice=voices.find(v=>voiceKey(v)===select.value);
    if(!voice || !supported.has(family))return;
    const preference={key:voiceKey(voice),name:voice.name,lang:voice.lang};
    voicePreferences.set(family,preference);
    try {localStorage.setItem(preferenceKey(family),JSON.stringify(preference));}catch{}
    if(state==='paused' && canResume)invalidate();
    if(state==='playing')status.textContent='Voz: '+voice.name+' a partir da próxima frase.';
  });
  function loadVoices() {
    const locale = editionLocale(), family = baseLanguage(locale);
    const prior = preferredVoice(family);
    const matchingVoice = v => baseLanguage(normalizeLang(v.lang)) === family;
    const exact = v => Number(normalizeLang(v.lang) === locale);
    voices = supported.has(family) ? synth.getVoices().filter(v => v.localService === true && matchingVoice(v)) : [];
    voices.sort((a,b) => exact(b)-exact(a) || Number(b.default)-Number(a.default) || a.name.localeCompare(b.name,'pt'));
    select.replaceChildren(...(voices.length ? voices.map(v => new Option(`${v.name} (${v.lang})`,voiceKey(v))) : [new Option('Sem vozes disponíveis','')]));
    const remembered=prior && (voices.find(v=>voiceKey(v)===prior.key&&normalizeLang(v.lang)===normalizeLang(prior.lang)) ||
      voices.find(v=>v.name===prior.name && normalizeLang(v.lang)===normalizeLang(prior.lang)));
    if(remembered)select.value=voiceKey(remembered);
    select.disabled = !voices.length;
  }
  function syncPlayButtons(){
    const label=({idle:'Iniciar leitura em voz alta',playing:'Pausar leitura',paused:'Retomar leitura'})[state];
    const icon=state==='playing'?'⏸':'▶';
    start.textContent=icon;start.setAttribute('aria-label',label);
    for(const b of [toggle,voiceViewButton]){
      if(!b)continue;
      b.textContent=icon+(state==='idle'?' Ler em voz alta':state==='playing'?' Pausar':' Retomar');
      b.setAttribute('aria-label',label);
    }
    quickPause.hidden=true;
  }
  syncPlayButtons();
  function show(next, message) {
    state = next;
    syncPlayButtons();
    stop.hidden = next === 'idle';
    select.disabled = !voices.length;
    if (next==='idle' && panel.hidden && message && message!=='Fim da leitura.' && message!=='Leitura parada.' && !message.startsWith('Posição alterada')) showPanel();
    status.textContent = message;
    updateNavigation();
  }
  function clearMark() {
    window.CSS?.highlights?.delete('pi-voz-frase');
    document.querySelector('.pi-voz__frase-alternativa')?.classList.remove('pi-voz__frase-alternativa');
  }
  let canResume=false, speechStarted=false, spokenChar=0, spokenWord=null;
  function invalidate() {
    generation++;
    window.clearTimeout(timer);
    window.clearInterval(watcher);
    if(active) synth.cancel();
    if(canResume && synth.paused) synth.resume?.();
    active=null;canResume=false;speechStarted=false;spokenChar=0;spokenWord=null;
  }
  function pause(message) {
    window.clearTimeout(timer);window.clearInterval(watcher);
    if(active && speechStarted && typeof synth.pause==='function' && typeof synth.resume==='function'){
      try{synth.pause();canResume=true;}catch{invalidate();}
    }else invalidate();
    show('paused',message || 'Leitura em pausa.');
  }
  function reset(message) {
    invalidate();
    clearMark();
    pieces=[]; index=0; expectedPage=-1;
    show('idle',message);
  }
  const blocks = page => Array.from(page.querySelectorAll('.page-prose [data-source-paragraph]'));
  function textMap(block) {
    let source='';
    const spans=[];
    const visit = node => {
      if(node.nodeType===Node.TEXT_NODE) {
        spans.push({node,lo:source.length,hi:source.length+node.length});
        source+=node.data;
      } else if (node.nodeName==='BR') source+=' ';
      else node.childNodes.forEach(visit);
    };
    visit(block);
    return {source,spans};
  }
  let coreLow=-1,coreHigh=-1,storyFirst=-1,storyLast=-1;
  const radius=4;
  function openingParts(anchor) {
    const reader=window.bibliotecaReader;
    if (!reader || !reader.pages?.length) return [];
    const pages = reader.pages;
    const first=pages.findIndex(page=>page.classList.contains('story-page'));
    let last=pages.length-1;
    while(last>=first && last>=0 && !pages[last].classList.contains('story-page'))last--;
    storyFirst=first;storyLast=last;
    if (first<0 || anchor>last){coreLow=coreHigh=-1;return [];}
    const center=Math.max(first,anchor);
    coreLow=Math.max(first,center-radius);coreHigh=Math.min(last,center+radius);
    let fromPage=coreLow,toPage=coreHigh;
    const prefix=pages.locations?.[fromPage]?.[0]?.paragraph, suffix=pages.locations?.[toPage]?.at(-1)?.paragraph;
    // Include a continued source paragraph whole; spoken pieces still stop at page edges.
    while(fromPage>first && prefix!==undefined && pages.locations[fromPage-1].some(x=>x.paragraph===prefix))fromPage--;
    while(toPage<last && suffix!==undefined && pages.locations[toPage+1].some(x=>x.paragraph===suffix))toPage++;
    const chunks=[], paragraphs=[];
    const segmenter = typeof Intl.Segmenter==='function' ? new Intl.Segmenter(editionLocale(),{granularity:'sentence'}) : null;
    // Segment whole source paragraphs before projecting sentences onto the rendered pages.
    for(let page=fromPage;page<=toPage;page++) {
      blocks(pages[page]).forEach((node,block) => {
        let paragraph=paragraphs.at(-1), id=node.dataset.sourceParagraph;
        if(!paragraph || paragraph.id!==id) paragraphs.push(paragraph={id,source:'',fragments:[]});
        const {source}=textMap(node), from=paragraph.source.length;
        paragraph.source+=source;
        paragraph.fragments.push({page,block,from,to:from+source.length});
      });
    }
    for(const {id,source,fragments} of paragraphs) {
      const sentences=segmenter ? segmenter.segment(source) :
        Array.from(source.matchAll(/[^.!?]+[.!?]*|[.!?]+/gu),m=>({segment:m[0],index:m.index}));
      let sentenceIndex=0;
      for(const sentence of sentences) {
        const sentenceId=id+':'+sentenceIndex++, start=sentence.index, end=start+sentence.segment.length;
        for(const {page,block,from,to} of fragments) {
          const limit=Math.min(end,to);
          for(let pos=Math.max(start,from);pos<limit;) {
            let cut=Math.min(pos+230,limit);
            if(cut<limit) {
              const space=source.lastIndexOf(' ',cut);
              if(space>pos) cut=space+1;
            }
            const raw=source.slice(pos,cut), text=raw.replace(/\s+/gu,' ').trim();
            if(text) chunks.push({sentenceId,page,block,text,rawText:raw.trim(),start:pos-from+raw.search(/\S/u),end:pos-from+raw.trimEnd().length,paragraph:id,absoluteStart:pos+raw.search(/\S/u),absoluteEnd:pos+raw.trimEnd().length});
            pos=cut;
          }
        }
      }
    }
    return chunks;
  }
  function refreshWindow(direction) {
    const current=pieces[index];
    if(!current)return;
    const near=direction>0?coreHigh<storyLast&&current.page>=coreHigh-1:coreLow>storyFirst&&current.page<=coreLow+1;
    if(!near)return;
    const newer=openingParts(current.page);
    const match=newer.findIndex(x=>x.page===current.page&&x.block===current.block&&x.start===current.start&&x.end===current.end);
    if(match>=0){pieces=newer;index=match;}
  }
  function sentenceTarget(direction) {
    if(state==='idle' || !pieces[index]) return -1;
    const id=pieces[index].sentenceId;
    let target=index+direction;
    while(pieces[target]?.sentenceId===id) target+=direction;
    if(!pieces[target]) return -1;
    while(target>0 && pieces[target-1].sentenceId===pieces[target].sentenceId) target--;
    return target;
  }
  function updateNavigation() {
    prev.setAttribute('aria-disabled',String(sentenceTarget(-1)<0 && !(state!=='idle'&&coreLow>storyFirst)));
    nextSentence.setAttribute('aria-disabled',String(sentenceTarget(1)<0 && !(state!=='idle'&&coreHigh<storyLast)));
  }
  const selectedVoice = () => voices.find(v => voiceKey(v)===select.value) || voices[0];
  function wordTotal(text){
    return text.match(/[\p{L}\p{N}]+(?:['’‑-][\p{L}\p{N}]+)*/gu)?.length || 0;
  }
  function seek(direction) {
    if(state==='idle' || !verifyPosition()) return;
    refreshWindow(direction);
    const current=pieces[index];
    if(!current)return;
    const budget=40*rates[rateIndex];
    const elapsed=wordTotal(current.text.slice(0,spokenChar));
    let traveled=direction>0?-elapsed:elapsed;
    let target=-1, distance=Infinity;
    for(let i=direction>0?index:index-1;pieces[i];i+=direction){
      const entry=pieces[i];
      if(direction<0)traveled+=wordTotal(entry.text);
      if(entry.sentenceId!==current.sentenceId && pieces[i-1]?.sentenceId!==entry.sentenceId){
        const d=Math.abs(budget-traveled);
        if(d>distance && traveled>budget)break;
        if(d<=distance){target=i;distance=d;}
      }
      if(direction>0)traveled+=wordTotal(entry.text);
    }
    if(target<0)target=sentenceTarget(direction);
    if(target<0)return;
    const voice=selectedVoice();
    invalidate();
    index=target;
    updateNavigation();
    if (state==='playing' && voice) {
      play(voice);
      if(state==='playing') watcher=window.setInterval(verifyPosition,120);
    } else {
      const piece=pieces[index], reader=window.bibliotecaReader;
      if(reader.currentPage!==piece.page) reader.jump(piece.page);
      expectedPage=reader.currentPage;
      paint(piece);
      status.textContent='Posição alterada. A leitura continua em pausa.';
    }
  }
  let paintedRoot, foliosByPage=new Map(), paintRevision=0;
  function paint(piece) {
    const revision=++paintRevision;
    clearMark();
    const root=document.querySelector('#book');
    if(root!==paintedRoot || !foliosByPage.get(piece.page)?.some(leaf=>leaf.isConnected)){
      paintedRoot=root;foliosByPage=new Map();
      for(const leaf of root?.querySelectorAll('.story-page .folio')||[]){
        const page=Number(leaf.textContent)-1;
        const group=foliosByPage.get(page)||[];
        group.push(leaf);foliosByPage.set(page,group);
      }
    }
    const folios=foliosByPage.get(piece.page)||[];
    const page=(folios.find(folio=>folio.getBoundingClientRect().height>0) || folios[0])?.closest('.story-page');
    const inText=Boolean(expanded?.open);
    const block=inText?article.querySelector(`[data-source-paragraph="${piece.paragraph}"]`):page && blocks(page)[piece.block];
    if (!block) return;
    const origin=inText?piece.absoluteStart:piece.start;
    const word=spokenWord?.piece===piece ? spokenWord : null;
    const from=word ? origin+word.from : origin,to=word ? origin+word.to : (inText?piece.absoluteEnd:piece.end);
    const {spans}=textMap(block);
    const first=spans.find(x=>x.hi>from),last=spans.find(x=>x.hi>=to);
    if(!first || !last) return;
    const range=document.createRange();
    range.setStart(first.node,Math.max(0,from-first.lo));
    range.setEnd(last.node,Math.max(0,to-last.lo));
    if(word && window.CSS?.highlights && typeof window.Highlight==='function'){
      const spoken=new Highlight(range);spoken.priority=1;CSS.highlights.set('pi-voz-frase',spoken);
    }
    const seq=generation;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if (seq!==generation || revision!==paintRevision || state==='idle' || !block.isConnected || hasReadingSelection()) return;
      if(inText){
        const rect=range.getBoundingClientRect(), box=expanded.getBoundingClientRect();
        const obscuring=expanded.querySelector('.pi-text-dock').getBoundingClientRect();
        const top=Math.max(box.top,obscuring.bottom)+8;
        if(rect.top<top || rect.bottom>box.bottom-24) expanded.scrollBy({top:rect.top-top-26,behavior:'instant'});
        return;
      }
      const rect=range.getBoundingClientRect(), viewport=window.visualViewport;
      const top=viewport?.offsetTop || 0, fullBottom=top+(viewport?.height || window.innerHeight);
      const overlay=panel.getBoundingClientRect();
      const bottom=rect.left<overlay.right && rect.right>overlay.left ? Math.min(fullBottom,overlay.top) : fullBottom;
      if (rect.height && (rect.top<top+12 || rect.bottom>bottom-12)) {
        const book=document.querySelector('#book-viewport').getBoundingClientRect();
        // Keep the entire open book in view when the screen can fit it.
        const shift=book.height<bottom-top-32 ? book.top-top-12 : rect.top-top-24;
        if(Math.abs(shift)>1) window.scrollBy({top:shift,behavior:'instant'});
      }
    }));
  }
  const hasReadingSelection=()=>{
    const s=window.getSelection();
    const el=s?.anchorNode?.parentElement;
    return Boolean(s && !s.isCollapsed && el?.closest('#book .page-prose,#text-content'));
  };
  if(expanded)new MutationObserver(()=>{
    if(state==='idle' || !pieces[index])return;
    if(!expanded.open){
      const reader=window.bibliotecaReader,page=pieces[index].page;
      if(reader?.currentPage!==page)reader.jump(page);
      expectedPage=reader.currentPage;
    }
    requestAnimationFrame(()=>{if(pieces[index])paint(pieces[index]);});
  }).observe(expanded,{attributes:true,attributeFilter:['open']});
  function verifyPosition() {
    const reader=window.bibliotecaReader;
    if (reader?.pages!==pageModel || reader?.currentPage!==expectedPage) {
      reset('Posição alterada. Inicia a leitura para continuar nesta página.');
      return false;
    }
    return true;
  }
  function wordSpans(text) {
    return Array.from(text.matchAll(/[\p{L}\p{M}\p{N}]+/gu),m=>({from:m.index,to:m.index+m[0].length}));
  }
  function play(voice) {
    if (index>=pieces.length) {reset('Fim da leitura.');return;}
    const piece=pieces[index], reader=window.bibliotecaReader;
    updateNavigation();
    if(reader.pages!==pageModel) {reset('O tamanho da letra mudou. Inicia a leitura para continuar nesta página.');return;}
    if(!expanded?.open && !hasReadingSelection() && reader.currentPage!==piece.page) reader.jump(piece.page);
    expectedPage=reader.currentPage;
    const seq=++generation;
    speechStarted=false;spokenChar=0;spokenWord=null;
    const spokenSpans=wordSpans(piece.text), sourceSpans=wordSpans(piece.rawText);
    const u=new SpeechSynthesisUtterance(piece.text);
    u.voice=voice;u.lang=voice.lang;u.rate=rates[rateIndex];
    active=u;
    u.onstart=() => {if (seq===generation) {speechStarted=true;clearTimeout(timer); paint(piece);}};
    u.onboundary=event=>{
      if(seq!==generation || state!=='playing' || event.name!=='word' ||
        !Number.isInteger(event.charIndex) || event.charIndex<0) return;
      const at=event.charIndex;
      const i=spokenSpans.findIndex(span=>span.to>at);
      if(i<0 || !sourceSpans[i] || (spokenWord?.piece===piece && spokenWord.i>=i))return;
      // The spoken string collapses spaces and line breaks. Paint the matching token in the untouched source.
      if(at<spokenSpans[i].from && !/^\s*$/u.test(piece.text.slice(at,spokenSpans[i].from)))return;
      spokenChar=at;
      spokenWord={piece,i,...sourceSpans[i]};
      paint(piece);
    };
    u.onend=() => {
      if(seq!==generation || state!=='playing' || !verifyPosition())return;
      clearTimeout(timer);active=null; refreshWindow(1); index++;
      play(selectedVoice() || voice);
    };
    u.onerror=() => {
      if(seq===generation) reset('A voz não conseguiu ler. Experimenta outra voz ou abre a página diretamente no navegador.');
    };
    timer=setTimeout(() => {
      if(seq===generation)reset('A voz não arrancou. Abre o leitor diretamente no navegador ou experimenta outra voz.');
    },8500);
    try {if(synth.paused)synth.resume?.();synth.speak(u);} catch {reset('Não foi possível iniciar a voz neste navegador.');}
  }
  start.disabled=false;
  start.addEventListener('click',() => {
    if (state==='playing') {pause();return;}
    if (state==='paused' && verifyPosition() && active && canResume) {
      if(synth.paused && synth.speaking){
        try{
          show('playing',`Leitura em curso · ${active.voice?.name || 'voz selecionada'}`);
          synth.resume();canResume=false;watcher=window.setInterval(verifyPosition,120);return;
        }catch{}
      }
      invalidate();state='paused';
    }
    const locale = editionLocale();
    const language = supported.get(baseLanguage(locale));
    if (!language) {
      status.textContent = window.bibliotecaReader
        ? 'A leitura em voz alta ainda não está disponível na língua desta edição.'
        : 'O leitor ainda está a abrir. Experimenta daqui a um instante.';
      return;
    }
    loadVoices();
    const voice = selectedVoice();
    if (!voice) {status.textContent=`Não encontrei uma voz em ${language} neste navegador. Ativa uma voz nessa língua nas definições do dispositivo e volta a tentar.`;return;}
    if (state==='idle') {
      pieces=openingParts(window.bibliotecaReader?.currentPage ?? 0); index=pieces.findIndex(piece=>piece.page>=window.bibliotecaReader?.currentPage); pageModel=window.bibliotecaReader?.pages;
      if (index<0) {
        status.textContent=window.bibliotecaReader ? 'Estás na contracapa. Volta a uma página do texto para retomar a leitura.' : 'O leitor ainda está a abrir. Experimenta daqui a um instante.';
        return;
      }
    }
    show('playing',`Leitura em curso · ${voice.name}`);
    play(voice);
    if(state==='playing') watcher=window.setInterval(verifyPosition,120);
  });
  prev.addEventListener('click',()=>seek(-1));
  nextSentence.addEventListener('click',()=>seek(1));
  quickPause.addEventListener('click',()=> {if(state!=='idle') start.click();});
  stop.addEventListener('click', () => {start.focus();reset('Leitura parada.');});
  window.addEventListener('pagehide', () => reset('Leitura parada.'));
  document.addEventListener('visibilitychange',() => {
    if (document.hidden && state==='playing') {pause('Leitura em pausa. Toca em «Retomar leitura» para continuar.');}
  });
  window.addEventListener('resize',()=>requestAnimationFrame(()=>{
    if (state!=='idle' && pieces[index] && verifyPosition()) paint(pieces[index]);
  }));
  synth.addEventListener?.('voiceschanged',() => {if(state!=='playing')loadVoices();});
  loadVoices();
})();

(() => {
  'use strict';
  const panel=document.querySelector('#pi-sublinhar'), toggle=document.querySelector('#pi-sublinhar-toggle');
  if (!panel || !toggle) return;
  const bookId=document.documentElement.dataset.book;
  const variant=document.documentElement.lang==='pt-PT'?'-pt':'';
  if(!bookId || !/^[a-z0-9][a-z0-9-]*$/.test(bookId))return;
  const copyFilename=bookId==='a-cartomante'?'A-Cartomante-realces.json':bookId+variant+'-realces.json';
  const storageKey='biblioteca-universal:sublinhados:'+bookId+variant+':v1';
  const stage=document.querySelector('#book-stage');
  const expanded=document.querySelector('#text-dialog'), article=expanded?.querySelector('#text-content');
  const expandedToggle=document.querySelector('#pi-text-realces');
  const quickMark=document.createElement('button');
  quickMark.id='pi-realce-rapido';quickMark.type='button';quickMark.className='button small';
  quickMark.textContent='Realçar seleção';quickMark.hidden=true;
  const quickStatus=document.createElement('span');quickStatus.className='sr-only';quickStatus.setAttribute('role','status');
  const quickHome=document.createElement('span');quickHome.className='pi-realce-rapido-origem';
  toggle.after(quickHome);quickHome.append(quickMark,quickStatus);
  const expandedToolbar=expanded?.querySelector('.pi-text-tools');
  if(expandedToolbar)new MutationObserver(()=>{
    (expanded.open?expandedToolbar:quickHome).append(quickMark,quickStatus);
    choice=null;updateButtons();
  }).observe(expanded,{attributes:true,attributeFilter:['open']});

  const status=panel.querySelector('[role=status]');
  const saveButton=panel.querySelector('#pi-marca-guardar'), removeButton=panel.querySelector('#pi-marca-remover'), undoButton=panel.querySelector('#pi-marca-desfazer');
  const touch=panel.querySelector('#pi-marca-toques');
  const backupBox=document.querySelector('#pi-copia-painel');
  const backupToggle=document.querySelector('#pi-copia-toggle');
  const backupClose=document.querySelector('#pi-copia-fechar');
  const backupStatus=document.querySelector('#pi-copia-estado');
  const exportButton=backupBox.querySelector('#pi-marca-exportar');
  const importButton=backupBox.querySelector('#pi-marca-importar');
  const fileInput=backupBox.querySelector('#pi-marca-ficheiro');
  const backupFormat='biblioteca-universal/realces', backupVersion=1;
  const maxBytes=2*1024*1024, maxMarks=20000;
  let editionKey=null;
  const colors=['amarelo','verde','azul','rosa'];
  const help='Seleciona o texto e escolhe uma cor. Para virar a página, usa as setas.';
  let active=false, loaded=false, choice=null, marks=[], undo=null, frame=0, modelRef, layout, byTouch=false, touchAnchor=null;
  const colorKey='biblioteca-universal:cor-realce:v1';
  try {
    const color=localStorage.getItem(colorKey);
    if(colors.includes(color)) panel.querySelector(`input[value="${color}"]`).checked=true;
  }catch{}
  panel.querySelector('.pi-marca-cores').addEventListener('change',()=>{
    try{localStorage.setItem(colorKey,panel.querySelector('input:checked').value);}catch{}
  });
  expandedToggle?.addEventListener('click',()=>toggle.click());
  toggle.hidden=false;
  if (!window.CSS?.highlights || typeof window.Highlight!=='function') {
    toggle.addEventListener('click',()=>{
      panel.hidden=!panel.hidden;
      for(const b of [toggle,expandedToggle])b?.setAttribute('aria-pressed',String(!panel.hidden));
      status.textContent='Este navegador não disponibiliza realces neste leitor.';
      panel.querySelector('.pi-marca-acoes').hidden=true;
      touch.style.display='none';
      panel.querySelector('.pi-marca-cores').hidden=true;
    });
    panel.querySelector('#pi-marca-sair').addEventListener('click',()=> {panel.hidden=true;for(const b of [toggle,expandedToggle])b?.setAttribute('aria-pressed','false');(expanded?.open?expandedToggle:toggle)?.focus();});
    return;
  }
  function mapPages() {
    const reader=window.bibliotecaReader;
    if(!reader?.pages) return null;
    if (modelRef===reader.pages) return layout;
    modelRef=reader.pages;
    const offsets=new Map(), fragments=new Map(), byParagraph=new Map();
    reader.pages.forEach((page,pageno)=>page.querySelectorAll('.page-prose [data-source-paragraph]').forEach((block,slot)=>{
      const p=Number(block.dataset.sourceParagraph), from=offsets.get(p)||0, to=from+block.textContent.length;
      const entry={p,from,to,pageno,slot};
      fragments.set(pageno+':'+slot,entry); offsets.set(p,to);
      const group=byParagraph.get(p)||[];group.push(entry);byParagraph.set(p,group);
    }));
    return layout={offsets,fragments,byParagraph};
  }
  function fragmentFor(block) {
    const page=block?.closest('.story-page');
    const pageNum=Number(page?.querySelector('.folio')?.textContent)-1;
    const slot=Array.from(page?.querySelectorAll('.page-prose [data-source-paragraph]')||[]).indexOf(block);
    return mapPages()?.fragments.get(pageNum+':'+slot);
  }
  function getPoint(node,offset) {
    const el=node.nodeType===Node.ELEMENT_NODE?node:node.parentElement;
    const block=el?.closest('#book .page-prose [data-source-paragraph],#text-content [data-source-paragraph]');
    const inText=Boolean(block?.closest('#text-content'));
    if(!block || inText!==Boolean(expanded?.open))return null;
    const frag=inText?{p:Number(block.dataset.sourceParagraph),from:0}:fragmentFor(block);
    if(!frag) return null;
    const r=document.createRange();r.setStart(block,0);r.setEnd(node,offset);
    return {p:frag.p,pos:frag.from+r.toString().length};
  }
  function readSelection() {
    const selection=window.getSelection();
    if(touchAnchor)return;
    if(!selection || selection.isCollapsed || !selection.rangeCount){
      // A focused quick action must retain the user's most recent selection.
      if(document.activeElement!==quickMark && !panel.contains(document.activeElement)){choice=null;updateButtons();}
      return;
    }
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
  let lastStored;
  function readStoredMarks() {
    if(!window.bibliotecaReader?.pages)return;
    try{
      const data=localStorage.getItem(storageKey);
      if(loaded && data===lastStored)return;
      const raw=JSON.parse(data||'[]');
      if(!Array.isArray(raw))return;
      const model=mapPages();
      marks=raw.filter(x=>x&&colors.includes(x.c)&&[x.p,x.a,x.b].every(Number.isInteger)&&x.a>=0&&x.a<x.b&&x.b<=model.offsets.get(x.p));
      if(loaded)undo=null;
      lastStored=data;loaded=true;
    } catch { status.textContent='Não consegui recuperar os realces guardados.'; }
  }
  function syncStoredMarks(){readStoredMarks();repaint();}
  window.addEventListener('storage',e=>{if(e.key===storageKey || e.key===null)syncStoredMarks();});
  window.addEventListener('pageshow',syncStoredMarks);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncStoredMarks();});
  function repaint() {
    if(frame)cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      frame=0;
      if(!window.bibliotecaReader?.pages)return;
      if(!loaded)readStoredMarks();
      const highlights=Object.fromEntries(colors.map(c=>[c,new Highlight()]));
      if(marks.length){
        const model=mapPages(), nodesByPage=new Map(), blocksByNode=new WeakMap();
        for(const leaf of document.querySelectorAll('#book .story-page .folio')){
          const page=Number(leaf.textContent)-1;
          const nodes=nodesByPage.get(page)||[];
          nodes.push(leaf.closest('.story-page'));nodesByPage.set(page,nodes);
        }
        const textBlocks=new Map(Array.from(article?.querySelectorAll('[data-source-paragraph]')||[],b=>[Number(b.dataset.sourceParagraph),b]));
        for(const m of marks){
          const block=textBlocks.get(m.p);
          if(block){const range=rangeOf(block,m.a,m.b);if(range)highlights[m.c].add(range);}
        }
        for(const m of marks)for(const f of model.byParagraph.get(m.p)||[]){
          if(m.b<=f.from||m.a>=f.to)continue;
          for(const node of nodesByPage.get(f.pageno)||[]){
            let blocks=blocksByNode.get(node);
            if(!blocks){blocks=node.querySelectorAll('.page-prose [data-source-paragraph]');blocksByNode.set(node,blocks);}
            const block=blocks[f.slot];
            if(!block)continue;
            const range=rangeOf(block,Math.max(m.a,f.from)-f.from,Math.min(m.b,f.to)-f.from);
            if(range)highlights[m.c].add(range);
          }
        }
      }
      for(const c of colors)CSS.highlights.set('pi-marca-'+c,highlights[c]);
      updateButtons();
    });
  }
  function updateButtons() {
    quickMark.hidden=active || !choice;
    saveButton.setAttribute('aria-disabled',String(!choice));
    removeButton.setAttribute('aria-disabled',String(!choice || !marks.some(m=>choice.some(s=>s.p===m.p&&s.a<m.b&&s.b>m.a))));
    undoButton.setAttribute('aria-disabled',String(!undo));
  }
  function clearSelection() {choice=null;window.getSelection()?.removeAllRanges();updateButtons();}
  function persist(message, feedback=status) {
    let saved=true;
    try {const data=JSON.stringify(marks);localStorage.setItem(storageKey,data);lastStored=data;} catch {saved=false;}
    feedback.textContent=saved?message:'O navegador não conseguiu guardar. As alterações só ficam nesta sessão.';
    if(feedback===status || feedback===quickStatus)clearSelection();
    repaint();
  }
  function change(add,quick=false) {
    if(!quick)readSelection();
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
    persist(add?'Realce guardado neste navegador.':'Realce removido da seleção.',quick?quickStatus:status);
  }
  function editionId() {
    if (editionKey) return editionKey;
    const book=window.bibliotecaReader?.book;
    if (book?.id!==bookId || !Array.isArray(book.paragraphs)) return null;
    // Fingerprint the actual edition, not the current screen or pagination.
    const bytes=new TextEncoder().encode(JSON.stringify([book.language,book.paragraphs]));
    let hash=0xcbf29ce484222325n;
    for(const byte of bytes) hash=BigInt.asUintN(64,(hash^BigInt(byte))*0x100000001b3n);
    return editionKey='fnv1a64:'+hash.toString(16).padStart(16,'0');
  }
  function exportMarks() {
    const edition=editionId();
    if(!edition || !loaded){backupStatus.textContent='O livro ainda está a abrir. Tenta novamente daqui a instantes.';return;}
    if(!marks.length){backupStatus.textContent='Ainda não há realces para exportar.';return;}
    const clean=marks.map(({p,a,b,c})=>({p,a,b,c}));
    const data=JSON.stringify({format:backupFormat,version:backupVersion,book:bookId,edition,marks:clean});
    let objectURL='';
    try {
      objectURL=URL.createObjectURL(new Blob([data],{type:'application/json'}));
      const link=document.createElement('a');
      link.href=objectURL;link.download=copyFilename;
      document.body.append(link);link.click();link.remove();
      backupStatus.textContent='Transferência pedida. Procura «'+copyFilename+'» nos ficheiros descarregados.';
    } catch { backupStatus.textContent='Não consegui descarregar a cópia neste navegador.'; }
    finally { if(objectURL) window.setTimeout(()=>URL.revokeObjectURL(objectURL),10000); }
  }
  function mergeMarks(incoming) {
    // When positions overlap, keep every locally saved colour and fill only gaps.
    const byParagraph=new Map(), incomingByParagraph=new Map();
    for(const mark of marks) {
      const row=byParagraph.get(mark.p)||[];
      row.push(mark);byParagraph.set(mark.p,row);
    }
    for(const mark of incoming) {
      const row=incomingByParagraph.get(mark.p)||[];
      row.push(mark);incomingByParagraph.set(mark.p,row);
    }
    const gaps=[];
    for(const [p,source] of incomingByParagraph) {
      const existing=(byParagraph.get(p)||[]).sort((a,b)=>a.a-b.a);
      let i=0;
      for(const m of source) {
        while(i<existing.length && existing[i].b<=m.a)i++;
        let at=m.a;
        for(let j=i;j<existing.length&&existing[j].a<m.b&&at<m.b;j++) {
          const prior=existing[j];
          if(prior.a>at)gaps.push({p,a:at,b:prior.a,c:m.c});
          at=Math.max(at,prior.b);
        }
        if(at<m.b)gaps.push({p,a:at,b:m.b,c:m.c});
      }
    }
    if(!gaps.length)return null;
    const combined=[...marks,...gaps].sort((a,b)=>a.p-b.p||a.a-b.a), compact=[];
    for(const mark of combined) {
      const prev=compact.at(-1);
      if(prev&&prev.p===mark.p&&prev.b===mark.a&&prev.c===mark.c)prev.b=mark.b;
      else compact.push({...mark});
    }
    return compact;
  }
  async function importMarks(file) {
    if(!file || backupBox.hidden)return;
    const version=editionId(), model=mapPages();
    if(!version || !model || !loaded){backupStatus.textContent='O livro ainda está a abrir. Tenta novamente daqui a instantes.';return;}
    if(file.size>maxBytes){backupStatus.textContent='O ficheiro é demasiado grande. Nada foi alterado.';return;}
    importButton.disabled=true;
    try {
      let data;
      try{data=JSON.parse(await file.text());}catch{backupStatus.textContent='Não consegui ler esta cópia. Escolhe o ficheiro JSON exportado pelo leitor.';return;}
      if(data?.format!==backupFormat || data.version!==backupVersion){backupStatus.textContent='Este ficheiro não é uma cópia de realces compatível. Nada foi alterado.';return;}
      if(data.book!==bookId || data.edition!==version){backupStatus.textContent='Esta cópia é de outro livro ou de outra edição. Nada foi alterado.';return;}
      const validMark=x=>x&&colors.includes(x.c)&&[x.p,x.a,x.b].every(Number.isInteger)&&x.a>=0&&x.a<x.b&&x.b<=model.offsets.get(x.p);
      if(!Array.isArray(data.marks) || data.marks.length>maxMarks || !data.marks.every(validMark)){backupStatus.textContent='A cópia tem posições inválidas. Nada foi alterado.';return;}
      const incoming=data.marks.map(({p,a,b,c})=>({p,a,b,c})).sort((a,b)=>a.p-b.p||a.a-b.a);
      if(incoming.some((m,i)=>i>0&&incoming[i-1].p===m.p&&incoming[i-1].b>m.a)){backupStatus.textContent='A cópia tem realces sobrepostos inválidos. Nada foi alterado.';return;}
      if(backupBox.hidden)return;
      const combined=mergeMarks(incoming);
      if(!combined){backupStatus.textContent='Não há realces novos nesta cópia. Os teus ficaram como estavam.';return;}
      if(combined.length>maxMarks){backupStatus.textContent='O conjunto seria demasiado grande. Nada foi alterado.';return;}
      undo=marks;marks=combined;
      persist('Cópia importada. Os teus realces anteriores foram mantidos.',backupStatus);
    } finally {importButton.disabled=false;}
  }
  function openBackup() {
    if(active)close(false);
    if(document.querySelector('#pi-voz-toggle')?.getAttribute('aria-expanded')==='true')document.querySelector('#pi-voz-fechar').click();
    backupBox.hidden=false;
    backupToggle.setAttribute('aria-expanded','true');
    backupClose.focus({preventScroll:true});
  }
  function closeBackup(restoreFocus=true) {
    if(backupBox.hidden)return;
    backupBox.hidden=true;
    backupToggle.setAttribute('aria-expanded','false');
    if(restoreFocus)backupToggle.focus({preventScroll:true});
  }
  backupToggle.hidden=false;
  backupToggle.addEventListener('click',()=>backupBox.hidden?openBackup():closeBackup());
  backupClose.addEventListener('click',()=>closeBackup());
  document.querySelector('#pi-voz-toggle')?.addEventListener('click',()=>closeBackup(false));
  function open() {
    closeBackup(false);
    if(document.querySelector('#pi-voz-toggle')?.getAttribute('aria-expanded')==='true')document.querySelector('#pi-voz-fechar')?.click();
    active=true;panel.hidden=false;for(const b of [toggle,expandedToggle])b?.setAttribute('aria-pressed','true');
    status.textContent=help;updateButtons();
    panel.querySelector('#pi-marca-sair').focus({preventScroll:true});
  }
  function close(restoreFocus=true) {
    byTouch=false;touchAnchor=null;touch.setAttribute('aria-pressed','false');
    active=false;panel.hidden=true;for(const b of [toggle,expandedToggle])b?.setAttribute('aria-pressed','false');
    updateButtons();if(restoreFocus)(expanded?.open?expandedToggle:toggle)?.focus({preventScroll:true});
  }
  function touchWord(event) {
    const modern=document.caretPositionFromPoint?.(event.clientX,event.clientY);
    const legacy=modern?null:document.caretRangeFromPoint?.(event.clientX,event.clientY);
    const node=modern?.offsetNode || legacy?.startContainer;
    const pos=modern?.offset ?? legacy?.startOffset;
    if (node?.nodeType!==Node.TEXT_NODE || !node.parentElement.closest('#book .page-prose [data-source-paragraph],#text-content [data-source-paragraph]'))return null;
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
    status.textContent=choice?'Escolhe a cor e toca em «Realçar seleção».':help;
  }
  toggle.addEventListener('click',()=>active?close():open());
  touch.addEventListener('click',()=>{
    byTouch=!byTouch;touchAnchor=null;clearSelection();touch.setAttribute('aria-pressed',String(byTouch));
    status.textContent=byTouch?'Toca na primeira palavra da passagem.':help;
  });
  panel.querySelector('#pi-marca-sair').addEventListener('click',close);
  exportButton.addEventListener('click',exportMarks);
  importButton.addEventListener('click',()=>fileInput.click());
  fileInput.addEventListener('change',()=>{
    const file=fileInput.files?.[0];fileInput.value='';
    if(file)importMarks(file).catch(()=>{backupStatus.textContent='Não consegui importar a cópia. Nada foi alterado.';});
  });
  saveButton.addEventListener('click',()=>change(true));
  quickMark.addEventListener('pointerdown',event=>event.preventDefault());
  quickMark.addEventListener('click',()=>change(true,true));
  removeButton.addEventListener('click',()=>change(false));
  undoButton.addEventListener('click',()=>{if(undo){marks=undo;undo=null;persist('Última alteração desfeita.');}});
  document.addEventListener('selectionchange',readSelection);
  // Suppress PageFlip’s gesture handlers without cancelling native text selection.
  for(const name of ['pointerdown','pointermove','pointerup','mousedown','mousemove','mouseup','touchstart','touchmove','touchend','click','dblclick','dragstart']){
    window.addEventListener(name,event=>{
      const prose=event.target.closest?.('#book .page-prose,#text-content [data-source-paragraph]');
      if(!prose)return;
      if(name==='click'&&active&&byTouch){event.preventDefault();selectByTouch(event);}
      // Let links engage their normal click handlers, but keep PageFlip from
      // consuming the gestures used to select text in the printed view.
      if(prose.closest('#book') && (name!=='click' || !event.target.closest('a')) || active&&byTouch) event.stopPropagation();
    },{capture:true,passive:false});
  }
  panel.addEventListener('mousedown',event=>{if(event.target.closest('button:not(#pi-marca-sair)'))event.preventDefault();});
  window.addEventListener('keydown',event=>{
    if(!active){
      if(!backupBox.hidden&&event.key==='Escape'){event.preventDefault();event.stopPropagation();closeBackup();}
      if(backupBox.contains(event.target)&&/^Arrow/.test(event.key))event.stopPropagation();
      return;
    }
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();}
    if((event.shiftKey || stage.contains(event.target) || panel.contains(event.target)) && /^Arrow/.test(event.key))event.stopPropagation();
  },true);
  new MutationObserver(()=>{if(!expanded?.open){touchAnchor=null;clearSelection();if(byTouch)status.textContent='Toca na primeira palavra da passagem.';}repaint();}).observe(document.querySelector('#page-announcement'),{childList:true});
  new MutationObserver(()=>repaint()).observe(stage,{childList:true,subtree:true});
  repaint();
})();
