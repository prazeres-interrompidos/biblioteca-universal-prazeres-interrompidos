(() => {
  'use strict';
  const panel = document.querySelector('#pi-voz');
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
  function showPanel() {
    panel.hidden = false;
    toggle.setAttribute('aria-expanded','true');
    (select.disabled ? (start.hidden ? close : start) : select).focus({preventScroll:true});
  }
  function hidePanel() {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded','false');
    toggle.focus({preventScroll:true});
    if (state==='playing' && pieces[index]) paint(pieces[index]);
  }
  toggle.addEventListener('click', () => {if(panel.hidden) showPanel();else hidePanel();});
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
  const rateFormat=new Intl.NumberFormat('pt-PT',{maximumFractionDigits:2});
  let rateIndex=rates.indexOf(1);
  try {const saved=Number(localStorage.getItem(rateKey));if(rates.includes(saved))rateIndex=rates.indexOf(saved);}catch{}
  const formatRate=()=>rateFormat.format(rates[rateIndex])+' ×';
  function paintRate() {
    rateOutput.textContent=formatRate();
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
    ['pt','português'], ['en','inglês'], ['es','espanhol'], ['fr','francês'],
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
    select.disabled = !voices.length || state === 'playing';
  }
  function show(next, message) {
    state = next;
    start.textContent = ({idle:'Iniciar leitura',playing:'Pausar leitura',paused:'Retomar leitura'})[next];
    stop.hidden = next === 'idle';
    if(next==='idle' && document.activeElement===quickPause) toggle.focus({preventScroll:true});
    quickPause.hidden = next === 'idle';
    quickPause.textContent = next === 'paused' ? 'Retomar' : 'Pausar';
    quickPause.setAttribute('aria-label',next === 'paused' ? 'Retomar leitura' : 'Pausar leitura');
    select.disabled = !voices.length || next === 'playing';
    if (next==='idle' && panel.hidden && message && message!=='Fim do conto.' && message!=='Leitura parada.' && !message.startsWith('Posição alterada')) showPanel();
    status.textContent = message;
    updateNavigation();
  }
  function clearMark() {
    window.CSS?.highlights?.delete('pi-voz-frase');
    document.querySelector('.pi-voz__frase-alternativa')?.classList.remove('pi-voz__frase-alternativa');
  }
  function invalidate() {
    generation++;
    window.clearTimeout(timer);
    window.clearInterval(watcher);
    if (active) synth.cancel();
    active = null;
  }
  function pause(message) {
    invalidate();
    show('paused',message || 'Leitura em pausa. Ao retomar, a frase atual volta a ser lida.');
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
  function openingParts() {
    const reader=window.bibliotecaReader;
    if (!reader || !reader.pages?.length) return [];
    const pages = reader.pages;
    const first = pages.findIndex(page => page.classList.contains('story-page'));
    if (first < 0) return [];
    const chunks=[], paragraphs=[];
    const segmenter = typeof Intl.Segmenter==='function' ? new Intl.Segmenter(editionLocale(),{granularity:'sentence'}) : null;
    // Segment whole source paragraphs before projecting sentences onto the rendered pages.
    for(let page=first;page<pages.length;page++) {
      blocks(pages[page]).forEach((node,block) => {
        let paragraph=paragraphs.at(-1), id=node.dataset.sourceParagraph;
        if(!paragraph || paragraph.id!==id) paragraphs.push(paragraph={id,source:'',fragments:[]});
        const {source}=textMap(node), from=paragraph.source.length;
        paragraph.source+=source;
        paragraph.fragments.push({page,block,from,to:from+source.length});
      });
    }
    let id=0;
    for(const {source,fragments} of paragraphs) {
      const sentences=segmenter ? segmenter.segment(source) :
        Array.from(source.matchAll(/[^.!?]+[.!?]*|[.!?]+/gu),m=>({segment:m[0],index:m.index}));
      for(const sentence of sentences) {
        const sentenceId=id++, start=sentence.index, end=start+sentence.segment.length;
        for(const {page,block,from,to} of fragments) {
          const limit=Math.min(end,to);
          for(let pos=Math.max(start,from);pos<limit;) {
            let cut=Math.min(pos+230,limit);
            if(cut<limit) {
              const space=source.lastIndexOf(' ',cut);
              if(space>pos) cut=space+1;
            }
            const raw=source.slice(pos,cut), text=raw.replace(/\s+/gu,' ').trim();
            if(text) chunks.push({sentenceId,page,block,text,start:pos-from+raw.search(/\S/u),end:pos-from+raw.trimEnd().length});
            pos=cut;
          }
        }
      }
    }
    return chunks;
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
    prev.setAttribute('aria-disabled',String(sentenceTarget(-1)<0));
    nextSentence.setAttribute('aria-disabled',String(sentenceTarget(1)<0));
  }
  const selectedVoice = () => voices.find(v => voiceKey(v)===select.value) || voices[0];
  function seek(direction) {
    if(state==='idle' || !verifyPosition()) return;
    const target=sentenceTarget(direction);
    if(target<0) return;
    const voice=selectedVoice();
    index=target;
    updateNavigation();
    if (state==='playing' && voice) {
      invalidate();
      play(voice);
      if(state==='playing') watcher=window.setInterval(verifyPosition,120);
    } else {
      const piece=pieces[index], reader=window.bibliotecaReader;
      if(reader.currentPage!==piece.page) reader.jump(piece.page);
      expectedPage=reader.currentPage;
      paint(piece);
      status.textContent='Nova frase selecionada. Toca em «Retomar leitura» para a ouvir.';
    }
  }
  function paint(piece) {
    clearMark();
    const folios=Array.from(document.querySelectorAll('#book .story-page .folio')).filter(folio=>Number(folio.textContent)===piece.page+1);
    const page=(folios.find(folio=>folio.getBoundingClientRect().height>0) || folios[0])?.closest('.story-page');
    const block=page && blocks(page)[piece.block];
    if (!block) return;
    const {spans}=textMap(block);
    const first=spans.find(x=>x.hi>piece.start),last=spans.find(x=>x.hi>=piece.end);
    if(!first || !last) return;
    const range=document.createRange();
    range.setStart(first.node,Math.max(0,piece.start-first.lo));
    range.setEnd(last.node,piece.end-last.lo);
    if(window.CSS?.highlights && typeof window.Highlight==='function') CSS.highlights.set('pi-voz-frase',new Highlight(range));
    else block.classList.add('pi-voz__frase-alternativa');
    const seq=generation;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if (seq!==generation || state==='idle' || !block.isConnected) return;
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
  function verifyPosition() {
    const reader=window.bibliotecaReader;
    if (reader?.pages!==pageModel || reader?.currentPage!==expectedPage) {
      reset('Posição alterada. Inicia a leitura para continuar nesta página.');
      return false;
    }
    return true;
  }
  function play(voice) {
    if (index>=pieces.length) {reset('Fim do conto.');return;}
    const piece=pieces[index], reader=window.bibliotecaReader;
    updateNavigation();
    if(reader.pages!==pageModel) {reset('O tamanho da letra mudou. Inicia a leitura para continuar nesta página.');return;}
    if(reader.currentPage!==piece.page) reader.jump(piece.page);
    expectedPage=reader.currentPage;
    const seq=++generation;
    const u=new SpeechSynthesisUtterance(piece.text);
    u.voice=voice;u.lang=voice.lang;u.rate=rates[rateIndex];
    active=u;
    u.onstart=() => {if (seq===generation) {clearTimeout(timer); paint(piece);}};
    u.onend=() => {
      if(seq!==generation || state!=='playing' || !verifyPosition())return;
      clearTimeout(timer);active=null; index++;
      play(voice);
    };
    u.onerror=() => {
      if(seq===generation) reset('A voz não conseguiu ler. Experimenta outra voz ou abre a página diretamente no navegador.');
    };
    timer=setTimeout(() => {
      if(seq===generation)reset('A voz não arrancou. Abre o leitor diretamente no navegador ou experimenta outra voz.');
    },8500);
    try {synth.speak(u);} catch {reset('Não foi possível iniciar a voz neste navegador.');}
  }
  start.disabled=false;
  start.addEventListener('click',() => {
    if (state==='playing') {pause();return;}
    if (state==='paused') verifyPosition();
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
      pieces=openingParts(); index=pieces.findIndex(piece=>piece.page>=window.bibliotecaReader?.currentPage); pageModel=window.bibliotecaReader?.pages;
      if (index<0) {
        status.textContent=window.bibliotecaReader ? 'Estás na contracapa. Volta a uma página do conto para retomar a leitura.' : 'O leitor ainda está a abrir. Experimenta daqui a um instante.';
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
