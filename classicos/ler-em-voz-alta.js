(() => {
  'use strict';
  const panel = document.querySelector('#pi-voz');
  if (!panel) return;
  const synth = window.speechSynthesis;
  const status = panel.querySelector('[role=status]');
  const start = panel.querySelector('#pi-voz-start');
  const stop = panel.querySelector('#pi-voz-stop');
  const select = panel.querySelector('#pi-voz-voice');
  panel.hidden = false;
  if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') {
    start.hidden = true;
    status.textContent = 'Este navegador não disponibiliza leitura em voz alta.';
    return;
  }
  let voices = [], state = 'idle', pieces = [], index = 0, active, generation = 0;
  let timer = 0, chosenVoice = '';
  select.addEventListener('change', () => {chosenVoice=select.value;});
  const supported = new Map([
    ['pt','português'], ['en','inglês'], ['es','espanhol'], ['fr','francês'],
  ]);
  const normalizeLang = value => String(value || '').toLowerCase().replace(/_/g,'-');
  const editionLocale = () => normalizeLang(panel.dataset.language || window.bibliotecaReader?.book?.language);
  const baseLanguage = locale => locale.split('-')[0];
  const voiceKey = v => v.voiceURI || `${v.name}|${v.lang}`;
  function loadVoices() {
    const prior = chosenVoice;
    const locale = editionLocale(), family = baseLanguage(locale);
    const matchingVoice = v => baseLanguage(normalizeLang(v.lang)) === family;
    const exact = v => Number(normalizeLang(v.lang) === locale);
    voices = supported.has(family) ? synth.getVoices().filter(v => v.localService === true && matchingVoice(v)) : [];
    voices.sort((a,b) => exact(b)-exact(a) || Number(b.default)-Number(a.default) || a.name.localeCompare(b.name,'pt'));
    select.replaceChildren(...(voices.length ? voices.map(v => new Option(`${v.name} (${v.lang})`,voiceKey(v))) : [new Option('Sem vozes disponíveis','')]));
    if (voices.some(v => voiceKey(v)===prior)) select.value = prior;
    select.disabled = !voices.length || state === 'playing';
  }
  function show(next, message) {
    state = next;
    start.textContent = ({idle:'Ler em voz alta',playing:'Pausar leitura',paused:'Retomar leitura'})[next];
    stop.hidden = next === 'idle';
    select.disabled = !voices.length || next === 'playing';
    status.textContent = message;
  }
  function invalidate() {
    generation++;
    window.clearTimeout(timer);
    if (active) synth.cancel();
    active = null;
  }
  function reset(message) {
    invalidate();
    pieces=[]; index=0;
    show('idle',message);
  }
  function openingParts() {
    const reader=window.bibliotecaReader;
    if (!reader || !reader.pages?.length) return [];
    const pages = reader.pages;
    const first = pages.findIndex(page => page.classList.contains('story-page'));
    if (first < 0) return [];
    const grouped = [];
    for (const page of pages.slice(Math.max(first,reader.currentPage))) {
      for (const node of page.querySelectorAll('.page-prose [data-source-paragraph]')) {
        const id=node.dataset.sourceParagraph;
        const copy=node.cloneNode(true);
        copy.querySelectorAll('br').forEach(n => n.replaceWith(' '));
        const text=copy.textContent || '';
        if (grouped.at(-1)?.id===id) grouped.at(-1).text+=text;
        else grouped.push({id,text});
      }
    }
    const chunks = [];
    for (const item of grouped) {
      let text=item.text.replace(/\s+/gu,' ').trim();
      while (text.length > 230) {
        const head = text.slice(0,230);
        const punctuation = [...head.matchAll(/[.!?;:]\s/gu)].at(-1)?.index ?? -1;
        const boundary = punctuation > 85 ? punctuation+1 : head.lastIndexOf(' ');
        const cut = boundary > 0 ? boundary : 230;
        chunks.push(text.slice(0,cut).trim());
        text=text.slice(cut).trim();
      }
      if(text) chunks.push(text);
    }
    return chunks;
  }
  function play(voice) {
    if (index>=pieces.length) {reset('Fim do conto.');return;}
    const seq=++generation;
    const u=new SpeechSynthesisUtterance(pieces[index]);
    u.voice=voice;u.lang=voice.lang;u.rate=1;
    active=u;
    u.onstart=() => {if (seq===generation) clearTimeout(timer);};
    u.onend=() => {
      if(seq!==generation || state!=='playing')return;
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
    if (state==='playing') {invalidate();show('paused','Leitura em pausa. Ao retomar, o último trecho volta a ser lido.');return;}
    const locale = editionLocale();
    const language = supported.get(baseLanguage(locale));
    if (!language) {
      status.textContent = window.bibliotecaReader
        ? 'A leitura em voz alta ainda não está disponível na língua desta edição.'
        : 'O leitor ainda está a abrir. Experimenta daqui a um instante.';
      return;
    }
    loadVoices();
    const voice = voices.find(v => voiceKey(v)===select.value) || voices[0];
    if (!voice) {status.textContent=`Não encontrei uma voz em ${language} neste navegador. Ativa uma voz nessa língua nas definições do dispositivo e volta a tentar.`;return;}
    if (state==='idle') {
      pieces=openingParts(); index=0;
      if (!pieces.length) {
        status.textContent=window.bibliotecaReader ? 'Estás na contracapa. Volta a uma página do conto para retomar a leitura.' : 'O leitor ainda está a abrir. Experimenta daqui a um instante.';
        return;
      }
    }
    show('playing',`Leitura em curso · ${voice.name}`);
    play(voice);
  });
  stop.addEventListener('click', () => {start.focus();reset('Leitura parada.');});
  window.addEventListener('pagehide', () => reset('Leitura parada.'));
  document.addEventListener('visibilitychange',() => {
    if (document.hidden && state==='playing') {invalidate();show('paused','Leitura em pausa. Toca em «Retomar leitura» para continuar.');}
  });
  synth.addEventListener?.('voiceschanged',() => {if(state!=='playing')loadVoices();});
  loadVoices();
})();
